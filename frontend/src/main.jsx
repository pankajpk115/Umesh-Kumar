import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom'; // Import BrowserRouter
import App from './App.jsx';
import './index.css'; // Import your main CSS file which includes Tailwind and custom styles

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* This is the crucial wrapper for react-router-dom */}
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
