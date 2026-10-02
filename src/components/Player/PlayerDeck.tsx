'use client';

import React from 'react';
import { formatTime } from '@/lib/utils/formatters';

interface PlayerDeckProps {
  trackTitle: string;
  trackStatus: string;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isReady: boolean;
  onPlayPause: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  onSeek: (value: number) => void;
  onOpenDownloadModal: () => void;
}

export function PlayerDeck({
  trackTitle,
  trackStatus,
  currentTime,
  duration,
  isPlaying,
  isReady,
  onPlayPause,
  onSkipBack,
  onSkipForward,
  onSeek,
  onOpenDownloadModal,
}: PlayerDeckProps) {
  const seekPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="glass player-deck">
      <div className="player-track-info">
        <div className="relative flex items-center justify-center">
          <div
            className={`track-vinyl ${isPlaying ? 'spinning' : ''}`}
            id="vinyl-art"
          />
          {isPlaying && (
            <div className="absolute -inset-1 rounded-full border border-red-500/30 animate-ping pointer-events-none opacity-40" />
          )}
        </div>

        <div className="track-details">
          <div className="flex items-center gap-2">
            <div className="track-title" id="display-title">
              {trackTitle}
            </div>
            {isPlaying && (
              <div className="flex items-end h-4 gap-0.5" title="Playing 8D Spatial Audio">
                <span className="sound-wave-bar h-2 animate-[soundWave_1.1s_ease-in-out_infinite_0.1s]" />
                <span className="sound-wave-bar h-4 animate-[soundWave_1.1s_ease-in-out_infinite_0.3s]" />
                <span className="sound-wave-bar h-3 animate-[soundWave_1.1s_ease-in-out_infinite_0.5s]" />
                <span className="sound-wave-bar h-1 animate-[soundWave_1.1s_ease-in-out_infinite_0.2s]" />
              </div>
            )}
          </div>
          <div className="track-status" id="display-status">
            {trackStatus}
          </div>
        </div>
      </div>

      {/* Scrubber Seek Bar */}
      <div className="scrub-container">
        <input
          type="range"
          className="scrub-slider"
          id="seek-slider"
          min="0"
          max="100"
          value={isNaN(seekPercentage) ? 0 : seekPercentage}
          step="0.1"
          disabled={!isReady}
          onChange={(e) => {
            const pct = parseFloat(e.target.value);
            const targetTime = (pct / 100) * duration;
            onSeek(targetTime);
          }}
        />
        <div className="scrub-time">
          <span id="time-current">{formatTime(currentTime)}</span>
          <span id="time-total">{formatTime(duration)}</span>
        </div>
      </div>

      {/* 3 Core Media Controls */}
      <div className="controls-trio">
        <button
          type="button"
          className="ctrl-btn"
          id="btn-back10"
          title="Skip -10s"
          disabled={!isReady}
          onClick={onSkipBack}
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z"
            />
          </svg>
        </button>

        <button
          type="button"
          className="ctrl-btn btn-play-pause"
          id="btn-play-pause"
          title={isPlaying ? 'Pause' : 'Play'}
          disabled={!isReady}
          onClick={onPlayPause}
        >
          {isPlaying ? (
            <svg
              width="22"
              height="22"
              fill="currentColor"
              id="play-icon"
              viewBox="0 0 24 24"
            >
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg
              width="22"
              height="22"
              fill="currentColor"
              id="play-icon"
              viewBox="0 0 24 24"
            >
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          )}
        </button>

        <button
          type="button"
          className="ctrl-btn"
          id="btn-forw10"
          title="Skip +10s"
          disabled={!isReady}
          onClick={onSkipForward}
        >
          <svg
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z"
            />
          </svg>
        </button>
      </div>

      {/* Main Download Trigger */}
      <div className="download-trigger-row">
        <button
          type="button"
          className="btn-download-hub"
          id="btn-open-download-modal"
          disabled={!isReady}
          onClick={onOpenDownloadModal}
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
          Download Audio Master (Select Format)
        </button>
      </div>
    </div>
  );
}
