/** The live address. Previews, canonical links and the sitemap all use it. */
export const SITE = 'https://umeshkumar.online';

const PREVIEW = `${SITE}/assets/link-preview.jpg`;

export const pages = {
  '/': {
    title: 'Umesh Kumar | Motion Graphics Artist & Video Editor',
    description: 'Umesh Kumar is a motion graphics artist and video editor in Gurugram, Delhi NCR. See ads, reels, posters, 3D and AI video, and start a project.',
  },
  '/portfolio': {
    title: 'Work: motion graphics, 3D, design and film | Umesh Kumar',
    description: 'Motion graphics, reels, 3D models and animation, AI video, UGC ads, film posters, YouTube thumbnails, photos and product films by Umesh Kumar.',
  },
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
  else tags.push(['meta', { name: 'robots', content: 'noindex' }]);
  return { title, tags };
};

/** Tells search engines that this site and the profiles belong to one person */
export const person = (links) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE}/`,
  mainEntity: {
    '@type': 'Person',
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
    sameAs: links.map(([, url]) => url),
  },
});
