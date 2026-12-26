import React, { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import ResponsiveImage from '../../components/ResponsiveImage';
import { altFor } from '../alts';
import { models } from '../data';
import EnquireLink from '../EnquireLink';
import { useViewer } from '../Viewer';

const clamp = (v) => Math.min(1, Math.max(0, v));

const Models = () => {
  const stage = useRef(null);
  const host = useRef(null);
  const live = useRef(null);
  const drag = useRef(null);
  const still = useReducedMotion();
  const [index, setIndex] = useState(2);
  const [split, setSplit] = useState(0.5);
  const [moving, setMoving] = useState(!still);
  const [shown, setShown] = useState(null); // the model now on screen
  const [state, setState] = useState('waiting'); // waiting, loading, ready or failed
  const near = useInView(stage, { once: true, margin: '400px 0px' });
  const visible = useInView(stage, { amount: 0.25 });
  const open = useViewer();
  const model = models[index];

  // The 3D code and the models are only fetched when a visitor gets close
  useEffect(() => {
    if (!near) return;
    let active = true;
    setState('loading');
    const start = async () => {
      if (!live.current) {
        const { createLive } = await import('../editor/live');
        if (!active) return;
        live.current = createLive(host.current);
      }
      const done = await live.current.show(model);
      if (!active || !done) return;
      setShown(model);
      setState('ready');
    };
    start().catch(() => active && setState('failed'));
    return () => { active = false; };
  }, [near, model]);

  useEffect(() => () => {
    live.current?.dispose();
    live.current = null;
  }, []);

  useEffect(() => { live.current?.setSplit(split); }, [split, state]);
  useEffect(() => { live.current?.setMoving(moving); }, [moving, state]);
  useEffect(() => { live.current?.setActive(visible); }, [visible, state]);

  const animated = shown?.src === model.src && shown.kind.startsWith('Animated');

  // Dragging the picture turns the model
  const onPointerDown = (e) => {
    if (e.button || state === 'failed' || !shown) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, speed: 0 };
    live.current.fling(0);
    if (!animated) setMoving(false);
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) * 0.009;
    live.current.turn(dx, (e.clientY - d.y) * 0.005);
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, speed: dx / Math.max(0.008, (e.timeStamp - d.t) / 1000) };
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    drag.current = null;
    if (d && !still && e.timeStamp - d.t < 60) live.current.fling(d.speed * 0.6);
  };
  const onKeyDown = (e) => {
    const by = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key];
    if (!by || !shown) return;
    e.preventDefault();
    if (!animated) setMoving(false);
    live.current.turn(...by);
  };

  // Dragging the line wipes between the finished surface and the wireframe
  const wipe = (e) => {
    const box = stage.current.getBoundingClientRect();
    setSplit(clamp((e.clientX - box.left) / box.width));
  };
  const onSplitKey = (e) => {
    const to = { ArrowLeft: split - 0.05, ArrowRight: split + 0.05, Home: 0, End: 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setSplit(clamp(to));
  };

  return (
    <section className="models">
      <div className="models-head">
        <h2>Look into the mesh</h2>
        <p>Drag a model to turn it. Move the line to see how it is built.</p>
      </div>

      <div className="live" ref={stage} data-state={shown ? 'ready' : state}>
        <div
          className="live-view"
          ref={host}
          role="application"
          tabIndex={0}
          aria-label={`${model.title}, a 3D model. Use the arrow keys to turn it.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        />
        {(!shown || state === 'failed') && (
          <ResponsiveImage src={model.src} alt={`${model.title}: 3D model shown as wireframe and finished render`} boxRatio={model.ratio} boxWidths={[[null, 80]]} className="live-sheet" />
        )}
        {shown && state !== 'failed' && (
          <span
            className="live-split"
            role="slider"
            tabIndex={0}
            aria-label="Wireframe line"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split * 100)}
            aria-valuetext={`${Math.round(split * 100)}% finished, ${Math.round((1 - split) * 100)}% wireframe`}
            style={{ left: `${split * 100}%` }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && wipe(e)}
            onKeyDown={onSplitKey}
          ><i /></span>
        )}
        {state === 'loading' && <p className="live-note" role="status">Loading {model.title}</p>}
      </div>

      <div className="models-pick" role="group" aria-label="Choose a model">
        {models.map((m, i) => (
          <button key={m.src} type="button" aria-label={m.title} aria-pressed={i === index} onClick={() => { setIndex(i); setMoving(!still); }}>
            <ResponsiveImage src={m.src} alt={altFor(m)} boxRatio={1.4} boxWidths={[[null, 18]]} />
            {m.title}
          </button>
        ))}
      </div>
      <div className="row models-actions">
        {shown && state !== 'failed' && <button type="button" className="btn quiet" onClick={() => setMoving(!moving)}>{moving ? 'Pause' : 'Play'}</button>}
        <button type="button" className="btn" onClick={() => open(model, models)}>Open in the 3D editor</button>
        <EnquireLink item={model} className="btn quiet" />
      </div>
    </section>
  );
};

export default Models;
