import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

const presets = [
  { name: 'Overshoot', curve: [0.34, 1.56, 0.64, 1] },
  { name: 'Snap', curve: [0.1, 0.9, 0.2, 1] },
  { name: 'Smooth', curve: [0.7, 0, 0.3, 1] },
  { name: 'Flat', curve: [0, 0, 1, 1] },
];

// The graph shows values from -0.5 to 1.7, so a curve can overshoot
const LOW = -0.5;
const SPAN = 2.2;
const px = (x) => x * 100;
const py = (y) => 100 - ((y - LOW) / SPAN) * 100;
const path = ([a, b, c, d]) => `M0 ${py(0)} C${px(a)} ${py(b)} ${px(c)} ${py(d)} 100 ${py(1)}`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v) => Math.round(v * 100) / 100;

/** How far along the move is (0 to 1, or past it) once `time` (0 to 1) has gone by */
const valueAt = ([a, b, c, d], time) => {
  const along = (t, p, q) => 3 * (1 - t) ** 2 * t * p + 3 * (1 - t) * t ** 2 * q + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i += 1) {
    const mid = (lo + hi) / 2;
    if (along(mid, a, c) < time) lo = mid;
    else hi = mid;
  }
  return along(lo, b, d);
};

const Curve = () => {
  const [curve, setCurve] = useState(presets[0].curve);
  const word = useRef(null);
  const graph = useRef(null);
  const dragging = useRef(null);
  const seen = useInView(word, { once: true, amount: 0.6 });
  const still = useReducedMotion();

  const play = useCallback((c) => {
    if (still) return;
    const easing = `cubic-bezier(${c.join(',')})`;
    [...word.current.children].forEach((letter, i) => {
      const { transform, fontStretch } = letter.style;
      letter.getAnimations().forEach((a) => a.cancel());
      Object.assign(letter.style, { transform: '', fontStretch: '' });
      const drop = [{ transform: 'translateY(-115%)', fontStretch: '50%', easing }, { transform: 'none', fontStretch: getComputedStyle(letter).fontStretch }];
      // A letter held in a pose is lifted out of it first, then dropped
      const lift = transform ? [{ transform, fontStretch, easing: 'ease-in' }] : [];
      if (lift.length) drop[0].offset = 0.18;
      letter.animate([...lift, ...drop], { duration: lift.length ? 1220 : 1000, delay: i * 80, fill: 'backwards' });
    });
  }, [still]);

  // While a handle is held, the five letters stand at five moments of the move,
  // so the name takes the shape of the curve
  const pose = (c) => {
    [...word.current.children].forEach((letter, i, all) => {
      const value = valueAt(c, (i + 0.5) / all.length);
      letter.getAnimations().forEach((a) => a.cancel());
      letter.style.transform = `translateY(${clamp((value - 1) * 42, -48, 22).toFixed(1)}%)`;
      letter.style.fontStretch = `${clamp(50 + value * 75, 50, 150).toFixed(1)}%`;
    });
  };

  useEffect(() => {
    if (seen) play(presets[0].curve);
  }, [seen, play]);

  const move = (handle, x, y) => {
    const next = [...curve];
    next[handle * 2] = round(clamp(x, 0, 1));
    next[handle * 2 + 1] = round(clamp(y, LOW + 0.05, LOW + SPAN - 0.05));
    setCurve(next);
    return next;
  };

  const onPointerMove = (e) => {
    if (dragging.current === null) return;
    const box = graph.current.getBoundingClientRect();
    pose(move(dragging.current, (e.clientX - box.left) / box.width, LOW + (1 - (e.clientY - box.top) / box.height) * SPAN));
  };

  const release = () => {
    if (dragging.current === null) return;
    dragging.current = null;
    if (still) [...word.current.children].forEach((letter) => Object.assign(letter.style, { transform: '', fontStretch: '' }));
    play(curve);
  };

  const onKeyDown = (handle) => (e) => {
    const by = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
    if (!by) return;
    e.preventDefault();
    play(move(handle, curve[handle * 2] + by[0], curve[handle * 2 + 1] + by[1]));
  };

  return (
    <section className="curve">
      <div className="curve-word" ref={word} role="img" aria-label="Umesh">
        {[...'UMESH'].map((l) => <span key={l} aria-hidden="true">{l}</span>)}
      </div>
      <div className="curve-desk">
        <div className="curve-text">
          <h2>Pull the curve. My name lands differently.</h2>
          <p>Animators shape timing with a graph like this one. Drag a round handle, or try a ready-made curve.</p>
          <div className="presets">
            {presets.map((p) => (
              <button
                key={p.name}
                type="button"
                aria-pressed={p.curve.join() === curve.join()}
                onClick={() => {
                  setCurve(p.curve);
                  play(p.curve);
                }}
              >
                <svg viewBox="-4 0 108 100" aria-hidden="true"><path d={path(p.curve)} /></svg>
                {p.name}
              </button>
            ))}
          </div>
        </div>
        <div className="graph">
          <svg
            ref={graph}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            onPointerMove={onPointerMove}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <line x1="0" x2="100" y1={py(0)} y2={py(0)} className="guide" />
            <line x1="0" x2="100" y1={py(1)} y2={py(1)} className="guide" />
            <line x1="0" y1={py(0)} x2={px(curve[0])} y2={py(curve[1])} className="arm" />
            <line x1="100" y1={py(1)} x2={px(curve[2])} y2={py(curve[3])} className="arm" />
            <path d={path(curve)} className="line" />
          </svg>
          {[0, 1].map((h) => (
            <span
              key={h}
              role="slider"
              tabIndex={0}
              className="handle"
              aria-label={h ? 'End of the move' : 'Start of the move'}
              aria-valuemin={LOW}
              aria-valuemax={LOW + SPAN}
              aria-valuenow={curve[h * 2 + 1]}
              aria-valuetext={`Time ${curve[h * 2]}, distance ${curve[h * 2 + 1]}`}
              style={{ left: `${px(curve[h * 2])}%`, top: `${py(curve[h * 2 + 1])}%` }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragging.current = h;
              }}
              onPointerMove={onPointerMove}
              onPointerUp={release}
              onPointerCancel={release}
              onKeyDown={onKeyDown(h)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Curve;
