import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DISTRICTS, PROFILE } from '../data/portfolio';

export default function Navbar({
  mode,
  activeSection,
  onGoHome,
  onStartDrive,
  onSelectDistrict,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelect = (id) => {
    setDrawerOpen(false);
    onSelectDistrict(id);
  };

  return (
    <>
      <header className={`cyber-navbar ${mode !== 'hero' ? 'is-scrolled' : ''}`}>
        <button
          type="button"
          className="nav-brand"
          onClick={() => {
            setDrawerOpen(false);
            onGoHome();
          }}
          aria-label="Return to Home"
        >
          <span className="nav-brand-mark">VR</span>
          <span className="nav-brand-text">{PROFILE.displayName}</span>
        </button>

        <nav className="nav-links" aria-label="Portfolio sections">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`nav-link-btn ${activeSection === d.id ? 'is-active' : ''}`}
              onClick={() => handleSelect(d.id)}
            >
              {d.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-hamburger"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {drawerOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div className="nav-drawer" role="dialog" aria-label="Navigation Menu">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`nav-drawer-btn ${activeSection === d.id ? 'is-active' : ''}`}
              onClick={() => handleSelect(d.id)}
            >
              <span>{d.label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: d.color }}>
                {d.code}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
