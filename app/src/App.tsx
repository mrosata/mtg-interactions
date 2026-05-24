import { useEffect } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import BrowserPage from './pages/BrowserPage';
import DecksPage from './pages/DecksPage';
import DeckPage from './pages/DeckPage';
import DeckGraphPage from './pages/DeckGraphPage';
import { useGraphStore } from './stores/graphStore';
import { useDeckStore } from './stores/deckStore';

const ARTIFACT_URL = (() => {
  const set = import.meta.env.VITE_SET_CODE ?? 'standard';
  return `/data/cards-${set}.json`;
})();

export default function App() {
  useEffect(() => {
    useGraphStore.getState().hydrate(ARTIFACT_URL);
    useDeckStore.getState().load();
  }, []);

  return (
    <div className="flex h-screen flex-col bg-neutral-950 text-neutral-100">
      <nav className="flex shrink-0 gap-4 border-b border-neutral-800 px-4 py-3">
        <NavLink to="/" className={({ isActive }) => isActive ? 'font-semibold' : ''}>Browse</NavLink>
        <NavLink to="/decks" className={({ isActive }) => isActive ? 'font-semibold' : ''}>Decks</NavLink>
        <NavLink to="/deck" className={({ isActive }) => isActive ? 'font-semibold' : ''}>Active Deck</NavLink>
      </nav>
      <div className="min-h-0 flex-1">
        <Routes>
          <Route path="/" element={<BrowserPage />} />
          <Route path="/decks" element={<DecksPage />} />
          <Route path="/deck" element={<DeckPage />} />
          <Route path="/deck/graph" element={<DeckGraphPage />} />
        </Routes>
      </div>
    </div>
  );
}
