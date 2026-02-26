// ─── Conflict Resolver — Boss battle style conflict resolution ───
import { useGame } from "../../state/game-context.jsx";

export default function ConflictResolver() {
  const { state, resolveConflict, execCommand, closeSidePanel } = useGame();
  const conflict = state.conflict;
  if (!conflict) return null;

  const files = Object.entries(conflict.files);
  const allResolved = files.every(([f]) => conflict.resolved[f]);

  return (
    <div className="flex flex-col h-full animate-boss-appear" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #ef4444",
    }}>
      {/* Header */}
      <div className="px-3 py-2 animate-conflict-flash" style={{
        borderBottom: "2px solid #7f1d1d",
      }}>
        <div style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 13, color: "#ef4444", fontWeight: 700,
        }}>
          ⚔ 矛盾のモンスター
        </div>
        <div style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#fca5a5",
        }}>
          {conflict.type === "merge" ? `「${conflict.source}」との合流で矛盾発生！` : "リベース中に矛盾発生！"}
        </div>
      </div>

      {/* Conflict files */}
      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {files.map(([file, data]) => {
          const resolved = conflict.resolved[file];
          return (
            <div key={file} className="mb-4" style={{
              border: `2px solid ${resolved ? "#22c55e" : "#ef4444"}`,
              borderRadius: 6,
              padding: "8px 10px",
              background: resolved ? "rgba(34,197,94,0.05)" : "rgba(239,68,68,0.05)",
            }}>
              <div className="flex items-center gap-2 mb-2">
                <span style={{
                  fontFamily: "'DotGothic16', monospace", fontSize: 11,
                  color: resolved ? "#22c55e" : "#ef4444", fontWeight: 700,
                }}>
                  {resolved ? "✓" : "✗"} {file}
                </span>
              </div>

              {!resolved && (
                <>
                  {/* Show both versions */}
                  <div className="mb-2" style={{
                    background: "rgba(0,0,0,0.3)", borderRadius: 4, padding: "6px 8px",
                  }}>
                    <div style={{
                      fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#3b82f6", marginBottom: 2,
                    }}>自分の変更 (ours):</div>
                    <div style={{
                      fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#93c5fd",
                      whiteSpace: "pre-wrap",
                    }}>{data.ours || "(削除)"}</div>
                  </div>

                  <div className="mb-2" style={{
                    background: "rgba(0,0,0,0.3)", borderRadius: 4, padding: "6px 8px",
                  }}>
                    <div style={{
                      fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#ec4899", marginBottom: 2,
                    }}>相手の変更 (theirs):</div>
                    <div style={{
                      fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#f9a8d4",
                      whiteSpace: "pre-wrap",
                    }}>{data.theirs || "(削除)"}</div>
                  </div>

                  {data.base && (
                    <div className="mb-2" style={{
                      background: "rgba(0,0,0,0.2)", borderRadius: 4, padding: "6px 8px",
                    }}>
                      <div style={{
                        fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#6b7280", marginBottom: 2,
                      }}>元の内容 (base):</div>
                      <div style={{
                        fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#9ca3af",
                        whiteSpace: "pre-wrap",
                      }}>{data.base}</div>
                    </div>
                  )}

                  {/* Resolution buttons */}
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => resolveConflict(file, "ours")}
                      style={{
                        fontFamily: "'DotGothic16', monospace", fontSize: 9,
                        padding: "3px 8px", borderRadius: 3, cursor: "pointer",
                        background: "rgba(59,130,246,0.15)", border: "2px solid #3b82f6",
                        color: "#3b82f6",
                      }}>
                      自分を採用
                    </button>
                    <button
                      onClick={() => resolveConflict(file, "theirs")}
                      style={{
                        fontFamily: "'DotGothic16', monospace", fontSize: 9,
                        padding: "3px 8px", borderRadius: 3, cursor: "pointer",
                        background: "rgba(236,72,153,0.15)", border: "2px solid #ec4899",
                        color: "#ec4899",
                      }}>
                      相手を採用
                    </button>
                    <button
                      onClick={() => resolveConflict(file, "both")}
                      style={{
                        fontFamily: "'DotGothic16', monospace", fontSize: 9,
                        padding: "3px 8px", borderRadius: 3, cursor: "pointer",
                        background: "rgba(251,191,36,0.15)", border: "2px solid #fbbf24",
                        color: "#fbbf24",
                      }}>
                      両方合わせる
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* After all resolved */}
      {allResolved && (
        <div className="px-3 py-3" style={{ borderTop: "2px solid #312e81" }}>
          <div style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#22c55e", marginBottom: 6,
          }}>
            全ての矛盾を解消した！
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                execCommand("git add .");
                setTimeout(() => execCommand('git commit -m "矛盾を解消！"'), 100);
              }}
              style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 10,
                padding: "4px 12px", borderRadius: 4, cursor: "pointer",
                background: "rgba(34,197,94,0.15)", border: "2px solid #22c55e",
                color: "#22c55e",
              }}>
              ▶ 記録して完了
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
