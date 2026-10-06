'use client';

import React, { useEffect, useRef } from 'react';

export type AdPlacement = 'top-banner' | 'in-content' | 'modal-ad' | 'footer-banner';

interface AdSlotProps {
  placement: AdPlacement;
  slotId?: string;
  className?: string;
}

const PLACEMENT_CONFIGS: Record<
  AdPlacement,
  { label: string; minHeight: number; maxWidth: string; defaultSlotId: string }
> = {
  'top-banner': {
    label: 'Sponsored • Top Leaderboard',
    minHeight: 90,
    maxWidth: '728px',
    defaultSlotId: '1234567890',
  },
  'in-content': {
    label: 'Advertisement • Studio Partner',
    minHeight: 100,
    maxWidth: '100%',
    defaultSlotId: '2345678901',
  },
  'modal-ad': {
    label: 'Sponsored • Audio Cloud Processing',
    minHeight: 90,
    maxWidth: '100%',
    defaultSlotId: '3456789012',
  },
  'footer-banner': {
    label: 'Advertisement',
    minHeight: 90,
    maxWidth: '728px',
    defaultSlotId: '4567890123',
  },
};

export function AdSlot({ placement, slotId, className = '' }: AdSlotProps) {
  const adContainerRef = useRef<HTMLDivElement | null>(null);
  const isLoadedRef = useRef(false);

  const clientAdSenseId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
  const config = PLACEMENT_CONFIGS[placement];
  const activeSlot = slotId || config.defaultSlotId;

  useEffect(() => {
    if (!clientAdSenseId) return;

    try {
      if (typeof window !== 'undefined' && !isLoadedRef.current) {
        // @ts-expect-error - adsbygoogle is loaded externally
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isLoadedRef.current = true;
      }
    } catch {
      // Catch adblocker or script loading block without throwing
    }
  }, [clientAdSenseId]);

  return (
    <div
      ref={adContainerRef}
      className={`ad-slot-wrapper glass ${className}`}
      style={{
        maxWidth: config.maxWidth,
        margin: '0 auto',
        width: '100%',
        minHeight: `${config.minHeight}px`,
      }}
      data-ad-placement={placement}
    >
      <div className="ad-label-bar">
        <span className="ad-label-badge">{config.label}</span>
      </div>

      {clientAdSenseId ? (
        <ins
          className="adsbygoogle"
          style={{
            display: 'block',
            textAlign: 'center',
            width: '100%',
            minHeight: `${config.minHeight - 24}px`,
          }}
          data-ad-client={clientAdSenseId}
          data-ad-slot={activeSlot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="ad-placeholder-content">
          <div className="flex items-center gap-2 text-zinc-400 text-xs">
            <svg
              className="w-3.5 h-3.5 text-red-500/70"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span className="font-mono text-[11px] tracking-wide text-zinc-300">
              8D Spatial Engine Pro • High Dynamic Audio
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono">
            AdSense Ready [Slot: {placement}]
          </span>
        </div>
      )}
    </div>
  );
}
