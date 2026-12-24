// A "look" is every colour and effect setting. The photo and video desks share it.
export const plainLook = {
  exposure: 0, contrast: 0, saturation: 0, warmth: 0,
  blur: 0, sharpen: 0, vignette: 0, grain: 0,
  effect: 'none', strength: 100,
};

// `simple` settings also work on a film that plays inside another site's player
export const settings = [
  { key: 'exposure', name: 'Exposure', min: -100, simple: true },
  { key: 'contrast', name: 'Contrast', min: -100, simple: true },
  { key: 'saturation', name: 'Saturation', min: -100, simple: true },
  { key: 'warmth', name: 'Warmth', min: -100, simple: true },
  { key: 'blur', name: 'Blur', min: 0, simple: true },
  { key: 'sharpen', name: 'Sharpen', min: 0 },
  { key: 'vignette', name: 'Vignette', min: 0, simple: true },
  { key: 'grain', name: 'Grain', min: 0 },
];

export const effects = ['none', 'duotone', 'halftone', 'tape', 'outline', 'pixels'];

export const presets = [
  { name: 'Original', look: {} },
  { name: 'Noir', look: { saturation: -100, contrast: 45, vignette: 55 } },
  { name: 'Golden hour', look: { warmth: 65, exposure: 10, saturation: 18, vignette: 25 } },
  { name: 'Night', look: { warmth: -70, exposure: -22, contrast: 22, vignette: 45 } },
  { name: 'Faded', look: { contrast: -38, saturation: -32, exposure: 14, warmth: 14 } },
  { name: 'Punch', look: { contrast: 32, saturation: 48 } },
  { name: 'Two inks', look: { effect: 'duotone', contrast: 25 }, full: true },
  { name: 'Newsprint', look: { effect: 'halftone', contrast: 20 }, full: true },
  { name: 'Old tape', look: { effect: 'tape', saturation: 25, grain: 45 }, full: true },
  { name: 'Outline', look: { effect: 'outline' }, full: true },
  { name: 'Pixels', look: { effect: 'pixels' }, full: true },
].map((p) => ({ ...p, look: { ...plainLook, ...p.look } }));

export const sameLook = (a, b) => Object.keys(plainLook).every((k) => a[k] === b[k]);

/** The simple settings as CSS, for a player whose pixels we cannot read */
export const cssLook = (look) => ({
  filter: [
    `brightness(${1 + look.exposure / 130})`,
    `contrast(${1 + look.contrast / 110})`,
    `saturate(${1 + look.saturation / 100})`,
    look.blur && `blur(${look.blur / 12}px)`,
  ].filter(Boolean).join(' '),
});
export const cssWarmth = ({ warmth }) =>
  warmth ? { background: warmth > 0 ? '#ffb45e' : '#6f9dff', opacity: Math.abs(warmth) / 115 } : { opacity: 0 };
export const cssVignette = ({ vignette }) => ({ opacity: vignette / 100 });
