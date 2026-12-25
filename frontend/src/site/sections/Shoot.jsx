import React from 'react';
import ResponsiveImage from '../../components/ResponsiveImage';
import { photos, shoots } from '../data';
import { useViewer } from '../Viewer';

const Shoot = () => {
  const open = useViewer();

  return (
    <section className="shoot">
      <div className="shoot-head">
        <h2>People and products, in focus</h2>
        <p><span className="if-mouse">Point at a photo to pull focus. </span>Open one to try your own edit.</p>
      </div>
      <div className="focus">
        {photos.map((p) => (
          <button key={p.src} type="button" style={{ '--ratio': p.ratio }} onClick={() => open(p, photos)} aria-label={`View photo: ${p.title}`}>
            <ResponsiveImage src={p.src} alt={p.title} boxRatio={p.ratio} boxWidths={[['(min-width: 800px)', 30], [null, 60]]} />
          </button>
        ))}
      </div>
      <h3>Product films</h3>
      <div className="films">
        {shoots.map((s) => (
          <button key={s.src} type="button" style={{ '--ratio': s.ratio }} onClick={() => open(s, shoots)}>
            <img src={s.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
            <span>{s.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Shoot;
