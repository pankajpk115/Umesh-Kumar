import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { contact, reels } from '../data';
import Player from '../Player';
import { useOnScreen } from '../useOnScreen';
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

const Phone = () => {
  const handset = useRef(null);
  const screen = useRef(null);
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(0); // the reel the visitor stopped on
  const still = useReducedMotion();
  const [wanted, setWanted] = useState(!still);
  const allowed = usePlaybackAllowed();
  const inView = useOnScreen(handset);
  const open = useViewer();
  // On a real phone the reels move sideways, so swiping up still scrolls the page
  const sideways = useSmallScreen();

  // Wait for the swipe to finish before loading a player
  useEffect(() => {
    const timer = setTimeout(() => setSettled(index), 350);
    return () => clearTimeout(timer);
  }, [index]);

  // Our own copies may start without a click, muted; Google Drive's player may not
  const playing = wanted && (allowed || Boolean(reels[settled].video)) && inView;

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
                {playing && i === settled && i === index && <Player film={r} boxRatio={SCREEN} />}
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
