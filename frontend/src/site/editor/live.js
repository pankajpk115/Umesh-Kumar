import * as THREE from 'three';
import { FLOOR, loadModel } from './model';

const DARK = '#141414';

/** One turning model, drawn twice: finished on the left of the split, wireframe on the right */
export const createLive = (host) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // once per frame is enough for both halves
  renderer.setScissorTest(true);
  renderer.debug.checkShaderErrors = false; // the check makes the page wait for the graphics card
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const light = new THREE.DirectionalLight('#ffffff', 2.4);
  light.position.set(3.4, 5, 4.9);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.04;
  Object.assign(light.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  const table = new THREE.Group();
  scene.add(new THREE.HemisphereLight('#ffffff', '#9a9a9a', 2.3), light, floor, table);

  // Draws a new model part by part where nobody sees it, a little in each frame, because
  // the first picture of a part takes far longer than the ones after it
  const rehearse = async (next) => {
    const all = [];
    next.holder.traverse((o) => (o.isMesh || o.isLine) && all.push(o));
    let started = performance.now();
    for (const shading of ['picture', 'wire']) {
      for (const part of all) {
        if (gone) return;
        next.show(shading);
        if (part.visible) {
          all.forEach((o) => o.layers.set(o === part ? 0 : 1)); // the camera only sees layer 0
          if (model) table.remove(model.holder);
          table.add(next.holder);
          floor.visible = shading === 'picture';
          renderer.shadowMap.needsUpdate = floor.visible;
          renderer.setScissor(0, 0, 0, 0);
          renderer.render(scene, camera);
          table.remove(next.holder);
          if (model) table.add(model.holder);
          all.forEach((o) => o.layers.set(0));
          draw();
        }
        if (performance.now() - started > 6) {
          await new Promise(requestAnimationFrame);
          started = performance.now();
        }
      }
    }
  };

  // The graphics card prepares every material in the background. Without this the page
  // stands still for the first picture of a model.
  const load = async (item) => {
    const next = await loadModel(item.model, { ...item, wire: '#f9d63a' });
    for (const shading of ['picture', 'wire']) {
      next.show(shading);
      await renderer.compileAsync(next.holder, camera, scene);
    }
    await rehearse(next);
    return next;
  };

  const loaded = new Map();
  let model = null;
  let wanted = null;
  let backdrop = '#dfe3e6';
  let split = 0.5;
  let yaw = -0.5;
  let pitch = 0.12;
  let spin = 0; // speed left over from a drag
  let moving = false;
  let active = false;
  let time = 0;
  let needs = true;
  let gone = false;
  let width = 0;
  let height = 0;

  const draw = () => {
    if (!model || !width) return;
    const far = 8.4 * Math.max(1, 1.12 / camera.aspect);
    camera.position.set(0, Math.sin(pitch) * far, Math.cos(pitch) * far);
    camera.lookAt(0, -0.1, 0);
    table.rotation.y = yaw;
    const cut = Math.round(split * width);
    renderer.shadowMap.needsUpdate = true;
    if (cut > 0) {
      renderer.setScissor(0, 0, cut, height);
      renderer.setClearColor(backdrop);
      model.show('picture');
      floor.visible = true;
      renderer.render(scene, camera);
    }
    if (cut < width) {
      renderer.setScissor(cut, 0, width - cut, height);
      renderer.setClearColor(DARK);
      model.show('wire');
      floor.visible = false;
      renderer.render(scene, camera);
    }
  };

  let raf;
  let last = 0;
  const loop = (ms) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    if (!active || !model) return;
    if (moving && model.length) {
      time = (time + dt) % model.length;
      model.setTime(time);
      needs = true;
    } else if (moving) {
      yaw += dt * 0.45;
      needs = true;
    }
    if (Math.abs(spin) > 0.01) {
      yaw += spin * dt;
      spin *= 0.94;
      needs = true;
    }
    if (needs) {
      needs = false;
      draw();
    }
  };
  raf = requestAnimationFrame(loop);

  const resize = new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    renderer.setViewport(0, 0, width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(host);

  return {
    /** Resolves to true once the model is on screen, or false if another was asked for meanwhile */
    async show(item) {
      wanted = item.model;
      if (!loaded.has(item.model)) loaded.set(item.model, load(item));
      let next;
      try {
        next = await loaded.get(item.model);
      } catch (error) {
        loaded.delete(item.model); // allow another try
        throw error;
      }
      if (wanted !== item.model) return false;
      table.clear();
      table.add(next.holder);
      model = next;
      backdrop = item.backdrop;
      yaw = model.length ? 0 : -0.5;
      pitch = 0.12;
      spin = 0;
      time = 0;
      model.setTime(0);
      needs = true;
      draw();
      return true;
    },
    setSplit(value) { split = value; needs = true; },
    setMoving(value) { moving = value; },
    setActive(value) { active = value; needs = true; },
    turn(dx, dy) {
      yaw += dx;
      pitch = Math.min(0.8, Math.max(-0.08, pitch + dy));
      needs = true;
    },
    fling(speed) { spin = Math.max(-7, Math.min(7, speed)); },
    dispose() {
      gone = true;
      cancelAnimationFrame(raf);
      resize.disconnect();
      loaded.forEach((p) => p.then((m) => m.dispose(), () => {}));
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
};
