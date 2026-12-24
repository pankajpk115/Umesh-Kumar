import * as THREE from 'three';

const steps = new THREE.DataTexture(new Uint8Array([0, 0, 255, 255]), 4, 1, THREE.RedFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter;
steps.needsUpdate = true;

const SKIN = [0.458, 0.391, 0.541];
// How a colour changes in shadow. Textured parts have no single colour to compare.
const shade = ({ name, userData, map, color }) => {
  if (name.startsWith('Face_Skin')) return SKIN;
  if (map) return name.startsWith('Eye') ? [0.86, 0.86, 0.9] : [0.7, 0.62, 0.7];
  return ['r', 'g', 'b'].map((c, i) => Math.min(1.4, userData.shadow[i] / Math.max(0.004, color[c])));
};

/** Flat light and shadow colours with a hard edge, as in the Blender original */
export const cartoon = (source) => {
  const material = new THREE.MeshToonMaterial({ name: source.name, color: source.color, map: source.map, gradientMap: steps, side: THREE.DoubleSide });
  const tint = { value: new THREE.Vector3(...shade(source)) };
  const light = { value: new THREE.Color('#ffffff') };
  material.userData = { light };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.shadeTint = tint;
    shader.uniforms.lightTint = light;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 shadeTint;\nuniform vec3 lightTint;\nvoid main() {')
      .replace('#include <opaque_fragment>', `
        vec3 lit = reflectedLight.directDiffuse / max(diffuseColor.rgb, vec3(0.004));
        float sun = step(0.06, max(lit.r, max(lit.g, lit.b)));
        outgoingLight = diffuseColor.rgb * mix(shadeTint, vec3(1.0), sun) * lightTint;
        #include <opaque_fragment>`);
  };
  return material;
};

/** A thin drawn contour: the same shape, slightly thicker, seen from behind */
export const outline = (mesh, color) => {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * 0.0022;');
  };
  const line = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, material) : new THREE.Mesh(mesh.geometry, material);
  if (mesh.isSkinnedMesh) line.bind(mesh.skeleton, mesh.bindMatrix);
  if (mesh.morphTargetInfluences) {
    line.morphTargetInfluences = mesh.morphTargetInfluences;
    line.morphTargetDictionary = mesh.morphTargetDictionary;
  }
  line.position.copy(mesh.position);
  line.quaternion.copy(mesh.quaternion);
  line.scale.copy(mesh.scale);
  line.frustumCulled = false;
  line.raycast = () => {};
  mesh.parent.add(line);
  return line;
};
