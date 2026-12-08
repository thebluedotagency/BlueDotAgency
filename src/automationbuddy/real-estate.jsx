import React from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource-variable/dm-sans/wght.css';
import './automationbuddy.css';
import RealEstateApp from './RealEstateApp.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RealEstateApp />
  </React.StrictMode>,
);
