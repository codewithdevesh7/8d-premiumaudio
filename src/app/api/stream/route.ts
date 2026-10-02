import { NextRequest, NextResponse } from 'next/server';
import { extractVideoId, getYtAudioStream } from '@/lib/youtube/ytdlp';
import { Readable } from 'stream';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60; // Allow sufficient time for stream extraction

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      { error: 'Missing YouTube URL parameter' },
      { status: 400 }
    );
  }

  const videoId = extractVideoId(url);
  if (!videoId && !url.includes('youtu')) {
    return NextResponse.json(
      { error: 'Invalid YouTube URL' },
      { status: 400 }
    );
  }

  try {
    const { stream, child } = await getYtAudioStream(url);

    // Track stream errors and cleanup
    let hasSentHeaders = false;

    // Convert Node Readable to Web ReadableStream
    const webStream = Readable.toWeb(stream) as ReadableStream<Uint8Array>;

    const headers = new Headers();
    headers.set('Content-Type', 'audio/webm');
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cache-Control', 'public, max-age=3600');
    headers.set(
      'Content-Disposition',
      `inline; filename="youtube_${videoId || 'audio'}.webm"`
    );

    // Handle client disconnect to avoid orphan child processes
    request.signal.addEventListener('abort', () => {
      try {
        if (child && !child.killed) {
          child.kill('SIGTERM');
        }
      } catch {}
    });

    if (child) {
      child.on('error', (err) => {
        console.error('yt-dlp child process stream error:', err);
        if (!hasSentHeaders) {
          try {
            child.kill();
          } catch {}
        }
      });
    }

    hasSentHeaders = true;

    return new NextResponse(webStream, {
      status: 200,
      headers,
    });
  } catch (err: unknown) {
    console.error('Error starting audio stream with yt-dlp:', err);
    const msg = err instanceof Error ? err.message : 'Unknown stream error';
    return NextResponse.json(
      {
        error: 'Failed to extract audio stream from YouTube video.',
        details: msg,
      },
      { status: 500 }
    );
  }
}
