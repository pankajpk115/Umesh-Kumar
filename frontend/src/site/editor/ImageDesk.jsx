import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LuBrush, LuCrop, LuEraser, LuEye, LuEyeOff, LuFlipHorizontal2, LuHand, LuRedo2, LuRotateCw, LuTrash2, LuType, LuUndo2, LuZoomIn, LuZoomOut,
} from 'react-icons/lu';
import { fileFor } from './files';
import { createEngine, wholeFrame } from './engine';
import { plainLook } from './look';
import { drawOverlay, fromSource, textAt, toSource } from './overlay';
import { LookPanels, OpenFile, Panel, Slider, Swatches, Tool, fileName, saveCanvas, withCredit } from './parts';
import { useHistory } from './useHistory';

const start = { look: plainLook, crop: wholeFrame, turn: 0, flip: false, strokes: [], texts: [], hidden: {} };
const tools = [
  { id: 'move', name: 'Move', key: 'V', icon: LuHand },
  { id: 'crop', name: 'Crop', key: 'C', icon: LuCrop },
  { id: 'brush', name: 'Brush', key: 'B', icon: LuBrush },
  { id: 'erase', name: 'Eraser', key: 'E', icon: LuEraser },
  { id: 'text', name: 'Text', key: 'T', icon: LuType },
];
const hints = {
  move: 'Drag to move around. Scroll to zoom.',
  crop: 'Drag the frame or its corners, then apply.',
  brush: 'Paint on the picture.',
  erase: 'Rub out paint. The photo stays safe.',
  text: 'Click the picture to add text. Drag text to move it.',
};
const shapes = [['Free', null], ['Square', 1], ['4:5', 4 / 5], ['9:16', 9 / 16], ['16:9', 16 / 9]];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const ImageDesk = ({ item }) => {
  const { state, set, undo, redo, canUndo, canRedo } = useHistory(start);
  const [tool, setTool] = useState('move');
  const [picture, setPicture] = useState(null);
  const [own, setOwn] = useState(null); // a file the visitor opened
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState(null); // crop frame being drawn
  const [shape, setShape] = useState(null);
  const [brush, setBrush] = useState({ size: 0.014, color: '#f9d63a' });
  const [picked, setPicked] = useState(null); // id of the chosen text
  const [before, setBefore] = useState(false);
  const [zoom, setZoom] = useState({ by: 1, x: 0, y: 0 });
  const [live, setLive] = useState(null); // stroke in progress
  const glCanvas = useRef(null);
  const topCanvas = useRef(null);
  const stage = useRef(null);
  const engine = useRef(null);
  const drag = useRef(null);
  const fingers = useRef(new Map());
  const pinch = useRef(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => active && setPicture(img);
    img.onerror = () => active && setFailed(true);
    img.src = own?.url || fileFor(item.src);
    return () => {
      active = false;
      if (own) URL.revokeObjectURL(own.url);
    };
  }, [item.src, own]);

  // Size of the picture once turned
  const { width, height } = useMemo(() => {
    if (!picture) return { width: Math.round(1000 * item.ratio), height: 1000 };
    const scale = Math.min(1, 1920 / Math.max(picture.naturalWidth, picture.naturalHeight));
    const w = Math.round(picture.naturalWidth * scale);
    const h = Math.round(picture.naturalHeight * scale);
    return state.turn % 2 ? { width: h, height: w } : { width: w, height: h };
  }, [picture, state.turn, item.ratio]);

  const cropping = tool === 'crop' && draft;
  const crop = cropping ? wholeFrame : state.crop;
  const outW = Math.max(1, Math.round(width * crop.w));
  const outH = Math.max(1, Math.round(height * crop.h));

  useEffect(() => {
    if (!picture) return;
    engine.current ??= createEngine(glCanvas.current);
    if (!engine.current) {
      setFailed(true);
      return;
    }
    const look = before || state.hidden.look ? plainLook : state.look;
    engine.current.draw(picture, { look, width: outW, height: outH, crop, turn: state.turn, flip: state.flip });
  }, [picture, state.look, state.hidden.look, state.turn, state.flip, crop, outW, outH, before]);

  useEffect(() => {
    const canvas = topCanvas.current;
    canvas.width = outW;
    canvas.height = outH;
    const paint = () => drawOverlay(canvas.getContext('2d'), {
      strokes: before || state.hidden.paint ? [] : [...state.strokes, ...(live ? [live] : [])],
      texts: before || state.hidden.text ? [] : state.texts,
      view: state, crop, width, height,
      selected: tool === 'text' ? picked : null,
    });
    paint();
    if (state.texts.length) document.fonts.load('800 40px Anybody').then(paint);
  }, [state, live, crop, outW, outH, width, height, before, tool, picked]);

  const pickTool = (id) => {
    setTool(id);
    setDraft(id === 'crop' ? state.crop : null);
    setShape(null);
    if (id !== 'move') setBefore(false);
    if (id !== 'text') setPicked(null);
  };

  const text = state.texts.find((t) => t.id === picked);
  const changeText = (change, tag) =>
    set((s) => ({ ...s, texts: s.texts.map((t) => (t.id === picked ? { ...t, ...change } : t)) }), `text-${picked}-${tag}`);

  const removeText = (id) => {
    set((s) => ({ ...s, texts: s.texts.filter((t) => t.id !== id) }));
    if (picked === id) setPicked(null);
  };

  const applyCrop = () => {
    set({ crop: draft });
    setZoom({ by: 1, x: 0, y: 0 });
    setTool('move');
    setDraft(null);
  };

  const pickShape = (ratio) => {
    setShape(ratio);
    if (!ratio) return;
    const r = ratio * (height / width); // ratio in 0-to-1 space
    const w = Math.min(1, r);
    const h = w / r;
    setDraft({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };

  // Pointer position on the turned, uncropped picture, 0 to 1
  const point = (e) => {
    const box = topCanvas.current.getBoundingClientRect();
    return {
      x: crop.x + ((e.clientX - box.left) / box.width) * crop.w,
      y: crop.y + ((e.clientY - box.top) / box.height) * crop.h,
    };
  };

  // Two fingers zoom and move the picture, whichever tool is chosen
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return { by: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  const onPointerDown = (e) => {
    if (e.button || !picture || e.target.closest('button, .crop-frame')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.current.size > 1) {
      setLive(null);
      drag.current = null;
      pinch.current = fingers.current.size === 2 ? spread() : null;
      return;
    }
    const p = point(e);
    if (tool === 'move') drag.current = { x: e.clientX - zoom.x, y: e.clientY - zoom.y };
    if (tool === 'brush' || tool === 'erase') {
      setLive({ erase: tool === 'erase', color: brush.color, size: brush.size * (tool === 'erase' ? 2 : 1) * crop.w, points: [toSource(p, state)] });
    }
    if (tool === 'text') {
      const hit = textAt(state.texts, toSource(p, state), state, width, height);
      if (hit) {
        const c = fromSource(hit, state);
        drag.current = { text: hit.id, dx: c.x - p.x, dy: c.y - p.y, tag: `move-${Date.now()}` };
        setPicked(hit.id);
      } else if (p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) {
        const id = Date.now();
        set((s) => ({ ...s, texts: [...s.texts, { id, value: 'Your text', size: 0.07 * crop.w, color: brush.color, ...toSource(p, s) }], hidden: { ...s.hidden, text: false } }));
        setPicked(id);
      }
    }
  };

  const onPointerMove = (e) => {
    if (fingers.current.has(e.pointerId)) fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current) {
      const was = pinch.current;
      const now = spread();
      pinch.current = now;
      zoomBy(now.by / was.by);
      setZoom((z) => ({ ...z, x: z.x + now.x - was.x, y: z.y + now.y - was.y }));
      return;
    }
    if (live) {
      const more = (e.nativeEvent.getCoalescedEvents?.() || [e]).map((ev) => toSource(point(ev), state));
      setLive((s) => s && { ...s, points: [...s.points, ...(more.length ? more : [toSource(point(e), state)])] });
      return;
    }
    const d = drag.current;
    if (!d) return;
    if (d.text) {
      const p = point(e);
      const to = toSource({ x: clamp(p.x + d.dx, 0, 1), y: clamp(p.y + d.dy, 0, 1) }, state);
      set((s) => ({ ...s, texts: s.texts.map((t) => (t.id === d.text ? { ...t, ...to } : t)) }), d.tag);
    } else setZoom((z) => ({ ...z, x: e.clientX - d.x, y: e.clientY - d.y }));
  };

  const onPointerUp = (e) => {
    fingers.current.delete(e.pointerId);
    if (pinch.current) {
      pinch.current = null;
      return;
    }
    if (live) set((s) => ({ ...s, strokes: [...s.strokes, live], hidden: { ...s.hidden, paint: false } }));
    setLive(null);
    drag.current = null;
  };

  const zoomBy = (factor) => setZoom((z) => {
    const by = clamp(z.by * factor, 0.5, 8);
    return by === 1 ? { by, x: 0, y: 0 } : { by, x: z.x * (by / z.by), y: z.y * (by / z.by) };
  });

  // React's wheel listener cannot stop the page from scrolling
  useEffect(() => {
    const el = stage.current;
    const onWheel = (e) => {
      e.preventDefault();
      zoomBy(Math.exp(-e.deltaY * 0.0015));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const onKeyDown = (e) => {
    if (e.target.matches('input:not([type="range"]), textarea')) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === 'z') {
      e.preventDefault();
      (e.shiftKey ? redo : undo)();
    } else if ((e.ctrlKey || e.metaKey) && key === 'y') {
      e.preventDefault();
      redo();
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const next = tools.find((t) => t.key.toLowerCase() === key);
      if (next) pickTool(next.id);
      if (e.key === 'Delete' && text) removeText(text.id);
      if (e.key === 'Enter' && cropping && !e.target.closest('button')) applyCrop();
      if (e.key === 'Escape' && cropping) {
        e.preventDefault();
        pickTool('move');
      }
    }
  };

  const save = () => {
    const out = document.createElement('canvas');
    const scale = own ? 1 : Math.min(1, 1280 / outW);
    out.width = Math.round(outW * scale);
    out.height = Math.round(outH * scale);
    const ctx = out.getContext('2d');
    ctx.drawImage(glCanvas.current, 0, 0, out.width, out.height);
    // Draw paint and text again, without the outline around chosen text
    const top = document.createElement('canvas');
    top.width = outW;
    top.height = outH;
    drawOverlay(top.getContext('2d'), {
      strokes: before || state.hidden.paint ? [] : state.strokes,
      texts: before || state.hidden.text ? [] : state.texts,
      view: state, crop, width, height,
    });
    ctx.drawImage(top, 0, 0, out.width, out.height);
    saveCanvas(own ? out : withCredit(out), fileName(own ? own.name : item.title, 'edit'));
  };

  const openOwn = (file) => {
    setFailed(false);
    set(start);
    setPicked(null);
    setZoom({ by: 1, x: 0, y: 0 });
    setOwn({ url: URL.createObjectURL(file), name: file.name.replace(/\.[^.]+$/, '') });
  };

  const hide = (layer) => set((s) => ({ ...s, hidden: { ...s.hidden, [layer]: !s.hidden[layer] } }));
  const dragCrop = (corner) => ({
    onPointerDown: (e) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { from: point(e), was: draft };
    },
    onPointerMove: (e) => {
      e.stopPropagation();
      const d = drag.current;
      if (!d?.was) return;
      const p = point(e);
      const dx = p.x - d.from.x;
      const dy = p.y - d.from.y;
      const w = d.was;
      if (corner === undefined) {
        setDraft({ ...w, x: clamp(w.x + dx, 0, 1 - w.w), y: clamp(w.y + dy, 0, 1 - w.h) });
        return;
      }
      const left = corner % 2 === 0;
      const up = corner < 2;
      const right = w.x + w.w;
      const bottom = w.y + w.h;
      let x1 = left ? clamp(w.x + dx, 0, right - 0.05) : w.x;
      let x2 = left ? right : clamp(right + dx, w.x + 0.05, 1);
      let y1 = up ? clamp(w.y + dy, 0, bottom - 0.05) : w.y;
      let y2 = up ? bottom : clamp(bottom + dy, w.y + 0.05, 1);
      if (shape) {
        const r = shape * (height / width);
        const room = up ? y2 : 1 - y1;
        const tall = Math.min((x2 - x1) / r, room);
        const wide = tall * r;
        if (left) x1 = x2 - wide;
        else x2 = x1 + wide;
        if (up) y1 = y2 - tall;
        else y2 = y1 + tall;
      }
      setDraft({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      drag.current = null;
    },
  });

  const layers = [
    ...state.texts.map((t) => ({ id: t.id, name: t.value || 'Empty text', kind: 'text', text: t })),
    ...(state.strokes.length ? [{ id: 'paint', name: 'Paint', kind: 'paint' }] : []),
    { id: 'look', name: 'Adjustments', kind: 'look' },
  ];

  return (
    <div className="desk image-desk" onKeyDown={onKeyDown}>
      <div className="desk-bar">
        <div className="desk-options">
          {tool === 'move' && (
            <>
              <button type="button" className="mini icon" onClick={() => zoomBy(1 / 1.3)} aria-label="Zoom out"><LuZoomOut /></button>
              <span className="number">{Math.round(zoom.by * 100)}%</span>
              <button type="button" className="mini icon" onClick={() => zoomBy(1.3)} aria-label="Zoom in"><LuZoomIn /></button>
              <button type="button" className="mini" onClick={() => setZoom({ by: 1, x: 0, y: 0 })}>Fit</button>
              <button type="button" className="mini icon" aria-label="Turn right" onClick={() => set((s) => ({ ...s, turn: (s.turn + 1) % 4, crop: { x: 1 - s.crop.y - s.crop.h, y: s.crop.x, w: s.crop.h, h: s.crop.w } }))}><LuRotateCw /></button>
              <button type="button" className="mini icon" aria-label="Flip" onClick={() => set((s) => ({ ...s, flip: !s.flip, crop: { ...s.crop, x: 1 - s.crop.x - s.crop.w } }))}><LuFlipHorizontal2 /></button>
            </>
          )}
          {cropping && (
            <>
              {shapes.map(([name, r]) => (
                <button key={name} type="button" className="mini" aria-pressed={shape === r} onClick={() => pickShape(r)}>{name}</button>
              ))}
              <button type="button" className="mini strong" onClick={applyCrop}>Apply crop</button>
              <button type="button" className="mini" onClick={() => pickTool('move')}>Cancel</button>
            </>
          )}
          {(tool === 'brush' || tool === 'erase') && (
            <>
              <Slider name="Size" min={2} max={60} value={Math.round(brush.size * 1000)} onChange={(v) => setBrush({ ...brush, size: v / 1000 })} />
              {tool === 'brush' && <Swatches value={brush.color} onChange={(color) => setBrush({ ...brush, color })} />}
            </>
          )}
          {tool === 'text' && text && (
            <>
              <input className="field" aria-label="Text" value={text.value} maxLength={60} onChange={(e) => changeText({ value: e.target.value }, 'value')} />
              <Slider name="Size" min={15} max={220} value={Math.round(text.size * 1000)} onChange={(v) => changeText({ size: v / 1000 }, 'size')} />
              <Swatches value={text.color} onChange={(color) => { changeText({ color }, 'color'); setBrush({ ...brush, color }); }} />
            </>
          )}
          <span className="hint">{hints[tool]}</span>
        </div>
        <div className="desk-actions">
          <button type="button" className="mini icon" disabled={!canUndo} onClick={undo} aria-label="Undo"><LuUndo2 /></button>
          <button type="button" className="mini icon" disabled={!canRedo} onClick={redo} aria-label="Redo"><LuRedo2 /></button>
          <button type="button" className="mini" aria-pressed={before} onClick={() => setBefore(!before)}>Before</button>
          <button type="button" className="mini strong" disabled={!picture || failed || Boolean(cropping)} onClick={save}>Save image</button>
        </div>
      </div>

      <div className="tools" role="group" aria-label="Tools">
        {tools.map((t) => (
          <Tool key={t.id} icon={t.icon} name={t.name} shortKey={t.key} aria-pressed={tool === t.id} onClick={() => pickTool(t.id)} />
        ))}
      </div>

      <div className="stage" ref={stage} data-tool={tool} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {failed ? (
          <img className="plain" src={own?.url || fileFor(item.src)} alt={item.title} />
        ) : (
          <div className="sheet-of" role="img" aria-label={own ? own.name : item.title} style={{ '--ratio': outW / outH, transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.by})` }}>
            <canvas ref={glCanvas} />
            <canvas ref={topCanvas} />
            {cropping && (
              <div className="crop-frame" style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, width: `${draft.w * 100}%`, height: `${draft.h * 100}%` }} {...dragCrop()}>
                {[0, 1, 2, 3].map((c) => <i key={c} data-corner={c} {...dragCrop(c)} />)}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="side">
        <LookPanels look={state.look} setLook={(look, tag) => set((s) => ({ ...s, look, hidden: { ...s.hidden, look: false } }), tag)} picture={picture} />
        <Panel title="Layers">
          <ul className="layer-list">
            {layers.map((l) => (
              <li key={l.id} data-on={l.id === picked}>
                <button type="button" className="mini icon" onClick={() => hide(l.kind)} aria-label={`${state.hidden[l.kind] ? 'Show' : 'Hide'} ${l.kind === 'text' ? 'text' : l.name}`}>
                  {state.hidden[l.kind] ? <LuEyeOff /> : <LuEye />}
                </button>
                {l.text ? (
                  <button type="button" className="layer-pick" onClick={() => { pickTool('text'); setPicked(l.id); }}>{l.name}</button>
                ) : <span>{l.name}</span>}
                {l.kind !== 'look' && (
                  <button type="button" className="mini icon" aria-label={`Delete ${l.name}`} onClick={() => (l.text ? removeText(l.id) : set({ strokes: [] }))}><LuTrash2 /></button>
                )}
              </li>
            ))}
            <li><span className="mini icon still" /><span>{own ? own.name : item.title}</span></li>
          </ul>
        </Panel>
        <Panel title="Your own photo">
          <p>Try the tools on your own photo. It stays on your device.</p>
          <OpenFile accept="image/*" onFile={openOwn}>Open a photo</OpenFile>
        </Panel>
      </div>
    </div>
  );
};

export default ImageDesk;
