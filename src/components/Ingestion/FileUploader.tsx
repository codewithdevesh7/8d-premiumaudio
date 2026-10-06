'use client';

import React, { useRef, useState } from 'react';
import { formatBytes } from '@/lib/utils/formatters';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  fileName: string | null;
  fileSize: number | null;
}

export function FileUploader({
  onFileSelected,
  fileName,
  fileSize,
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
    </div>
  );
}
