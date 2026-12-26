import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { reel } from '../data';
import Player from '../Player';
import { useOnScreen } from '../useOnScreen';
import { useSmallScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

const count = reel.length;
const CUT = 0.3; // how much of a clip's length the wipe takes

/**
 * Plays the film on screen, right here. Once started, moving to another film
 * plays that one next, and it pauses while the section is out of view.
 */
const usePlayback = (box, index) => {
  const [wanted, setWanted] = useState(false);
  const [settled, setSettled] = useState(0); // the film the visitor stopped on
  const inView = useOnScreen(box);
  const open = useViewer();

  // Wait until they stop moving before loading a player
  useEffect(() => {
    const timer = setTimeout(() => setSettled(index), 350);
    return () => clearTimeout(timer);
  }, [index]);

  return {
    wanted,
    playing: wanted && inView && settled === index,
    play: () => setWanted(true),
    stop: () => setWanted(false),
    edit: () => {
      setWanted(false);
      open(reel[index], reel);
    },
  };
};

const Actions = ({ film }) => (
  <div className="row reel-actions">
    {film.wanted && <button type="button" className="btn quiet" onClick={film.stop}>Stop</button>}
    <button type="button" className="btn quiet" onClick={film.edit}>Open in the editor</button>
  </div>
);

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
const ScrollReel = () => {
  const section = useRef(null);
  const track = useRef(null);
  const monitor = useRef(null);
  const [index, setIndex] = useState(0);
  const film = usePlayback(monitor, index);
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
          <Actions film={film} />
        </div>
        <div className="monitor" ref={monitor}>
          {reel.map((r, i) => (
            <Frame key={r.src} item={r} index={i} position={position} plain={plain} />
          ))}
          {!film.wanted && (
            <button type="button" className="btn play" onClick={film.play} aria-label={`Play ${item.title}`}>
              Play film
            </button>
          )}
          {film.playing && <Player key={item.src} film={item} />}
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

/** On phones: swipe sideways through the films. The timeline follows along. */
const SwipeReel = () => {
  const strip = useRef(null);
  const [at, setAt] = useState(0); // 0 to 1 along the strip
  const index = Math.round(at * (count - 1));
  const film = usePlayback(strip, index);
  const scrubbed = useRef(null);

  const onScroll = () => {
    const { scrollLeft, scrollWidth, clientWidth } = strip.current;
    setAt(Math.min(1, Math.max(0, scrollLeft / (scrollWidth - clientWidth))));
  };
  const go = (i) => {
    const { scrollWidth, clientWidth } = strip.current;
    strip.current.scrollTo({ left: (i / (count - 1)) * (scrollWidth - clientWidth), behavior: 'smooth' });
  };
  // Sliding a finger along the timeline runs through the films
  const scrub = (e) => {
    if (!e.buttons) return;
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.min(count - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * count)));
    if (i === scrubbed.current) return;
    scrubbed.current = i;
    go(i);
  };

  return (
    <section className="reel-swipe" aria-label="Selected films">
      <h2>Selected films</h2>
      <ul className="swipe" ref={strip} onScroll={onScroll}>
        {reel.map((r, i) => (
          <li key={r.src}>
            <div className="swipe-pic">
              <button type="button" onClick={() => { go(i); film.play(); }} aria-label={`Play ${r.title}`}>
                <ResponsiveImage src={r.src} alt="" boxRatio={16 / 9} boxWidths={[[null, 86]]} />
                {!(film.wanted && i === index) && <span className="btn play" aria-hidden="true">Play film</span>}
              </button>
              {film.playing && i === index && <Player film={r} />}
            </div>
            <p><strong>{r.title}</strong>{r.kind}</p>
          </li>
        ))}
      </ul>
      <div className="track" onPointerDown={() => { scrubbed.current = index; }} onPointerMove={scrub}>
        {reel.map((r, i) => (
          <button key={r.src} type="button" className="clip" aria-label={`Go to ${r.title}`} aria-current={i === index} onClick={() => go(i)}>
            <ResponsiveImage src={r.src} alt="" boxRatio={16 / 9} boxWidths={[[null, 24]]} />
          </button>
        ))}
        <span className="playhead" style={{ left: `${((at * (count - 1) + 0.5) / count) * 100}%` }} aria-hidden="true" />
      </div>
      <Actions film={film} />
    </section>
  );
};

const Reel = () => (useSmallScreen() ? <SwipeReel /> : <ScrollReel />);

export default Reel;
