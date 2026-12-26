import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LuDiamond, LuEye, LuEyeOff, LuMove3D, LuOrbit, LuPause, LuPlay, LuRotate3D, LuScale3D, LuTrash2 } from 'react-icons/lu';
import { fileFor } from './files';
import { FRAMES as SHORT, createScene } from './scene';
import { Panel, Slider, Swatches, Tool, fileName, saveCanvas, withCredit } from './parts';

const tools = [
  { id: 'orbit', name: 'View', key: 'V', icon: LuOrbit },
  { id: 'translate', name: 'Move', key: 'G', icon: LuMove3D },
  { id: 'rotate', name: 'Rotate', key: 'R', icon: LuRotate3D },
  { id: 'scale', name: 'Scale', key: 'S', icon: LuScale3D },
];
const shapes = [['flat', 'Screen'], ['cube', 'Cube'], ['cylinder', 'Cylinder'], ['sphere', 'Sphere']];
const shadings = [['wire', 'Wireframe'], ['solid', 'Solid'], ['picture', 'Picture']];
const rest = { p: [0, 0, 0], q: [0, 0, 0, 1], s: [1, 1, 1] };
const turnY = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
// Pictures and still models start with a gentle swing
const swing = [
  { frame: 1, ...rest, q: turnY(-0.5) },
  { frame: 60, ...rest, p: [0, 0.25, 0], q: turnY(0.5) },
  { frame: SHORT, ...rest, q: turnY(-0.5) },
];
// An animated model already moves by itself
const stay = [{ frame: 1, ...rest }];
const firstLook = { shading: 'picture', rough: 0.55, metal: 0, angle: 35, power: 2.4, color: '#ffffff', hidden: {} };
const flat = { twist: 0, bend: 0, wave: 0 };

