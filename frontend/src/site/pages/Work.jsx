import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { crafts } from '../data';
import { useViewer } from '../Viewer';
import { useSmallScreen } from '../useSmallScreen';
import { useWork } from '../useWork';

const Work = () => {
  const work = useWork();
  const open = useViewer();
  const [params, setParams] = useSearchParams();
  const [hover, setHover] = useState(null);

  const { pathname } = useLocation();
  const craft = crafts.find((c) => c.path === pathname.replace(/\/+$/, ''));
  const type = craft?.id || 'all';
  const names = params.get('view') === 'names';
  const shown = type === 'all' ? work : work.filter((w) => w.type === type);
  const list = useRef(null);
  const filters = useRef(null);
  const small = useSmallScreen();

  // On phones the filters scroll sideways: keep the chosen one in sight
  useEffect(() => {
    const row = filters.current;
    if (!row) return; // an old link, on its way to the right page
    const chosen = row.querySelector('[aria-current="page"]');
    row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  }, [type]);

  // Without a mouse to point with, the preview follows the name near the middle of the screen
  useEffect(() => {
    if (!names || !small || !list.current) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.4;
      const rows = [...list.current.children];
      const i = rows.findIndex((row) => row.getBoundingClientRect().bottom > line);
      setHover(shown[i < 0 ? rows.length - 1 : i]);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [names, small, type, work]); // eslint-disable-line react-hooks/exhaustive-deps

  const tone = craft?.tone || '#f9d63a';

  const view = (as) => {
    setParams(as === 'names' ? { view: as } : {}, { replace: true });
    setHover(null);
  };

  // Links from before each craft had a page
  const old = crafts.find((c) => c.id === params.get('type'));
  if (old) return <Navigate to={`${old.path}${names ? '?view=names' : ''}`} replace />;

  return (
    <section className="work" style={{ '--tone': tone }}>
      <div className="work-top">
      <h1 data-long={craft ? true : undefined}>{craft?.heading || 'Work'}</h1>
      {craft && (
        <div className="work-intro">
          <p>{craft.intro}</p>
          <Link to="/contact" className="btn">Start a project</Link>
        </div>
      )}
      <div className="work-bar">
        <nav aria-label="Work by craft" ref={filters}>
          {[{ id: 'all', name: 'All', path: '/portfolio' }, ...crafts].map((c) => (
            <Link key={c.id} to={`${c.path}${names ? '?view=names' : ''}`} aria-current={type === c.id ? 'page' : undefined} onClick={() => setHover(null)}>
              {c.name} <span>{c.id === 'all' ? work.length : work.filter((w) => w.type === c.id).length}</span>
            </Link>
          ))}
        </nav>
        <div role="group" aria-label="View as">
          <button type="button" aria-pressed={!names} onClick={() => view('pictures')}>Pictures</button>
          <button type="button" aria-pressed={names} onClick={() => view('names')}>Names</button>
        </div>
      </div>
      </div>

      {names ? (
        <div className="names">
          <ul ref={list}>
            {shown.map((w) => (
              <li key={w.src}>
                <button type="button" data-on={small && w === hover} onClick={() => open(w, shown)} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(w)} onFocus={() => setHover(w)}>
                  <strong>{w.title}</strong>
                  <span>{w.kind}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="names-view" aria-hidden="true">
            <ResponsiveImage
              key={(hover || shown[0]).src}
              src={(hover || shown[0]).src}
              alt=""
              boxRatio={(hover || shown[0]).ratio}
              boxWidths={[[null, 40]]}
              loading="eager"
            />
          </div>
        </div>
      ) : (
        <div className="wall">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((w, i) => (
              <motion.button
                layout
                key={w.src}
                type="button"
                style={{ '--ratio': w.ratio }}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                onClick={() => open(w, shown)}
                aria-label={`${w.title}, ${w.kind}`}
              >
                <span className="wall-pic">
                  <ResponsiveImage
                    src={w.src}
                    alt={altFor(w)}
                    boxRatio={w.ratio}
                    // Phones show two columns, each 44% wide. Asking for a little less picks the 480px
                    // file, which is still sharp there, instead of one twice as wide.
                    boxWidths={[['(min-width: 801px)', Math.min(100, Math.round(w.ratio * 26))], [null, 37]]}
                    // The first pictures are on screen at once, so the rest wait behind them
                    loading={i < 2 ? 'eager' : 'lazy'}
                    fetchpriority={i < 2 ? 'high' : 'low'}
                  />
                </span>
                <span className="wall-name">
                  <strong>{w.title}</strong>
                  <span>{w.kind}</span>
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};

export default Work;
