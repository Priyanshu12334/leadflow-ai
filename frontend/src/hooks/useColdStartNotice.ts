import { useEffect, useState } from 'react';

export function useColdStartNotice(active: boolean, delayMs = 8000): boolean {
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    if (!active) return undefined;

    const timer = window.setTimeout(() => {
      setElapsed(true);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      setElapsed(false);
    };
  }, [active, delayMs]);

  return active && elapsed;
}
