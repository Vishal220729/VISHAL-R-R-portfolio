import { useEffect, useState } from 'react';

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 900 || window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    const update = () => {
      setIsMobile(window.innerWidth <= 900 || window.matchMedia('(pointer: coarse)').matches);
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return isMobile;
}
