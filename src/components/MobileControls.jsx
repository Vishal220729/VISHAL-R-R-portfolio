import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Octagon } from 'lucide-react';

/**
 * Responsive touch-based driving controls for mobile & tablet visitors.
 */
export default function MobileControls({ touchControlsRef }) {
  const [pressed, setPressed] = useState({});

  useEffect(() => {
    const held = touchControlsRef.current;
    return () => Object.keys(held).forEach((k) => { held[k] = false; });
  }, [touchControlsRef]);

  const bindControl = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      touchControlsRef.current[key] = true;
      setPressed((p) => ({ ...p, [key]: true }));
    },
    onPointerUp: (e) => {
      e.preventDefault();
      touchControlsRef.current[key] = false;
      setPressed((p) => ({ ...p, [key]: false }));
    },
    onPointerCancel: () => {
      touchControlsRef.current[key] = false;
      setPressed((p) => ({ ...p, [key]: false }));
    },
    onPointerLeave: () => {
      touchControlsRef.current[key] = false;
      setPressed((p) => ({ ...p, [key]: false }));
    },
  });

  return (
    <div className="mobile-controls" aria-label="Touch driving controls">
      <div className="mobile-steer-group">
        <button
          type="button"
          className={`touch-btn ${pressed.left ? 'is-pressed' : ''}`}
          aria-label="Steer Left"
          {...bindControl('left')}
        >
          <ArrowLeft size={22} />
        </button>
        <button
          type="button"
          className={`touch-btn ${pressed.right ? 'is-pressed' : ''}`}
          aria-label="Steer Right"
          {...bindControl('right')}
        >
          <ArrowRight size={22} />
        </button>
      </div>

      <div className="mobile-pedal-group">
        <button
          type="button"
          className={`touch-btn is-brake ${pressed.brake ? 'is-pressed' : ''}`}
          aria-label="Brake"
          {...bindControl('brake')}
        >
          <Octagon size={18} />
        </button>
        <button
          type="button"
          className={`touch-btn ${pressed.backward ? 'is-pressed' : ''}`}
          aria-label="Reverse"
          {...bindControl('backward')}
        >
          <ArrowDown size={20} />
        </button>
        <button
          type="button"
          className={`touch-btn is-gas ${pressed.forward ? 'is-pressed' : ''}`}
          aria-label="Accelerate"
          {...bindControl('forward')}
        >
          <ArrowUp size={24} />
        </button>
      </div>
    </div>
  );
}
