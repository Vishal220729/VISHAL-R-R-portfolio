import React, { useEffect, useRef, useState } from 'react';
import { DISTRICTS } from '../data/portfolio';

const btn = { font: 'inherit', color: '#fff', background: '#ffffff18', border: 0, borderRadius: 6, padding: '6px 10px', cursor: 'pointer' };

/** Synth engine note + horn (H), and a tracker of visited apartments. */
export default function DriveExtras({ kmh, visited }) {
  const [on, setOn] = useState(false);
  const audio = useRef(null);

  useEffect(() => {
    if (!on) return undefined;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return undefined;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 45;
    filter.frequency.value = 320;
    gain.gain.value = 0.05;
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start();
    audio.current = { ctx, osc, filter };
    return () => { audio.current = null; ctx.close().catch(() => {}); };
  }, [on]);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const speed = Math.abs(kmh);
    const rev = speed < 1 ? 0 : (speed % 32) / 32;
    a.osc.frequency.setTargetAtTime(45 + speed * 0.5 + rev * 35, a.ctx.currentTime, 0.08);
    a.filter.frequency.setTargetAtTime(320 + speed * 6, a.ctx.currentTime, 0.1);
  }, [kmh, on]);

  const horn = () => {
    const ctx = audio.current?.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    [400, 500].forEach((f) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = f;
      g.gain.value = 0.04;
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.45);
    });
  };

  useEffect(() => {
    const onKey = (e) => { if (e.code === 'KeyH' && !e.repeat) horn(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="drive-extras-chip">
      <span>{visited.length === DISTRICTS.length ? 'All places explored!' : `Explored ${visited.length}/${DISTRICTS.length}`}</span>
      <button type="button" style={btn} onClick={(e) => { setOn(!on); e.currentTarget.blur(); }}>{on ? 'Sound off' : 'Sound on'}</button>
      {on && <button type="button" style={btn} onClick={(e) => { horn(); e.currentTarget.blur(); }}>Horn (H)</button>}
    </div>
  );
}
