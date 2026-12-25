import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cartoon, outline } from './cartoon';

export const FLOOR = -1.8;

/**
 * Loads a .glb and fits it to the scene. Used by the 3D editor and the home page.
 * `floats` keeps it off the floor, `turn` faces it forward, `wire` colours the wireframe.
 */
export const loadModel = async (url, { floats, turn = 0, wire = '#f2716b' }) => {
  const { scene: root, animations } = await new GLTFLoader().loadAsync(url);
  const parts = [];
  const lines = [];
  root.traverse((o) => {
    if (o.isLineSegments) lines.push(o);
    else if (o.isMesh) parts.push(o);
  });
  const clay = new THREE.MeshStandardMaterial({ color: '#c8c8c8', roughness: 0.75, side: THREE.DoubleSide });
  const cage = new THREE.MeshStandardMaterial({ color: '#262626', roughness: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const dense = new THREE.MeshBasicMaterial({ color: wire, wireframe: true, transparent: true, opacity: 0.2, depthWrite: false });
  const edges = new THREE.LineBasicMaterial({ color: wire });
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
  holder.position.set(-middle.x * fit, floats ? -middle.y * fit : FLOOR - box.min.y * fit, -middle.z * fit);
  mixer?.setTime(0);

  return {
    holder,
    toons,
    length,
    /** 'picture' (its own materials), 'solid' (clay) or 'wire' */
    show(shading) {
      lines.forEach((o) => { o.visible = shading === 'wire'; });
      contours.forEach((o) => { o.visible = shading === 'picture'; });
      parts.forEach((o) => {
        if (shading === 'picture') o.material = o.userData.own;
        else if (shading === 'solid') o.material = clay;
        else o.material = lines.length ? cage : dense;
      });
    },
    setTime(seconds) {
      mixer?.setTime(Math.min(seconds, length - 0.001));
    },
    dispose() {
      [...parts, ...lines].forEach((o) => o.geometry.dispose());
      parts.forEach((o) => o.userData.own.map?.dispose());
    },
  };
};
