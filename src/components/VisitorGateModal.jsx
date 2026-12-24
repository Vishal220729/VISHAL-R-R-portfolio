import React, { useEffect, useRef, useState } from 'react';
import { Lock, Mountain, Unlock, X } from 'lucide-react';
import { offroadGate, unlockOffroadGate } from '../game/offroad';

/**
 * Clean visitor check-in modal triggered when the Fortuner drives up & stops
 * in front of the closed Off-Road Trail Gate (x = 186, z = 0).
 */
export default function VisitorGateModal() {
  const [, redraw] = useState(0);
  const [name, setName] = useState(offroadGate.visitorName || '');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const lastSigRef = useRef('');

  useEffect(() => {
    const t = setInterval(() => {
      if (offroadGate.unlocked && offroadGate.welcomeFlash <= 0) {
        clearInterval(t);
        return;
      }
      const sig = `${offroadGate.promptOpen}|${offroadGate.unlocked}|${offroadGate.welcomeFlash > 0}|${offroadGate.visitorName}`;
      if (sig !== lastSigRef.current) {
        lastSigRef.current = sig;
        redraw((n) => n + 1);
      }
    }, 180);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (offroadGate.promptOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [offroadGate.promptOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!unlockOffroadGate(name)) {
      setError('Please enter your name to unlock the gate.');
      return;
    }
    setError('');
    redraw((n) => n + 1);
  };

  const handleClose = () => {
    offroadGate.promptOpen = false;
    offroadGate.dismissedOnce = true;
    redraw((n) => n + 1);
  };

  if (offroadGate.welcomeFlash > 0 && offroadGate.visitorName) {
    return (
      <div className="gate-welcome-toast" role="status">
        <Unlock size={16} style={{ color: '#22c55e' }} />
        <span>
          Welcome, <strong>{offroadGate.visitorName}</strong>! Gate open — enjoy the Off-Road Trail!
        </span>
      </div>
    );
  }

  if (!offroadGate.promptOpen || offroadGate.unlocked) return null;

  return (
    <div className="gate-modal-backdrop" onClick={handleClose}>
      <div
        className="gate-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Off-Road Trail Visitor Check-In"
      >
        <div className="gate-modal-head">
          <div className="gate-modal-badge">
            <Lock size={13} />
            <span>OFF-ROAD CHECK-IN GATE</span>
          </div>
          <button
            type="button"
            className="gate-modal-close"
            onClick={handleClose}
            aria-label="Close check-in"
          >
            <X size={16} />
          </button>
        </div>

        <div className="gate-modal-title-row">
          <Mountain size={24} style={{ color: '#f59e0b', flexShrink: 0 }} />
          <div>
            <h3>Welcome to Vishal&apos;s Off-Road Trail</h3>
            <p>Enter your name to unlock the gate and start the mountain drive.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="gate-modal-form">
          <input
            ref={inputRef}
            type="text"
            maxLength={40}
            placeholder="Your name (e.g. Arun)"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
          />
          {error && <span className="gate-modal-error">{error}</span>}
          <button type="submit" className="gate-unlock-btn">
            <Unlock size={15} />
            <span>UNLOCK GATE &amp; DRIVE</span>
          </button>
        </form>
      </div>
    </div>
  );
}
