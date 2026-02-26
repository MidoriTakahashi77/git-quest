// ─── File Viewer — Diff display panel ───
import { useGame } from "../../state/game-context.jsx";

export default function FileViewer() {
  const { state, closeSidePanel } = useGame();
  const data = state.sidePanelData;
  if (!data) return null;

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #a855f7",
    }}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#a855f7",
        }}>
          📋 {data.type === "staged" ? "メモの確認 (staged)" : "カバンの中身確認 (unstaged)"}
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      {/* Diff lines */}
      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {data.lines.map((line, i) => {
          let color = "#94a3b8";
          if (line.startsWith("+")) color = "#34d399";
          else if (line.startsWith("-")) color = "#f87171";
          else if (line.startsWith("---") || line.startsWith("+++")) color = "#818cf8";

          return (
            <div key={i} style={{
              fontFamily: "'DotGothic16', monospace",
              fontSize: 10,
              lineHeight: 1.7,
              color,
              whiteSpace: "pre-wrap",
            }}>{line}</div>
          );
        })}
      </div>
    </div>
  );
}
