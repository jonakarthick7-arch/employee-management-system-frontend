// index.js — Entry point of the React application.
// React mounts the entire app into the <div id="root"> in public/index.html

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {/* StrictMode helps detect potential problems during development */}
    <App />
  </React.StrictMode>
);
