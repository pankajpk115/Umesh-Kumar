import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import ResponsiveImage from '../../components/ResponsiveImage';
import { ugc } from '../data';
import Player from '../Player';
import { useOnScreen } from '../useOnScreen';
import { useSmallOrShortScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

const last = ugc.length - 1;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Each presenter stays in front for a moment before the next one comes round */
const dwell = (p) => {
  const i = Math.floor(p);
  const t = clamp((p - i - 0.22) / 0.56, 0, 1);
  return i + t * t * (3 - 2 * t);
};

/** Turns with the carousel: flat and full size in front, angled and further back to the sides */
const Face = ({ film, i, at, ring, front, playing, onPick, onEnd }) => {
  // On the ring the last presenter stands next to the first, so both sides are always full
  const off = useTransform(at, (p) => {
    const d = i - p;
    const half = ugc.length / 2;
    return ring ? ((((d + half) % ugc.length) + ugc.length) % ugc.length) - half : d;
  });
  const side = useTransform(off, (d) => clamp(d, -1, 1));
  const x = useTransform([off, side], ([d, s]) => (ring ? `${s * 88 + (d - s) * 62}%` : '0%'));
  const rotateY = useTransform(side, (s) => s * (ring ? -38 : -16));
  const scale = useTransform(off, (d) => 1 - Math.min(Math.abs(d), 3) * (ring ? 0.1 : 0.08));
  const opacity = useTransform(off, (d) => (ring ? clamp((4.4 - Math.abs(d)) * 2.5, 0, 1) : 1));
  const zIndex = useTransform(off, (d) => 20 - Math.round(Math.abs(d) * 2));
  const filter = useTransform(off, (d) => `brightness(${1 - Math.min(Math.abs(d), 1) * 0.22})`);

  return (
    <motion.li className="face" style={{ x, rotateY, scale, zIndex, filter, opacity }} data-front={front}>
      <button type="button" tabIndex={front ? 0 : -1} onClick={() => onPick(i)} aria-label={`Play ${film.title}`}>
        <ResponsiveImage src={film.src} alt="" boxRatio={9 / 16} boxWidths={[['(min-width: 801px)', 24], [null, 70]]} draggable={false} />
        {front && !playing && <span className="btn play" aria-hidden="true">Hear the pitch</span>}
      </button>
      {playing && <Player film={film} onEnd={onEnd} />}
    </motion.li>
  );
};

/** UGC: AI presenters on a carousel. The page's scroll turns it; on phones a swipe does. */
const Cast = () => {
  const section = useRef(null);
  const stage = useRef(null);
  const title = useRef(null);
  const small = useSmallOrShortScreen();
  const still = useReducedMotion();
  const open = useViewer();
  const said = useInView(title, { once: true, amount: 0.6 });
  const visible = useOnScreen(stage, 0.5);
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(0); // the one a visitor stopped on
  const [wanted, setWanted] = useState(false); // once started, the next in front talks too
  const swiped = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const turned = useTransform(scrollYProgress, (p) => dwell(clamp(p, 0, 1) * last));
  const at = useTransform([swiped, turned], ([s, t]) => {
    const p = small ? s : t;
    return still ? Math.round(p) : p;
  });

  useMotionValueEvent(at, 'change', (p) => setIndex(clamp(Math.round(p), 0, last)));
  useEffect(() => {
    const timer = setTimeout(() => setSettled(index), 300);
    return () => clearTimeout(timer);
  }, [index]);

  const onSwipe = () => {
    const [first, second] = stage.current.children;
    swiped.set(clamp(stage.current.scrollLeft / (second.offsetLeft - first.offsetLeft), 0, last));
  };

  const go = (i) => {
    const to = clamp(i, 0, last);
    const behavior = still ? 'auto' : 'smooth';
    if (small) {
      const [first, second] = stage.current.children;
      stage.current.scrollTo({ left: to * (second.offsetLeft - first.offsetLeft), behavior });
      return;
    }
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (to / last) * (el.offsetHeight - window.innerHeight), behavior });
  };
  const pick = (i) => {
    setWanted(true);
    if (i !== index) go(i);
  };
  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by || e.target.matches('input')) return;
    e.preventDefault();
    go(index + by);
  };

  const film = ugc[index];
  const words = [['This'], [film.who, 'is'], ['not', 'real']];

  return (
    <section className="cast" ref={section} style={{ '--count': last }}>
      <div className="cast-inner">
        {/* Appears word by word, like the captions in the ads. The person in front decides one word. */}
        <h2 ref={title} data-said={said} aria-label="These people are not real">
          {words.map((lineWords, l) => (
            <span className="cast-line" key={l} aria-hidden="true">
              {lineWords.map((word, w) => <span key={word} className="word" style={{ '--i': said && word === film.who ? 0 : l * 2 - (l > 0 ? 1 : 0) + w }} data-loud={word === 'not'}>{word}</span>)}
            </span>
          ))}
        </h2>

        <ul className="faces" ref={stage} onScroll={small ? onSwipe : undefined} onKeyDown={onKeyDown} role="group" aria-label="AI presenters">
          {ugc.map((u, i) => (
            <Face
              key={u.src}
              film={u}
              i={i}
              at={at}
              ring={!small}
              front={i === index}
              playing={wanted && visible && i === index && i === settled}
              onPick={pick}
              onEnd={() => (i < last ? go(i + 1) : setWanted(false))}
            />
          ))}
        </ul>

        <div className="cast-foot">
          {/* The bars at the top of a story, one for each presenter */}
          <div className="stories" role="group" aria-label="Choose a presenter">
            {ugc.map((u, i) => <button key={u.src} type="button" aria-label={u.title} aria-current={i === index} data-seen={i <= index} onClick={() => go(i)}><i /></button>)}
          </div>
          <p className="cast-now" aria-live="polite"><strong>{film.title}</strong>I make UGC-style ads with AI presenters. {small ? 'Swipe' : 'Scroll'} to meet all nine.</p>
          <div className="row pair">
            <Link to="/portfolio?type=ugc" className="btn">See all {ugc.length} UGC ads</Link>
            <button type="button" className="btn quiet" onClick={() => { setWanted(false); open(film, ugc); }}>Open in the editor</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cast;
