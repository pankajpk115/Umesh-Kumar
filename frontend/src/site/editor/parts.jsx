import React, { useEffect, useRef } from 'react';
import { createEngine } from './engine';
import { cssLook, cssVignette, cssWarmth, plainLook, presets, sameLook, settings } from './look';

export const Slider = ({ name, value, min = 0, max = 100, step = 1, onChange, show = (v) => v, reset }) => (
  <label className="slider">
    <span>{name}</span>
    <output>{show(value)}</output>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ '--at': `${((value - min) / (max - min)) * 100}%`, '--zero': `${((Math.max(min, 0) - min) / (max - min)) * 100}%` }}
      onChange={(e) => onChange(Number(e.target.value))}
      onDoubleClick={() => reset !== undefined && onChange(reset)}
    />
  </label>
);

export const Tool = ({ icon: Icon, name, shortKey, ...props }) => (
  <button type="button" className="tool" title={shortKey ? `${name} (${shortKey})` : name} aria-keyshortcuts={shortKey} {...props}>
    <Icon aria-hidden="true" />
    <span>{name}</span>
  </button>
);

export const Panel = ({ title, children, className = '' }) => (
  <section className={`panel ${className}`}>
    <h3>{title}</h3>
    {children}
  </section>
);

// One engine draws all the small previews: browsers allow only a few at a time
let previewer;
const getPreviewer = () => {
  if (!previewer) {
    const out = document.createElement('canvas');
    previewer = { out, maker: createEngine(out) };
  }
  return previewer;
};

/** Every filter button shows this very picture with that filter on it */
const Presets = ({ look, onPick, picture, simple }) => {
  const canvases = useRef([]);

  useEffect(() => {
    if (!picture || simple) return;
    const w = picture.naturalWidth || picture.videoWidth;
    const h = picture.naturalHeight || picture.videoHeight;
    const side = Math.min(w, h);
    const crop = { x: (1 - side / w) / 2, y: (1 - side / h) / 2, w: side / w, h: side / h };
    const { out, maker } = getPreviewer();
    if (!maker) return;
    presets.forEach((p, i) => {
      const target = canvases.current[i];
      if (!target) return;
      maker.draw(picture, { live: i === 0, look: p.look, width: 144, height: 144, crop, time: 3.2 });
      target.getContext('2d').drawImage(out, 0, 0, target.width, target.height);
    });
  }, [picture, simple]);

  return (
    <div className="presets-grid">
      {presets.map((p, i) => (!simple || !p.full) && (
        <button key={p.name} type="button" aria-pressed={sameLook(p.look, look)} onClick={() => onPick(p.look)}>
          {simple ? (
            <span className="simple-pic">
              <img src={picture} alt="" referrerPolicy="no-referrer" style={cssLook(p.look)} />
              <i className="warmth" style={cssWarmth(p.look)} />
              <i className="vignette" style={cssVignette(p.look)} />
            </span>
          ) : (
            <canvas ref={(el) => { canvases.current[i] = el; }} width="144" height="144" />
          )}
          {p.name}
        </button>
      ))}
    </div>
  );
};

/** Filters and adjustments. `simple` is for films inside another site's player. */
export const LookPanels = ({ look, setLook, picture, simple }) => (
  <>
    <Panel title="Filters">
      <Presets look={look} onPick={(l) => setLook(l)} picture={picture} simple={simple} />
      {!simple && look.effect !== 'none' && (
        <Slider name="Filter strength" value={look.strength} onChange={(strength) => setLook({ ...look, strength }, 'strength')} />
      )}
    </Panel>
    <Panel title="Adjust">
      {settings.filter((s) => !simple || s.simple).map((s) => (
        <Slider key={s.key} name={s.name} min={s.min} value={look[s.key]} reset={0} onChange={(v) => setLook({ ...look, [s.key]: v }, s.key)} />
      ))}
      <button type="button" className="mini" disabled={sameLook(look, plainLook)} onClick={() => setLook(plainLook)}>Clear all adjustments</button>
    </Panel>
  </>
);

export const colors = ['#ffffff', '#141414', '#f9d63a', '#f2716b', '#7ad0c8', '#f3a4dd'];
const colorNames = ['White', 'Black', 'Yellow', 'Red', 'Teal', 'Pink'];
export const Swatches = ({ value, onChange }) => (
  <div className="swatches" role="group" aria-label="Colour">
    {colors.map((c, i) => (
      <button key={c} type="button" aria-label={colorNames[i]} aria-pressed={c === value} style={{ '--c': c }} onClick={() => onChange(c)} />
    ))}
    <label title="Any colour">
      <span className="sr">Any colour</span>
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  </div>
);

export const OpenFile = ({ accept, onFile, children }) => (
  <label className="mini file">
    {children}
    <input
      type="file"
      accept={accept}
      onChange={(e) => {
        const [file] = e.target.files;
        if (file) onFile(file);
        e.target.value = '';
      }}
    />
  </label>
);

export const saveCanvas = (canvas, name) =>
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');

export const fileName = (title, end) => `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${end}.png`;

/** Adds a strip that names the artist to anything saved from the portfolio */
export const withCredit = (canvas) => {
  const out = document.createElement('canvas');
  const bar = Math.max(30, Math.round(canvas.width * 0.036));
  out.width = canvas.width;
  out.height = canvas.height + bar;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${Math.round(bar * 0.46)}px "Public Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Original work by Umesh Kumar, edited by a visitor', bar * 0.5, canvas.height + bar / 2, out.width - bar);
  return out;
};
