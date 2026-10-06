'use client';

import React, { useMemo } from 'react';
import { PRESETS } from '@/constants/presets';
import { Preset, PresetCategory } from '@/types/audio';

interface PresetGridProps {
  activePreset: Preset;
  activeCategory: PresetCategory;
  onSelectPreset: (preset: Preset) => void;
}

export const PresetGrid = React.memo(function PresetGrid({
  activePreset,
  activeCategory,
  onSelectPreset,
}: PresetGridProps) {
  const filteredPresets = useMemo(() => {
    return activeCategory === 'ALL'
      ? PRESETS
      : PRESETS.filter((p) => p.cat === activeCategory);
  }, [activeCategory]);

  return (
    <div className="matrix-grid transition-all duration-300 ease-out" id="preset-container">
      {filteredPresets.map((preset) => {
        const isActive = activePreset.id === preset.id;
        return (
          <div
            key={preset.id}
            className={`preset-pill group transition-all duration-250 ease-out cursor-pointer select-none active:scale-[0.98] ${
              isActive
                ? 'active shadow-[0_0_20px_rgba(239,68,68,0.3)] border-red-500/80 scale-[1.01]'
                : 'hover:border-red-500/40 hover:-translate-y-0.5 hover:bg-red-950/20'
            }`}
            onClick={() => onSelectPreset(preset)}
            role="button"
            tabIndex={0}
          >
            <div className="pill-header flex items-center justify-between gap-1.5">
              <span className="pill-title group-hover:text-red-100 transition-colors duration-200">
                {preset.name}
              </span>
              <span
                className={`pill-badge transition-all duration-200 ${
                  isActive
                    ? 'bg-red-500/30 text-white shadow-[0_0_8px_rgba(239,68,68,0.5)]'
                    : 'group-hover:bg-red-500/20 group-hover:text-red-300'
                }`}
              >
                {preset.cat}
              </span>
            </div>
            <p className="pill-desc group-hover:text-zinc-300 transition-colors duration-200">
              {preset.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
});
