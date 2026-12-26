import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ResponsiveImage from '../../components/ResponsiveImage';
import { aiFilms } from '../data';
import Player from '../Player';
import { useViewer } from '../Viewer';

/** AI video: one screen, with the films laid out beside it like comic panels */
const Series = () => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const open = useViewer();
  const film = aiFilms[index];

  const pick = (i) => {
    setIndex(i);
    setPlaying(true);
  };

  return (
    <section className="series" data-wide={film.ratio > 1}>
      <div className="series-screen" style={{ '--ratio': film.ratio }}>
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${film.title}`}>
          <ResponsiveImage key={film.src} src={film.src} alt="" boxRatio={film.ratio} boxWidths={[['(min-width: 800px)', film.ratio > 1 ? 54 : 30], [null, 80]]} />
          {!playing && <span className="btn play" aria-hidden="true">Play film</span>}
        </button>
        {playing && (
          <Player
            key={film.src}
            film={film}
            onLeave={() => setPlaying(false)}
            onEnd={() => (aiFilms[index + 1] ? pick(index + 1) : setPlaying(false))}
          />
        )}
      </div>

      <div className="series-side">
        <h2>Films made with AI</h2>
        <p>Stories, teasers and product films. Pick one, and the next follows when it ends.</p>
        <ul className="panels">
          {aiFilms.map((f, i) => (
            <li key={f.src}>
              <button type="button" aria-pressed={i === index} onClick={() => pick(i)} aria-label={`Play ${f.title}`}>
                <span><ResponsiveImage src={f.src} alt="" boxRatio={1} boxWidths={[['(min-width: 800px)', 12], [null, 30]]} /></span>
                {f.short}
              </button>
            </li>
          ))}
        </ul>
        <p className="series-now" aria-live="polite"><strong>{film.title}</strong>{film.kind}</p>
        <div className="row">
          {playing && <button type="button" className="btn quiet" onClick={() => setPlaying(false)}>Stop</button>}
          <button type="button" className="btn quiet" onClick={() => { setPlaying(false); open(film, aiFilms); }}>Open in the editor</button>
          <Link to="/portfolio?type=ai" className="btn">See all AI video</Link>
        </div>
      </div>
    </section>
  );
};

export default Series;
