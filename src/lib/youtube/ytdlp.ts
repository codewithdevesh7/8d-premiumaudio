import { Readable } from 'stream';
import { Innertube, Platform } from 'youtubei.js';
import vm from 'node:vm';

export interface YtVideoMetadata {
  title: string;
  author: string;
  duration: number;
  thumbnail: string;
  videoId: string;
}

// In-memory stream URL cache (2 hours TTL)
interface CachedStream {
  url: string;
  expiresAt: number;
}
const streamCache = new Map<string, CachedStream>();

// Initialize Custom VM Evaluator for YouTube deciphering
let isPlatformLoaded = false;
function ensurePlatformEvaluator() {
  if (isPlatformLoaded) return;
  Platform.load({
    ...Platform.shim,
    eval: (data: { output: string }, env: Record<string, unknown>) => {
      const sandbox = {
        atob: (a: string) => Buffer.from(a, 'base64').toString('binary'),
        btoa: (b: string) => Buffer.from(b, 'binary').toString('base64'),
        decodeURIComponent,
        encodeURIComponent,
        unescape,
        escape,
        parseInt,
        parseFloat,
        isNaN,
        isFinite,
        Math,
        Date,
        RegExp,
        Array,
        Object,
        String,
        Number,
        Boolean,
        console,
        Buffer,
        ...env,
      };
      const wrappedCode = '(function(){\n' + data.output + '\n})()';
      return vm.runInNewContext(wrappedCode, sandbox);
    },
  });
  isPlatformLoaded = true;
}

let innertubeInstance: Innertube | null = null;
async function getInnertube(): Promise<Innertube> {
  ensurePlatformEvaluator();
  if (!innertubeInstance) {
    innertubeInstance = await Innertube.create({
      generate_session_locally: true,
      retrieve_player: true,
    });
  }
  return innertubeInstance;
}

export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export async function getYtVideoInfo(url: string): Promise<YtVideoMetadata> {
  const videoId = extractVideoId(url) || '';

  // 1. Fast oEmbed for instantaneous metadata
  if (videoId) {
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`,
        { signal: AbortSignal.timeout(3000) }
      );
      if (oembedRes.ok) {
        const data = await oembedRes.json();
        return {
          title: data.title || `YouTube Audio (${videoId})`,
          author: data.author_name || 'YouTube Creator',
          duration: 0,
          thumbnail: data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          videoId,
        };
      }
    } catch {}
  }

  // 2. Innertube Basic Info
  try {
    const yt = await getInnertube();
    if (videoId) {
      try {
        const basicInfo = await yt.getBasicInfo(videoId);
        return {
          title: basicInfo.basic_info.title || `YouTube Audio (${videoId})`,
          author: basicInfo.basic_info.author || 'YouTube Audio',
          duration: basicInfo.basic_info.duration || 0,
          thumbnail:
            basicInfo.basic_info.thumbnail?.[0]?.url ||
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          videoId,
        };
      } catch {}
    }
  } catch {}

  return {
    title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
    author: 'YouTube Audio',
    duration: 0,
    thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
    videoId,
  };
}

const YOUTUBE_STREAM_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Origin': 'https://www.youtube.com',
  'Referer': 'https://www.youtube.com/',
  'Accept': '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Sec-Fetch-Mode': 'navigate',
};

export interface ResolvedAudioStream {
  response: Response;
  mimeType: string;
  contentLength: number;
}

/**
 * Resolves direct audio stream URL with in-memory caching and resilient multi-client fallback chain
 */
export async function getDirectAudioStream(url: string): Promise<ResolvedAudioStream> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error('Invalid YouTube video URL or ID.');
  }

  // 1. Check in-memory cache
  const cached = streamCache.get(videoId);
  if (cached && cached.expiresAt > Date.now()) {
    try {
      const cachedRes = await fetch(cached.url, {
        headers: YOUTUBE_STREAM_HEADERS,
      });
      if (cachedRes.ok && cachedRes.body) {
        return {
          response: cachedRes,
          mimeType: 'audio/mp4',
          contentLength: 0,
        };
      }
    } catch {
      streamCache.delete(videoId);
    }
  }

  const yt = await getInnertube();
  let resolvedUrl: string | null = null;
  let resolvedMime = 'audio/mp4';
  let resolvedLength = 0;
  let lastError: Error | null = null;

  // Multi-client priority: MWEB -> YTMUSIC -> ANDROID -> IOS -> VISIONOS
  const clients: Array<'MWEB' | 'YTMUSIC' | 'ANDROID' | 'IOS' | 'VISIONOS'> = [
    'MWEB',
    'YTMUSIC',
    'ANDROID',
    'IOS',
    'VISIONOS',
  ];

  for (const client of clients) {
    try {
      const info = await yt.getInfo(videoId, { client });
      const adaptive = (info.streaming_data?.adaptive_formats || []).filter(
        (f) => f.has_audio && (f.url || f.signature_cipher || f.cipher)
      );
      const progressive = (info.streaming_data?.formats || []).filter(
        (f) => f.has_audio && (f.url || f.signature_cipher || f.cipher)
      );

      // Standalone audio formats first (by bitrate), then progressive containers
      adaptive.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
      progressive.sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));

      const candidateFormats = [...adaptive, ...progressive];

      for (const format of candidateFormats) {
        try {
          const deciphered = await format.decipher(yt.session.player);
          if (deciphered && deciphered.startsWith('http')) {
            try {
              const testRes = await fetch(deciphered, {
                headers: { ...YOUTUBE_STREAM_HEADERS, Range: 'bytes=0-1024' },
                signal: AbortSignal.timeout(3500),
              });
              if (testRes.ok && (testRes.status === 200 || testRes.status === 206)) {
                await testRes.body?.cancel().catch(() => {});
                resolvedUrl = deciphered;
                resolvedMime = format.mime_type?.split(';')[0] || 'audio/mp4';
                resolvedLength = format.content_length || 0;
                break;
              }
              await testRes.body?.cancel().catch(() => {});
            } catch {}
          }
        } catch (decipherErr) {
          lastError = decipherErr instanceof Error ? decipherErr : new Error(String(decipherErr));
        }
      }

      if (resolvedUrl) break;
    } catch (clientErr) {
      lastError = clientErr instanceof Error ? clientErr : new Error(String(clientErr));
    }
  }

  if (!resolvedUrl) {
    throw new Error(
      `YouTube audio stream is restricted for this track (${lastError?.message || 'DRM or Region restriction'}). Please try another YouTube URL, select a Demo Track, or upload a local file.`
    );
  }

  // Cache resolved URL for 2 hours
  streamCache.set(videoId, {
    url: resolvedUrl,
    expiresAt: Date.now() + 7200 * 1000,
  });

  const audioRes = await fetch(resolvedUrl, {
    headers: { ...YOUTUBE_STREAM_HEADERS, Range: 'bytes=0-' },
  });

  if (!audioRes.ok || !audioRes.body) {
    throw new Error(`Google Video stream returned status ${audioRes.status}`);
  }

  return {
    response: audioRes,
    mimeType: resolvedMime,
    contentLength: resolvedLength,
  };
}

export async function getYtAudioStream(url: string): Promise<{
  webStream: ReadableStream<Uint8Array>;
  mimeType: string;
  contentLength: number;
}> {
  const { response, mimeType, contentLength } = await getDirectAudioStream(url);
  if (!response.body) {
    throw new Error('Received empty audio stream body.');
  }
  return {
    webStream: response.body as unknown as ReadableStream<Uint8Array>,
    mimeType,
    contentLength,
  };
}
