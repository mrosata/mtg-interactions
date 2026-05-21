import { useDeckStore } from '../stores/deckStore';

type Props = { oracleId: string };

export default function AddToDeckButton({ oracleId }: Props) {
  const activeDeckId = useDeckStore((s) => s.activeDeckId);
  const addCard = useDeckStore((s) => s.addCard);
  const createDeck = useDeckStore((s) => s.createDeck);

  const handleClick = async (e: React.MouseEvent) => {
    const qty = e.shiftKey ? 4 : 1;
    if (!activeDeckId) {
      const ok = window.confirm('No active deck. Create a new one?');
      if (!ok) return;
      await createDeck('Untitled Deck');
    }
    await addCard(oracleId, qty);
  };

  return (
    <button
      onClick={handleClick}
      className="rounded bg-amber-500 px-3 py-1 text-sm font-semibold text-black hover:bg-amber-400"
      title="Click: add 1 • Shift+Click: add 4"
    >
      Add to deck
    </button>
  );
}
