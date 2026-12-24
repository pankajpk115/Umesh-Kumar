import React, { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { contact, layers } from '../data';

const START = 2020.5;
const now = new Date();
const END = now.getFullYear() + (now.getMonth() + 1) / 12;
const at = (year, month) => ((year + month / 12 - START) / (END - START)) * 100;
// Leave out a year that has only just begun: its label would not fit
const years = Array.from({ length: Math.floor(END - 0.4) - 2020 }, (_, i) => 2021 + i);

const Career = () => {
  const [open, setOpen] = useState(0);
  const list = useRef(null);
  const seen = useInView(list, { once: true, amount: 0.4 });

  return (
    <section className="career" id="about">
      <div className="career-head">
        <h2>Layer by layer since 2020</h2>
        <p>I work in After Effects, Premiere Pro, Photoshop and Maya, and with generative AI. Open a layer to see what I did there.</p>
      </div>
      <div className="layers" ref={list}>
        <div className="ruler" aria-hidden="true">
          {years.map((y) => <span key={y} style={{ left: `${at(y, 0)}%` }}>{y}</span>)}
        </div>
        {layers.map((l, i) => {
          const left = at(l.from[0], l.from[1] - 1);
          const right = l.to ? at(l.to[0], l.to[1]) : 100;
          return (
            <div className="layer" key={l.name} style={{ '--tone': l.tone }}>
              <button type="button" aria-expanded={open === i} aria-controls={`layer-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                <span className="layer-name"><strong>{l.name}</strong>{l.role}</span>
                <span className="layer-lane">
                  <motion.span
                    className="bar"
                    style={{ left: `${left}%`, width: `${right - left}%` }}
                    initial={{ clipPath: 'inset(0 100% 0 0)' }}
                    animate={{ clipPath: seen ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
                    transition={{ duration: 0.8, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] }}
                  />
                </span>
              </button>
              <div id={`layer-${i}`} className="layer-more" data-open={open === i} inert={open === i ? undefined : ''}>
                <div>
                  <p><strong>{l.dates}.</strong> {l.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <a className="btn" href={contact.resume} download>Download résumé</a>
    </section>
  );
};

export default Career;
