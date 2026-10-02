'use client';

import React from 'react';

export function OperationalGuide() {
  return (
    <div className="glass guide-section" id="section-guide">
      <div className="section-title">
        <svg
          fill="none"
          stroke="var(--red)"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        Operational Guide & Spatial Features
      </div>

      <div className="guide-grid">
        <div className="guide-box">
          <div className="guide-box-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
            </svg>
            Headphone Calibration
          </div>
          <p className="guide-box-desc">
            8D audio utilizes <strong>HRTF (Head-Related Transfer Function)</strong> spatial math. You must wear stereo headphones or earbuds for phase cancellation and ear isolation.
          </p>
        </div>

        <div className="guide-box">
          <div className="guide-box-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Magical Beat Detection
          </div>
          <p className="guide-box-desc">
            The <strong>Beat Magic</strong> presets continuously scan sub-bass frequencies (40Hz to 120Hz). Whenever kick transients land, sound bursts outward dynamically.
          </p>
        </div>

        <div className="guide-box">
          <div className="guide-box-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12h8" />
            </svg>
            Interactive 3D Skull
          </div>
          <p className="guide-box-desc">
            Touch or drag the glowing spatial node directly in the canvas to position audio precisely around the skull crown, nose bridge, or occipital lobe.
          </p>
        </div>

        <div className="guide-box">
          <div className="guide-box-title">
            <svg fill="none" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Zero-Distortion Limiter
          </div>
          <p className="guide-box-desc">
            Integrated with -6dB digital headroom attenuation and soft-knee dynamics limiting. Prevents speaker crackling and digital audio clipping completely.
          </p>
        </div>
      </div>
    </div>
  );
}
