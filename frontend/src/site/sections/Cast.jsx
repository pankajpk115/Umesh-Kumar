import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { ugc } from '../data';
import Player from '../Player';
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

const SIZE = 0.86; // of the two cards behind, next to the one in front
const PEEK = 0.3; // how much of each shows
const BEHIND = 0.5 + PEEK * SIZE - SIZE / 2; // how far from the middle that puts them, in card widths

/** One in front and one tucked behind it on each side. To swap, a card first slides
    clear to the side, then goes behind. `off` is how many places it is from the front. */
const places = [-1.6, -1, -0.5, 0, 0.5, 1, 1.6];
const spots = [0, -BEHIND, -0.54, 0, 0.54, BEHIND, 0];

const Face = ({ film, i, at, strip, front, playing, onPick, onLeave, onEnd }) => {
  // The last presenter stands next to the first, so there is always one on each side
  const off = useTransform(at, (p) => {
    const n = ugc.length;
    return ((((i - p + n / 2) % n) + n) % n) - n / 2;
  });
  const spot = useTransform(off, places, spots);
  // In the strip on phones the scrolling moves a card too; that is taken off again here
  const x = useTransform([spot, at], ([s, p]) => `${(s - (strip ? i - p : 0)) * 100}%`);
  const scale = useTransform(off, places, [0.7, SIZE, 0.95, 1, 0.95, SIZE, 0.7]);
  const rotateY = useTransform(off, [-1, -0.5, 0, 0.5, 1], [0, 14, 0, -14, 0]);
  const filter = useTransform(off, (d) => {
    const back = clamp((Math.abs(d) - 0.35) / 0.65, 0, 1);
    return `blur(${(back * 5).toFixed(2)}px) brightness(${1 - back * 0.12})`;
  });
  const zIndex = useTransform(off, (d) => 20 - Math.round(Math.abs(d) * 10));
  const visibility = useTransform(off, (d) => (Math.abs(d) < 1.55 ? 'visible' : 'hidden'));

  return (
    <li>
      <motion.div className="face" style={{ x, scale, rotateY, filter, zIndex, visibility }} data-front={front}>
        <button type="button" tabIndex={front ? 0 : -1} onClick={() => onPick(i)} aria-label={`Play ${film.title}`}>
          <ResponsiveImage src={film.src} alt={altFor(film)} boxRatio={9 / 16} boxWidths={[['(min-width: 801px)', 26], [null, 64]]} draggable={false} />
          {front && !playing && <span className="btn play" aria-hidden="true">Hear the pitch</span>}
        </button>
        {playing && <Player film={film} onLeave={onLeave} onEnd={onEnd} />}
      </motion.div>
    </li>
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

  const cardWidth = () => stage.current.firstElementChild.getBoundingClientRect().width;
  const onSwipe = () => {
    swiped.set(clamp(stage.current.scrollLeft / cardWidth(), 0, last));
  };

  const go = (i) => {
    const to = clamp(i, 0, last);
    const behavior = still ? 'auto' : 'smooth';
    if (small) {
      stage.current.scrollTo({ left: to * cardWidth(), behavior });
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
              strip={small}
              front={i === index}
              playing={wanted && i === index && i === settled}
              onPick={pick}
              onLeave={() => setWanted(false)}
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
            <Link to="/portfolio/ugc-ads" className="btn">See all {ugc.length} UGC ads</Link>
            <button type="button" className="btn quiet" onClick={() => { setWanted(false); open(film, ugc); }}>Open in the editor</button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Cast;
