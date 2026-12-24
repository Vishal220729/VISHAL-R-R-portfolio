import React, { useEffect, useRef, useState } from 'react';
import { game, startLevel, exitGame, LEVELS } from '../game/parking';

const btn = { font: 'inherit', color: '#fff', background: '#2563eb', border: 0, borderRadius: 8, padding: '9px 14px', margin: 4, cursor: 'pointer' };
const read = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem('parking-stars'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function ParkingUI() {
  const [, redraw] = useState(0);
  const [stars, setStars] = useState(read);
  const [closed, setClosed] = useState(false);
  const lastSigRef = useRef('');
  useEffect(() => {
    const t = setInterval(() => {
      const sig = `${game.level}|${game.status}|${game.hits}|${Math.ceil(game.time)}|${game.atPad}`;
      if (sig !== lastSigRef.current) {
        lastSigRef.current = sig;
        redraw((n) => n + 1);
      }
    }, 150);
    return () => clearInterval(t);
  }, []);
  const { level, status, hits, time, atPad } = game;
  useEffect(() => {
    if (!atPad) setClosed(false);
  }, [atPad]);
  const earned = level === null ? 0 : Math.max(1, 3 - hits - (time < LEVELS[level].time * 0.3 ? 1 : 0));
  useEffect(() => {
    if (status !== 'won') return;
    setStars((old) => {
      const next = [...old];
      next[level] = Math.max(next[level] || 0, earned);
      try { localStorage.setItem('parking-stars', JSON.stringify(next)); } catch { /* storage blocked */ }
      return next;
    });
  }, [status, level, earned]);
  const b = (label, fn) => <button type="button" style={btn} onClick={(e) => { e.currentTarget.blur(); fn(); }}>{label}</button>;

  if (level === null) {
    if (!atPad || closed) return null;
    return (
      <div className="parking-hud-box is-menu">
        <div>Parking game: choose a level</div>
        {LEVELS.map((l, i) => (
          <button key={l.name} type="button" disabled={i > 0 && !stars[i - 1]} style={{ ...btn, display: 'block', width: '100%', opacity: i > 0 && !stars[i - 1] ? 0.4 : 1 }} onClick={() => startLevel(i)}>
            {i + 1}. {l.name} {'★'.repeat(stars[i] || 0)}{i > 0 && !stars[i - 1] ? ' (locked)' : ''}
          </button>
        ))}
        {b('Not now', () => setClosed(true))}
      </div>
    );
  }
  return (
    <div className="parking-hud-box is-active">
      <div>Level {level + 1}: {LEVELS[level].name} | {Math.ceil(time)}s | Hits {hits}/3</div>
      {status === 'play' && <small>Get fully inside the yellow box and stop for 1 second{LEVELS[level].head === Math.PI ? ', nose facing out' : ''}.</small>}
      {status === 'won' && <div>Parked! {'★'.repeat(earned)}</div>}
      {status === 'lost' && <div>{hits >= 3 ? 'Too many hits.' : 'Time up.'}</div>}
      <div>
        {status === 'won' && level + 1 < LEVELS.length && b('Next level', () => startLevel(level + 1))}
        {b('Restart', () => startLevel(level))}
        {b('Top view', () => { game.top = !game.top; })}
        {b('Exit', () => { exitGame(); setClosed(true); })}
      </div>
    </div>
  );
}
