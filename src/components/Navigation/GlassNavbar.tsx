'use client';

import React, { useState } from 'react';

interface GlassNavbarProps {
  onOpenUpdates: () => void;
  onOpenFeedback: () => void;
}

export function GlassNavbar({ onOpenUpdates, onOpenFeedback }: GlassNavbarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const toggleDrawer = () => {
    setIsDrawerOpen((prev) => !prev);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  const scrollToSection = (id: string) => {
    closeDrawer();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <nav className="glass-nav transition-all duration-300 hover:border-red-500/35">
        <div className="nav-brand group cursor-default">
          <span className="nav-brand-title transition-all duration-300 group-hover:brightness-110">
            8D Premium Audio
          </span>
          <span className="nav-brand-sub transition-colors">
            {' '}by <strong className="transition-colors group-hover:text-red-400">codewithdevesh</strong>
          </span>
        </div>

        {/* 3-Line Hamburger Trigger */}
        <button
          className={`hamburger-btn active:scale-95 transition-all duration-300 ${
            isDrawerOpen ? 'active border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]' : ''
          }`}
          id="hamburger-toggle"
          aria-label="Toggle Navigation"
          onClick={toggleDrawer}
        >
          <span className="hamburger-line line-1" />
          <span className="hamburger-line line-2" />
          <span className="hamburger-line line-3" />
        </button>

        {/* Glass Dropdown Drawer */}
        <div className={`nav-drawer ${isDrawerOpen ? 'open' : ''}`} id="nav-drawer">
          <button
            className="nav-drawer-item group/item"
            id="nav-btn-explore"
            onClick={() => scrollToSection('section-presets')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="group-hover/item:scale-110 transition-transform duration-200"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            Explore Presets
          </button>
          <button
            className="nav-drawer-item group/item"
            id="nav-btn-guide"
            onClick={() => scrollToSection('section-guide')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="group-hover/item:scale-110 transition-transform duration-200"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            User Guide
          </button>
          <button
            className="nav-drawer-item group/item"
            id="nav-btn-updates"
            onClick={() => {
              closeDrawer();
              onOpenUpdates();
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="group-hover/item:scale-110 transition-transform duration-200"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            Release Notes
          </button>
          <button
            className="nav-drawer-item group/item"
            id="nav-btn-feedback"
            onClick={() => {
              closeDrawer();
              onOpenFeedback();
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="group-hover/item:scale-110 transition-transform duration-200"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            Feedback & Support
          </button>
        </div>
      </nav>
      <div
        className={`nav-drawer-backdrop ${isDrawerOpen ? 'open' : ''}`}
        id="nav-drawer-backdrop"
        onClick={closeDrawer}
      />
    </>
  );
}
