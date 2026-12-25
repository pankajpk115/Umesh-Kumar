import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { contact } from './site/data';
import { SITE, headFor, pages, person } from './site/meta';

// Used by scripts/prerender.mjs while building, never in the browser
export { SITE, headFor };
export const paths = Object.keys(pages);
export const schema = person(contact.links);
export const render = (path) => renderToString(
  <StaticRouter location={path}>
    <App />
  </StaticRouter>,
);
