import React, { useEffect, useRef, useState } from 'react';

// Keyframes as an animator knows them, six points each so one can turn into another
const SHAPES = {
  linear: [50, 4, 50, 4, 96, 50, 50, 96, 50, 96, 4, 50],
  ease: [10, 6, 90, 6, 60, 50, 90, 94, 10, 94, 40, 50],
  play: [18, 6, 18, 6, 94, 50, 18, 94, 18, 94, 18, 50],
};
const SIZES = { linear: 0.62, ease: 0.85, play: 1.1, none: 0 };
const AWAY = [20, 24]; // how far below and right of the arrow's tip it rests

// Where the pointer already says enough, or something is being dragged or watched
const QUIET = 'dialog, input, textarea, .film-player, .card, .live-view, .live-split, .handle, .track, .ruler, .layer-lane, .focus button, .btn:disabled';

const shapeAt = (el) => {
  if (!el?.closest || el.closest(QUIET)) return 'none';
  const control = el.closest('a, button, label, [role="slider"]');
  if (!control) return 'linear';
  return /^Play /.test(control.getAttribute('aria-label') || '') ? 'play' : 'ease';
};

/**
 * A keyframe that trails the pointer. The arrow itself is an ordinary CSS cursor (see site.css),
 * so it never lags. Only for a mouse, and not for visitors who asked for less motion.
 */
const Cursor = () => {
  const [on, setOn] = useState(false);
  const mark = useRef(null);
  const shape = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const check = () => setOn(query.matches);
    check();
    query.addEventListener('change', check);
    return () => query.removeEventListener('change', check);
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    const target = { x: 0, y: 0, size: 0, shape: 'linear', down: false };
    const now = { x: 0, y: 0, size: 0, points: [...SHAPES.linear] };
    let under = null;
    let frame = 0;
    let last = 0;

    const step = (time) => {
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      const follow = 1 - Math.exp(-dt * 13);
      const change = 1 - Math.exp(-dt * 20);
      const dx = target.x - now.x;
      const dy = target.y - now.y;
      const size = target.size * (target.down ? 0.65 : 1);
      now.x += dx * follow;
      now.y += dy * follow;
      now.size += (size - now.size) * change;
      const goal = SHAPES[target.shape];
      let left = Math.abs(dx) + Math.abs(dy) + Math.abs(size - now.size) * 20;
      now.points = now.points.map((p, i) => {
        left += Math.abs(goal[i] - p) / 50;
        return p + (goal[i] - p) * change;
      });
      // It leans into the movement
      const lean = Math.max(-28, Math.min(28, dx * 0.35));
      mark.current.style.transform = `translate3d(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${lean.toFixed(1)}deg) scale(${now.size.toFixed(3)})`;
      shape.current.setAttribute('points', now.points.map((p) => p.toFixed(1)).join(' '));
      frame = left > 0.1 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const look = () => {
      const next = shapeAt(under);
      target.size = SIZES[next];
      if (next !== 'none') target.shape = next; // it shrinks away in the shape it had
      wake();
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX + AWAY[0];
      target.y = e.clientY + AWAY[1];
      if (!now.size && !frame) Object.assign(now, { x: target.x, y: target.y }); // appear in place
      if (e.target !== under || !target.size) {
        under = e.target;
        look();
      }
      wake();
    };
    const onPress = (e) => {
      target.down = e.type === 'pointerdown' && e.pointerType === 'mouse';
      wake();
    };
    // A click can change what is under the pointer, such as a film that starts to play
    const onClick = () => setTimeout(() => {
      under = document.elementFromPoint(target.x - AWAY[0], target.y - AWAY[1]);
      look();
    }, 120);
    const onLeave = () => {
      under = null;
      target.size = 0;
      wake();
    };

    const quiet = { passive: true };
    window.addEventListener('pointermove', onMove, quiet);
    window.addEventListener('pointerover', onMove, quiet); // also when the page scrolls under a still mouse
    window.addEventListener('pointerdown', onPress, quiet);
    window.addEventListener('pointerup', onPress, quiet);
    window.addEventListener('pointercancel', onPress, quiet);
    window.addEventListener('click', onClick, quiet);
    document.documentElement.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onMove);
      window.removeEventListener('pointerdown', onPress);
      window.removeEventListener('pointerup', onPress);
      window.removeEventListener('pointercancel', onPress);
      window.removeEventListener('click', onClick);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [on]);

  if (!on) return null;
  return (
    <svg className="keyframe" ref={mark} viewBox="0 0 100 100" aria-hidden="true">
      <polygon ref={shape} points={SHAPES.linear.join(' ')} />
    </svg>
  );
};

export default Cursor;
