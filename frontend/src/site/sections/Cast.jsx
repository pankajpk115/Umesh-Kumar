import React, { useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import ResponsiveImage from '../../components/ResponsiveImage';
import { ugc } from '../data';
import Player from '../Player';
import { useViewer } from '../Viewer';

const line = ['This', 'man', 'is', 'not', 'real'];

/** UGC: one AI presenter on the home page, all of them on the Work page */
const Cast = () => {
  const [playing, setPlaying] = useState(false);
  const title = useRef(null);
  const said = useInView(title, { once: true, amount: 0.6 });
  const open = useViewer();
  const film = ugc[0];

  return (
    <section className="cast">
      <div className="cast-text">
        {/* Appears word by word, like the captions in the ads */}
        <h2 ref={title} data-said={said}>
          {line.map((word, i) => <React.Fragment key={word}><span style={{ '--i': i }} data-loud={word === 'not'}>{word}</span> </React.Fragment>)}
        </h2>
        <p>I make UGC-style ads with AI presenters. Play this one to hear him sell a pen.</p>
        <div className="row">
          <Link to="/portfolio?type=ugc" className="btn">See all {ugc.length} UGC ads</Link>
          <button type="button" className="btn quiet" onClick={() => { setPlaying(false); open(film, ugc); }}>Open in the editor</button>
        </div>
      </div>
      <div className="face">
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${film.title}`}>
          <ResponsiveImage src={film.src} alt="An AI-generated man in a black shirt, writing in a notebook" boxRatio={9 / 16} boxWidths={[['(min-width: 800px)', 28], [null, 90]]} />
          {!playing && <span className="btn play" aria-hidden="true">Hear him talk</span>}
        </button>
        {playing && <Player film={film} onLeave={() => setPlaying(false)} onEnd={() => setPlaying(false)} />}
      </div>
    </section>
  );
};

export default Cast;
