import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom'; // Import BrowserRouter
import App from './App.jsx';
import './site/site.css';
import './site/editor/editor.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* This is the crucial wrapper for react-router-dom */}
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
