import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Link } from 'react-router';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { aiFilms } from '../data';
import Player from '../Player';
import { useViewer } from '../Viewer';

/**
 * AI video: one stage and a row of films to put on it. The stage keeps its size
 * whatever the film's shape, with the film's own cover, blurred, filling the rest.
 */
const Series = () => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [before, setBefore] = useState(null); // the film being wiped away
  const panels = useRef(null);
  const touch = useRef(null);
  const still = useReducedMotion();
  const open = useViewer();
  const film = aiFilms[index];

  const show = (i, play = true) => {
    if (!aiFilms[i]) {
      setPlaying(false);
      return;
    }
    if (i !== index) setBefore(still ? null : index);
    setIndex(i);
    setPlaying(play);
    // On phones the films are in a row that scrolls sideways: bring the chosen one to the middle
    const row = panels.current;
    const item = row.children[i];
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
  };

  // A swipe across the stage goes to the next or previous film
  const onTouchStart = (e) => {
    const { clientX, clientY } = e.touches[0];
    touch.current = e.target.closest('.film-bar') ? null : { x: clientX, y: clientY };
  };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const { clientX, clientY } = e.changedTouches[0];
    const x = clientX - touch.current.x;
    if (Math.abs(x) < 45 || Math.abs(x) < Math.abs(clientY - touch.current.y) * 1.5) return;
    const to = index + (x < 0 ? 1 : -1);
    if (aiFilms[to]) show(to, playing);
  };

  return (
    <section className="series">
      <div className="series-text">
        <h2>Films made with AI</h2>
        <p>Stories, teasers and product films. Pick one, and the next follows when it ends.</p>
      </div>

      <div className="series-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* The new film wipes in over the one before it, from the side it stands on in the list */}
        {aiFilms.map((f, i) => {
          const on = i === index;
          if (!on && i !== before) return null;
          return (
            <div key={f.src} className="series-layer" data-wipe={on && before !== null ? (i > before ? 'right' : 'left') : undefined} data-on={on} inert={on ? undefined : ''} onAnimationEnd={(e) => on && e.target === e.currentTarget && setBefore(null)}>
              <ResponsiveImage className="series-behind" src={f.src} alt="" boxRatio={f.ratio} boxWidths={[[null, 10]]} />
              <div className="series-screen" style={{ '--ratio': f.ratio }}>
                <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${f.title}`}>
                  <ResponsiveImage src={f.src} alt={altFor(f)} boxRatio={f.ratio} boxWidths={[['(min-width: 600px)', f.ratio > 1 ? 48 : 28], [null, f.ratio > 1 ? 100 : 68]]} />
                  {!(on && playing) && <span className="btn play" aria-hidden="true">Play film</span>}
                </button>
                {on && playing && <Player film={f} onLeave={() => setPlaying(false)} onEnd={() => show(index + 1)} />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="series-side">
        <p className="series-now" aria-live="polite"><strong>{film.title}</strong>{film.kind}</p>
        <ul className="panels" ref={panels}>
          {aiFilms.map((f, i) => (
            <li key={f.src}>
              <button type="button" aria-pressed={i === index} onClick={() => show(i)} aria-label={`Play ${f.title}`}>
                <span><ResponsiveImage src={f.src} alt={altFor(f)} boxRatio={1} boxWidths={[['(min-width: 600px)', 12], [null, 26]]} /></span>
                {f.short}
              </button>
            </li>
          ))}
        </ul>
        <div className="row pair">
          <Link to="/portfolio/ai-video" className="btn">See all AI video</Link>
          <button type="button" className="btn quiet" onClick={() => { setPlaying(false); open(film, aiFilms); }}>Open in the editor</button>
        </div>
      </div>
    </section>
  );
};

export default Series;
