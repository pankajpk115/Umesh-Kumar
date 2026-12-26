import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ResponsiveImage from '../../components/ResponsiveImage';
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
        <ResponsiveImage key={`${film.src} behind`} className="series-behind" src={film.src} alt="" boxRatio={film.ratio} boxWidths={[[null, 10]]} />
        <div className="series-screen" style={{ '--ratio': film.ratio }}>
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${film.title}`}>
            <ResponsiveImage key={film.src} src={film.src} alt="" boxRatio={film.ratio} boxWidths={[['(min-width: 600px)', film.ratio > 1 ? 48 : 28], [null, film.ratio > 1 ? 100 : 68]]} />
            {!playing && <span className="btn play" aria-hidden="true">Play film</span>}
          </button>
          {playing && <Player key={film.src} film={film} onLeave={() => setPlaying(false)} onEnd={() => show(index + 1)} />}
        </div>
      </div>

      <div className="series-side">
        <p className="series-now" aria-live="polite"><strong>{film.title}</strong>{film.kind}</p>
        <ul className="panels" ref={panels}>
          {aiFilms.map((f, i) => (
            <li key={f.src}>
              <button type="button" aria-pressed={i === index} onClick={() => show(i)} aria-label={`Play ${f.title}`}>
                <span><ResponsiveImage src={f.src} alt="" boxRatio={1} boxWidths={[['(min-width: 600px)', 12], [null, 26]]} /></span>
                {f.short}
              </button>
            </li>
          ))}
        </ul>
        <div className="row pair">
          <Link to="/portfolio?type=ai" className="btn">See all AI video</Link>
          <button type="button" className="btn quiet" onClick={() => { setPlaying(false); open(film, aiFilms); }}>Open in the editor</button>
        </div>
      </div>
    </section>
  );
};

export default Series;
