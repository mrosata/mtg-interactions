import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import 'mana-font/css/mana.css';
import { useGraphStore } from './stores/graphStore';
import { useDeckStore } from './stores/deckStore';

const ARTIFACT_URL = (() => {
  const set = import.meta.env.VITE_SET_CODE ?? 'standard';
  return `/data/cards-${set}.json`;
})();

useGraphStore.getState().hydrate(ARTIFACT_URL);
useDeckStore.getState().load();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
