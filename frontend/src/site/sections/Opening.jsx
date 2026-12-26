import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import ResponsiveImage from '../../components/ResponsiveImage';
import { crafts } from '../data';

// "Motion graphics" in the middle of a sentence, but "3D" and "AI video" as they are
const spoken = ({ name }) => (/^[A-Z][a-z]/.test(name) ? name.toLowerCase() : name);

const Opening = () => {
  const [active, setActive] = useState(0);
  const shutters = useRef(null);
  const from = useRef(0); // where the finger went down
  const craft = crafts[active];
  // Very dense phone screens ask for less than their full width, or they would load the computer size.
  // Closed posters are thin strips, so a small file will do until they open
  const [opened, setOpened] = useState([0]);
  const [rest, setRest] = useState(false);
  if (!opened.includes(active)) setOpened([...opened, active]);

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

  // A mouse has already opened the poster by pointing at it. On a touch screen the
  // first tap opens the poster and a second one goes to its page.
  const onClick = (e, i) => {
    if (i === active || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setActive(i);
  };

  // The open poster drifts a little against the pointer. A finger sliding across opens each one.
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') {
      const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('.shutter');
      const i = [...shutters.current.children].indexOf(under);
      if (i >= 0 && Math.abs(e.clientX - from.current) > 12) setActive(i);
      return;
    }
    const box = shutters.current.getBoundingClientRect();
    shutters.current.style.setProperty('--drift', ((e.clientX - box.left) / box.width - 0.5).toFixed(3));
  };

  return (
    <section className="open" style={{ '--tone': craft.tone }}>
      <div className="open-text">
        <h1>
          <span><b>Umesh</b></span>{' '}
          <span><b>Kumar</b></span>
        </h1>
        <p>I film, design, animate and edit ads, reels, posters, 3D scenes and AI video.</p>
        <div className="row">
          <Link to="/contact" className="btn">Start a project</Link>
          <Link to={`/portfolio?type=${craft.id}`} className="btn quiet">See {spoken(craft)}</Link>
        </div>
      </div>
      <div className="shutters" ref={shutters} role="group" aria-label="Work by craft" onPointerDown={(e) => { from.current = e.clientX; }} onPointerMove={onPointerMove}>
        {crafts.map((c, i) => (
          <Link
            key={c.id}
            to={`/portfolio?type=${c.id}`}
            className="shutter"
            style={{ '--i': i }}
            data-open={i === active}
            aria-label={`See ${spoken(c)}`}
            draggable={false}
            onClick={(e) => onClick(e, i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocus={(e) => e.target.matches(':focus-visible') && setActive(i)}
          >
            {(rest || opened.includes(i)) && (
              <ResponsiveImage
                src={c.poster}
                alt={c.alt}
                boxRatio={9 / 16}
                boxWidths={opened.includes(i) ? [['(min-width: 800px)', 40], ['(min-resolution: 2.5dppx)', 50], [null, 75]] : [[null, 15]]}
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
