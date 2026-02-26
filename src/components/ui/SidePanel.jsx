// ─── Side Panel — Stash / PR / Reflog / Diff / FileEdit ───
import { useState } from "react";
import { useGame } from "../../state/game-context.jsx";
import FileViewer from "./FileViewer.jsx";
import ConflictResolver from "./ConflictResolver.jsx";

export default function SidePanel() {
  const { state, closeSidePanel, execCommand } = useGame();
  const panel = state.sidePanel;

  if (!panel && !state.conflict) return null;

  // Conflict takes priority
  if (state.conflict) return <ConflictResolver />;

  switch (panel) {
    case "diff":
      return <FileViewer />;
    case "stash":
      return <StashPanel />;
    case "reflog":
      return <ReflogPanel />;
    case "pr":
      return <PRPanel />;
    case "show":
      return <ShowPanel />;
    case "file-edit":
      return <FileEditPanel />;
    default:
      return null;
  }
}

// ─── Stash Panel ───
function StashPanel() {
  const { state, closeSidePanel, execCommand } = useGame();

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #a855f7",
    }}>
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#a855f7",
        }}>
          📦 アイテム預かり所
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {state.stash.length === 0 ? (
          <div style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#6366f1",
            textAlign: "center", marginTop: 20,
          }}>
            宝箱は からっぽ…
          </div>
        ) : (
          state.stash.map((s, i) => (
            <div key={i} className="mb-2" style={{
              border: "2px solid #a855f7",
              borderRadius: 6,
              padding: "8px 10px",
              background: "rgba(168,85,247,0.05)",
            }}>
              <div style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#a855f7", fontWeight: 700,
              }}>
                📦 stash@{"{" + i + "}"}
              </div>
              <div style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#818cf8", marginTop: 2,
              }}>
                {s.fromBranch} / {s.fromCommit}
              </div>
              {i === 0 && (
                <button
                  onClick={() => execCommand("git stash pop")}
                  style={{
                    fontFamily: "'DotGothic16', monospace", fontSize: 9,
                    marginTop: 4, padding: "2px 8px", borderRadius: 3, cursor: "pointer",
                    background: "rgba(168,85,247,0.15)", border: "2px solid #a855f7",
                    color: "#a855f7",
                  }}>
                  ▶ 取り出す
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Reflog Panel ───
function ReflogPanel() {
  const { state, closeSidePanel, execCommand } = useGame();

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #8b5cf6",
    }}>
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#8b5cf6",
        }}>
          📓 勇者の冒険日記
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {state.reflog.length === 0 ? (
          <div style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#6366f1",
            textAlign: "center", marginTop: 20,
          }}>
            日記にはまだ何も書かれていない…
          </div>
        ) : (
          state.reflog.map((entry, i) => (
            <div key={entry.id} className="mb-1.5 flex items-start gap-2" style={{
              padding: "4px 6px", borderRadius: 4,
              background: i === 0 ? "rgba(139,92,246,0.1)" : "transparent",
              cursor: "pointer",
            }}
              onClick={() => execCommand(`git checkout ${entry.to}`)}
            >
              <span style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#6366f1",
                flexShrink: 0, width: 60,
              }}>
                HEAD@{"{" + i + "}"}
              </span>
              <span style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#fbbf24",
                flexShrink: 0, width: 24,
              }}>
                {entry.to}
              </span>
              <span style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#d1d5db",
                flex: 1,
              }}>
                {entry.message}
              </span>
              <span style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 8, color: "#6366f1",
                flexShrink: 0,
              }}>
                ({entry.branch})
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── PR Panel ───
function PRPanel() {
  const { state, closeSidePanel, execCommand } = useGame();

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #22c55e",
    }}>
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#22c55e",
        }}>
          📋 冒険報告書
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {state.remote.pullRequests.length === 0 ? (
          <div style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#6366f1",
            textAlign: "center", marginTop: 20,
          }}>
            報告書はまだない…
          </div>
        ) : (
          state.remote.pullRequests.map(pr => (
            <div key={pr.id} className="mb-2" style={{
              border: `2px solid ${pr.status === "open" ? "#22c55e" : "#6366f1"}`,
              borderRadius: 6,
              padding: "8px 10px",
              background: pr.status === "open" ? "rgba(34,197,94,0.05)" : "rgba(99,102,241,0.05)",
            }}>
              <div className="flex items-center gap-2">
                <span style={{
                  fontFamily: "'DotGothic16', monospace", fontSize: 10,
                  color: pr.status === "open" ? "#22c55e" : "#6366f1",
                  fontWeight: 700,
                }}>
                  #{pr.id} {pr.title}
                </span>
                <span style={{
                  fontFamily: "'DotGothic16', monospace", fontSize: 8,
                  color: pr.status === "open" ? "#86efac" : "#a5b4fc",
                  border: `1px solid ${pr.status === "open" ? "#22c55e" : "#6366f1"}`,
                  borderRadius: 3, padding: "1px 4px",
                }}>
                  {pr.status === "open" ? "審査中" : "承認済"}
                </span>
              </div>
              <div style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#818cf8", marginTop: 2,
              }}>
                {pr.branch} → {pr.target}
              </div>
              {pr.status === "open" && (
                <button
                  onClick={() => execCommand("git pr merge")}
                  style={{
                    fontFamily: "'DotGothic16', monospace", fontSize: 9,
                    marginTop: 4, padding: "2px 8px", borderRadius: 3, cursor: "pointer",
                    background: "rgba(34,197,94,0.15)", border: "2px solid #22c55e",
                    color: "#22c55e",
                  }}>
                  ▶ 承認する
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── Show Panel (git show) ───
function ShowPanel() {
  const { state, closeSidePanel } = useGame();
  const data = state.sidePanelData;
  if (!data?.commit) return null;

  const { commit, diff, parentTree } = data;
  const allChanged = [...(diff.added || []), ...(diff.modified || []), ...(diff.deleted || [])];

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #f59e0b",
    }}>
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#f59e0b",
        }}>
          🔍 セーブポイントの中身
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      <div className="flex-1 overflow-auto px-3 py-2" style={{ scrollbarWidth: "thin" }}>
        {/* Commit metadata */}
        <div className="mb-3" style={{
          border: "2px solid #f59e0b", borderRadius: 6,
          padding: "8px 10px", background: "rgba(245,158,11,0.05)",
        }}>
          <div style={{ fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#fbbf24", fontWeight: 700 }}>
            💎 {commit.id}
          </div>
          <div style={{ fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#e2e8f0", marginTop: 4 }}>
            「{commit.message}」
          </div>
          <div className="flex flex-wrap gap-x-3 mt-2" style={{ fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#818cf8" }}>
            <span>🗺 {commit.branch}</span>
            <span>⬆ 親: {commit.parent || "なし"}</span>
            {commit.isMerge && <span>🏰 合流: {commit.mergeSource}</span>}
          </div>
        </div>

        {/* Changed files */}
        <div className="mb-3">
          <div style={{ fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#a5b4fc", marginBottom: 4 }}>
            📂 変更 ({allChanged.length}件)
          </div>
          {allChanged.length === 0 ? (
            <div style={{ fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#475569" }}>
              （初期コミット）
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {diff.added.map(f => (
                <FileChangeEntry key={f} name={f} type="added" content={commit.tree.get(f)} />
              ))}
              {diff.modified.map(f => (
                <FileChangeEntry key={f} name={f} type="modified" content={commit.tree.get(f)} oldContent={parentTree?.get(f)} />
              ))}
              {diff.deleted.map(f => (
                <FileChangeEntry key={f} name={f} type="deleted" oldContent={parentTree?.get(f)} />
              ))}
            </div>
          )}
        </div>

        {/* Tree listing */}
        <div>
          <div style={{ fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#a5b4fc", marginBottom: 4 }}>
            📦 ファイル一覧 (tree)
          </div>
          {[...commit.tree.keys()].map(f => (
            <div key={f} style={{ fontFamily: "'DotGothic16', monospace", fontSize: 9, color: "#94a3b8", padding: "1px 0" }}>
              📄 {f}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── File Edit Panel ───
function FileEditPanel() {
  const { state, closeSidePanel, editFile } = useGame();
  const data = state.sidePanelData;
  const [content, setContent] = useState(data?.initial || "");

  if (!data?.file) return null;

  const handleSave = () => {
    editFile(data.file, content);
    if (data.onSave) data.onSave();
    closeSidePanel();
  };

  return (
    <div className="flex flex-col h-full animate-slide-up" style={{
      background: "#0c0c2c",
      borderLeft: "3px solid #f59e0b",
    }}>
      <div className="flex items-center justify-between px-3 py-2" style={{
        borderBottom: "2px solid #312e81",
      }}>
        <span style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11, color: "#f59e0b",
        }}>
          📝 {data.file}
        </span>
        <button onClick={closeSidePanel} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10,
          color: "#6366f1", cursor: "pointer", background: "none", border: "none",
        }}>✕</button>
      </div>

      <div className="flex-1 flex flex-col px-3 py-2 gap-2" style={{ minHeight: 0 }}>
        <div style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 10, color: "#818cf8",
        }}>
          ファイルの内容を自由に編集しよう！
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{
            flex: 1,
            fontFamily: "'DotGothic16', monospace",
            fontSize: 11,
            color: "#e2e8f0",
            background: "rgba(0,0,0,0.4)",
            border: "2px solid #312e81",
            borderRadius: 6,
            padding: "8px 10px",
            resize: "none",
            outline: "none",
            lineHeight: 1.6,
          }}
          spellCheck={false}
        />
        <button onClick={handleSave} style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11,
          padding: "6px 16px", borderRadius: 4, cursor: "pointer",
          border: "2px solid #f59e0b",
          background: "rgba(245,158,11,0.15)",
          color: "#f59e0b",
          fontWeight: 700,
          alignSelf: "flex-end",
        }}>
          💾 保存する
        </button>
      </div>
    </div>
  );
}

function FileChangeEntry({ name, type, content, oldContent }) {
  const colors = { added: "#4ade80", modified: "#facc15", deleted: "#f87171" };
  const labels = { added: "+ 新規", modified: "M 変更", deleted: "- 削除" };

  return (
    <div style={{
      border: `1px solid ${colors[type]}33`,
      borderRadius: 4, padding: "4px 6px",
      background: `${colors[type]}08`,
    }}>
      <div className="flex items-center gap-2" style={{ fontFamily: "'DotGothic16', monospace", fontSize: 9 }}>
        <span style={{ color: colors[type], fontWeight: 700 }}>{labels[type]}</span>
        <span style={{ color: "#e2e8f0" }}>{name}</span>
      </div>
      {content && (
        <pre style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 8, color: "#94a3b8",
          marginTop: 2, whiteSpace: "pre-wrap", wordBreak: "break-all",
        }}>
          {content.length > 200 ? content.slice(0, 200) + "..." : content}
        </pre>
      )}
    </div>
  );
}
