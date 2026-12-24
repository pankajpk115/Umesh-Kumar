import { useCallback, useRef, useState } from 'react';

/**
 * State with undo and redo. Changes that share a `tag` in quick succession, such
 * as one slider drag, count as a single step.
 */
export const useHistory = (initial) => {
  const [h, setH] = useState({ past: [], now: initial, next: [] });
  const last = useRef({});

  const set = useCallback((change, tag) => {
    const time = Date.now();
    const merge = Boolean(tag) && last.current.tag === tag && time - last.current.time < 900;
    last.current = { tag, time };
    setH((s) => {
      const now = typeof change === 'function' ? change(s.now) : { ...s.now, ...change };
      if (now === s.now) return s;
      return { past: merge ? s.past : [...s.past.slice(-60), s.now], now, next: [] };
    });
  }, []);

  const undo = useCallback(() => {
    last.current = {};
    setH((s) => (s.past.length ? { past: s.past.slice(0, -1), now: s.past.at(-1), next: [s.now, ...s.next] } : s));
  }, []);
  const redo = useCallback(() => {
    last.current = {};
    setH((s) => (s.next.length ? { past: [...s.past, s.now], now: s.next[0], next: s.next.slice(1) } : s));
  }, []);

  return { state: h.now, set, undo, redo, canUndo: h.past.length > 0, canRedo: h.next.length > 0 };
};
