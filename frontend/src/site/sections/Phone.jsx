import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { contact, reels } from '../data';
import { useSmallScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

/**
 * Browsers block a film with sound until the visitor has clicked, tapped or
 * pressed a key somewhere on the site. Google Drive's player stays black then.
 */
const usePlaybackAllowed = () => {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (allowed) return;
    if (navigator.userActivation?.hasBeenActive) {
      setAllowed(true);
      return;
    }
    const check = () => {
      if (navigator.userActivation?.hasBeenActive ?? true) setAllowed(true);
    };
    const events = ['click', 'keyup'];
    events.forEach((name) => window.addEventListener(name, check));
    return () => events.forEach((name) => window.removeEventListener(name, check));
  }, [allowed]);

  return allowed;
};

const SCREEN = 9 / 16;

/** The reel's cover stays on top until Google Drive's player has started */
const Player = ({ reel }) => {
  const frame = useRef(null);
  const [ready, setReady] = useState(false);
  const wide = reel.filmRatio > SCREEN;
  // Drive puts black bars above and below a film wider than the phone. They are
  // cut off, and frosted glass over the film's edge spreads its colours there.
  // This is one bar's share of the height, plus a hair so no black line is left.
  const bar = wide ? (1 - SCREEN / reel.filmRatio) / 2 + 0.002 : 0;

  useEffect(() => {
    let timer = setTimeout(() => setReady(true), 14000);
    const onMessage = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      clearTimeout(timer);
      timer = setTimeout(() => setReady(true), 2500);
    };
    window.addEventListener('message', onMessage);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  return (
    <>
      <span className="reel-player" data-ready={ready} style={{ '--bar': `${bar * 100}%` }}>
        <iframe ref={frame} src={`${reel.embed}?autoplay=1`} title={reel.title} allow="autoplay; fullscreen" allowFullScreen tabIndex={ready ? 0 : -1} />
        {wide && <><i data-side="top" /><i data-side="bottom" /></>}
      </span>
      {!ready && <span className="reel-wait" />}
    </>
  );
};

const Phone = () => {
  const handset = useRef(null);
  const screen = useRef(null);
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(0); // the reel the visitor stopped on
  const still = useReducedMotion();
  const [wanted, setWanted] = useState(!still);
  const allowed = usePlaybackAllowed();
  const inView = useInView(handset, { amount: 0.6 });
  const open = useViewer();
  // On a real phone the reels move sideways, so swiping up still scrolls the page
  const sideways = useSmallScreen();

  // Wait for the swipe to finish before loading a player
  useEffect(() => {
    const timer = setTimeout(() => setSettled(index), 350);
    return () => clearTimeout(timer);
  }, [index]);

  const playing = wanted && allowed && inView;

  const onScroll = () => {
    const { scrollTop, scrollLeft, clientHeight, clientWidth } = screen.current;
    const at = sideways ? scrollLeft / clientWidth : scrollTop / clientHeight;
    setIndex(Math.min(reels.length - 1, Math.max(0, Math.round(at))));
  };

  const go = (i) => {
    const { clientHeight, clientWidth } = screen.current;
    screen.current.scrollTo({ [sideways ? 'left' : 'top']: i * (sideways ? clientWidth : clientHeight), behavior: still ? 'auto' : 'smooth' });
  };

  const edit = () => {
    setWanted(false);
    open(reels[index], reels);
  };

  return (
    <section className="phone">
      <div className="phone-text">
        <h2>Reels and UGC, made for a thumb</h2>
        <p>{sideways ? 'Swipe sideways' : 'Swipe'} through reels I have edited and animated. I also make UGC videos for brands. Those are on my Instagram.</p>
        <a className="btn" href={contact.links[0][1]} target="_blank" rel="noopener noreferrer">Open Instagram</a>
      </div>
      <div className="phone-mid">
        <div className="handset" ref={handset}>
          <div className="screen" ref={screen} onScroll={onScroll} tabIndex={0} role="group" aria-label="Reels">
            {reels.map((r, i) => (
              <div key={r.src} className="slide">
                <button
                  type="button"
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => setWanted(!playing)}
                  aria-label={`${playing && i === index ? 'Stop' : 'Play'} ${r.title}`}
                >
                  <ResponsiveImage src={r.src} alt="" boxRatio={9 / 16} boxWidths={[['(min-width: 800px)', 25], [null, 75]]} />
                </button>
                {playing && i === settled && i === index && <Player reel={r} />}
              </div>
            ))}
          </div>
          {!playing && <button type="button" className="btn play" onClick={() => setWanted(true)}>Play reels</button>}
        </div>
        <div className="row">
          {playing && <button type="button" className="btn quiet" onClick={() => setWanted(false)}>Stop</button>}
          <button type="button" className="btn quiet" onClick={edit}>Open in the editor</button>
        </div>
      </div>
      <ul className="phone-list">
        {reels.map((r, i) => (
          <li key={r.src}>
            <button type="button" aria-pressed={i === index} onClick={() => go(i)}>{r.title}</button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Phone;
