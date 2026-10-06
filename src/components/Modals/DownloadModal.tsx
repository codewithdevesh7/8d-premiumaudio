'use client';

import React from 'react';
import { ExportFormat } from '@/types/audio';
import { AdSlot } from '@/components/Ads/AdSlot';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (format: ExportFormat) => void;
  onDownloadOriginal: () => void;
}

export function DownloadModal({
  isOpen,
  onClose,
  onExport,
  onDownloadOriginal,
}: DownloadModalProps) {
  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      id="download-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-hidden={!isOpen}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="modal-title">Select Audio Master</div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <button
          type="button"
          className="format-btn group"
          onClick={() => onExport('mp3-128')}
        >
          <span className="format-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 18V5l12-2v13M9 9l12-2" />
            </svg>
            8D MP3 (Compact)
          </span>
          <span className="format-meta group-hover:text-white transition-colors">
            128 kbps • ~3 MB (Fast)
          </span>
        </button>

        <button
          type="button"
          className="format-btn group"
          onClick={() => onExport('mp3-320')}
        >
          <span className="format-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 18V5l12-2v13M9 9l12-2" />
            </svg>
            8D MP3 (Studio HD)
          </span>
          <span className="format-meta group-hover:text-red-400 transition-colors">
            320 kbps Audiophile
          </span>
        </button>

        <button
          type="button"
          className="format-btn group"
          onClick={() => onExport('wav')}
        >
          <span className="format-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
            </svg>
            8D Lossless WAV
          </span>
          <span className="format-meta group-hover:text-white transition-colors">
            Uncompressed Linear PCM
          </span>
        </button>

        <div
          style={{
            height: '1px',
            background: 'rgba(255,255,255,0.08)',
            margin: '2px 0',
          }}
        />

        <button
          type="button"
          className="format-btn btn-orig-source group"
          id="btn-download-original"
          onClick={onDownloadOriginal}
        >
          <span className="format-title">
            <svg
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            Original Source
          </span>
          <span className="format-meta group-hover:text-sky-300 transition-colors" style={{ color: '#38bdf8' }}>
            Unmodified Track
          </span>
        </button>

        {/* Ad Monetization Slot inside Download Modal */}
        <div className="mt-2 pt-2 border-t border-red-500/10">
          <AdSlot placement="modal-ad" />
        </div>
      </div>
    </div>
  );
}
