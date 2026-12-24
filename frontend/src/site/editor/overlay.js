// Paint and text sit above the picture. Their points are stored in the original
// file's space (0 to 1), so they stay in place when the picture is cropped or turned.

export const toSource = ({ x, y }, { turn, flip }) => {
  const px = flip ? 1 - x : x;
  return [{ x: px, y }, { x: y, y: 1 - px }, { x: 1 - px, y: 1 - y }, { x: 1 - y, y: px }][turn];
};
export const fromSource = ({ x, y }, { turn, flip }) => {
  const p = [{ x, y }, { x: 1 - y, y: x }, { x: 1 - x, y: 1 - y }, { x: y, y: 1 - x }][turn];
  return flip ? { x: 1 - p.x, y: p.y } : p;
};

export const textFont = (size) => `800 ${size}px Anybody, sans-serif`;

/** width/height: size of the turned, uncropped picture in canvas pixels */
export const drawOverlay = (ctx, { strokes = [], texts = [], view, crop, width, height, selected }) => {
  const unit = Math.max(width, height);
  const place = (p) => {
    const q = fromSource(p, view);
    return [(q.x - crop.x) * width, (q.y - crop.y) * height];
  };
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokes.forEach((s) => {
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.size * unit;
    ctx.beginPath();
    s.points.forEach((p, i) => {
      const [x, y] = place(p);
      if (i) ctx.lineTo(x, y);
      else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 0.01, y);
      }
    });
    ctx.stroke();
  });
  ctx.globalCompositeOperation = 'source-over';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  texts.forEach((t) => {
    const [x, y] = place(t);
    ctx.font = textFont(t.size * unit);
    ctx.fillStyle = t.color;
    ctx.fillText(t.value, x, y);
    if (t.id === selected) {
      const w = ctx.measureText(t.value).width / 2 + unit * 0.012;
      const h = t.size * unit * 0.62;
      ctx.lineWidth = Math.max(1.5, unit / 640);
      ctx.strokeStyle = '#fff';
      ctx.setLineDash([unit / 120, unit / 160]);
      ctx.strokeRect(x - w, y - h, w * 2, h * 2);
      ctx.setLineDash([]);
    }
  });
};

const measure = document.createElement('canvas').getContext('2d');
/** The topmost text under a point (point and result in source space) */
export const textAt = (texts, point, view, width, height) => {
  const unit = Math.max(width, height);
  const q = fromSource(point, view);
  return [...texts].reverse().find((t) => {
    const c = fromSource(t, view);
    measure.font = textFont(t.size * unit);
    const w = measure.measureText(t.value).width / 2 + unit * 0.02;
    return Math.abs(q.x - c.x) * width < w && Math.abs(q.y - c.y) * height < t.size * unit * 0.8;
  });
};
