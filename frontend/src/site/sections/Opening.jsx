import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ResponsiveImage from '../../components/ResponsiveImage';
import { crafts } from '../data';

const Opening = () => {
  const [active, setActive] = useState(0);
  const shutters = useRef(null);
  const craft = crafts[active];
  // Closed posters are thin strips, so a small file will do until they open
  const [opened, setOpened] = useState([0]);
  const [rest, setRest] = useState(false);
  if (!opened.includes(active)) setOpened([...opened, active]);
  const navigate = useNavigate();
  const leaving = useRef(null);

  useEffect(() => () => clearTimeout(leaving.current), []);

  // The first poster is the biggest thing on screen, so it gets the connection to
  // itself. The strips beside it follow once it is there.
  useEffect(() => {
    const first = shutters.current.querySelector('img');
    const next = () => setRest(true);
    if (first.complete) {
      next();
      return;
    }
    const timer = setTimeout(next, 4000);
    first.addEventListener('load', next, { once: true });
    return () => {
      clearTimeout(timer);
      first.removeEventListener('load', next);
    };
  }, []);

  // A mouse has already opened the poster by pointing at it. After a tap, let
  // the poster open first, then go to its page.
  const onClick = (e, i, to) => {
    if (i === active || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setActive(i);
    clearTimeout(leaving.current);
    leaving.current = setTimeout(() => navigate(to), 450);
  };

  // The open poster drifts a little against the pointer
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = shutters.current.getBoundingClientRect();
    shutters.current.style.setProperty('--drift', ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
  };

  return (
    <section className="open" style={{ '--tone': craft.tone }}>
      <div className="open-text">
        <h1>
          <span><b>Umesh</b></span>
          <span><b>Kumar</b></span>
        </h1>
        <p>I film, design, animate and edit ads, reels, posters and 3D scenes.</p>
        <div className="row">
          <Link to="/contact" className="btn">Start a project</Link>
          <Link to={`/portfolio?type=${craft.id}`} className="btn quiet">See {craft.name === '3D' ? '3D' : craft.name.toLowerCase()}</Link>
        </div>
      </div>
      <div className="shutters" ref={shutters} role="group" aria-label="Work by craft" onPointerMove={onPointerMove}>
        {crafts.map((c, i) => (
          <Link
            key={c.id}
            to={`/portfolio?type=${c.id}`}
            className="shutter"
            style={{ '--i': i }}
            data-open={i === active}
            aria-label={`See ${c.name === '3D' ? '3D' : c.name.toLowerCase()}`}
            draggable={false}
            onClick={(e) => onClick(e, i, `/portfolio?type=${c.id}`)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocus={(e) => e.target.matches(':focus-visible') && setActive(i)}
          >
            {(rest || opened.includes(i)) && (
              <ResponsiveImage
                src={c.poster}
                alt={c.alt}
                boxRatio={9 / 16}
                boxWidths={opened.includes(i) ? [['(min-width: 800px)', 40], [null, 75]] : [[null, 15]]}
                loading="eager"
                fetchpriority={i === 0 ? 'high' : 'low'}
                draggable={false}
              />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Opening;
