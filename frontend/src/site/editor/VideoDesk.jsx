import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LuEye, LuEyeOff, LuPause, LuPlay, LuRedo2, LuStepBack, LuStepForward, LuTrash2, LuType, LuUndo2, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { createEngine } from './engine';
import { fileFor } from './files';
import { cssLook, cssVignette, cssWarmth, plainLook } from './look';
import { drawOverlay } from './overlay';
import { LookPanels, OpenFile, Panel, Slider, Swatches, fileName, saveCanvas, withCredit } from './parts';
import { useHistory } from './useHistory';

const start = { look: plainLook, text: null, clip: [0, 1], lookRange: [0, 1], textRange: [0, 1], hidden: {} };
const view = { turn: 0, flip: false };
const crop = { x: 0, y: 0, w: 1, h: 1 };
const FRAME = 1 / 25;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const clock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
const within = ([a, b], t) => t >= a && t <= b;

/** A bar on the timeline: drag the middle to move it, the ends to trim it */
const Bar = ({ name, range, onChange, tone, fixed }) => {
  const drag = useRef(null);
  const grab = (part) => ({
    onPointerDown: (e) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, was: range, width: e.currentTarget.closest('.lane').offsetWidth, tag: `${name}-${Date.now()}` };
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const by = (e.clientX - d.x) / d.width;
      const [a, b] = d.was;
      if (part === 'in') onChange([clamp(a + by, 0, b - 0.02), b], d.tag);
      else if (part === 'out') onChange([a, clamp(b + by, a + 0.02, 1)], d.tag);
      else {
        const move = clamp(by, -a, 1 - b);
        onChange([a + move, b + move], d.tag);
      }
    },
    onPointerUp: () => { drag.current = null; },
  });
  const keys = (end) => (e) => {
    const by = { ArrowLeft: -0.01, ArrowRight: 0.01 }[e.key];
    if (!by) return;
    e.preventDefault();
    const [a, b] = range;
    onChange(end ? [a, clamp(b + by, a + 0.02, 1)] : [clamp(a + by, 0, b - 0.02), b], `${name}-key`);
  };
  const [a, b] = range;
  return (
    <div className="bar" style={{ left: `${a * 100}%`, width: `${(b - a) * 100}%`, '--tone': tone }} {...(fixed ? {} : grab())}>
      {['in', 'out'].map((part, end) => (
        <span
          key={part}
          role="slider"
          tabIndex={0}
          aria-label={`${name} ${end ? 'end' : 'start'}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(range[end] * 100)}
          data-end={part}
          onKeyDown={keys(end)}
          {...grab(part)}
        />
      ))}
    </div>
  );
};

const VideoDesk = ({ item }) => {
  const { state, set, undo, redo, canUndo, canRedo } = useHistory(start);
  const [own, setOwn] = useState(null);
  const [ready, setReady] = useState(null); // the <video>, once it has a frame to show
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [before, setBefore] = useState(false);
  const video = useRef(null);
  const glCanvas = useRef(null);
  const topCanvas = useRef(null);
  const engine = useRef(null);
  const lane = useRef(null);
  const latest = useRef(null);
  latest.current = { state, before };

  // The editor reads the film's pixels, which needs its own request: a copy the
  // page has already played may be cached without permission for that
  const url = own?.url || (item.video && `${item.video}?editor`);
  const full = Boolean(url) && !failed; // false: the film plays inside Google Drive's player
  const length = ready?.duration || 0;
  const ratio = ready ? ready.videoWidth / ready.videoHeight : item.filmRatio || item.ratio;

  const paint = useCallback(() => {
    const v = video.current;
    if (!v?.videoWidth || !glCanvas.current) return;
    engine.current ??= createEngine(glCanvas.current);
    if (!engine.current) {
      setFailed(true);
      return;
    }
    const { state: s, before: plain } = latest.current;
    const t = v.currentTime / v.duration;
    const scale = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const width = Math.round(v.videoWidth * scale);
    const height = Math.round(v.videoHeight * scale);
    const on = !plain && !s.hidden.look && within(s.lookRange, t);
    engine.current.draw(v, { look: on ? s.look : plainLook, width, height, time: v.currentTime, live: true });
    const top = topCanvas.current;
    if (top.width !== width || top.height !== height) {
      top.width = width;
      top.height = height;
    }
    const words = !plain && !s.hidden.text && s.text && within(s.textRange, t);
    drawOverlay(top.getContext('2d'), { texts: words ? [{ ...s.text, id: 1 }] : [], view, crop, width, height });
  }, []);

  // While playing: draw each frame and loop inside the trimmed part
  useEffect(() => {
    if (!playing) return;
    let id;
    const tick = () => {
      const v = video.current;
      const [a, b] = latest.current.state.clip;
      if (v.currentTime >= b * v.duration - 0.01 || v.ended) {
        v.currentTime = a * v.duration;
        if (v.paused) v.play();
      }
      paint();
      setTime(v.currentTime);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, paint]);

  useEffect(() => {
    if (!playing) paint();
  }, [playing, paint, state, before, ready]);

  useEffect(() => () => { if (own) URL.revokeObjectURL(own.url); }, [own]);
  useEffect(() => {
    if (ready) {
      ready.playbackRate = speed;
      ready.muted = muted;
    }
  }, [ready, speed, muted]);

  const seek = (t) => {
    if (!ready) return;
    const to = clamp(t, 0, ready.duration - 0.001);
    ready.currentTime = to;
    setTime(to);
  };
  const toggle = () => {
    if (!ready) return;
    if (playing) ready.pause();
    else {
      const [a, b] = state.clip.map((x) => x * ready.duration);
      if (ready.currentTime < a || ready.currentTime >= b - 0.05) ready.currentTime = a;
      ready.play();
    }
  };
  const step = (by) => {
    ready?.pause();
    seek((ready?.currentTime || 0) + by * FRAME);
  };
  const scrub = (e) => {
    const box = lane.current.getBoundingClientRect();
    seek(((e.clientX - box.left) / box.width) * length);
  };

  const onKeyDown = (e) => {
    if (e.target.matches('input:not([type="range"]), textarea')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      (e.shiftKey ? redo : undo)();
      return;
    }
    if (!full || !ready) return;
    if (e.key === ' ' && !e.target.closest('button, input')) {
      e.preventDefault();
      toggle();
    }
    if (e.key === ',') step(-1);
    if (e.key === '.') step(1);
    const now = ready.currentTime / length;
    if (e.key === '[') set((s) => ({ ...s, clip: [Math.min(now, s.clip[1] - 0.02), s.clip[1]] }));
    if (e.key === ']') set((s) => ({ ...s, clip: [s.clip[0], Math.max(now, s.clip[0] + 0.02)] }));
  };

  const openOwn = (file) => {
    setFailed(false);
    setReady(null);
    setPlaying(false);
    setTime(0);
    set(start);
    setOwn({ url: URL.createObjectURL(file), name: file.name.replace(/\.[^.]+$/, '') });
  };

  const save = () => {
    const out = document.createElement('canvas');
    out.width = glCanvas.current.width;
    out.height = glCanvas.current.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(glCanvas.current, 0, 0);
    ctx.drawImage(topCanvas.current, 0, 0);
    saveCanvas(own ? out : withCredit(out), fileName(own ? own.name : item.title, 'frame'));
  };

  const text = state.text;
  const addText = () => set((s) => ({ ...s, text: { value: 'Your title', x: 0.5, y: 0.82, size: 0.07, color: '#ffffff' }, hidden: { ...s.hidden, text: false } }));
  const setText = (change, tag) => set((s) => ({ ...s, text: { ...s.text, ...change } }), `text-${tag}`);
  const hide = (layer) => set((s) => ({ ...s, hidden: { ...s.hidden, [layer]: !s.hidden[layer] } }));
  const shown = !before && !state.hidden.look;
  const look = shown ? state.look : plainLook;

  const rows = [
    ...(text ? [{ id: 'text', name: text.value || 'Empty text', range: 'textRange', tone: '#f3a4dd' }] : []),
    { id: 'look', name: 'Adjustments', range: 'lookRange', tone: '#f9d63a' },
  ];
  const ticks = full && length ? Array.from({ length: 6 }, (_, i) => i / 5) : [];

  return (
    <div className="desk video-desk" data-full={full} onKeyDown={onKeyDown}>
      <div className="desk-bar">
        <div className="desk-options">
          <button type="button" className="mini" onClick={addText} disabled={Boolean(text)}><LuType aria-hidden="true" /> Add title</button>
          <span className="hint">{full ? 'Space plays. Comma and full stop step one frame.' : 'Press play on the film, then change its look while it runs.'}</span>
        </div>
        <div className="desk-actions">
          <button type="button" className="mini icon" disabled={!canUndo} onClick={undo} aria-label="Undo"><LuUndo2 /></button>
          <button type="button" className="mini icon" disabled={!canRedo} onClick={redo} aria-label="Redo"><LuRedo2 /></button>
          <button type="button" className="mini" aria-pressed={before} onClick={() => setBefore(!before)}>Before</button>
          {full && <button type="button" className="mini strong" disabled={!ready} onClick={save}>Save frame</button>}
        </div>
      </div>

      <div className="stage">
        <div className="sheet-of" style={{ '--ratio': ratio }}>
          {full ? (
            <>
              <video
                key={url}
                ref={video}
                src={url}
                crossOrigin={own ? undefined : 'anonymous'}
                playsInline
                preload="auto"
                onLoadedData={(e) => setReady(e.currentTarget)}
                onSeeked={paint}
                onPlay={() => setPlaying(true)}
                onPause={(e) => !e.currentTarget.ended && setPlaying(false)}
                onError={() => { setFailed(true); setReady(null); }}
              />
              <canvas ref={glCanvas} role="img" aria-label={own ? own.name : item.title} onClick={toggle} />
              <canvas ref={topCanvas} className="through" />
            </>
          ) : (
            <>
              <iframe className="compact" src={item.embed} title={item.title} allow="autoplay; fullscreen" allowFullScreen style={cssLook(look)} />
              <div className="through warmth" style={cssWarmth(look)} />
              <div className="through vignette" style={cssVignette(look)} />
              {text && !before && !state.hidden.text && (
                <svg className="through" viewBox={`0 0 ${1000 * ratio} 1000`} aria-hidden="true">
                  <text x={text.x * 1000 * ratio} y={text.y * 1000} fill={text.color} fontSize={text.size * 1000 * Math.max(1, ratio)}>{text.value}</text>
                </svg>
              )}
            </>
          )}
        </div>
      </div>

      <div className="side">
        <LookPanels
          look={state.look}
          setLook={(l, tag) => set((s) => ({ ...s, look: l, hidden: { ...s.hidden, look: false } }), tag)}
          picture={full ? ready : fileFor(item.src, true)}
          simple={!full}
        />
        {text && (
          <Panel title="Title">
            <input className="field" aria-label="Title text" value={text.value} maxLength={60} onChange={(e) => setText({ value: e.target.value }, 'value')} />
            <Slider name="Size" min={20} max={200} value={Math.round(text.size * 1000)} onChange={(v) => setText({ size: v / 1000 }, 'size')} />
            <Slider name="Across" value={Math.round(text.x * 100)} onChange={(v) => setText({ x: v / 100 }, 'x')} />
            <Slider name="Down" value={Math.round(text.y * 100)} onChange={(v) => setText({ y: v / 100 }, 'y')} />
            <Swatches value={text.color} onChange={(color) => setText({ color }, 'color')} />
          </Panel>
        )}
        <Panel title="Your own video">
          <p>{full ? 'Your video stays on your device.' : 'Open a video from your device to cut it on a timeline. It is not uploaded.'}</p>
          <OpenFile accept="video/*" onFile={openOwn}>Open a video</OpenFile>
          {failed && own && <p role="alert">This browser cannot open that video. Try an MP4 file.</p>}
        </Panel>
      </div>

      <div className="timeline">
        {full && (
          <div className="transport">
            <button type="button" className="mini icon" onClick={() => step(-1)} aria-label="One frame back"><LuStepBack /></button>
            <button type="button" className="mini icon strong" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <LuPause /> : <LuPlay />}</button>
            <button type="button" className="mini icon" onClick={() => step(1)} aria-label="One frame forward"><LuStepForward /></button>
            <span className="number">{clock(time)} / {clock(length)}</span>
            <button type="button" className="mini icon" aria-pressed={muted} onClick={() => setMuted(!muted)} aria-label="Mute">{muted ? <LuVolumeX /> : <LuVolume2 />}</button>
            <div className="speeds" role="group" aria-label="Speed">
              {[0.25, 0.5, 1, 2].map((s) => <button key={s} type="button" className="mini" aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}×</button>)}
            </div>
          </div>
        )}
        <div className="rows">
          {full && (
            <div className="row-line ruler-line">
              <span />
              <div
                className="lane scrub"
                ref={lane}
                role="slider"
                tabIndex={0}
                aria-label="Time"
                aria-valuemin={0}
                aria-valuemax={Math.round(length)}
                aria-valuenow={Math.round(time)}
                aria-valuetext={clock(time)}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ready?.pause(); scrub(e); }}
                onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e)}
                onKeyDown={(e) => {
                  const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                  if (by) { e.preventDefault(); seek(time + by); }
                }}
              >
                {ticks.map((t) => <span key={t} style={{ left: `${t * 100}%` }}>{clock(t * length).replace(/\.\d+$/, '')}</span>)}
                <i className="head-line" style={{ left: `${length ? (time / length) * 100 : 0}%` }} />
              </div>
            </div>
          )}
          {rows.map((r) => (
            <div className="row-line" key={r.id}>
              <div className="row-name">
                <button type="button" className="mini icon" onClick={() => hide(r.id)} aria-label={`${state.hidden[r.id] ? 'Show' : 'Hide'} ${r.name}`}>{state.hidden[r.id] ? <LuEyeOff /> : <LuEye />}</button>
                <span>{r.name}</span>
                {r.id === 'text' && <button type="button" className="mini icon" onClick={() => set({ text: null })} aria-label="Delete title"><LuTrash2 /></button>}
              </div>
              {full && <div className="lane"><Bar name={r.name} range={state[r.range]} tone={r.tone} onChange={(v, tag) => set({ [r.range]: v }, tag)} /></div>}
            </div>
          ))}
          <div className="row-line">
            <div className="row-name"><span className="mini icon still" /><span>{own ? own.name : item.title}</span></div>
            {full && <div className="lane"><Bar name="Film" range={state.clip} tone="#7ad0c8" onChange={(v, tag) => set({ clip: v }, tag)} /></div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDesk;
