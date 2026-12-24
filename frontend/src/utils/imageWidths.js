// Shared by scripts/optimize-images.mjs (which writes the files) and
// ResponsiveImage.jsx (which links to them), so the two can't drift apart.
const WIDTHS = [480, 960, 1920];

export const variantWidths = (originalWidth) => {
  const largest = Math.min(originalWidth, WIDTHS[WIDTHS.length - 1]);
  return [...WIDTHS.filter((w) => w < largest * 0.8), largest];
};

// "/motion/a.png", 480 -> "/motion/a-480.webp"
export const variantPath = (src, width) =>
  src.replace(/\.[^./]+$/, `-${width}.webp`);
