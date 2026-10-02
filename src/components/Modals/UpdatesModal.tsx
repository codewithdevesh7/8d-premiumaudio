'use client';

import React from 'react';

interface UpdatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpdatesModal({ isOpen, onClose }: UpdatesModalProps) {
  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      id="modal-updates"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-hidden={!isOpen}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div className="modal-title">Release Changelog (v11.0)</div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>
        <div
          style={{
            fontSize: '0.8rem',
            color: 'var(--muted)',
            lineHeight: 1.6,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <p>
            <strong style={{ color: '#fff' }}>• Tailwind CSS Animations:</strong> High performance keyframe animations, audio equalizer wavebars, smooth shimmer loaders, and micro-interactions.
          </p>
          <p>
            <strong style={{ color: '#fff' }}>• Water Ripple UI:</strong> Dynamic fluid canvas layer reacting to touches and mouse movement across all glass panels.
          </p>
          <p>
            <strong style={{ color: '#fff' }}>• SVG Vector System:</strong> Minimalist stroke vector icons throughout the interface.
          </p>
          <p>
            <strong style={{ color: '#fff' }}>• Fixed Stacking Context:</strong> Elevated navigation z-index (<code>z-index: 9999</code>) preventing canvas underlap issues.
          </p>
          <p>
            <strong style={{ color: '#fff' }}>• Full Mobile Responsiveness:</strong> Text wrapping guards preventing overlapping elements across small screens.
          </p>
        </div>
      </div>
    </div>
  );
}
