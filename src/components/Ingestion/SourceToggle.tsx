'use client';

import React from 'react';

export type SourceMode = 'file' | 'youtube';

interface SourceToggleProps {
  mode: SourceMode;
  onModeChange: (mode: SourceMode) => void;
}

export function SourceToggle({ mode, onModeChange }: SourceToggleProps) {
  return (
    <div className="source-toggle-wrap">
      <button
        type="button"
        className={`source-toggle-btn ${mode === 'file' ? 'active' : ''}`}
        id="toggle-file-btn"
        onClick={() => onModeChange('file')}
      >
        <svg
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
          />
        </svg>
        Upload Audio
      </button>

      <button
        type="button"
        className={`source-toggle-btn ${mode === 'youtube' ? 'active' : ''}`}
        id="toggle-yt-btn"
        onClick={() => onModeChange('youtube')}
      >
        <svg
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        YouTube Link
      </button>
    </div>
  );
}
