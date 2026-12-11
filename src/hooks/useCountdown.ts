import { useEffect, useState } from 'react';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** The target has passed. */
  done: boolean;
}

const SECOND = 1000;

export function countdownParts(target: number, now: number): CountdownParts {
  const left = Math.max(0, Math.floor((target - now) / SECOND));
  return {
    days: Math.floor(left / 86400),
    hours: Math.floor(left / 3600) % 24,
    minutes: Math.floor(left / 60) % 60,
    seconds: left % 60,
    done: left === 0,
  };
}

/**
 * The time left until `target`, ticking on each wall-clock second. It stops while the tab is
 * hidden (and catches up when the tab is shown again) and once the target has passed.
 */
export function useCountdown(target: Date): CountdownParts {
  const targetMs = target.getTime();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let timer: number | undefined;
    const stop = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };
    // Schedule each tick just after the next whole second, so the seconds never skip or stall.
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        const current = Date.now();
        setNow(current);
        if (current < targetMs) schedule(SECOND - (current % SECOND) + 5);
        else timer = undefined;
      }, delay);
    };
    const onVisibility = () => {
      stop();
      if (!document.hidden) schedule(0);
    };
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [targetMs]);

  return countdownParts(targetMs, now);
}
