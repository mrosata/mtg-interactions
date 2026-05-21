import { useState } from 'react';
import { useDeckStore } from '../stores/deckStore';

type Props = { oracleId: string };

export default function AddToDeckButton({ oracleId }: Props) {
  const activeDeckId = useDeckStore((s) => s.activeDeckId);
  const addCard = useDeckStore((s) => s.addCard);
  const createDeck = useDeckStore((s) => s.createDeck);
  const [modalQty, setModalQty] = useState<number | null>(null);

  const handleClick = async (e: React.MouseEvent) => {
    const qty = e.shiftKey ? 4 : 1;
    if (!activeDeckId) {
      setModalQty(qty);
      return;
    }
    await addCard(oracleId, qty);
  };

  const confirmCreate = async () => {
    if (modalQty == null) return;
    await createDeck('Untitled Deck');
    await addCard(oracleId, modalQty);
    setModalQty(null);
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="rounded bg-amber-500 px-3 py-1 text-sm font-semibold text-black hover:bg-amber-400"
        title="Click: add 1 • Shift+Click: add 4"
      >
        Add to deck
      </button>
      {modalQty !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setModalQty(null)}
        >
          <div
            className="w-96 rounded-lg border border-neutral-700 bg-neutral-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold">No active deck</h3>
            <p className="mt-2 text-sm text-neutral-300">
              Create a new deck and add {modalQty} {modalQty === 1 ? 'copy' : 'copies'} of this card?
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setModalQty(null)}
                className="rounded border border-neutral-700 px-3 py-1 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmCreate}
                className="rounded bg-amber-500 px-3 py-1 text-sm font-semibold text-black hover:bg-amber-400"
              >
                Create deck
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
