import { useEffect, useRef, useState } from 'react';
import { select } from 'd3-selection';
import 'd3-transition'; // augments d3-selection with .transition()
import { zoom as d3Zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import { useDeckGraphSimulation } from './useDeckGraphSimulation';
import { FAMILIES } from '../../lib/tagFamilies';
import type { GraphOutput } from '../../lib/deckGraph';

const COLOR_BY_FAMILY = new Map(FAMILIES.map((f) => [f.id, f.color]));
const AMBER = '#fbbf24';
const NEUTRAL = '#3a3a3a';
const SELECTED = '#ef4444';

type Props = {
  graph: GraphOutput;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onFocus: (id: string) => void;
};

export default function GraphCanvas({ graph, selectedId, onSelect, onFocus }: Props) {
  const [viewport, setViewport] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomTargetRef = useRef<SVGGElement>(null);
  const zoomBehaviorRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const sim = useDeckGraphSimulation(graph, viewport);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // d3-zoom: wheel to zoom, drag on empty space to pan. Mousedown on a node
  // is filtered out so node clicks/double-clicks still work and dragging *from*
  // a node never accidentally pans.
  useEffect(() => {
    if (!svgRef.current || !zoomTargetRef.current) return;
    const svgEl = svgRef.current;
    const gEl = zoomTargetRef.current;
    const svg = select<SVGSVGElement, unknown>(svgEl);
    const g = select<SVGGElement, unknown>(gEl);

    const behavior = d3Zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 3])
      .filter((event) => {
        // Default d3 filter rejects right-click and ctrl-click (macOS right-click).
        if (event.button !== 0 && event.type === 'mousedown') return false;
        if (event.ctrlKey && event.type !== 'wheel') return false;
        // Reject pointer events originating on a node so drag-from-node never pans
        // and so node click/dblclick handlers fire unobstructed.
        const target = event.target as Element | null;
        if (target?.closest('[data-node-id]')) return false;
        return true;
      })
      .on('zoom', (event) => {
        gEl.setAttribute('transform', event.transform.toString());
      });

    svg.call(behavior);
    // Disable the default double-click zoom — double-click on a node is reserved
    // for focus drill-in, and on empty space we'd rather it be a no-op than
    // accidentally zoom in.
    svg.on('dblclick.zoom', null);
    zoomBehaviorRef.current = behavior;

    return () => {
      svg.on('.zoom', null);
      g.attr('transform', null);
      zoomBehaviorRef.current = null;
    };
  }, []);

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    select<SVGSVGElement, unknown>(svgRef.current)
      .transition()
      .duration(250)
      .call(zoomBehaviorRef.current.transform, zoomIdentity);
  };

  // RAF loop: write positions to SVG attrs directly (no React re-render per tick).
  const nodeRefs = useRef<Map<string, SVGGElement | null>>(new Map());
  const edgeRefs = useRef<Map<string, SVGLineElement | null>>(new Map());
  const markRefs = useRef<Map<string, SVGCircleElement | null>>(new Map());
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      for (const [id, el] of nodeRefs.current) {
        if (!el) continue;
        const pos = sim.positions.current.get(id);
        if (!pos) continue;
        el.setAttribute('transform', `translate(${pos.x}, ${pos.y})`);
      }
      for (const edge of graph.edges) {
        const key = `${edge.source}|${edge.target}`;
        const lineEl = edgeRefs.current.get(key);
        const markEl = markRefs.current.get(key);
        const s = sim.positions.current.get(edge.source);
        const t = sim.positions.current.get(edge.target);
        if (!s || !t) continue;
        if (lineEl) {
          lineEl.setAttribute('x1', String(s.x));
          lineEl.setAttribute('y1', String(s.y));
          lineEl.setAttribute('x2', String(t.x));
          lineEl.setAttribute('y2', String(t.y));
        }
        if (markEl) {
          markEl.setAttribute('cx', String((s.x + t.x) / 2));
          markEl.setAttribute('cy', String((s.y + t.y) / 2));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [graph, sim.positions]);

  if (graph.nodes.length > 0 && graph.edges.length === 0) {
    return (
      <div ref={containerRef} className="relative h-full w-full" data-testid="graph-canvas">
        <div className="absolute inset-0 flex items-center justify-center text-sm text-neutral-400">
          No edges match the current filters.
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-neutral-950" data-testid="graph-canvas">
      <svg ref={svgRef} width="100%" height="100%" viewBox={`0 0 ${viewport.width} ${viewport.height}`}>
        <g ref={zoomTargetRef} data-layer="zoom-target">
          <g data-layer="edges">
            {graph.edges.map((e) => {
              const color = COLOR_BY_FAMILY.get(e.dominantFamily) ?? '#666';
              const width = 1 + Math.sqrt(Math.max(0, e.totalEdgeCount - 1));
              const isIncident =
                selectedId !== null && (e.source === selectedId || e.target === selectedId);
              const opacity = isIncident ? 1 : 0.25;
              const key = `${e.source}|${e.target}`;
              const isMulti = e.familyBreakdown.length >= 2;
              return (
                <g key={key}>
                  <line
                    ref={(el) => { edgeRefs.current.set(key, el); }}
                    stroke={color}
                    strokeWidth={width}
                    strokeOpacity={opacity}
                    data-edge
                  />
                  {isMulti && (
                    <circle
                      ref={(el) => { markRefs.current.set(key, el); }}
                      r={3}
                      fill={color}
                      stroke="#0a0a0a"
                      strokeWidth={1}
                      opacity={opacity}
                      data-edge-multimark
                    />
                  )}
                </g>
              );
            })}
          </g>
          <g data-layer="nodes">
            {graph.nodes.map((n) => {
              const stroke =
                selectedId === n.id ? SELECTED : n.cls === 'deck' ? AMBER : NEUTRAL;
              const strokeWidth = selectedId === n.id ? 3 : n.cls === 'deck' ? 1.8 : 1;
              const label =
                n.card.name.length > 14 ? n.card.name.slice(0, 13) + '…' : n.card.name;
              return (
                <g
                  key={n.id}
                  data-node-id={n.id}
                  ref={(el) => { nodeRefs.current.set(n.id, el); }}
                  aria-label={n.card.name}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: 'pointer' }}
                  onClick={(ev) => { ev.stopPropagation(); onSelect(n.id); }}
                  onDoubleClick={(ev) => { ev.stopPropagation(); onFocus(n.id); }}
                >
                  <circle r={n.radius} fill="#161616" stroke={stroke} strokeWidth={strokeWidth} />
                  <text
                    textAnchor="middle"
                    dy="0.35em"
                    fontSize={10}
                    fill={n.cls === 'deck' ? '#f5e0a0' : '#cccccc'}
                    pointerEvents="none"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      </svg>
      <button
        type="button"
        onClick={handleResetZoom}
        className="absolute right-3 top-3 rounded border border-neutral-700 bg-neutral-900/80 px-2 py-1 text-[11px] text-neutral-300 hover:border-neutral-500 hover:text-neutral-100"
        aria-label="Reset zoom"
        title="Reset zoom · drag empty space to pan · scroll to zoom"
      >
        Reset zoom
      </button>
    </div>
  );
}
