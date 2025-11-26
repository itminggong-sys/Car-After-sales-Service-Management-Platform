// This file is deprecated. 
// Please use admin.tsx, web.tsx, or mobile.tsx respectively.
// See README.md for deployment instructions.
import React from 'react';
import { createRoot } from 'react-dom/client';

const App = () => (
  <div style={{padding: 40, fontFamily: 'sans-serif'}}>
    <h1>Project has been split!</h1>
    <p>Please access the specific portals via their HTML entry points or Docker ports:</p>
    <ul>
      <li><a href="admin.html">Admin Portal</a> (Port 8081 in Docker)</li>
      <li><a href="web.html">Web Portal</a> (Port 8082 in Docker)</li>
      <li><a href="mobile.html">Mobile App</a> (Port 8083 in Docker)</li>
    </ul>
  </div>
);

const root = createRoot(document.getElementById('root'));
root.render(<App />);