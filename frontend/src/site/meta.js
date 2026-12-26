import images from '../data/images.json';
import { variantPath, variantWidths } from '../utils/imageWidths';
import { allWork, contact, crafts } from './data';

/** The live address. Previews, canonical links and the sitemap all use it. */
export const SITE = 'https://umeshkumar.online';

const PREVIEW = `${SITE}/assets/link-preview.jpg`;

export const pages = {
  '/': {
    title: 'Umesh Kumar | Motion Graphics Artist & Video Editor, Gurugram',
    description: 'Umesh Kumar is a motion graphics artist and video editor in Gurugram, working since 2021. Tools: After Effects, Premiere Pro, Photoshop, Maya and generative AI.',
  },
  '/portfolio': {
    title: 'Work: motion graphics, 3D, design and film | Umesh Kumar',
    description: 'Motion graphics, reels, 3D models and animation, AI video, UGC ads, film posters, YouTube thumbnails, photos and product films by Umesh Kumar.',
  },
  ...Object.fromEntries(crafts.map(({ path, title, description }) => [path, { title, description }])),
  '/contact': {
    title: 'Start a project | Umesh Kumar, motion graphics artist',
    description: 'Tell Umesh Kumar what you need: motion graphics, video editing, 3D animation, graphic design, filming, AI or UGC video.',
  },
};
const missing = {
  title: 'Page not found | Umesh Kumar',
  description: 'This page does not exist. See the work of Umesh Kumar, motion graphics artist and video editor.',
};

/** The tags that differ from page to page, as [tag name, attributes] */
export const headFor = (pathname) => {
  const path = pathname.replace(/(.)\/+$/, '$1');
  const page = pages[path];
  const { title, description } = page || missing;
  const tags = [
    ['meta', { name: 'description', content: description }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Umesh Kumar' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:image', content: PREVIEW }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Umesh Kumar, motion graphics artist and video editor' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ];
  // The same page with a filter or a chosen piece in its address counts as one page
  if (page) tags.push(['link', { rel: 'canonical', href: SITE + path }], ['meta', { property: 'og:url', content: SITE + path }]);
  // Search results may show the work large
  tags.push(['meta', { name: 'robots', content: page ? 'max-image-preview:large' : 'noindex' }]);
  return { title, tags };
};

/** The full address of a picture's largest file */
const picture = (src) => (images[src] ? SITE + encodeURI(variantPath(src, variantWidths(images[src][0]).at(-1))) : SITE + encodeURI(src));
const workOn = (path) => {
  const craft = crafts.find((c) => c.path === path);
  return craft ? allWork.filter((w) => w.type === craft.id) : allWork;
};

/** The pictures on a page, for the sitemap */
export const picturesOn = (path) => (path.startsWith('/portfolio/') ? workOn(path).map((w) => picture(w.src)) : []);

const ME = `${SITE}/#umesh`;
const person = {
  '@type': 'Person',
  '@id': ME,
  name: 'Umesh Kumar',
  jobTitle: 'Motion graphics artist',
  description: pages['/'].description.split('. ')[0] + '.',
  url: `${SITE}/`,
  image: `${SITE}/assets/images/MG-1080.webp`,
  worksFor: { '@type': 'Organization', name: 'Ozone Overseas Private Limited' },
  homeLocation: {
    '@type': 'Place',
    name: 'Gurugram, Delhi NCR',
    address: { '@type': 'PostalAddress', addressLocality: 'Gurugram', addressRegion: 'Haryana', addressCountry: 'IN' },
  },
  knowsLanguage: ['hi', 'en'],
  alumniOf: { '@type': 'EducationalOrganization', name: 'MAAC' },
  knowsAbout: ['Motion graphics', 'Video editing', '3D animation', 'Graphic design', 'Filming', 'AI video', 'UGC video'],
  sameAs: contact.links.map(([, url]) => url),
};

/** Tells search engines who this is, that the profiles belong to the same person, and what each page shows */
export const schemaFor = (path) => {
  const url = SITE + path;
  const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Umesh Kumar', alternateName: 'umeshkumar.online', publisher: { '@id': ME } };
  const graph = (...things) => ({ '@context': 'https://schema.org', '@graph': things });
  if (path === '/') return graph({ '@type': 'ProfilePage', '@id': `${SITE}/#page`, url, isPartOf: { '@id': website['@id'] }, mainEntity: { '@id': ME } }, person, website);

  const craft = crafts.find((c) => c.path === path);
  if (!craft) return null;
  const steps = [['Work', `${SITE}/portfolio`], [craft.heading, url]];
  return graph(
    {
      '@type': 'CollectionPage',
      url,
      name: craft.heading,
      description: craft.intro,
      isPartOf: { '@id': website['@id'] },
      author: { '@type': 'Person', '@id': ME, name: person.name, url: person.url },
      hasPart: workOn(path).map((w) => ({ '@type': 'CreativeWork', name: w.title, genre: w.kind, image: picture(w.src), creator: { '@id': ME } })),
    },
    { '@type': 'BreadcrumbList', itemListElement: steps.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  );
};
