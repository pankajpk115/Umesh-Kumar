import React, { useRef, useState } from 'react';
import ResponsiveImage from '../../components/ResponsiveImage';
import { variantPath } from '../../utils/imageWidths';
import { models } from '../data';
import { useViewer } from '../Viewer';

const ZOOM = 2.6;
const clamp = (v) => Math.min(1, Math.max(0, v));

const Models = () => {
  const [index, setIndex] = useState(1);
  const [spot, setSpot] = useState([0.16, 0.36]);
  const sheet = useRef(null);
  const open = useViewer();
  const model = models[index];

  const follow = (e) => {
    const box = sheet.current.getBoundingClientRect();
    setSpot([clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height)]);
  };

  const onKeyDown = (e) => {
    const by = { ArrowLeft: [-0.04, 0], ArrowRight: [0.04, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[e.key];
    if (!by) return;
    e.preventDefault();
    setSpot(([x, y]) => [clamp(x + by[0]), clamp(y + by[1])]);
  };

  return (
    <section className="models">
      <div className="models-head">
        <h2>Look into the mesh</h2>
        <p>Move the glass over a model to compare the wireframe with the finished surface.</p>
      </div>
      <div className="sheet-wrap">
        <div
          className="sheet"
          ref={sheet}
          style={{ '--ratio': model.ratio, '--x': spot[0], '--y': spot[1], '--zoom': ZOOM }}
          tabIndex={0}
          role="application"
          aria-label={`${model.title} model sheet. Use the arrow keys to move the magnifying glass.`}
          onPointerMove={follow}
          onPointerDown={follow}
          onKeyDown={onKeyDown}
        >
          <ResponsiveImage
            key={model.src}
            src={model.src}
            alt={`${model.title}: 3D model shown as wireframe and finished render`}
            boxRatio={model.ratio}
            boxWidths={[['(min-width: 800px)', 65], [null, 95]]}
            draggable={false}
          />
          <span className="glass" aria-hidden="true">
            <span style={{ backgroundImage: `url("${encodeURI(variantPath(model.src, 1920))}")` }} />
          </span>
        </div>
      </div>
      <div className="models-pick" role="group" aria-label="Choose a model">
        {models.map((m, i) => (
          <button key={m.src} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <ResponsiveImage src={m.src} alt="" boxRatio={1.4} boxWidths={[[null, 18]]} />
            {m.title}
          </button>
        ))}
      </div>
      <button type="button" className="btn" onClick={() => open(model, models)}>Open {model.title} in the 3D editor</button>
    </section>
  );
};

export default Models;
