import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LuHouse, LuMonitor, LuMoon, LuPlay, LuSearch, LuSmartphone, LuSun } from 'react-icons/lu';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { channel, thumbnails } from '../data';
import Player from '../Player';
import { useViewer } from '../Viewer';

// Full titles as they are printed on each thumbnail
const titles = [
  'How to enter in furniture business',
  'RJD politics: Samajik nyay or rajnaitik khel? With Sudhakar Singh, MP',
  'Kahani ke pichhe ka sach',
  'Decision-making like a leader: thinking 2 steps ahead',
];
const designs = thumbnails.map((t, i) => ({ ...t, title: titles[i], kind: 'Thumbnail design', group: 'Thumbnails', source: t }));
const films = channel.map((film) => ({ ...film, group: 'Films', source: film }));
// Mixed, the way a real feed is
const videos = [designs[0], films[0], designs[1], films[1], designs[2], films[2], designs[3], films[3]];
const chips = ['All', 'Thumbnails', 'Films'];

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lets the browser grow the clicked picture into the player, where it can */
const morph = (change) => {
  if (!document.startViewTransition || calm()) change();
  else document.startViewTransition(() => flushSync(change));
};

const Card = ({ video, small, moving, onOpen }) => (
  <li>
    <button type="button" className="tube-card" data-small={small} data-id={video.src} aria-label={`${video.title}, Umesh Kumar, ${video.kind}`} onClick={() => onOpen(video)}>
      <span className="tube-pic" style={{ viewTransitionName: moving ? 'tube-pic' : undefined }}>
        <ResponsiveImage src={video.src} alt={altFor(video.source)} boxRatio={16 / 9} boxWidths={small ? [[null, 18]] : [['(min-width: 800px)', 24], [null, 92]]} />
      </span>
      {!small && <img className="tube-face" src="/assets/ukLogo.png" alt="" loading="lazy" />}
      <span className="tube-words">
        <strong>{video.title}</strong>
        <span>Umesh Kumar</span>
        <span>{video.kind}</span>
      </span>
    </button>
  </li>
);

const Thumbnails = () => {
  const [dark, setDark] = useState(false);
  const [phone, setPhone] = useState(false);
  const [chip, setChip] = useState('All');
  const [query, setQuery] = useState('');
  const [watching, setWatching] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [last, setLast] = useState(null); // the picture that grows or shrinks
  const page = useRef(null);
  const heading = useRef(null);
  const returnTo = useRef(null);
  const open = useViewer();

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = videos.filter((v) => (chip === 'All' || v.group === chip) && words.every((w) => `${v.title} ${v.kind} ${v.group}`.toLowerCase().includes(w)));

  // Keep the keyboard where the visitor is: on the title, then back on the card
  useEffect(() => {
    page.current.scrollTop = 0;
    if (watching) heading.current?.focus({ preventScroll: true });
    else if (returnTo.current) {
      [...page.current.querySelectorAll('.tube-card')].find((c) => c.dataset.id === returnTo.current)?.focus({ preventScroll: true });
      returnTo.current = null;
    }
  }, [watching]);

  const watch = (video) => {
    flushSync(() => setLast(video.src));
    morph(() => {
      setWatching(video);
      setPlaying(false);
    });
  };

  const home = () => {
    if (!watching) {
      setChip('All');
      setQuery('');
      return;
    }
    returnTo.current = watching.src;
    morph(() => {
      setWatching(null);
      setPlaying(false);
    });
  };

  const search = (value) => {
    setQuery(value);
    if (watching) {
      setWatching(null);
      setPlaying(false);
    }
  };

  return (
    <section className="tube-section">
      <div className="tube-head">
        <div>
          <h2>Thumbnails that hold up in a busy feed</h2>
          <p>This page works like YouTube. Search it, change the theme or open a video.</p>
        </div>
        <div className="row">
          <button type="button" className="btn quiet tube-device" onClick={() => setPhone(!phone)}>
            {phone ? <LuMonitor aria-hidden="true" /> : <LuSmartphone aria-hidden="true" />}
            {phone ? 'See on a computer' : 'See on a phone'}
          </button>
          <button type="button" className="btn quiet" onClick={() => setDark(!dark)}>
            {dark ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
            {dark ? 'Light theme' : 'Dark theme'}
          </button>
        </div>
      </div>

      <div className="tube" data-dark={dark} data-phone={phone}>
        <div className="tube-bar">
          <button type="button" className="tube-home" onClick={home}><LuHouse aria-hidden="true" /> Home</button>
          <label className="tube-search">
            <span className="sr">Search these videos</span>
            <input type="search" placeholder="Search" value={query} onChange={(e) => search(e.target.value)} />
            <LuSearch aria-hidden="true" />
          </label>
        </div>

        <div className="tube-page" ref={page}>
          {watching ? (
            <div className="tube-watch">
              <div>
                <div className="tube-player" style={{ viewTransitionName: 'tube-pic' }}>
                  <ResponsiveImage src={watching.src} alt={watching.title} boxRatio={16 / 9} boxWidths={[['(min-width: 800px)', 62], [null, 95]]} loading="eager" />
                  {watching.video && !playing && (
                    <button type="button" className="tube-play" onClick={() => setPlaying(true)} aria-label={`Play ${watching.title}`}><LuPlay aria-hidden="true" /></button>
                  )}
                  {playing && <Player key={watching.src} film={watching} onLeave={() => setPlaying(false)} />}
                </div>
                <h3 ref={heading} tabIndex={-1}>{watching.title}</h3>
                <div className="tube-by">
                  <img className="tube-face" src="/assets/ukLogo.png" alt="" />
                  <p><strong>Umesh Kumar</strong>{watching.kind}</p>
                  {playing && <button type="button" className="tube-pill" onClick={() => setPlaying(false)}>Stop</button>}
                  <button type="button" className="tube-pill" onClick={() => { setPlaying(false); open(watching.source, videos.map((v) => v.source)); }}>Open in the editor</button>
                </div>
              </div>
              <ul className="tube-next" aria-label="More videos">
                {videos.filter((v) => v !== watching).map((v) => <Card key={v.src} video={v} small onOpen={watch} />)}
              </ul>
            </div>
          ) : (
            <>
              <div className="tube-chips" role="group" aria-label="Show">
                {chips.map((c) => <button key={c} type="button" className="tube-pill" aria-pressed={chip === c} onClick={() => setChip(c)}>{c}</button>)}
              </div>
              <ul className="tube-grid" data-all={chip === 'All' && !words.length}>
                {found.map((v) => <Card key={v.src} video={v} moving={v.src === last} onOpen={watch} />)}
              </ul>
              {!found.length && <p className="tube-none" role="status">Nothing matches “{query}”. Try “business” or “3D”.</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Thumbnails;
