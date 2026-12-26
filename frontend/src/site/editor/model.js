import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { cartoon, outline } from './cartoon';

export const FLOOR = -1.8;

/** The model's own edges, sharing its points so they bend and move with it */
const skinnedLines = (mesh, index, material) => {
  const geometry = new THREE.BufferGeometry();
  geometry.attributes = mesh.geometry.attributes;
  geometry.morphAttributes = mesh.geometry.morphAttributes;
  geometry.morphTargetsRelative = mesh.geometry.morphTargetsRelative;
  geometry.setIndex(index);
  const lines = new THREE.SkinnedMesh(geometry, material);
  // three.js has no skinned lines of its own, but draws them when told what this is
  lines.isMesh = false;
  lines.isLine = true;
  lines.isLineSegments = true;
  lines.bind(mesh.skeleton, mesh.bindMatrix);
  lines.morphTargetInfluences = mesh.morphTargetInfluences;
  lines.morphTargetDictionary = mesh.morphTargetDictionary;
  lines.frustumCulled = false;
  lines.raycast = () => {};
  mesh.parent.add(lines);
  return lines;
};

/**
 * Loads a .glb and fits it to the scene. Used by the 3D editor and the home page.
 * `floats` keeps it off the floor, `turn` faces it forward, `wire` colours the wireframe.
 * `follow` keeps a character that runs around in the middle of the picture.
 */
export const loadModel = async (url, { floats, follow, turn = 0, wire = '#f2716b' }) => {
  const { scene: root, animations, parser } = await new GLTFLoader().loadAsync(url);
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
  await Promise.all(parts.map(async (o) => {
    const index = o.geometry.userData.edges;
    if (!o.isSkinnedMesh || index === undefined) return;
    lines.push(skinnedLines(o, await parser.getDependency('accessor', index), edges));
    o.userData.lined = true;
  }));

  const mixer = animations.length ? new THREE.AnimationMixer(root) : null;
  animations.forEach((clip) => {
    // Some bones were left out of the export; skip their movement
    clip.tracks = clip.tracks.filter((t) => root.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName));
    mixer.clipAction(clip).play();
  });
  const length = Math.max(0, ...animations.map((c) => c.duration));

  const holder = new THREE.Group();
  holder.add(root);
  root.rotation.y = turn;

  const body = parts.filter((o) => o.isSkinnedMesh);
  const spot = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const setTime = (seconds) => {
    mixer?.setTime(Math.min(seconds, length - 0.001));
    if (!follow) return;
    root.position.set(0, 0, 0);
    holder.updateWorldMatrix(true, true);
    const { bones } = body[0].skeleton;
    centre.set(0, 0, 0);
    bones.forEach((bone) => centre.add(spot.setFromMatrixPosition(bone.matrixWorld)));
    holder.worldToLocal(centre.divideScalar(bones.length));
    root.position.set(-centre.x, 0, -centre.z);
  };

  // An animated model needs room for its widest movements, not only its first pose
  const box = new THREE.Box3();
  (length ? [0, 0.2, 0.4, 0.6, 0.8] : [0]).forEach((at) => {
    setTime(length * at);
    holder.updateMatrixWorld(true);
    if (body.length) body.forEach((o) => box.expandByObject(o, true));
    else box.expandByObject(root, true);
  });
  const size = box.getSize(new THREE.Vector3());
  const middle = box.getCenter(new THREE.Vector3());
  const fit = Math.min(3.4 / size.y, (follow ? 5 : 4.1) / Math.max(size.x, size.z));
  holder.scale.setScalar(fit);
  holder.position.set(-middle.x * fit, floats ? -middle.y * fit : FLOOR - box.min.y * fit, -middle.z * fit);
  setTime(0);

  return {
    holder,
    toons,
    length,
    /** 'picture' (its own materials), 'solid' (clay) or 'wire' */
    show(shading) {
      lines.forEach((o) => { o.visible = shading === 'wire'; });
      contours.forEach((o) => { o.visible = shading === 'picture'; });
      parts.forEach((o) => {
        if (o.userData.fur) o.visible = shading !== 'wire'; // the edges are clearer without it
        if (shading === 'picture') o.material = o.userData.own;
        else if (shading === 'solid') o.material = clay;
        else o.material = o.userData.lined || (lines.length && !o.isSkinnedMesh && !length) ? cage : dense;
      });
    },
    setTime,
    dispose() {
      [...parts, ...lines].forEach((o) => o.geometry.dispose());
      parts.forEach((o) => o.userData.own.map?.dispose());
    },
  };
};
