'use client';

import React from 'react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      id="modal-feedback"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-hidden={!isOpen}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="modal-title">Developer Feedback</div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>
        <p
          style={{
            fontSize: '0.82rem',
            color: 'var(--muted)',
            lineHeight: 1.5,
          }}
        >
          Connect directly with the developer for questions, custom features, or presets:
        </p>
        <div
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--card-border)',
            padding: '12px',
            borderRadius: '10px',
            fontFamily: 'var(--font-mono), monospace',
            fontSize: '0.8rem',
            color: 'var(--red)',
          }}
        >
          Instagram / GitHub: @codewithdevesh
        </div>
        <button
          type="button"
          className="btn-download-hub transition-all duration-300 hover:scale-[1.02]"
          onClick={onClose}
          style={{ marginTop: '6px' }}
        >
          Close Window
        </button>
      </div>
    </div>
  );
}
