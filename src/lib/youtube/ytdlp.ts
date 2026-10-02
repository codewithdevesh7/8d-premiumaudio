import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import https from 'https';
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
  const normalizedUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : url;

  // 1. Try Fast oEmbed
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

  // 2. Try Innertube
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

let binaryPromise: Promise<string> | null = null;

function downloadBinary(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (
        res.statusCode === 301 ||
        res.statusCode === 302 ||
        res.statusCode === 307 ||
        res.statusCode === 308
      ) {
        if (!res.headers.location) {
          return reject(new Error('Redirect location header missing'));
        }
        return downloadBinary(res.headers.location, dest).then(resolve).catch(reject);
      }

      if (res.statusCode !== 200) {
        return reject(new Error(`Download failed with status ${res.statusCode}`));
      }

      const fileStream = fs.createWriteStream(dest);
      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        try {
          if (process.platform !== 'win32') {
            fs.chmodSync(dest, 0o755);
          }
        } catch {}
        resolve();
      });

      fileStream.on('error', (err) => {
        fs.unlink(dest, () => {});
        reject(err);
      });
    }).on('error', reject);
  });
}

export async function getOrInstallBinary(): Promise<string> {
  if (binaryPromise) {
    return binaryPromise;
  }

  binaryPromise = (async () => {
    const isWin = process.platform === 'win32';
    const isMac = process.platform === 'darwin';
    const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';

    const localBin = path.join(process.cwd(), 'bin', binName);
    if (fs.existsSync(localBin)) {
      try {
        if (!isWin) {
          const tmpBin = path.join(os.tmpdir(), binName);
          if (!fs.existsSync(tmpBin) || fs.statSync(tmpBin).size < 1000000) {
            fs.copyFileSync(localBin, tmpBin);
            fs.chmodSync(tmpBin, 0o755);
          }
          return tmpBin;
        }
        return localBin;
      } catch {}
    }

    const tmpBin = path.join(os.tmpdir(), binName);
    if (fs.existsSync(tmpBin) && fs.statSync(tmpBin).size > 1000000) {
      try {
        if (!isWin) fs.chmodSync(tmpBin, 0o755);
        return tmpBin;
      } catch {}
    }

    let releaseName = 'yt-dlp';
    if (isWin) releaseName = 'yt-dlp.exe';
    else if (isMac) releaseName = 'yt-dlp_macos';

    const downloadUrl = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${releaseName}`;
    await downloadBinary(downloadUrl, tmpBin);
    return tmpBin;
  })();

  return binaryPromise;
}

/**
 * Pure JavaScript YouTube audio stream resolver using InnerTube decipher engine
 */
export async function getDirectAudioStream(url: string): Promise<Response> {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error('Invalid YouTube video ID');
  }

  const yt = await getInnertube();
  let directUrl: string | null = null;

  // 1. Try YouTube Music client
  try {
    const musicInfo = await yt.music.getInfo(videoId);
    const format = musicInfo.chooseFormat({ type: 'audio', quality: 'best' });
    if (format) {
      directUrl = await format.decipher(yt.session.player);
    }
  } catch {}

  // 2. Try Standard client fallback
  if (!directUrl) {
    try {
      const info = await yt.getInfo(videoId, { client: 'ANDROID' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      if (format) {
        directUrl = await format.decipher(yt.session.player);
      }
    } catch {}
  }

  // 3. Try Web Embedded
  if (!directUrl) {
    try {
      const info = await yt.getInfo(videoId, { client: 'WEB_EMBEDDED' });
      const format = info.chooseFormat({ type: 'audio', quality: 'best' });
      if (format) {
        directUrl = await format.decipher(yt.session.player);
      }
    } catch {}
  }

  if (!directUrl) {
    throw new Error('Could not resolve direct YouTube audio stream URL');
  }

  const audioRes = await fetch(directUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });

  if (!audioRes.ok || !audioRes.body) {
    throw new Error(`Google Video audio fetch failed with status ${audioRes.status}`);
  }

  return audioRes;
}

/**
 * Fallback CLI-based audio streaming via yt-dlp
 */
export async function getYtAudioStream(url: string): Promise<{ stream: Readable; child?: ChildProcess }> {
  const videoId = extractVideoId(url);
  const normalizedUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : url;

  // 1. Attempt Pure JS Innertube stream first
  try {
    const res = await getDirectAudioStream(url);
    if (res.body) {
      const nodeStream = Readable.fromWeb(res.body as import('stream/web').ReadableStream);
      return { stream: nodeStream };
    }
  } catch (err) {
    console.warn('Direct JS stream failed, attempting yt-dlp binary fallback:', err);
  }

  // 2. Attempt yt-dlp binary
  const binPath = await getOrInstallBinary();

  return new Promise((resolve, reject) => {
    const proc = spawn(
      /*turbopackIgnore: true*/ binPath,
      [
        normalizedUrl,
        '-f',
        'ba/b',
        '-o',
        '-',
        '--no-warnings',
        '--no-playlist',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    let firstChunk: Buffer | null = null;
    let stderrOutput = '';
    let hasResolved = false;

    const onData = (chunk: Buffer) => {
      if (hasResolved) return;
      hasResolved = true;
      firstChunk = chunk;
      proc.stdout.removeListener('data', onData);
      proc.stdout.pause();

      const combinedStream = new Readable({
        read() {
          if (firstChunk) {
            this.push(firstChunk);
            firstChunk = null;
            proc.stdout.resume();
          }
        },
      });

      proc.stdout.on('data', (c) => combinedStream.push(c));
      proc.stdout.on('end', () => combinedStream.push(null));
      proc.stdout.on('error', (e) => combinedStream.destroy(e));

      resolve({ stream: combinedStream, child: proc });
    };

    proc.stdout.once('data', onData);

    proc.stderr.on('data', (d) => {
      stderrOutput += d.toString();
    });

    proc.on('close', (code) => {
      if (!hasResolved) {
        hasResolved = true;
        reject(
          new Error(
            stderrOutput.trim() ||
              `Stream extraction process exited with code ${code} without emitting audio data.`
          )
        );
      }
    });

    proc.on('error', (err) => {
      if (!hasResolved) {
        hasResolved = true;
        reject(err);
      }
    });
  });
}
