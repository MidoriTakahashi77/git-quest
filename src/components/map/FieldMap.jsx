// ─── Field Map — SVG visualization of the commit graph ───
import { useRef, useEffect, useMemo } from "react";
import { useGame } from "../../state/game-context.jsx";
import { routeColor } from "../../utils/colors.js";
import { computeLayout, computeEdges, computeSigns } from "./layout-engine.js";
import { Hero, SavePoint, RouteSign, StashChest, RemoteCastle, ConflictZone } from "./MapSprites.jsx";

export default function FieldMap() {
  const { state } = useGame();
  const containerRef = useRef(null);

  const layout = useMemo(() => computeLayout(state), [
    state.commits, state.branches, state.head, state.detached,
  ]);

  const edges = useMemo(
    () => computeEdges(state.commits, layout.pos, state.branches),
    [state.commits, layout.pos, state.branches]
  );

  const signs = useMemo(
    () => computeSigns(state.branches),
    [state.branches]
  );

  const { pos, headId, w, h, BASE, LANE, bNames } = layout;

  // Auto-scroll to right
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, [state.commits.length, state.head]);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-auto"
      style={{ scrollbarWidth: "thin", scrollbarColor: "#4a3728 #1a0f0a" }}>
      <svg width={w} height={h} style={{ minWidth: "100%", minHeight: "100%" }}>
        <defs>
          <pattern id="grass" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#1a3a1a" />
            <circle cx="3" cy="5" r="0.5" fill="#2d5a2d" opacity="0.5" />
            <circle cx="11" cy="3" r="0.5" fill="#2d5a2d" opacity="0.4" />
            <circle cx="7" cy="12" r="0.5" fill="#2d5a2d" opacity="0.5" />
            <circle cx="14" cy="9" r="0.5" fill="#2d5a2d" opacity="0.3" />
          </pattern>
          <filter id="pathGlow">
            <feGaussianBlur stdDeviation="2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect width={w} height={h} fill="url(#grass)" />

        {/* Decorative trees */}
        {bNames.map((_, i) => {
          const y = BASE + i * LANE;
          return Array.from({ length: Math.floor(w / 200) }, (_, j) => (
            <g key={`tree-${i}-${j}`} transform={`translate(${50 + j * 200 + (i % 2) * 100}, ${y + 40})`} opacity={0.3}>
              <polygon points="0,-12 6,0 -6,0" fill="#2d5a2d" />
              <rect x="-1.5" y="0" width="3" height="5" fill="#5a3a1a" />
            </g>
          ));
        })}

        {/* Lane guide lines */}
        {bNames.map((name) => {
          const y = BASE + (layout.lanes[name] ?? 0) * LANE;
          const col = routeColor(name, state.branches);
          return (
            <line key={name} x1={20} y1={y} x2={w - 20} y2={y}
              stroke={col} strokeWidth={0.5} strokeDasharray="4 12" opacity={0.15} />
          );
        })}

        {/* Paths (edges) */}
        {edges.map((e, i) => {
          const col = e.isMerge
            ? routeColor(e.mergeSource, state.branches)
            : routeColor(e.branch, state.branches);
          const dashed = e.isMerge || e.isGhost;
          const ghostOpacity = e.isGhost ? 0.2 : 1;

          if (e.from.y === e.to.y) {
            return (
              <g key={i} opacity={ghostOpacity}>
                <line x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y}
                  stroke="#5a4a3a" strokeWidth={12} opacity={0.3} strokeLinecap="round" />
                <line x1={e.from.x} y1={e.from.y} x2={e.to.x} y2={e.to.y}
                  stroke={col} strokeWidth={dashed ? 2 : 3} opacity={dashed ? 0.4 : 0.6}
                  strokeDasharray={dashed ? "6 4" : "none"} strokeLinecap="round" filter="url(#pathGlow)" />
              </g>
            );
          }
          const mx = (e.from.x + e.to.x) / 2;
          const pathD = `M${e.from.x},${e.from.y} C${mx},${e.from.y} ${mx},${e.to.y} ${e.to.x},${e.to.y}`;
          return (
            <g key={i} opacity={ghostOpacity}>
              <path d={pathD} fill="none" stroke="#5a4a3a" strokeWidth={12} opacity={0.2} strokeLinecap="round" />
              <path d={pathD} fill="none" stroke={col} strokeWidth={dashed ? 2 : 3}
                opacity={dashed ? 0.4 : 0.6} strokeDasharray={dashed ? "6 4" : "none"}
                strokeLinecap="round" filter="url(#pathGlow)" />
            </g>
          );
        })}

        {/* Conflict zone */}
        {state.conflict && pos[headId] && (
          <ConflictZone x={pos[headId].x} y={pos[headId].y} />
        )}

        {/* Save Points */}
        {state.commits.map(c => {
          const p = pos[c.id];
          if (!p) return null;
          const col = routeColor(c.branch, state.branches);
          const hl = state.msg?.hl === c.id;
          const branchSigns = signs[c.id] || [];
          const isFirst = c.id === "c0";
          return (
            <g key={c.id}>
              <g data-tour={isFirst ? "crystal" : undefined}>
                <SavePoint x={p.x} y={p.y} color={col} isMerge={c.isMerge}
                  isHighlighted={hl} isGhost={c.isGhost} label={c.id} message={c.message} />
              </g>
              {branchSigns.map((bName, bi) => (
                <g key={bName} data-tour={isFirst ? "sign" : undefined}>
                  <RouteSign x={p.x + 14 + bi * 8} y={p.y} name={bName}
                    color={routeColor(bName, state.branches)}
                    isActive={!state.detached && state.head === bName} />
                </g>
              ))}
            </g>
          );
        })}

        {/* Stash chest */}
        {state.stash.length > 0 && (
          <StashChest x={20} y={h - 50} count={state.stash.length} />
        )}

        {/* Remote castle indicator */}
        {state.remote.commits.length > 1 && (
          <RemoteCastle x={w - 60} y={10} />
        )}

        {/* Hero */}
        {pos[headId] && <g data-tour="hero"><Hero x={pos[headId].x} y={pos[headId].y} /></g>}

        {/* Detached HEAD indicator */}
        {state.detached && pos[headId] && (
          <text x={pos[headId].x} y={pos[headId].y - 38} textAnchor="middle"
            fontSize="14" fill="#f97316" style={{ fontFamily: "'DotGothic16', monospace" }}>
            ？
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite" />
          </text>
        )}
      </svg>
    </div>
  );
}
