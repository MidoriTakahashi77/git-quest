// ─── Status Bar — HP/Level/Quest Progress ───
import { useGame } from "../../state/game-context.jsx";
import { getLevelInfo } from "../../state/initial-state.js";
import { QUESTS } from "../quest/quests.js";

export default function StatusBar() {
  const { state, resetGame } = useGame();

  const questTotal = QUESTS.length;
  const questDone = Object.keys(state.questProgress).length;
  const levelInfo = getLevelInfo(state.xp);

  // Hearts based on quest progress
  const hearts = Math.min(4, Math.ceil((questDone / questTotal) * 4));

  return (
    <div className="flex items-center justify-between px-4 py-2 flex-shrink-0"
      style={{ background: "#0c0c2c", borderBottom: "3px solid #4338ca" }}>
      <div className="flex items-center gap-3">
        <span style={{ fontSize: 18 }}>⚔️</span>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontWeight: 400, fontSize: 16,
          color: "#fbbf24", letterSpacing: "0.05em",
        }}>
          Git Quest
        </span>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#818cf8", letterSpacing: "0.03em",
        }}>
          Lv.{levelInfo.level} {levelInfo.name}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Hearts */}
        <span style={{ fontFamily: "'DotGothic16', monospace", fontSize: 12, color: "#ef4444", letterSpacing: "0.05em" }}>
          {"♥".repeat(hearts)}{"♡".repeat(4 - hearts)}
        </span>

        {/* XP bar */}
        <div className="flex items-center gap-1.5">
          <span style={{ fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#fbbf24" }}>
            ★{state.xp}
          </span>
          <div style={{
            width: 40, height: 5, background: "#1e1b4b", borderRadius: 3, overflow: "hidden",
          }}>
            <div style={{
              width: `${levelInfo.progress * 100}%`, height: "100%",
              background: "#fbbf24", borderRadius: 3, transition: "width 0.5s",
            }} />
          </div>
        </div>

        {/* Quest progress */}
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#6366f1",
        }}>
          🏆 {questDone}/{questTotal}
        </span>

        {/* Reset button */}
        <button onClick={resetGame} style={{
          padding: "3px 12px", borderRadius: 4, fontSize: 11, cursor: "pointer",
          background: "transparent", color: "#ef4444",
          border: "2px solid #ef4444", fontFamily: "'DotGothic16', monospace",
        }}>🔄 やりなおす</button>
      </div>
    </div>
  );
}
