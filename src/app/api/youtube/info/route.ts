import { NextRequest, NextResponse } from 'next/server';
import { extractVideoId, getYtVideoInfo } from '@/lib/youtube/ytdlp';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      { error: 'Missing YouTube url parameter' },
      { status: 400 }
    );
  }

  const videoId = extractVideoId(url);
  if (!videoId && !url.includes('youtu')) {
    return NextResponse.json(
      { error: 'Invalid YouTube URL or Video ID not found' },
      { status: 400 }
    );
  }

  try {
    // 1. Fast attempt with oEmbed first for instantaneous response
    if (videoId) {
      try {
        const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
        const oembedRes = await fetch(oembedUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
          signal: AbortSignal.timeout(2500),
        });

        if (oembedRes.ok) {
          const data = await oembedRes.json();
          return NextResponse.json({
            success: true,
            videoId,
            title: data.title || `YouTube Audio (${videoId})`,
            author: data.author_name || 'YouTube Creator',
            thumbnail:
              data.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          });
        }
      } catch {
        // Fallback to yt-dlp metadata
      }
    }

    // 2. yt-dlp metadata extractor
    const info = await getYtVideoInfo(url);
    return NextResponse.json({
      success: true,
      videoId: info.videoId,
      title: info.title,
      author: info.author,
      duration: info.duration,
      thumbnail: info.thumbnail,
    });
  } catch (err) {
    console.error('YouTube info fetch error:', err);
    return NextResponse.json({
      success: true,
      videoId: videoId || '',
      title: videoId ? `YouTube Audio (${videoId})` : 'YouTube Audio',
      author: 'YouTube',
      thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '',
    });
  }
}
