import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
import https from 'https';
import { Readable } from 'stream';

export interface YtVideoMetadata {
  title: string;
  author: string;
  duration: number;
  thumbnail: string;
  videoId: string;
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

    // 1. Check local bin folder in cwd
    const localBin = path.join(process.cwd(), 'bin', binName);
    if (fs.existsSync(localBin)) {
      try {
        if (!isWin) {
          // In serverless environments like AWS Lambda / Vercel, /var/task is read-only.
          // Copy binary to /tmp if needed to ensure execute permissions.
          const tmpBin = path.join(os.tmpdir(), binName);
          if (!fs.existsSync(tmpBin) || fs.statSync(tmpBin).size < 1000000) {
            fs.copyFileSync(localBin, tmpBin);
            fs.chmodSync(tmpBin, 0o755);
          }
          return tmpBin;
        }
        return localBin;
      } catch (e) {
        console.warn('Could not use local bin directly, falling back to /tmp:', e);
      }
    }

    // 2. Check /tmp folder (serverless writable directory)
    const tmpBin = path.join(os.tmpdir(), binName);
    if (fs.existsSync(tmpBin) && fs.statSync(tmpBin).size > 1000000) {
      try {
        if (!isWin) {
          fs.chmodSync(tmpBin, 0o755);
        }
        return tmpBin;
      } catch {}
    }

    // 3. Download on demand to /tmp
    let releaseName = 'yt-dlp';
    if (isWin) releaseName = 'yt-dlp.exe';
    else if (isMac) releaseName = 'yt-dlp_macos';

    const downloadUrl = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${releaseName}`;
    console.log(`Downloading runtime yt-dlp binary to ${tmpBin} from ${downloadUrl}...`);

    await downloadBinary(downloadUrl, tmpBin);
    return tmpBin;
  })();

  return binaryPromise;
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

  try {
    const binPath = await getOrInstallBinary();

    return new Promise((resolve) => {
      const proc = spawn(
        /*turbopackIgnore: true*/ binPath,
        [
          normalizedUrl,
          '--dump-json',
          '--no-warnings',
          '--skip-download',
          '--no-playlist',
        ],
        { stdio: ['ignore', 'pipe', 'pipe'] }
      );

      let stdoutData = '';

      proc.stdout.on('data', (chunk) => {
        stdoutData += chunk.toString();
      });

      proc.on('close', (code) => {
        if (code === 0 && stdoutData.trim()) {
          try {
            const parsed = JSON.parse(stdoutData.trim());
            return resolve({
              title: parsed.title || (videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream'),
              author: parsed.uploader || parsed.channel || 'YouTube Creator',
              duration: typeof parsed.duration === 'number' ? parsed.duration : 0,
              thumbnail: parsed.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ''),
              videoId: parsed.id || videoId,
            });
          } catch {}
        }

        resolve({
          title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
          author: 'YouTube Audio',
          duration: 0,
          thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
          videoId,
        });
      });

      proc.on('error', () => {
        resolve({
          title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
          author: 'YouTube Audio',
          duration: 0,
          thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
          videoId,
        });
      });
    });
  } catch {
    return {
      title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
      author: 'YouTube Audio',
      duration: 0,
      thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
      videoId,
    };
  }
}

export async function getYtAudioStream(url: string): Promise<{ stream: Readable; child: ChildProcess }> {
  const videoId = extractVideoId(url);
  const normalizedUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : url;
  const binPath = await getOrInstallBinary();

  return new Promise((resolve, reject) => {
    // Stream best audio quality directly to stdout in WebM/Opus or AAC/M4A format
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
