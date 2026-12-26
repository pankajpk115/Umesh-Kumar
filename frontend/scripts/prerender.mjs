// Runs after `vite build`. Writes the finished text and links of every page into its
// own HTML file, so search engines and link previews can read it without JavaScript.
// Also writes sitemap.xml, robots.txt and 404.html.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const flag = process.argv.indexOf('--outDir');
const dist = flag > 0 ? process.argv[flag + 1] : join(root, 'dist');

const built = new Date().toISOString().slice(0, 7);

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const replace = (html, pattern, text) => {
  if (!pattern.test(html)) throw new Error(`index.html no longer contains ${pattern}`);
  return html.replace(pattern, () => text);
};

const server = await createServer({
  root,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { SITE, headFor, paths, picturesOn, render, schemaFor } = await server.ssrLoadModule('/src/prerender.jsx');
  const template = await readFile(join(dist, 'index.html'), 'utf8');

  const build = (path, id = path) => {
    const { title, tags } = headFor(path);
    const schema = schemaFor(path);
    const head = [
      `<title>${escape(title)}</title>`,
      ...tags.map(([name, attributes]) => `<${name} ${Object.entries(attributes).map(([k, v]) => `${k}="${escape(v)}"`).join(' ')} data-page>`),
      ...(schema ? [`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`] : []),
    ].join('\n\t');
    const html = replace(template, /<!--page-->[\s\S]*<!--\/page-->/, head);
    return replace(html, /<div id="root"><\/div>/, `<div id="root" data-path="${id}" data-built="${built}">${render(path)}</div>`);
  };

  for (const path of paths) {
    const folder = join(dist, path);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'index.html'), build(path));
  }
  await writeFile(join(dist, '404.html'), build('/404', '404'));
  await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${paths.map((path) => `  <url><loc>${SITE}${path}</loc>${picturesOn(path).map((src) => `\n    <image:image><image:loc>${escape(src)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
  await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`Wrote ${paths.length} readable pages, 404.html, sitemap.xml and robots.txt`);
} finally {
  await server.close();
}
