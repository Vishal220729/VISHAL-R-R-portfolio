import { useEffect, useRef } from 'react';

/**
 * Shared mutable keyboard state ref so 60fps Rapier physics ticks never trigger React re-renders.
 * Also supports external mobile touch inputs merged seamlessly.
 */
export function useKeyboard({ onFirstDriveKey, onInteract, onReset, onCycleCamera, disabled }) {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
    boost: false,
  });

  const callbacksRef = useRef({ onFirstDriveKey, onInteract, onReset, onCycleCamera, disabled });
  callbacksRef.current = { onFirstDriveKey, onInteract, onReset, onCycleCamera, disabled };

  useEffect(() => {
    const clearKeys = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.brake = false;
      keysRef.current.boost = false;
    };

    const isFormTarget = (el) => {
      if (!el) return false;
      const tag = el.tagName?.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
    };

    const handleKeyDown = (e) => {
      if (isFormTarget(e.target)) return;

      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        if (!callbacksRef.current.disabled) {
          e.preventDefault();
        }
      }

      if (code === 'KeyE') {
        callbacksRef.current.onInteract?.();
        return;
      }

      if (code === 'Enter') {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag !== 'button' && tag !== 'a') {
          callbacksRef.current.onInteract?.();
        }
        return;
      }

      if (code === 'KeyR' && !callbacksRef.current.disabled) {
        callbacksRef.current.onReset?.();
        return;
      }

      if (code === 'KeyC' && !e.repeat && !callbacksRef.current.disabled) {
        callbacksRef.current.onCycleCamera?.();
        return;
      }

      if (callbacksRef.current.disabled) return;

      let drove = false;
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = true;
          drove = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = true;
          drove = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = true;
          drove = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = true;
          drove = true;
          break;
        case 'Space':
          keysRef.current.brake = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.boost = true;
          break;
        default:
          break;
      }

      if (drove) {
        callbacksRef.current.onFirstDriveKey?.();
      }
    };

    const handleKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = false;
          break;
        case 'Space':
          keysRef.current.brake = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.boost = false;
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, []);

  return keysRef;
}
