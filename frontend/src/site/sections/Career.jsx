import React, { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { contact, layers } from '../data';

const START = 2020.5;
const now = new Date();
const END = now.getFullYear() + (now.getMonth() + 1) / 12;
const at = (year, month) => ((year + month / 12 - START) / (END - START)) * 100;
// Leave out a year that has only just begun: its label would not fit
const years = Array.from({ length: Math.floor(END - 0.4) - 2020 }, (_, i) => 2021 + i);

const spans = layers.map((l) => [at(l.from[0], l.from[1] - 1), l.to ? at(l.to[0], l.to[1]) : 100]);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const MONTH = 100 / ((END - START) * 12);
const isOn = (i, time) => time >= spans[i][0] - 0.01 && time <= spans[i][1] + 0.01;
const monthAt = (time) => {
  const months = Math.min(Math.round(END * 12) - 1, Math.floor((START + (time / 100) * (END - START)) * 12 + 0.01));
  return new Date(Math.floor(months / 12), months % 12);
};

/** Jobs as layers in an editing timeline. Moving the playhead opens the job of that time. */
const Career = () => {
  const [open, setOpen] = useState(0);
  const [time, setTime] = useState(0); // where the playhead is, 0 to 100
  const [intro, setIntro] = useState(true); // the playhead draws the bars on its first run
  const list = useRef(null);
  const ruler = useRef(null);
  const drag = useRef(null);
  const run = useRef(null);
  const still = useReducedMotion();
  const seen = useInView(list, { once: true, amount: 0.4 });

  useEffect(() => {
    if (!seen) return undefined;
    if (still) {
      setTime(100);
      setIntro(false);
      return undefined;
    }
    run.current = animate(0, 100, { duration: 1.8, ease: [0.45, 0, 0.2, 1], onUpdate: setTime, onComplete: () => setIntro(false) });
    return () => run.current.stop();
  }, [seen, still]);

  const goTo = (to) => {
    run.current?.stop();
    setIntro(false);
    const next = clamp(to, 0, 100);
    setTime(next);
    const job = layers.findIndex((_, i) => isOn(i, next)); // the latest job comes first
    if (job >= 0) setOpen(job);
  };
  const glide = (to) => {
    run.current?.stop();
    setIntro(false);
    if (still) setTime(to);
    else run.current = animate(time, to, { duration: 0.5, ease: [0.2, 0.8, 0.2, 1], onUpdate: setTime });
  };
  const seek = (e) => {
    const box = ruler.current.getBoundingClientRect();
    goTo(((e.clientX - box.left) / box.width) * 100);
  };

  // The ruler moves the playhead at once. On a lane a drag moves it and a click opens the layer.
  const onPointerDown = (e) => {
    const onRuler = e.target.closest('.ruler');
    if (e.button || !(onRuler || e.target.closest('.layer-lane'))) return;
    drag.current = { x: e.clientX, moving: false };
    if (!onRuler) return;
    drag.current.moving = true;
    list.current.setPointerCapture(e.pointerId);
    seek(e);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || (!d.moving && Math.abs(e.clientX - d.x) < 6)) return;
    if (!d.moving) {
      d.moving = true;
      list.current.setPointerCapture(e.pointerId);
    }
    seek(e);
  };
  const onPointerEnd = () => { drag.current = null; };
  const onKeyDown = (e) => {
    const to = { ArrowLeft: time - MONTH, ArrowRight: time + MONTH, PageDown: time - MONTH * 12, PageUp: time + MONTH * 12, Home: 0, End: 100 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  };

  const month = monthAt(time);
  const working = layers.filter((_, i) => isOn(i, time)).map((l) => l.name).join(' and ');

  return (
    <section className="career" id="about">
      <div className="career-head">
        <h2>Layer by layer since 2020</h2>
        <p>I work in After Effects, Premiere Pro, Photoshop and Maya, and with generative AI. Drag the playhead through the years, or open a layer, to see what I did.</p>
      </div>
      <div className="layers" ref={list} style={{ '--time': time / 100 }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
        <div className="ruler" ref={ruler}>
          {years.map((y) => <span key={y} aria-hidden="true" style={{ left: `${at(y, 0)}%` }}>{y}</span>)}
          <b
            role="slider"
            tabIndex={0}
            aria-label="Playhead"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(time)}
            aria-valuetext={`${month.toLocaleDateString('en', { month: 'long', year: 'numeric' })}${working && `: ${working}`}`}
            onKeyDown={onKeyDown}
          >{month.toLocaleDateString('en', { month: 'short', year: 'numeric' })}</b>
        </div>
        <span className="needle" aria-hidden="true" />
        {layers.map((l, i) => {
          const [left, right] = spans[i];
          const drawn = intro ? clamp((time - left) / (right - left), 0, 1) : 1;
          return (
            <div className="layer" key={l.name} style={{ '--tone': l.tone }}>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`layer-${i}`}
                onClick={() => {
                  setOpen(open === i ? -1 : i);
                  if (open !== i) glide((left + right) / 2);
                }}
              >
                <span className="layer-name"><strong>{l.name}</strong>{l.role}</span>
                <span className="layer-lane">
                  <span className="bar" data-on={isOn(i, time)} style={{ left: `${left}%`, width: `${right - left}%`, clipPath: `inset(0 ${(1 - drawn) * 100}% 0 0)` }} />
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
