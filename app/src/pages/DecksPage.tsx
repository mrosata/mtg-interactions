import { useNavigate } from 'react-router-dom';
import { useDeckStore } from '../stores/deckStore';

export default function DecksPage() {
  const decks = useDeckStore((s) => s.decks);
  const activeDeckId = useDeckStore((s) => s.activeDeckId);
  const setActiveDeck = useDeckStore((s) => s.setActiveDeck);
  const createDeck = useDeckStore((s) => s.createDeck);
  const deleteDeck = useDeckStore((s) => s.deleteDeck);
  const renameDeck = useDeckStore((s) => s.renameDeck);
  const navigate = useNavigate();

  const handleCreate = async () => {
    await createDeck(`Untitled Deck ${decks.length + 1}`);
    navigate('/deck');
  };

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Decks</h2>
        <button onClick={handleCreate} className="rounded bg-amber-500 px-3 py-1 text-black">
          New deck
        </button>
      </div>
      <ul className="divide-y divide-neutral-800">
        {decks.length === 0 && <li className="py-4 text-neutral-500">No decks yet.</li>}
        {decks.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-2">
            <input
              type="radio"
              name="active"
              checked={activeDeckId === d.id}
              onChange={() => setActiveDeck(d.id)}
            />
            <input
              type="text"
              defaultValue={d.name}
              onBlur={(e) => {
                if (e.target.value !== d.name) renameDeck(d.id, e.target.value);
              }}
              className="flex-1 bg-transparent"
            />
            <span className="text-xs text-neutral-400">
              {d.cards.reduce((s, c) => s + c.count, 0)} cards
            </span>
            <button
              onClick={() => navigate('/deck')}
              className="rounded border border-neutral-700 px-2 py-1 text-sm"
            >
              Open
            </button>
            <button
              onClick={() => {
                if (window.confirm(`Delete "${d.name}"?`)) deleteDeck(d.id);
              }}
              className="rounded border border-neutral-700 px-2 py-1 text-sm text-red-400"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
