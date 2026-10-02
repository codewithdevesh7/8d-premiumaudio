'use client';

import React, { useState } from 'react';

interface YouTubeInputProps {
  onFetchStream: (url: string) => Promise<void>;
  isLoading: boolean;
}

export function YouTubeInput({ onFetchStream, isLoading }: YouTubeInputProps) {
  const [url, setUrl] = useState('');

  const handlePaste = async () => {
    try {
      if (navigator.clipboard) {
        const text = await navigator.clipboard.readText();
        if (text && text.includes('youtu')) {
          setUrl(text.trim());
          onFetchStream(text.trim());
        } else if (text) {
          setUrl(text.trim());
        }
      }
    } catch {
      // Clipboard permissions denied
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      alert('Please enter a valid YouTube URL!');
      return;
    }
    onFetchStream(url.trim());
  };

  const sampleTracks = [
    { title: '⚡ Techno Bass Odyssey (Demo)', url: '/audio/sample-techno.mp3' },
    { title: '🌌 Ambient Chill (Demo)', url: '/audio/sample-ambient.mp3' },
    { title: '🔥 Electro Beats (Demo)', url: '/audio/sample-electronic.ogg' },
    { title: '🎵 Never Gonna Give You Up', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    { title: '🚀 Sky High (Elektronomia)', url: 'https://www.youtube.com/watch?v=TW9d8vYrVFQ' },
    { title: '🎧 Back From The Dead (Desmeon)', url: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk' },
  ];

  return (
    <div className="glass input-panel transition-all duration-300" id="panel-yt">
      <form className="yt-box flex flex-wrap gap-2.5" onSubmit={handleSubmit}>
        <div className="relative flex-1 min-w-[260px]">
          <input
            type="text"
            id="yt-url-input"
            className="yt-input w-full pr-16"
            placeholder="Paste YouTube URL (e.g., https://www.youtube.com/watch?v=...)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isLoading}
          />
          {url ? (
            <button
              type="button"
              onClick={() => setUrl('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors text-sm px-1.5 py-0.5"
              title="Clear"
            >
              &times;
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePaste}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-red-400 hover:text-red-300 bg-red-950/40 hover:bg-red-950/70 border border-red-500/30 px-2 py-1 rounded-full transition-all duration-200"
              title="Paste from clipboard"
            >
              PASTE
            </button>
          )}
        </div>

        <button
          type="submit"
          className={`source-toggle-btn active transition-all duration-300 ${
            isLoading ? 'opacity-80 cursor-wait' : 'hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]'
          }`}
          id="yt-fetch-btn"
          style={{ flex: '0 0 170px' }}
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <span className="spinner" />
              <span className="animate-pulse">Loading 8D...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <svg fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4 text-red-400">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              <span id="yt-btn-text">Load Stream</span>
            </div>
          )}
        </button>
      </form>

      {/* Quick Sample Tracks */}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-red-500/10 text-xs text-zinc-400 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-zinc-500 font-semibold whitespace-nowrap text-[0.7rem] uppercase tracking-wider">
          Try Samples:
        </span>
        {sampleTracks.map((sample) => (
          <button
            key={sample.title}
            type="button"
            className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-red-500/20 hover:text-red-200 border border-red-500/20 text-xs whitespace-nowrap transition-all duration-200 active:scale-95"
            onClick={() => {
              setUrl(sample.url);
              onFetchStream(sample.url);
            }}
            disabled={isLoading}
          >
            {sample.title}
          </button>
        ))}
      </div>
    </div>
  );
}
