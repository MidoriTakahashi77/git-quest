// ─── Map Sprites — SVG pixel art components ───

// ─── Pixel Hero ───
export function Hero({ x, y }) {
  return (
    <g>
      {/* Simple pixel hero */}
      <g transform={`translate(${x - 10}, ${y - 32})`}>
        <rect x="6" y="0" width="8" height="4" fill="#f59e0b" rx="1" />
        <rect x="4" y="4" width="12" height="6" fill="#fde68a" rx="1" />
        <rect x="6" y="5" width="2" height="2" fill="#1e293b" />
        <rect x="12" y="5" width="2" height="2" fill="#1e293b" />
        <rect x="2" y="10" width="16" height="8" fill="#2563eb" rx="1" />
        <rect x="6" y="11" width="8" height="3" fill="#60a5fa" rx="0.5" />
        <rect x="0" y="11" width="3" height="6" fill="#2563eb" rx="1" />
        <rect x="17" y="11" width="3" height="6" fill="#2563eb" rx="1" />
        <rect x="4" y="18" width="5" height="6" fill="#92400e" rx="1" />
        <rect x="11" y="18" width="5" height="6" fill="#92400e" rx="1" />
      </g>
      {/* Bounce animation */}
      <animateTransform attributeName="transform" type="translate"
        values={`0,0; 0,-3; 0,0`}
        dur="1s" repeatCount="indefinite" />
    </g>
  );
}

