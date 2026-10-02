'use client';

import React from 'react';
import { CATEGORIES } from '@/constants/presets';
import { PresetCategory } from '@/types/audio';

interface CategoryFilterProps {
  activeCategory: PresetCategory;
  onSelectCategory: (category: PresetCategory) => void;
}

export function CategoryFilter({
  activeCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'all':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
          </svg>
        );
      case 'magic':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        );
      case 'party':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        );
      case 'sad':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
        );
      case 'joy':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        );
      case 'chill':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
          </svg>
        );
      case 'astral':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12a14 14 0 0 0 20 0" />
          </svg>
        );
      case 'asmr':
        return (
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
            <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="category-filter" id="cat-filter">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          className={`cat-btn ${activeCategory === cat.id ? 'active' : ''}`}
          data-cat={cat.id}
          onClick={() => onSelectCategory(cat.id)}
        >
          {renderIcon(cat.icon)}
          {cat.name} ({cat.count})
        </button>
      ))}
    </div>
  );
}
