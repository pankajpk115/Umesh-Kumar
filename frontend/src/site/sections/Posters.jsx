import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { posters } from '../data';
import { useSmallScreen } from '../useSmallScreen';
import { useViewer } from '../Viewer';

const count = posters.length;
const lean = [0, 5, -6, 9]; // how each card under the top one is turned

const Posters = () => {
  const [top, setTop] = useState(0);
  const open = useViewer();
  const sideways = useSmallScreen(); // leaves up and down free for scrolling the page
  const dragged = useRef(false); // a throw also ends in a tap; this tells them apart

  return (
    <section className="posters">
      <div className="deck">
        {posters.map((p, i) => {
          const depth = (i - top + count) % count;
          return (
            <motion.div
              key={p.src}
              className="card"
              style={{ zIndex: count - depth, '--ratio': p.ratio }}
              initial={false}
              animate={{ x: depth * 26, y: depth * -6, rotate: lean[depth], scale: 1 - depth * 0.04 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              drag={depth === 0 && (sideways ? 'x' : true)}
              dragSnapToOrigin
              dragElastic={0.9}
              whileDrag={{ cursor: 'grabbing', rotate: 4 }}
              onPointerDown={() => { dragged.current = false; }}
              onDragStart={() => { dragged.current = true; }}
              onDragEnd={(_, { offset, velocity }) => {
                if (Math.hypot(offset.x, offset.y) > (sideways ? 60 : 110) || Math.abs(velocity.x) > (sideways ? 300 : 600)) setTop((top + 1) % count);
              }}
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
