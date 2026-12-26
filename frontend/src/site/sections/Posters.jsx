import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { posters } from '../data';
import { useSmallScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

const count = posters.length;
const lean = [0, 5, -6, 9]; // how each card under the top one is turned

const Posters = () => {
  const [top, setTop] = useState(0);
  const [thrown, setThrown] = useState(null); // the poster in the air, and where it is going
  const still = useReducedMotion();
  const open = useViewer();
  const sideways = useSmallScreen(); // leaves up and down free for scrolling the page
  const deck = useRef(null);
  const dragged = useRef(false); // a throw also ends in a tap; this tells them apart

  // It flies clear of the pile, then slips in at the bottom
  useEffect(() => {
    if (!thrown) return undefined;
    const timer = setTimeout(() => setThrown(null), 280);
    return () => clearTimeout(timer);
  }, [thrown]);

  const onDragEnd = (i, box, { offset, velocity }) => {
    const far = Math.hypot(offset.x, offset.y) > (sideways ? 60 : 110);
    const fast = Math.abs(velocity.x) > (sideways ? 300 : 600);
    if (!far && !fast) return;
    if (!still) {
      const x = offset.x + velocity.x * 0.1;
      const y = sideways ? 0 : offset.y + velocity.y * 0.1;
      const by = 1.12 * Math.min(box.offsetWidth / Math.max(0.01, Math.abs(x)), box.offsetHeight / Math.max(0.01, Math.abs(y)));
      setThrown({ i, x: x * by, y: y * by, rotate: Math.sign(x) * 14 });
    }
    setTop((top + 1) % count);
  };

  return (
    <section className="posters">
      <div className="deck" ref={deck}>
        {posters.map((p, i) => {
          const depth = (i - top + count) % count;
          const flying = thrown?.i === i;
          return (
            <motion.div
              key={p.src}
              className="card"
              style={{ zIndex: flying ? count + 1 : count - depth, '--ratio': p.ratio }}
              initial={false}
              animate={flying ? { x: thrown.x, y: thrown.y, rotate: thrown.rotate, scale: 1 } : { x: depth * 26, y: depth * -6, rotate: lean[depth], scale: 1 - depth * 0.04 }}
              transition={flying ? { duration: 0.28, ease: [0.2, 0.7, 0.4, 1] } : { type: 'spring', stiffness: 260, damping: 26 }}
              drag={depth === 0 && (sideways ? 'x' : true)}
              dragSnapToOrigin
              dragElastic={0.9}
              whileDrag={{ cursor: 'grabbing', rotate: 4 }}
              onPointerDown={() => { dragged.current = false; }}
              onDragStart={() => { dragged.current = true; }}
              onDragEnd={(e, info) => onDragEnd(i, deck.current.children[i], info)}
              onTap={() => depth === 0 && !dragged.current && open(p, posters)}
            >
              <ResponsiveImage
                src={p.src}
                alt={depth === 0 ? `Film poster: ${p.title}` : ''}
                boxRatio={p.ratio}
                boxWidths={[['(min-width: 800px)', 32], [null, 70]]}
                draggable={false}
              />
            </motion.div>
          );
        })}
      </div>
      <div className="posters-text">
        <h2>Posters for Eleventh Frame Studio films</h2>
        <p>{sideways ? 'Swipe the top poster aside' : 'Throw the top poster aside'} to see the next one.</p>
        <ul>
          {posters.map((p, i) => (
            <li key={p.src}>
              <button type="button" aria-pressed={i === top} onClick={() => setTop(i)}>{p.title}</button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={() => open(posters[top], posters)}>View full poster</button>
      </div>
    </section>
  );
};

export default Posters;
