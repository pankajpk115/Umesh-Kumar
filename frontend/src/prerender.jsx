import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';
import { SITE, headFor, pages, picturesOn, schemaFor } from './site/meta';

// Used by scripts/prerender.mjs while building, never in the browser
export { SITE, headFor, picturesOn, schemaFor };
export const paths = Object.keys(pages);
export const render = (path) => renderToString(
  <StaticRouter location={path}>
    <App />
  </StaticRouter>,
);
