import React, { useRef, useState } from 'react';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { photos, shoots } from '../data';
import Player from '../Player';
import { useSmallScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

const Shoot = () => {
  const open = useViewer();
  const swipes = useSmallScreen();
  const strip = useRef(null);
  const [focus, setFocus] = useState(0); // on phones: the photo in the middle of the strip
  const [playing, setPlaying] = useState(null);

  const onScroll = () => {
    const box = strip.current.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    const away = [...strip.current.children].map((el) => {
      const b = el.getBoundingClientRect();
      return Math.abs(b.left + b.width / 2 - middle);
    });
    setFocus(away.indexOf(Math.min(...away)));
  };

  return (
    <section className="shoot">
      <div className="shoot-head">
        <h2>People and products, in focus</h2>
        <p>{swipes ? 'Swipe to pull focus. ' : <span className="if-mouse">Point at a photo to pull focus. </span>}Open one to try your own edit.</p>
      </div>
      <div className="focus" ref={strip} onScroll={swipes ? onScroll : undefined}>
        {photos.map((p, i) => (
          <button key={p.src} type="button" data-focus={swipes ? i === focus : undefined} style={{ '--ratio': p.ratio }} onClick={() => open(p, photos)} aria-label={`View photo: ${p.title}`}>
            <ResponsiveImage src={p.src} alt={p.title} boxRatio={p.ratio} boxWidths={[['(min-width: 800px)', 30], [null, 60]]} />
          </button>
        ))}
      </div>
      <h3>Product films</h3>
      <div className="films">
        {shoots.map((s) => (
          <div key={s.src} style={{ '--ratio': s.ratio }}>
            <div className="film-pic">
              <button type="button" onClick={() => setPlaying(s)} aria-label={`Play ${s.title}`}>
                <ResponsiveImage src={s.src} alt={altFor(s)} boxRatio={s.ratio} boxWidths={[['(min-width: 800px)', 48], [null, 78]]} />
                <span className="btn play" aria-hidden="true">Play film</span>
              </button>
              {playing === s && <Player film={s} onLeave={() => setPlaying((now) => (now === s ? null : now))} />}
            </div>
            <strong>{s.title}</strong>
            <div className="film-links">
              {playing === s && <button type="button" onClick={() => setPlaying(null)}>Stop</button>}
              <button type="button" aria-label={`Open ${s.title} in the editor`} onClick={() => { setPlaying(null); open(s, shoots); }}>Open in the editor</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Shoot;
