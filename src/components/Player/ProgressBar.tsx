'use client';

import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  visible: boolean;
  statusLine: string;
}

export function ProgressBar({ progress, visible, statusLine }: ProgressBarProps) {
  return (
    <div className="flex flex-col gap-1 w-full transition-all duration-300">
      {visible && (
        <div className="progress-bar-wrap animate-fade-in" id="prog-wrap">
          <div
            className="progress-bar-fill transition-all duration-200 ease-out"
            id="prog-bar"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      )}
      <div id="status-line" className="transition-all duration-200">
        {statusLine}
      </div>
    </div>
  );
}
