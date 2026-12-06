import React from 'react';
import {hydrateRoot} from 'react-dom/client';
import StoreApp from './Storefront.jsx';

// The store HTML is prerendered by scripts/store/prerender.mjs, so hydrate it instead of re-rendering.
hydrateRoot(
  document.getElementById('root'),
  <React.StrictMode>
    <StoreApp />
  </React.StrictMode>,
);
