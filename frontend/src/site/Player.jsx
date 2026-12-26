import React, { useEffect, useRef, useState } from 'react';
import { useOnScreen } from './useOnScreen';

/**
 * Plays a film in place, over its cover. The cover stays visible until Google
 * Drive's player has started. Put it inside a positioned box with the film's shape.
 *
 * boxRatio: only for a film wider than its box; see `bar`
 * onLeave: called when the film scrolls out of view, so two never play at once
 */
const Player = ({ film, boxRatio, onLeave }) => {
  const box = useRef(null);
  const frame = useRef(null);
  const seen = useRef(false);
  const [ready, setReady] = useState(false);
  const onScreen = useOnScreen(box, 0.3);
  const wide = boxRatio && film.filmRatio > boxRatio;
  // Drive puts black bars above and below a film wider than the box. They are
  // cut off, and frosted glass over the film's edge spreads its colours there.
  // This is one bar's share of the height, plus a hair so no black line is left.
  const bar = wide ? (1 - boxRatio / film.filmRatio) / 2 + 0.002 : 0;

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

  useEffect(() => {
    if (onScreen) seen.current = true;
    else if (seen.current) onLeave?.();
  }, [onScreen]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <span className="film-player" ref={box} data-ready={ready} style={{ '--bar': `${bar * 100}%` }}>
        <iframe className="compact" ref={frame} src={`${film.embed}?autoplay=1`} title={film.title} allow="autoplay; fullscreen" allowFullScreen tabIndex={ready ? 0 : -1} />
        {wide && <><i data-side="top" /><i data-side="bottom" /></>}
      </span>
      {!ready && <span className="film-wait" />}
    </>
  );
};

export default Player;
