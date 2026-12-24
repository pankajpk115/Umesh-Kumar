import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { reel } from '../data';
import { useViewer } from '../Viewer';

const count = reel.length;
const CUT = 0.3; // how much of a clip's length the wipe takes

const Frame = ({ item, index, position, plain }) => {
  const shown = useTransform(position, (p) => {
    if (index === 0) return 1;
    const t = Math.min(1, Math.max(0, (p - index + CUT) / CUT));
    return plain ? Math.round(t) : t;
  });
  const clipPath = useTransform(shown, (t) => `inset(0 0 0 ${(1 - t) * 100}%)`);
  const x = useTransform(shown, (t) => `${(1 - t) * 12}%`);

  return (
    <motion.div className="frame" style={{ clipPath }}>
      <motion.div style={{ x }}>
        <ResponsiveImage src={item.src} alt="" boxRatio={16 / 9} boxWidths={[[null, 100]]} loading={index < 2 ? 'eager' : 'lazy'} />
      </motion.div>
    </motion.div>
  );
};

/** Scrolling moves the playhead. The timeline below can also be clicked or dragged. */
const Reel = () => {
  const section = useRef(null);
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const open = useViewer();
  const plain = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const position = useTransform(scrollYProgress, (p) => p * count);
  const playhead = useTransform(scrollYProgress, (p) => `${p * 100}%`);

  useMotionValueEvent(position, 'change', (p) => {
    setIndex(Math.max(0, Math.min(count - 1, Math.floor(p + CUT / 2))));
  });

  const seek = (fraction, behavior = 'instant') => {
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + Math.min(1, Math.max(0, fraction)) * range, behavior });
  };

  const seekToPointer = (e) => {
    const box = track.current.getBoundingClientRect();
    seek((e.clientX - box.left) / box.width);
  };

  const item = reel[index];

  return (
    <section className="reel" ref={section} style={{ '--count': count }} aria-label="Selected films">
      <div className="reel-sticky">
        <div className="reel-top">
          <h2>{item.title}</h2>
          <p>{item.kind}</p>
        </div>
        <div className="monitor">
          {reel.map((r, i) => (
            <Frame key={r.src} item={r} index={i} position={position} plain={plain} />
          ))}
          <button type="button" className="btn play" onClick={() => open(item, reel)} aria-label={`Play ${item.title}`}>
            Play film
          </button>
        </div>
        <div
          className="track"
          ref={track}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            seekToPointer(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && seekToPointer(e)}
        >
          {reel.map((r, i) => (
            <button
              key={r.src}
              type="button"
              className="clip"
              aria-label={`Go to ${r.title}`}
              aria-current={i === index}
              // Keyboard only: a pointer press is already handled by the track
              onClick={(e) => e.detail === 0 && seek((i + 0.35) / count)}
            >
              <ResponsiveImage src={r.src} alt="" boxRatio={16 / 9} boxWidths={[[null, 13]]} draggable={false} />
            </button>
          ))}
          <motion.span className="playhead" style={{ left: playhead }} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};

export default Reel;
