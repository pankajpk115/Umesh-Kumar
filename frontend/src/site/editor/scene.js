import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cartoon, outline } from './cartoon';

export const FRAMES = 120;

const makeShape = (shape, ratio) => {
  const h = ratio > 1 ? 2.6 : 3.2;
  const w = h * ratio;
  if (shape === 'cube') return new THREE.BoxGeometry(2.2, 2.2, 2.2, 12, 12, 12);
  if (shape === 'cylinder') return new THREE.CylinderGeometry(1.25, 1.25, (2.5 * Math.PI) / Math.max(ratio, 1.6), 48, 16, true);
  if (shape === 'sphere') return new THREE.SphereGeometry(1.55, 40, 24);
  return new THREE.PlaneGeometry(w, h, 36, 20);
};

/** A small 3D scene: one object that wears the picture, a movable light and a floor grid */
export const createScene = (host, { ratio, onPick }) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  host.append(renderer.domElement);
  renderer.domElement.tabIndex = -1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#3a3a3a');
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.minDistance = 2;
  orbit.maxDistance = 22;
  orbit.maxPolarAngle = Math.PI * 0.54; // stay above the floor

  const grid = new THREE.GridHelper(20, 20, '#6a6a6a', '#505050');
  grid.position.y = -1.8;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.81;
  floor.receiveShadow = true;

  const ambient = new THREE.HemisphereLight('#ffffff', '#9a9a9a', 2.3);
  const light = new THREE.DirectionalLight('#ffffff', 2.4);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.normalBias = 0.04; // stops a surface from striping itself with its own shadow
  Object.assign(light.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });

  const material = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  mesh.castShadow = true;
  const wires = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: '#f2716b', wireframe: true, transparent: true, opacity: 0.55 }));
  mesh.add(wires);
  scene.add(grid, floor, ambient, light, mesh);

  const gizmo = new TransformControls(camera, renderer.domElement);
  gizmo.attach(mesh);
  gizmo.setSize(0.85);
  const helper = gizmo.getHelper();
  scene.add(helper);
  gizmo.addEventListener('dragging-changed', (e) => {
    orbit.enabled = !e.value;
  });

  let texture = null;
  let model = null; // a real 3D file, shown instead of the picture on a shape
  let base = null;
  let bend = { twist: 0, bend: 0, wave: 0 };
  let needs = true;
  let glide = null; // camera on its way to a new view
  const view = () => { needs = true; };
  orbit.addEventListener('change', view);
  gizmo.addEventListener('change', view);

  const deform = (time = 0) => {
    if (model) return;
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = base[i * 3];
      let y = base[i * 3 + 1];
      let z = base[i * 3 + 2];
      if (bend.wave) z += Math.sin(x * 2.4 + time * 3) * bend.wave * 0.45;
      if (Math.abs(bend.bend) > 0.001) {
        const r = 1 / (bend.bend * 0.85);
        const a = x / r;
        x = Math.sin(a) * (r - z);
        z = r - Math.cos(a) * (r - z);
      }
      if (bend.twist) {
        const a = y * bend.twist * 0.9;
        [x, z] = [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    needs = true;
  };

  const views = {
    start: [1.9, 0.8, 6.3], front: [0, 0, 6.6], side: [6.6, 0, 0], top: [0, 6.6, 0.01],
  };
  const look = (name, instant) => {
    const to = new THREE.Vector3(...views[name]);
    // Step back when the viewport is narrow, so the whole object fits
    to.multiplyScalar(Math.max(1, 1.45 / camera.aspect) * (name === 'start' ? 1 : 1.02));
    if (instant) {
      camera.position.copy(to);
      orbit.target.set(0, 0, 0);
      orbit.update();
      glide = null;
    } else glide = to;
    needs = true;
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const first = !renderer.domElement.dataset.ready;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (first) {
      renderer.domElement.dataset.ready = 'yes';
      look('start', true);
    }
    needs = true;
  });
  resize.observe(host);

  // A click that is not a drag selects or clears the object
  const ray = new THREE.Raycaster();
  let down = null;
  const onDown = (e) => { down = [e.clientX, e.clientY]; };
  const onUp = (e) => {
    if (!down || gizmo.dragging || gizmo.axis || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const box = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
    onPick(ray.intersectObject(mesh, Boolean(model)).length > 0);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  let raf;
  let waving = false;
  const loop = (ms) => {
    raf = requestAnimationFrame(loop);
    if (glide) {
      camera.position.lerp(glide, 0.16);
      orbit.target.lerp(new THREE.Vector3(), 0.16);
      if (camera.position.distanceTo(glide) < 0.01) glide = null;
      needs = true;
    }
    if (orbit.update()) needs = true;
    if (waving && bend.wave) deform(ms / 1000);
    if (texture?.isVideoTexture) needs = true;
    if (!needs) return;
    needs = false;
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    /** Loads a .glb, scales it to the scene and returns its length in frames (0: no animation) */
    async setModel(url, { floats, turn = 0 }) {
      const { scene: root, animations } = await new GLTFLoader().loadAsync(url);
      const parts = [];
      const lines = [];
      root.traverse((o) => {
        if (o.isLineSegments) lines.push(o);
        else if (o.isMesh) parts.push(o);
      });
      const clay = new THREE.MeshStandardMaterial({ color: '#c8c8c8', roughness: 0.75, side: THREE.DoubleSide });
      const cage = new THREE.MeshStandardMaterial({ color: '#262626', roughness: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      const mesh3 = new THREE.MeshBasicMaterial({ color: '#ff9a92', wireframe: true, transparent: true, opacity: 0.2, depthWrite: false });
      const edges = new THREE.LineBasicMaterial({ color: '#f2716b' });
      const toons = [];
      const contours = [];
      parts.forEach((o) => {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false; // animated parts can leave the box they started in
        if (o.material.userData.shadow) {
          const line = o.material.userData.line;
          o.material = cartoon(o.material);
          toons.push(o.material);
          if (line) contours.push(outline(o, line));
        }
        o.userData.own = o.material;
      });
      lines.forEach((o) => { o.material = edges; });

      const mixer = animations.length ? new THREE.AnimationMixer(root) : null;
      animations.forEach((clip) => {
        // Some bones were left out of the export; skip their movement
        clip.tracks = clip.tracks.filter((t) => root.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName));
        mixer.clipAction(clip).play();
      });
      const length = Math.max(0, ...animations.map((c) => c.duration));
      mixer?.setTime(length * 0.4);

      root.rotation.y = turn;
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root, true);
      const size = box.getSize(new THREE.Vector3());
      const middle = box.getCenter(new THREE.Vector3());
      const fit = Math.min(3.4 / size.y, 4.1 / Math.max(size.x, size.z));
      const holder = new THREE.Group();
      holder.add(root);
      holder.scale.setScalar(fit);
      holder.position.set(-middle.x * fit, floats ? -middle.y * fit : -1.8 - box.min.y * fit, -middle.z * fit);
      wires.removeFromParent();
      mesh.add(holder);
      model = { parts, lines, toons, contours, mixer, length, clay, cage, mesh3 };
      mixer?.setTime(0);
      needs = true;
      return length ? Math.round(length * 24) : 0;
    },
    /** Moves the model's own animation to a time in seconds */
    setTime(seconds) {
      if (!model?.mixer) return;
      model.mixer.setTime(Math.min(seconds, model.length - 0.001));
      needs = true;
    },
    setPicture(source) {
      texture?.dispose();
      texture = source.tagName === 'VIDEO' ? new THREE.VideoTexture(source) : new THREE.Texture(source);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      needs = true;
    },
    setShape(shape) {
      if (model) return;
      mesh.geometry.dispose();
      mesh.geometry = makeShape(shape, ratio);
      wires.geometry = mesh.geometry;
      base = mesh.geometry.attributes.position.array.slice();
      deform();
    },
    setBend(next) {
      bend = next;
      deform();
    },
    setLook({ shading, rough, metal, angle, power, color, selected, hidden, tool }) {
      material.map = shading === 'picture' ? texture : null;
      material.color.set(shading === 'picture' ? '#ffffff' : '#c8c8c8');
      material.roughness = rough;
      material.metalness = metal;
      material.visible = shading !== 'wire';
      material.needsUpdate = true;
      wires.visible = shading === 'wire';
      if (model) {
        material.visible = false;
        model.lines.forEach((o) => { o.visible = shading === 'wire'; });
        model.contours.forEach((o) => { o.visible = shading === 'picture'; });
        model.parts.forEach((o) => {
          if (shading === 'picture') o.material = o.userData.own;
          else if (shading === 'solid') o.material = model.clay;
          else o.material = model.lines.length ? model.cage : model.mesh3;
        });
        model.toons.forEach((m) => {
          m.userData.light.value.set(hidden.light ? '#8a8a8a' : color).multiplyScalar(hidden.light ? 1 : Math.min(1.5, 0.5 + power / 4.8));
        });
      }
      const a = (angle * Math.PI) / 180;
      light.position.set(Math.sin(a) * 6, 5, Math.cos(a) * 6);
      light.intensity = hidden.light ? 0 : power;
      light.color.set(color);
      mesh.visible = !hidden.object;
      grid.visible = floor.visible = !hidden.floor;
      const active = selected && tool !== 'orbit' && !hidden.object;
      gizmo.enabled = active;
      helper.visible = active;
      if (tool !== 'orbit') gizmo.setMode(tool);
      needs = true;
    },
    setWaving(on) { waving = on; },
    look,
    pose: () => ({ p: mesh.position.toArray(), q: mesh.quaternion.toArray(), s: mesh.scale.toArray() }),
    setPose({ p, q, s }) {
      mesh.position.fromArray(p);
      mesh.quaternion.fromArray(q);
      mesh.scale.fromArray(s);
      needs = true;
    },
    nudge(tool, axis, by) {
      if (tool === 'rotate') mesh.rotateOnWorldAxis(new THREE.Vector3(...[0, 1, 2].map((i) => Number(i === axis))), by * 0.6);
      else if (tool === 'scale') mesh.scale.multiplyScalar(1 + by * 0.4);
      else mesh.position.setComponent(axis, mesh.position.getComponent(axis) + by);
      needs = true;
    },
    /** Pose between keyframes, eased in and out */
    showFrame(keys, frame) {
      if (!keys.length) return;
      const after = keys.findIndex((k) => k.frame >= frame);
      const b = after === -1 ? keys.at(-1) : keys[after];
      const a = after > 0 ? keys[after - 1] : b;
      const t = a === b ? 0 : (frame - a.frame) / (b.frame - a.frame);
      const e = t * t * (3 - 2 * t);
      mesh.position.fromArray(a.p).lerp(new THREE.Vector3(...b.p), e);
      mesh.quaternion.fromArray(a.q).slerp(new THREE.Quaternion(...b.q), e);
      mesh.scale.fromArray(a.s).lerp(new THREE.Vector3(...b.s), e);
      needs = true;
    },
    render() {
      const was = helper.visible;
      helper.visible = false;
      renderer.render(scene, camera);
      const out = document.createElement('canvas');
      out.width = renderer.domElement.width;
      out.height = renderer.domElement.height;
      out.getContext('2d').drawImage(renderer.domElement, 0, 0);
      helper.visible = was;
      needs = true;
      return out;
    },
    dispose() {
      model?.parts.forEach((o) => o.geometry.dispose());
      cancelAnimationFrame(raf);
      resize.disconnect();
      gizmo.dispose();
      orbit.dispose();
      texture?.dispose();
      mesh.geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
};