const SceneDesk = ({ item }) => {
  const host = useRef(null);
  const scene = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tool, setTool] = useState('orbit');
  const [selected, setSelected] = useState(true);
  const [shape, setShape] = useState('flat');
  const [bend, setBend] = useState(flat);
  const [look, setLook] = useState(firstLook);
  const [keys, setKeys] = useState(swing);
  const [frame, setFrame] = useState(1);
  const [playing, setPlaying] = useState(false);
  const track = useRef(null);
  const [animated, setAnimated] = useState(0); // frames in the model's own animation
  const FRAMES = animated || SHORT;
  const fps = animated ? 24 : 30;
  const firstKeys = animated ? stay : swing;

  useEffect(() => {
    let active = true;
    let made;
    try {
      made = createScene(host.current, { ratio: item.ratio, onPick: setSelected });
    } catch {
      setFailed(true);
      return;
    }
    scene.current = made;
    const stop = () => {
      active = false;
      made.dispose();
      scene.current = null;
      setReady(false);
    };
    if (item.model) {
      made.setModel(item.model, item).then((frames) => {
        if (!active) return;
        setAnimated(frames);
        setKeys(frames ? stay : swing);
        made.showFrame(frames ? stay : swing, 1);
        setReady(true);
      }).catch(() => active && setFailed(true));
      return stop;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      made.setPicture(img);
      made.setShape('flat');
      made.showFrame(swing, 1);
      setReady(true);
    };
    img.onerror = () => active && setFailed(true);
    img.src = fileFor(item.src);
    return stop;
  }, [item]);

  useEffect(() => { if (ready) scene.current.setShape(shape); }, [ready, shape]);
  useEffect(() => { if (ready) scene.current.setBend(bend); }, [ready, bend, shape]);
  useEffect(() => { if (ready) scene.current.setLook({ ...look, selected, tool }); }, [ready, look, selected, tool]);
  useEffect(() => { if (ready) scene.current.setWaving(playing); }, [ready, playing]);

  const show = useCallback((f) => {
    setFrame(f);
    scene.current?.showFrame(keys, f);
    if (animated) scene.current?.setTime((f - 1) / fps);
  }, [keys, animated, fps]);

  useEffect(() => {
    if (!playing || !ready) return;
    let id;
    let last;
    let f = frame;
    const tick = (ms) => {
      if (last) f += ((ms - last) / 1000) * fps;
      last = ms;
      if (f > FRAMES) f = 1;
      setFrame(Math.round(f));
      scene.current.showFrame(keys, f);
      if (animated) scene.current.setTime((f - 1) / fps);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // `frame` is only the starting point; reading it live would restart the loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, ready, keys, animated]);

  const addKey = () => setKeys([...keys.filter((k) => k.frame !== frame), { frame, ...scene.current.pose() }].sort((a, b) => a.frame - b.frame));
  const removeKey = () => setKeys(keys.filter((k) => k.frame !== frame));
  const reset = () => {
    setPlaying(false);
    setShape('flat');
    setBend(flat);
    setLook(firstLook);
    setKeys(firstKeys);
    setFrame(1);
    setSelected(true);
    setTool('orbit');
    scene.current.showFrame(firstKeys, 1);
    scene.current.setTime(0);
    scene.current.look('start');
  };
  const pickTool = (id) => {
    setTool(id);
    if (id !== 'orbit') {
      setSelected(true);
      setPlaying(false);
    }
  };
  const scrub = (e) => {
    const box = track.current.getBoundingClientRect();
    show(Math.round(1 + Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (FRAMES - 1)));
  };

  const onKeyDown = (e) => {
    if (!ready || e.ctrlKey || e.metaKey || e.target.matches('input')) return;
    const next = tools.find((t) => t.key.toLowerCase() === e.key.toLowerCase());
    if (next) pickTool(next.id);
    if (e.key.toLowerCase() === 'i') addKey();
    if (e.key === ' ' && !e.target.closest('button')) {
      e.preventDefault();
      setPlaying(!playing);
    }
    const move = { ArrowLeft: [0, -0.1], ArrowRight: [0, 0.1], ArrowUp: [1, 0.1], ArrowDown: [1, -0.1] }[e.key];
    if (move && tool !== 'orbit' && !e.target.closest('[role="slider"]')) {
      e.preventDefault();
      // Turning: left and right spin around the upright axis
      scene.current.nudge(tool, tool === 'rotate' ? 1 - move[0] : move[0], tool === 'rotate' && move[0] ? -move[1] : move[1]);
    }
  };

  const hide = (what) => setLook({ ...look, hidden: { ...look.hidden, [what]: !look.hidden[what] } });
  const at = (f) => `${((f - 1) / (FRAMES - 1)) * 100}%`;
  const onKey = keys.some((k) => k.frame === frame);

  if (failed) return <div className="desk-note"><p>This browser cannot show the 3D scene. You can still see the picture below.</p><img src={fileFor(item.src)} alt={item.title} /></div>;

  return (
    <div className="desk scene-desk" onKeyDown={onKeyDown}>
      <div className="desk-bar">
        <div className="desk-options">
          <div className="join" role="group" aria-label="Shading">
            {shadings.map(([id, name]) => <button key={id} type="button" className="mini" aria-pressed={look.shading === id} onClick={() => setLook({ ...look, shading: id })}>{item.model && id === 'picture' ? 'Textured' : name}</button>)}
          </div>
          <div className="join" role="group" aria-label="Camera">
            {[['front', 'Front'], ['side', 'Side'], ['top', 'Top'], ['start', 'Camera']].map(([id, name]) => <button key={id} type="button" className="mini" onClick={() => scene.current.look(id)}>{name}</button>)}
          </div>
          <span className="hint">{tool === 'orbit' ? 'Drag to look around. Scroll to zoom.' : 'Drag the coloured handles, then add a keyframe.'}</span>
        </div>
        <div className="desk-actions">
          <button type="button" className="mini" onClick={reset}>Reset</button>
          <button type="button" className="mini strong" disabled={!ready} onClick={() => saveCanvas(withCredit(scene.current.render()), fileName(item.title, 'render'))}>Save render</button>
        </div>
      </div>

      <div className="tools" role="group" aria-label="Tools">
        {tools.map((t) => <Tool key={t.id} icon={t.icon} name={t.name} shortKey={t.key} aria-pressed={tool === t.id} onClick={() => pickTool(t.id)} />)}
      </div>

      <div className="stage viewport" ref={host} role="application" tabIndex={0} aria-label={`3D scene with ${item.title}. Choose a tool, then use the arrow keys.`} />

      <div className="side">
        <Panel title="Scene">
          <ul className="layer-list">
            {[['object', item.title], ['light', 'Light'], ['floor', 'Floor grid']].map(([id, name]) => (
              <li key={id} data-on={id === 'object' && selected}>
                <button type="button" className="mini icon" onClick={() => hide(id)} aria-label={`${look.hidden[id] ? 'Show' : 'Hide'} ${name}`}>{look.hidden[id] ? <LuEyeOff /> : <LuEye />}</button>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </Panel>
        {item.model && (
          <Panel title="Model">
            <p className="facts">{item.faces ? `${item.faces.toLocaleString('en-US')} faces, built in Maya.` : 'Rigged and animated in Blender.'}</p>
            <p className="facts">{animated ? 'Press play to watch the animation, and look around while it runs.' : 'Choose Wireframe to see how it is built.'}</p>
          </Panel>
        )}
        {!item.model && <><Panel title="Shape">
          <div className="choices">
            {shapes.map(([id, name]) => <button key={id} type="button" className="mini" aria-pressed={shape === id} onClick={() => setShape(id)}>{name}</button>)}
          </div>
          {[['bend', 'Bend'], ['twist', 'Twist'], ['wave', 'Wave']].map(([k, name]) => (
            <Slider key={k} name={name} min={k === 'wave' ? 0 : -100} value={Math.round(bend[k] * 100)} reset={0} onChange={(v) => setBend({ ...bend, [k]: v / 100 })} />
          ))}
        </Panel>
        <Panel title="Surface">
          <Slider name="Shine" value={Math.round((1 - look.rough) * 100)} onChange={(v) => setLook({ ...look, rough: 1 - v / 100 })} />
          <Slider name="Metal" value={Math.round(look.metal * 100)} onChange={(v) => setLook({ ...look, metal: v / 100 })} />
        </Panel></>}
        <Panel title="Light">
          <Slider name="Direction" min={-180} max={180} value={look.angle} show={(v) => `${v}°`} onChange={(angle) => setLook({ ...look, angle })} />
          <Slider name="Strength" max={80} value={Math.round(look.power * 10)} onChange={(v) => setLook({ ...look, power: v / 10 })} />
          <Swatches value={look.color} onChange={(color) => setLook({ ...look, color })} />
        </Panel>
      </div>

      <div className="timeline">
        <div className="transport">
          <button type="button" className="mini icon strong" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <LuPause /> : <LuPlay />}</button>
          <span className="number">Frame {frame}</span>
          <button type="button" className="mini" onClick={addKey} disabled={playing || !ready}><LuDiamond aria-hidden="true" /> Add keyframe</button>
          <button type="button" className="mini" onClick={removeKey} disabled={playing || !onKey}><LuTrash2 aria-hidden="true" /> Delete keyframe</button>
        </div>
        <div
          className="lane scrub keys"
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label="Frame"
          aria-valuemin={1}
          aria-valuemax={FRAMES}
          aria-valuenow={frame}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setPlaying(false); scrub(e); }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && scrub(e)}
          onKeyDown={(e) => {
            const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (by) { e.preventDefault(); setPlaying(false); show(Math.min(FRAMES, Math.max(1, frame + by))); }
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6].map((n) => Math.max(1, Math.round((FRAMES / 6 / 5)) * 5 * n)).filter((f) => f <= FRAMES).map((f) => <span key={f} style={{ left: at(f) }}>{f}</span>)}
          {keys.map((k) => <b key={k.frame} style={{ left: at(k.frame) }} data-on={k.frame === frame} />)}
          <i className="head-line" style={{ left: at(frame) }} />
        </div>
      </div>
    </div>
  );
};

export default SceneDesk;
