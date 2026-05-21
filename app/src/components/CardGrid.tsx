import { FixedSizeGrid as Grid } from 'react-window';
import type { Card } from '@shared/types';

type Props = {
  cards: Card[];
  onCardClick: (card: Card) => void;
  width: number;
  height: number;
};

const CARD_W = 220;
const CARD_H = 320;
const GAP = 8;

export default function CardGrid({ cards, onCardClick, width, height }: Props) {
  const colCount = Math.max(1, Math.floor(width / (CARD_W + GAP)));
  const rowCount = Math.ceil(cards.length / colCount);

  return (
    <Grid
      columnCount={colCount}
      columnWidth={CARD_W + GAP}
      rowCount={rowCount}
      rowHeight={CARD_H + GAP}
      width={width}
      height={height}
    >
      {({ columnIndex, rowIndex, style }) => {
        const idx = rowIndex * colCount + columnIndex;
        const card = cards[idx];
        if (!card) return <div style={style} />;
        return (
          <button
            style={style}
            onClick={() => onCardClick(card)}
            className="p-1 text-left"
          >
            <img
              src={card.imageUrl}
              alt={card.name}
              loading="lazy"
              className="h-full w-full rounded object-contain"
            />
          </button>
        );
      }}
    </Grid>
  );
}
