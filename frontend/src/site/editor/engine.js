import { effects } from './look';

const VERTEX = `
attribute vec2 a; varying vec2 v;
void main(){ v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform vec4 crop;
uniform vec2 size;      // output size in pixels
uniform float turn, flip, time;
uniform float exposure, contrast, saturation, warmth, blur, sharpen, vignette, grain, strength;
uniform int effect;
uniform vec3 inkA, inkB;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float luma(vec3 c){ return dot(c, vec3(.299, .587, .114)); }

// from a point in the picture you see to a point in the original file
vec2 source(vec2 p){
  p = crop.xy + p * crop.zw;
  if (flip > .5) p.x = 1. - p.x;
  if (turn > 2.5) return vec2(1. - p.y, p.x);
  if (turn > 1.5) return 1. - p;
  if (turn > .5) return vec2(p.y, 1. - p.x);
  return p;
}
vec3 raw(vec2 p){ return texture2D(tex, clamp(source(p), .0005, .9995)).rgb; }

vec3 soft(vec2 p){
  vec2 px = 1. / size;
  vec3 c = raw(p);
  if (blur > 0.) {
    float r = blur * size.x * .028, n = 1.;
    for (int i = 1; i < 40; i++) {
      float f = float(i), a = f * 2.39996;
      c += raw(p + vec2(cos(a), sin(a)) * sqrt(f / 40.) * r * px);
      n += 1.;
    }
    c /= n;
  }
  if (sharpen > 0.) {
    vec3 around = raw(p + vec2(px.x, 0.)) + raw(p - vec2(px.x, 0.)) + raw(p + vec2(0., px.y)) + raw(p - vec2(0., px.y));
    c += (c - around * .25) * sharpen * 2.5;
  }
  return c;
}

vec3 grade(vec3 c){
  c *= pow(2., exposure * 1.6);
  c += vec3(.16, .03, -.16) * warmth;
  c = (c - .5) * (contrast > 0. ? 1. + contrast * 1.6 : 1. + contrast * .8) + .5;
  float l = luma(c);
  return clamp(mix(vec3(l), c, 1. + saturation * (saturation > 0. ? 1.3 : 1.)), 0., 1.);
}

void main(){
  vec2 p = v;
  float unit = size.x / 960.;
  vec3 c;
  if (effect == 3) {
    float row = floor(p.y * 240.);
    float slip = (hash(vec2(row, floor(time * 9.))) - .5) * .006;
    float tear = smoothstep(.025, 0., abs(p.y - fract(time * .13))) * .03;
    vec2 q = p + vec2(slip + tear, 0.);
    c = vec3(grade(soft(q + vec2(.0055, 0.))).r, grade(soft(q)).g, grade(soft(q - vec2(.0055, 0.))).b);
    c *= .86 + .14 * sin(p.y * 240. * 6.2832);
  } else if (effect == 5) {
    vec2 cells = vec2(72., 72. * size.y / size.x);
    c = grade(raw((floor(p * cells) + .5) / cells));
  } else {
    c = grade(soft(p));
  }
  if (effect == 1) c = mix(inkA, inkB, smoothstep(.04, .92, luma(c)));
  if (effect == 2) {
    vec2 at = p * size / (7. * unit);
    at = mat2(.7071, -.7071, .7071, .7071) * at;
    vec2 cell = floor(at) + .5;
    vec2 middle = (mat2(.7071, .7071, -.7071, .7071) * cell) * 7. * unit / size;
    float r = sqrt(1. - luma(grade(raw(middle)))) * .74;
    c = mix(inkA, inkB, smoothstep(r - .12, r + .12, length(at - cell)));
  }
  if (effect == 4) {
    vec2 d = 1.4 * unit / size;
    float tl = luma(raw(p + vec2(-d.x, -d.y))), t = luma(raw(p + vec2(0., -d.y))), tr = luma(raw(p + vec2(d.x, -d.y)));
    float l = luma(raw(p + vec2(-d.x, 0.))), r = luma(raw(p + vec2(d.x, 0.)));
    float bl = luma(raw(p + vec2(-d.x, d.y))), b = luma(raw(p + vec2(0., d.y))), br = luma(raw(p + vec2(d.x, d.y)));
    float edge = length(vec2(tr + 2. * r + br - tl - 2. * l - bl, bl + 2. * b + br - tl - 2. * t - tr));
    c = mix(inkA, inkB, smoothstep(.12, .7, edge));
  }
  if (effect != 0) c = mix(grade(soft(p)), c, strength);
  c *= 1. - vignette * smoothstep(.35, .95, length((v - .5) * vec2(1.15, 1.15)));
  c += (hash(v * size + fract(time) * 91.) - .5) * grain * .4;
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;

const SCALED = ['exposure', 'contrast', 'saturation', 'warmth', 'blur', 'sharpen', 'vignette', 'grain', 'strength'];
export const wholeFrame = { x: 0, y: 0, w: 1, h: 1 };

/** Draws an image or video frame onto `canvas` with a look applied, on the graphics card */
export const createEngine = (canvas) => {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, alpha: false });
  if (!gl) return null;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, code]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, val]) => gl.texParameteri(gl.TEXTURE_2D, k, val));

  const at = {};
  const u = (name) => (at[name] ??= gl.getUniformLocation(program, name));
  let loaded = null;

  return {
    draw(source, { look, width, height, crop = wholeFrame, turn = 0, flip = false, time = 0, live = false }) {
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      if (live || loaded !== source) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
        loaded = source;
      }
      SCALED.forEach((k) => gl.uniform1f(u(k), look[k] / 100));
      gl.uniform1i(u('effect'), effects.indexOf(look.effect));
      gl.uniform4f(u('crop'), crop.x, crop.y, crop.w, crop.h);
      gl.uniform2f(u('size'), width, height);
      gl.uniform1f(u('turn'), turn);
      gl.uniform1f(u('flip'), flip ? 1 : 0);
      gl.uniform1f(u('time'), time % 100);
      gl.uniform3f(u('inkA'), 0.08, 0.08, 0.08);
      gl.uniform3f(u('inkB'), 0.976, 0.839, 0.227); // the logo yellow
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
};
