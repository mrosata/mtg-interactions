import { useState } from 'react';
import { useDeckStore } from '../stores/deckStore';
import ConfirmModal from './ConfirmModal';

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
        <ConfirmModal
          title="No active deck"
          message={
            <>
              Create a new deck and add {modalQty} {modalQty === 1 ? 'copy' : 'copies'} of this
              card?
            </>
          }
          confirmLabel="Create deck"
          onConfirm={confirmCreate}
          onCancel={() => setModalQty(null)}
        />
      )}
    </>
  );
}
