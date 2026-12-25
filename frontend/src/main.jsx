import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './site/site.css';
import './site/editor/editor.css';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// The build writes each page's content into its file. Take that over only when it
// is exactly what would be drawn here: the right page, built this month (the career
// timeline runs up to today), no filter or chosen piece in the address, and no
// reduced motion. Otherwise draw the page from scratch.
const { pathname, search } = window.location;
const ready = root.dataset.path === pathname.replace(/(.)\/+$/, '$1')
  && root.dataset.built === new Date().toISOString().slice(0, 7)
  && !search
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (ready) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
