import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Color } from '@shared/types';
import { useGraphStore } from '../stores/graphStore';
import { useActiveDeck, useDeckStore } from '../stores/deckStore';
import { buildDeckGraph, buildFocusedGraph, type GraphOutput, type FilterState } from '../lib/deckGraph';
import { type FamilyId } from '../lib/tagFamilies';
import GraphCanvas from '../components/deckGraph/GraphCanvas';
import PillRow from '../components/deckGraph/PillRow';
import SelectionDrawer from '../components/deckGraph/SelectionDrawer';

const ALL_COLORS: Color[] = ['W', 'U', 'B', 'R', 'G'];

type Mode = 'deck' | 'focus';

export default function DeckGraphPage() {
  const cards = useGraphStore((s) => s.cards);
  const outbound = useGraphStore((s) => s.edges);
  const inbound = useGraphStore((s) => s.edgesInbound);
  const deck = useActiveDeck();
  const addCard = useDeckStore((s) => s.addCard);
  const removeCard = useDeckStore((s) => s.removeCard);

  const [mode, setMode] = useState<Mode>('deck');
  const [focusOracleId, setFocusOracleId] = useState<string | null>(null);
  const [selectedOracleId, setSelectedOracleId] = useState<string | null>(null);
  const [offFamilies, setOffFamilies] = useState<Set<FamilyId>>(new Set());
  const [onColors, setOnColors] = useState<Set<Color>>(() => new Set(ALL_COLORS));

  // Auto-init color pills from the deck's color identity, once per deck id.
  const initializedForDeckIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!deck) return;
    if (initializedForDeckIdRef.current === deck.id) return;
    const present = new Set<Color>();
    for (const entry of deck.cards) {
      const c = cards.get(entry.oracleId);
      if (!c) continue;
      for (const col of c.colorIdentity) present.add(col);
    }
    setOnColors(present.size > 0 ? present : new Set(ALL_COLORS));
    initializedForDeckIdRef.current = deck.id;
  }, [deck, cards]);

  // Snapshot the deck at refresh time. Memo key uses this, not live deck.
  const [refreshedDeckIds, setRefreshedDeckIds] = useState<string[]>(
    () => deck?.cards.map((c) => c.oracleId) ?? [],
  );
  useEffect(() => {
    if (deck && refreshedDeckIds.length === 0 && deck.cards.length > 0) {
      setRefreshedDeckIds(deck.cards.map((c) => c.oracleId));
    }
  }, [deck, refreshedDeckIds.length]);

  const pendingMutationCount = useMemo(() => {
    if (!deck) return 0;
    const liveSet = new Set(deck.cards.map((c) => c.oracleId));
    const snapSet = new Set(refreshedDeckIds);
    let diffs = 0;
    for (const id of liveSet) if (!snapSet.has(id)) diffs++;
    for (const id of snapSet) if (!liveSet.has(id)) diffs++;
    return diffs;
  }, [deck, refreshedDeckIds]);

  const filters: FilterState = useMemo(() => ({ offFamilies, onColors }), [offFamilies, onColors]);

  const graph: GraphOutput = useMemo(() => {
    if (mode === 'focus' && focusOracleId) {
      return buildFocusedGraph({
        focusOracleId, cards, outbound, inbound, filters,
      });
    }
    return buildDeckGraph({
      deckOracleIds: refreshedDeckIds, cards, outbound, inbound, filters,
    });
  }, [mode, focusOracleId, refreshedDeckIds, cards, outbound, inbound, filters]);

  // Auto-close drawer if the selected node leaves the graph.
  useEffect(() => {
    if (selectedOracleId && !graph.nodes.some((n) => n.id === selectedOracleId)) {
      setSelectedOracleId(null);
    }
  }, [graph, selectedOracleId]);

  const { presentFamilies, familyEdgeCounts } = useMemo(() => {
    const present = new Set<FamilyId>();
    const counts = new Map<FamilyId, number>();
    for (const e of graph.edges) {
      for (const b of e.familyBreakdown) {
        present.add(b.familyId);
        counts.set(b.familyId, (counts.get(b.familyId) ?? 0) + b.count);
      }
    }
    return { presentFamilies: present, familyEdgeCounts: counts };
  }, [graph]);

  const selectedNode = useMemo(
    () => (selectedOracleId ? graph.nodes.find((n) => n.id === selectedOracleId) ?? null : null),
    [selectedOracleId, graph],
  );
  const incidentEdges = useMemo(
    () =>
      selectedOracleId
        ? graph.edges.filter((e) => e.source === selectedOracleId || e.target === selectedOracleId)
        : [],
    [selectedOracleId, graph],
  );
  const selectedDeckCount = selectedOracleId
    ? deck?.cards.find((c) => c.oracleId === selectedOracleId)?.count ?? 0
    : 0;
  const focusedCardName = focusOracleId ? cards.get(focusOracleId)?.name ?? focusOracleId : null;

  if (!deck) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div>
          <p className="text-neutral-300">No active deck.</p>
          <Link to="/decks" className="mt-2 inline-block text-sm text-amber-400 hover:underline">
            Pick or create one
          </Link>
        </div>
      </div>
    );
  }

  if (deck.cards.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div>
          <p className="text-neutral-300">{deck.name} is empty.</p>
          <Link to="/" className="mt-2 inline-block text-sm text-amber-400 hover:underline">
            Pick a card from the browser to start exploring
          </Link>
        </div>
      </div>
    );
  }

  const toggleFamily = (id: FamilyId) =>
    setOffFamilies((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const toggleColor = (c: Color) =>
    setOnColors((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c); else next.add(c);
      return next;
    });

  const handleRefresh = () => {
    setRefreshedDeckIds(deck.cards.map((c) => c.oracleId));
  };

  const handleAdd = async () => {
    if (!selectedNode) return;
    await addCard(selectedNode.id, 1, selectedNode.card.name);
  };
  const handleRemoveOne = async () => {
    if (!selectedNode) return;
    await removeCard(selectedNode.id, 1);
  };
  const handleRemoveAll = async () => {
    if (!selectedNode || selectedDeckCount === 0) return;
    await removeCard(selectedNode.id, selectedDeckCount);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950 px-4 py-2">
        <div className="flex items-center gap-3">
          <Link to="/deck" className="text-sm text-neutral-400 hover:text-neutral-200" aria-label="Back to deck list">
            ← {deck.name}
          </Link>
          <span className="text-xs text-neutral-500">· {deck.cards.reduce((s, c) => s + c.count, 0)} cards</span>
        </div>
        <div className="inline-flex overflow-hidden rounded border border-neutral-700 text-xs">
          <Link to="/deck" className="px-2 py-1 text-neutral-300 hover:bg-neutral-900">List</Link>
          <span className="bg-amber-900/40 px-2 py-1 font-semibold text-amber-200">Graph</span>
        </div>
      </div>

      <PillRow
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          if (m === 'deck') setFocusOracleId(null);
        }}
        focusedCardName={focusedCardName}
        onClearFocus={() => { setFocusOracleId(null); setMode('deck'); }}
        presentFamilies={presentFamilies}
        offFamilies={offFamilies}
        onToggleFamily={toggleFamily}
        onColors={onColors}
        onToggleColor={toggleColor}
        pendingMutationCount={pendingMutationCount}
        onRefresh={handleRefresh}
        familyEdgeCounts={familyEdgeCounts}
      />

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <GraphCanvas
            graph={graph}
            selectedId={selectedOracleId}
            onSelect={setSelectedOracleId}
            onFocus={(id) => { setFocusOracleId(id); setMode('focus'); setSelectedOracleId(null); }}
          />
        </div>
        {selectedNode && (
          <SelectionDrawer
            node={selectedNode}
            incidentEdges={incidentEdges}
            deckCount={selectedDeckCount}
            onAdd={handleAdd}
            onRemoveOne={handleRemoveOne}
            onRemoveAll={handleRemoveAll}
            onClose={() => setSelectedOracleId(null)}
          />
        )}
      </div>
    </div>
  );
}