// ─── Save Point (Crystal) ───
export function SavePoint({ x, y, color, isMerge, isHighlighted, isGhost, label, message }) {
  const opacity = isGhost ? 0.3 : 1;

  return (
    <g opacity={opacity}>
      {/* Highlight glow */}
      {isHighlighted && !isGhost && (
        <circle cx={x} cy={y} r={22} fill={color} opacity={0.15}>
          <animate attributeName="r" values="18;26;18" dur="1.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.2;0.05;0.2" dur="1.2s" repeatCount="indefinite" />
        </circle>
      )}

      {/* Ghost floating animation */}
      {isGhost && (
        <animateTransform attributeName="transform" type="translate"
          values="0,0; 0,-3; 0,0" dur="3s" repeatCount="indefinite" />
      )}

      {isMerge ? (
        /* Castle gate for merge commits */
        <g transform={`translate(${x - 12}, ${y - 14})`}>
          <rect x="0" y="4" width="24" height="18" fill="#78716c" stroke="#57534e" strokeWidth="1" rx="2" />
          <rect x="0" y="0" width="6" height="22" fill="#78716c" stroke="#57534e" strokeWidth="1" rx="1" />
          <rect x="18" y="0" width="6" height="22" fill="#78716c" stroke="#57534e" strokeWidth="1" rx="1" />
          <rect x="1" y="1" width="4" height="3" fill="#fbbf24" rx="0.5" />
          <rect x="19" y="1" width="4" height="3" fill="#fbbf24" rx="0.5" />
          <rect x="8" y="10" width="8" height="12" fill="#1e293b" rx="1" />
          <rect x="11" y="14" width="2" height="2" fill="#fbbf24" rx="1" />
        </g>
      ) : (
        /* Normal: crystal save point */
        <g transform={`translate(${x - 8}, ${y - 12})`}>
          <rect x="2" y="16" width="12" height="4" fill="#64748b" rx="2" />
          <polygon points="8,0 14,10 8,16 2,10" fill={color} opacity={0.8}
            stroke="white" strokeWidth="0.5" strokeOpacity="0.4" />
          <polygon points="8,0 11,10 8,16" fill="white" opacity={0.15} />
          <circle cx="6" cy="6" r="1" fill="white" opacity="0.7">
            <animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* ID label */}
      <text x={x} y={y + 22} textAnchor="middle" fontSize="9" fontWeight="700" fill={isGhost ? "#666" : color}
        style={{ fontFamily: "'DotGothic16', monospace" }}>
        {label}{isGhost ? " 👻" : ""}
      </text>
      {/* Message */}
      <text x={x} y={y + 34} textAnchor="middle" fontSize="8" fill={isGhost ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.5)"}
        style={{ fontFamily: "'DotGothic16', monospace" }}>
        {message.length > 14 ? message.slice(0, 12) + "…" : message}
      </text>
    </g>
  );
}

// ─── Route Sign ───
export function RouteSign({ x, y, name, color, isActive }) {
  const w = name.length * 8 + 16;
  return (
    <g transform={`translate(${x}, ${y - 42})`}>
      <line x1={0} y1={20} x2={0} y2={40} stroke="#8B7355" strokeWidth={3} />
      <rect x={2} y={0} width={w} height={18} rx={2}
        fill={isActive ? color : "#4a3728"} stroke={isActive ? "white" : color}
        strokeWidth={isActive ? 1.5 : 0.8} opacity={isActive ? 1 : 0.7} />
      <text x={w / 2 + 2} y={13} textAnchor="middle" fontSize="10" fontWeight="700"
        fill={isActive ? "#1e293b" : color}
        style={{ fontFamily: "'DotGothic16', monospace" }}>{name}</text>
      {isActive && (
        <circle cx={w + 6} cy={9} r={3} fill={color}>
          <animate attributeName="opacity" values="1;0.3;1" dur="1s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}

// ─── Stash Chest ───
export function StashChest({ x, y, count }) {
  if (count === 0) return null;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="4" width="20" height="14" fill="#92400e" stroke="#78350f" strokeWidth="1" rx="2" />
      <rect x="-1" y="0" width="22" height="6" fill="#b45309" stroke="#92400e" strokeWidth="1" rx="2" />
      <rect x="8" y="6" width="4" height="3" fill="#fbbf24" rx="1" />
      <text x="10" y="28" textAnchor="middle" fontSize="8" fill="#fbbf24"
        style={{ fontFamily: "'DotGothic16', monospace" }}>x{count}</text>
    </g>
  );
}

// ─── Remote Castle ───
export function RemoteCastle({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Castle body */}
      <rect x="0" y="15" width="40" height="25" fill="#64748b" stroke="#475569" strokeWidth="1.5" rx="2" />
      {/* Towers */}
      <rect x="-3" y="5" width="10" height="35" fill="#64748b" stroke="#475569" strokeWidth="1" rx="1" />
      <rect x="33" y="5" width="10" height="35" fill="#64748b" stroke="#475569" strokeWidth="1" rx="1" />
      {/* Tower tops */}
      <polygon points="-3,5 2,0 7,5" fill="#ef4444" />
      <polygon points="33,5 38,0 43,5" fill="#ef4444" />
      {/* Gate */}
      <rect x="14" y="25" width="12" height="15" fill="#1e293b" rx="6" />
      {/* Windows */}
      <rect x="1" y="10" width="4" height="4" fill="#fbbf24" rx="0.5" />
      <rect x="35" y="10" width="4" height="4" fill="#fbbf24" rx="0.5" />
      {/* Flag */}
      <line x1="20" y1="0" x2="20" y2="15" stroke="#475569" strokeWidth="1" />
      <polygon points="20,0 30,3 20,6" fill="#22c55e">
        <animate attributeName="opacity" values="0.8;1;0.8" dur="2s" repeatCount="indefinite" />
      </polygon>
      {/* Label */}
      <text x="20" y="50" textAnchor="middle" fontSize="9" fill="#94a3b8"
        style={{ fontFamily: "'DotGothic16', monospace" }}>王城</text>
    </g>
  );
}

// ─── Teammate Avatar ───
export function TeammateAvatar({ x, y, name, color = "#ec4899" }) {
  return (
    <g transform={`translate(${x - 6}, ${y - 20})`}>
      <rect x="2" y="0" width="8" height="4" fill={color} rx="1" />
      <rect x="1" y="4" width="10" height="5" fill="#fde68a" rx="1" />
      <rect x="3" y="5" width="2" height="1.5" fill="#1e293b" />
      <rect x="7" y="5" width="2" height="1.5" fill="#1e293b" />
      <rect x="0" y="9" width="12" height="6" fill={color} rx="1" />
      <rect x="1" y="15" width="4" height="5" fill="#78350f" rx="1" />
      <rect x="7" y="15" width="4" height="5" fill="#78350f" rx="1" />
      <text x="6" y="28" textAnchor="middle" fontSize="7" fill={color}
        style={{ fontFamily: "'DotGothic16', monospace" }}>{name}</text>
    </g>
  );
}

// ─── Conflict Zone (boss area marker) ───
export function ConflictZone({ x, y, radius = 30 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={radius} fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" opacity="0.6">
        <animate attributeName="r" values={`${radius - 2};${radius + 4};${radius - 2}`} dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <text x={x} y={y - radius - 5} textAnchor="middle" fontSize="12" fill="#ef4444"
        style={{ fontFamily: "'DotGothic16', monospace" }}>
        ⚔ 矛盾
      </text>
    </g>
  );
}
