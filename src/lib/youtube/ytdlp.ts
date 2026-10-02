import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';
import { Readable } from 'stream';

export interface YtVideoMetadata {
  title: string;
  author: string;
  duration: number;
  thumbnail: string;
  videoId: string;
}

function getBinaryPath(): string {
  const isWin = process.platform === 'win32';
  const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';
  const projectBin = path.join(process.cwd(), 'bin', binName);
  return projectBin;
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

  return new Promise((resolve, reject) => {
    const binPath = getBinaryPath();
    if (!fs.existsSync(binPath)) {
      // Fallback if binary is not present yet
      return resolve({
        title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
        author: 'YouTube',
        duration: 0,
        thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
        videoId,
      });
    }

    const proc = spawn(
      binPath,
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
    let stderrData = '';

    proc.stdout.on('data', (chunk) => {
      stdoutData += chunk.toString();
    });

    proc.stderr.on('data', (chunk) => {
      stderrData += chunk.toString();
    });

    proc.on('close', (code) => {
      if (code === 0 && stdoutData.trim()) {
        try {
          const parsed = JSON.parse(stdoutData.trim());
          return resolve({
            title: parsed.title || `YouTube Audio (${videoId})`,
            author: parsed.uploader || parsed.channel || 'YouTube Creator',
            duration: typeof parsed.duration === 'number' ? parsed.duration : 0,
            thumbnail: parsed.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ''),
            videoId: parsed.id || videoId,
          });
        } catch (e) {
          console.warn('Failed to parse yt-dlp JSON metadata:', e);
        }
      }

      // Fallback
      resolve({
        title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
        author: 'YouTube Audio',
        duration: 0,
        thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
        videoId,
      });
    });

    proc.on('error', (err) => {
      console.warn('yt-dlp process error for metadata:', err.message);
      resolve({
        title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio Stream',
        author: 'YouTube Audio',
        duration: 0,
        thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
        videoId,
      });
    });
  });
}

export function getYtAudioStream(url: string): { stream: Readable; child: ChildProcess } {
  const videoId = extractVideoId(url);
  const normalizedUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : url;
  const binPath = getBinaryPath();

  if (!fs.existsSync(binPath)) {
    throw new Error(`yt-dlp binary not found at ${binPath}`);
  }

  // Stream best audio quality directly to stdout in WebM/Opus or AAC/M4A format
  const proc = spawn(
    binPath,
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

  return { stream: proc.stdout, child: proc };
}
