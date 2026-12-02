import React from 'react';
import { UtensilsCrossed, CalendarCheck, Sun, Moon, Sparkles } from 'lucide-react';

const NAV_TABS = [
  { id: 'hero', label: 'Home' },
  { id: 'story', label: 'Our Story' },
  { id: 'gallery', label: '3D Gallery' },
  { id: 'menu', label: 'Menu' },
  { id: 'contact', label: 'Contact' },
];

const THEMES = [
  { id: 'bistro', label: 'Bistro', icon: Sun },
  { id: 'sky', label: 'Studio', icon: Sparkles },
  { id: 'midnight', label: 'Night', icon: Moon },
];

export default function Navbar({
  activeSection,
  scrolled,
  onNavigate,
  onOpenReserve,
  theme,
  onCycleTheme,
}) {
  const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[0];
  const ThemeIcon = currentTheme.icon;

  return (
    <header className={`top-navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <button
        type="button"
        className="brand-pill"
        onClick={() => onNavigate('hero')}
        aria-label="Aurelia Bistro Home"
      >
        <UtensilsCrossed size={18} strokeWidth={2.4} />
        <span>AURELIA</span>
      </button>

      <nav className="nav-pill-group" aria-label="Primary Navigation">
        {NAV_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-tab ${activeSection === tab.id ? 'active' : ''}`}
            onClick={() => onNavigate(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        <button
          type="button"
          className="theme-pill-btn"
          onClick={onCycleTheme}
          title="Switch preview theme for client presentation"
        >
          <ThemeIcon size={14} />
          <span>{currentTheme.label}</span>
        </button>

        <button type="button" className="reserve-pill" onClick={onOpenReserve}>
          <CalendarCheck size={16} />
          <span>Reserve</span>
        </button>
      </div>
    </header>
  );
}
