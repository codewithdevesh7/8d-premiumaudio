import { NextRequest, NextResponse } from 'next/server';
import { extractVideoId, getYtAudioStream } from '@/lib/youtube/ytdlp';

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
    const { webStream, mimeType, contentLength } = await getYtAudioStream(url);

    const headers = new Headers();
    headers.set('Content-Type', mimeType || 'audio/mp4');
    headers.set('Accept-Ranges', 'bytes');
    if (contentLength > 0) {
      headers.set('Content-Length', String(contentLength));
    }
    headers.set('Access-Control-Allow-Origin', '*');
    headers.set('Cache-Control', 'public, max-age=3600');
    const ext = mimeType.includes('webm') || mimeType.includes('opus') ? 'webm' : 'mp4';
    headers.set(
      'Content-Disposition',
      `inline; filename="youtube_${videoId || 'audio'}.${ext}"`
    );

    return new NextResponse(webStream, {
      status: 200,
      headers,
    });
  } catch (err: unknown) {
    console.error('Error in YouTube audio stream route:', err);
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
