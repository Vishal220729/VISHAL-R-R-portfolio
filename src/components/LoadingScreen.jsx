import React, { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

const MILESTONES = [
  { id: 'city', label: 'BOULEVARD', at: 18 },
  { id: 'car', label: 'FORTUNER 3D', at: 46 },
  { id: 'trails', label: '15 TRAILS', at: 72 },
  { id: 'gpu', label: 'GPU SHADERS', at: 90 },
];

export default function LoadingScreen({ sceneReady, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress((prev) => {
        if (sceneReady) {
          return Math.min(100, prev + 8);
        }
        // Hold smoothly at 88% while GPU shaders compile & warmup frames finish
        const cap = elapsed > 25000 ? 100 : 88;
        return Math.min(cap, prev + Math.max(1.2, (cap - prev) * 0.08));
      });
    }, 70);

    return () => clearInterval(interval);
  }, [sceneReady]);

  useEffect(() => {
    if (progress >= 100) {
      const settle = setTimeout(() => setExiting(true), 280);
      return () => clearTimeout(settle);
    }
  }, [progress]);

  useEffect(() => {
    if (exiting) {
      const t = setTimeout(() => {
        onComplete?.();
      }, 480);
      return () => clearTimeout(t);
    }
  }, [exiting, onComplete]);

  const pct = Math.round(progress);
  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - pct / 100);

  const statusText =
    progress < 30
      ? 'PREPARING GRAND BOULEVARD...'
      : progress < 62
      ? 'LOADING TOYOTA FORTUNER 3D...'
      : progress < 86
      ? 'COMPILING GPU SHADERS...'
      : progress < 99
      ? 'WARMING UP 60 FPS INTRO...'
      : 'ENGINE READY — IGNITION!';

  return (
    <div
      className={`loading-screen ${exiting ? 'is-exiting' : ''}`}
      aria-label="Loading portfolio"
    >
      {/* Atmospheric garage horizon lighting + moving perspective highway floor */}
      <div className="loading-spotlights" aria-hidden="true" />
      <div className="loading-horizon-line" aria-hidden="true" />
      <div className="loading-road-wrap" aria-hidden="true">
        <div className="loading-road-plane" />
        <div className="loading-road-dashes" />
      </div>

      {/* Subtle AAA game corner telemetry stamps */}
      <div className="loading-corner is-tl">
        <span className="loading-dot" />
        <span>SYSTEM BOOT</span>
      </div>
      <div className="loading-corner is-tr">ERODE, IN · B.E. CSE</div>
      <div className="loading-corner is-bl">6 LANDMARKS · 15 OFF-ROAD MAPS</div>
      <div className="loading-corner is-br">3D DRIVE · COCKPIT · 360°</div>

      {/* Centerpiece open cinematic launch hero */}
      <div className="loading-content">
        <div className="loading-gauge">
          <div className="loading-gauge-halo" />
          <svg viewBox="0 0 128 128" className="loading-gauge-svg" aria-hidden="true">
            <defs>
              <linearGradient id="vrLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
            <circle cx="64" cy="64" r={ringR} className="loading-gauge-track" />
            <circle
              cx="64"
              cy="64"
              r={ringR}
              className="loading-gauge-arc"
              stroke="url(#vrLoaderGrad)"
              strokeDasharray={ringC}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <div className="loading-avatar-core">
            {PROFILE.photo ? (
              <img src={PROFILE.photo} alt={PROFILE.name} />
            ) : (
              <span>VR</span>
            )}
          </div>
        </div>

        <div className="loading-eyebrow">
          <span>INTERACTIVE 3D DRIVE PORTFOLIO</span>
        </div>

        <h1 className="loading-title">{PROFILE.displayName}</h1>
        <p className="loading-subtitle">FULL STACK DEVELOPER × IoT ENTHUSIAST</p>

        <div className="loading-telemetry">
          <div className="loading-pct-row">
            <span className="loading-status">{statusText}</span>
            <strong className="loading-pct">{String(pct).padStart(3, '0')}%</strong>
          </div>
          <div className="loading-bar-track">
            <div className="loading-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="loading-milestones">
          {MILESTONES.map((m) => {
            const done = pct >= m.at;
            return (
              <span key={m.id} className={`loading-chip ${done ? 'is-ready' : ''}`}>
                <i />
                {m.label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
