'use client';

import React, { useRef, useState } from 'react';
import { formatBytes } from '@/lib/utils/formatters';

export interface DemoTrack {
  id: string;
  title: string;
  author: string;
  url: string;
  genre: string;
  icon: string;
}

export const DEMO_TRACKS: DemoTrack[] = [
  {
    id: 'demo-techno',
    title: 'Techno Bass Odyssey',
    author: 'Electro Lab',
    url: '/audio/sample-techno.mp3',
    genre: 'Techno / 128 BPM',
    icon: '⚡',
  },
  {
    id: 'demo-ambient',
    title: 'Ambient Chill Space',
    author: 'Cosmic Audio',
    url: '/audio/sample-ambient.mp3',
    genre: 'Lo-Fi Chill / Atmos',
    icon: '🌌',
  },
  {
    id: 'demo-electro',
    title: 'Electro Wave Beats',
    author: 'Synth Wave',
    url: '/audio/sample-electronic.ogg',
    genre: 'Synthwave / EDM',
    icon: '🔥',
  },
];

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  onSelectDemoTrack: (demo: DemoTrack) => void;
  fileName: string | null;
  fileSize: number | null;
  isLoadingDemo?: boolean;
}

export function FileUploader({
  onFileSelected,
  onSelectDemoTrack,
  fileName,
  fileSize,
  isLoadingDemo = false,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      onFileSelected(file);
    }
  };

  return (
    <div className="glass input-panel transition-all duration-300" id="panel-file">
      {/* Drag & Drop Audio Upload Area */}
      <div
        className={`dropzone group transition-all duration-300 ease-out ${
          isDragOver
            ? 'border-red-500 bg-red-950/30 scale-[1.01] shadow-[0_0_25px_rgba(239,68,68,0.25)]'
            : 'hover:border-red-500/80 hover:bg-red-950/15 hover:shadow-[0_4px_20px_rgba(220,38,38,0.15)] active:scale-[0.99]'
        }`}
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
      >
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.6"
          className="transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-translate-y-1"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
          />
        </svg>
        <div className="flex flex-col gap-1 items-center">
          <div
            className="dropzone-title transition-colors duration-200 group-hover:text-white"
            id="file-title"
          >
            {fileName && fileSize
              ? `${fileName} (${formatBytes(fileSize)})`
              : 'Drop or Browse Master Audio Track'}
          </div>
          <div className="dropzone-sub transition-colors duration-200 group-hover:text-zinc-300">
            MP3, WAV, FLAC, M4A, OGG, AAC • Auto-Peak Limiting with -6dB Headroom
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          id="file-input"
          accept="audio/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </div>

      {/* Quick 1-Click Demo Tracks Hub */}
      <div className="mt-3.5 pt-3 border-t border-red-500/15">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
              />
            </svg>
            Instant Studio Demos (1-Click Test)
          </span>
          <span className="text-[10px] text-red-400 font-mono">No upload needed</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {DEMO_TRACKS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              disabled={isLoadingDemo}
              onClick={() => onSelectDemoTrack(demo)}
              className="group/demo flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-red-500/20 hover:border-red-500/70 hover:bg-red-950/25 transition-all duration-200 text-left active:scale-[0.98] disabled:opacity-50"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base group-hover/demo:scale-110 transition-transform">
                  {demo.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate group-hover/demo:text-red-200">
                    {demo.title}
                  </div>
                  <div className="text-[10px] text-zinc-400 font-mono truncate">
                    {demo.genre}
                  </div>
                </div>
              </div>
              <svg
                className="w-4 h-4 text-red-400 opacity-60 group-hover/demo:opacity-100 group-hover/demo:translate-x-0.5 transition-all flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
