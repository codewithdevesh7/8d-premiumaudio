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

/**
 * Pure JavaScript YouTube audio stream resolver using multi-client InnerTube VM decipher engine
 */
export async function getDirectAudioStream(url: string): Promise<Response> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error('Invalid YouTube video URL or ID.');
  }

  const yt = await getInnertube();
  let directUrl: string | null = null;
  let lastError: Error | null = null;

  // Multi-client priority chain for maximum stream resolution rate
  const clientResolvers: Array<() => Promise<string | null>> = [
    // 1. YouTube Music Client
    async () => {
      const musicInfo = await yt.music.getInfo(videoId);
      const format = musicInfo.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
    // 2. Mobile Web Client (High success rate on general videos)
    async () => {
      const info = await yt.getInfo(videoId, { client: 'MWEB' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
    // 3. VisionOS Client
    async () => {
      const info = await yt.getInfo(videoId, { client: 'VISIONOS' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
    // 4. TV Simply Client
    async () => {
      const info = await yt.getInfo(videoId, { client: 'TV_SIMPLY' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
    // 5. Android Client
    async () => {
      const info = await yt.getInfo(videoId, { client: 'ANDROID' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
    // 6. iOS Client
    async () => {
      const info = await yt.getInfo(videoId, { client: 'IOS' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      return format ? await format.decipher(yt.session.player) : null;
    },
  ];

  for (const resolver of clientResolvers) {
    try {
      const resolved = await resolver();
      if (resolved && typeof resolved === 'string' && resolved.startsWith('http')) {
        directUrl = resolved;
        break;
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  if (!directUrl) {
    throw new Error(
      `YouTube audio format is restricted for this video (${lastError?.message || 'Region/DRM restriction'}). Try another YouTube track, select a Demo Track, or upload a local file.`
    );
  }

  const audioRes = await fetch(directUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });

  if (!audioRes.ok || !audioRes.body) {
    throw new Error(`Google Video stream returned status ${audioRes.status}`);
  }

  return audioRes;
}

export async function getYtAudioStream(url: string): Promise<{ stream: Readable }> {
  const res = await getDirectAudioStream(url);
  if (!res.body) {
    throw new Error('Received empty audio stream body.');
  }
  const nodeStream = Readable.fromWeb(res.body as import('stream/web').ReadableStream);
  return { stream: nodeStream };
}
