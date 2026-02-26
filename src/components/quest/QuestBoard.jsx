// ─── Quest Board — Quest selection and step execution UI ───
import { useState, useCallback } from "react";
import { useGame } from "../../state/game-context.jsx";
import { QUESTS } from "./quests.js";

export default function QuestBoard() {
  const { state, execCommand, editFile, completeQuest, setSidePanel } = useGame();
  const [openQuest, setOpenQuest] = useState(null);
  const [step, setStep] = useState(0);
  const [activeLevel, setActiveLevel] = useState(1);

  const select = (id) => {
    if (openQuest === id) {
      setOpenQuest(null);
      return;
    }
    setOpenQuest(id);
    setStep(0);
  };

  const advanceStep = useCallback((quest, currentStep) => {
    const nextStep = currentStep + 1;
    setStep(nextStep);
    if (nextStep >= quest.steps.length) {
      completeQuest(quest.id);
    }
  }, [completeQuest]);

  const runStep = useCallback((quest) => {
    if (step >= quest.steps.length) return;

    const s = quest.steps[step];

    // Handle interactiveEdit — open file editor panel, wait for save
    if (s.interactiveEdit) {
      const { file, initial } = s.interactiveEdit;
      setSidePanel("file-edit", {
        file,
        initial,
        onSave: () => advanceStep(quest, step),
      });
      return;
    }

    // Handle action (file edit)
    if (s.action) {
      s.action(editFile);
      setStep(step + 1);
      return;
    }

    // Handle waitForConflictResolution
    if (s.waitForConflictResolution) {
      // Just advance if conflict is already resolved
      if (!state.conflict) {
        setStep(step + 1);
      }
      return;
    }

    // Handle autoCmd (dynamically generated command)
    const cmd = s.autoCmd || s.cmd;
    if (cmd) {
      execCommand(cmd);
      const nextStep = step + 1;
      setStep(nextStep);

      // Check if quest is complete
      if (nextStep >= quest.steps.length) {
        completeQuest(quest.id);
      }
    }
  }, [step, execCommand, editFile, completeQuest, state.conflict, setSidePanel, advanceStep]);

  const aq = QUESTS.find(q => q.id === openQuest);
  const levels = [
    { lv: 1, label: "Lv.1 基本", color: "#fbbf24" },
    { lv: 2, label: "Lv.2 応用", color: "#a855f7" },
    { lv: 3, label: "Lv.3 チーム", color: "#22c55e" },
  ];
  const filteredQuests = QUESTS.filter(q => q.level === activeLevel);

  return (
    <div style={{ background: "#0c0c2c", borderTop: "3px solid #4338ca" }}>
      {/* Level tabs */}
      <div className="flex items-center gap-1 px-3 pt-2">
        {levels.map(l => (
          <button key={l.lv} onClick={() => { setActiveLevel(l.lv); setOpenQuest(null); }}
            style={{
              padding: "2px 10px", borderRadius: 4, fontSize: 9, cursor: "pointer",
              fontFamily: "'DotGothic16', monospace",
              border: `2px solid ${activeLevel === l.lv ? l.color : "#312e81"}`,
              background: activeLevel === l.lv ? `${l.color}15` : "transparent",
              color: activeLevel === l.lv ? l.color : "#6366f1",
              transition: "all 0.2s",
            }}>{l.label}</button>
        ))}
      </div>

      {/* Quest buttons */}
      <div className="flex gap-1.5 px-3 py-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
        <span style={{
          color: "#818cf8", fontSize: 10,
          fontFamily: "'DotGothic16', monospace",
          lineHeight: "26px", marginRight: 4, flexShrink: 0,
        }}>
          クエスト:
        </span>
        {filteredQuests.map((q, qi) => {
          const done = state.questProgress[q.id];
          const isFirstGuide = state.highlightFirstQuest && q.id === "init" && !openQuest;
          return (
            <button key={q.id} onClick={() => select(q.id)} className={isFirstGuide ? "animate-pulse-glow" : ""} style={{
              padding: "3px 12px", borderRadius: 4, fontSize: 11, cursor: "pointer", flexShrink: 0,
              fontFamily: "'DotGothic16', monospace",
              border: `2px solid ${isFirstGuide ? "#fbbf24" : openQuest === q.id ? "#fbbf24" : done ? "#22c55e" : "#312e81"}`,
              background: isFirstGuide ? "rgba(251,191,36,0.15)" : openQuest === q.id ? "rgba(251,191,36,0.1)" : done ? "rgba(34,197,94,0.05)" : "transparent",
              color: isFirstGuide ? "#fbbf24" : openQuest === q.id ? "#fbbf24" : done ? "#22c55e" : "#6366f1",
              transition: "all 0.2s",
              boxShadow: isFirstGuide ? "0 0 8px rgba(251,191,36,0.4)" : "none",
            }}>
              {isFirstGuide ? "👉 " : ""}{q.icon} {q.label} {done ? "✓" : ""}
            </button>
          );
        })}
      </div>

      {/* Active quest steps */}
      {aq && (
        <div className="px-3 pb-2.5 animate-msg-in">
          <div className="flex gap-2 overflow-x-auto py-0.5" style={{ scrollbarWidth: "none" }}>
            {aq.steps.map((s, i) => {
              const done = i < step;
              const active = i === step;
              return (
                <div key={i} className="flex-shrink-0" style={{
                  padding: "7px 12px", borderRadius: 6, minWidth: 220,
                  background: done ? "rgba(251,191,36,0.05)" : active ? "rgba(251,191,36,0.03)" : "rgba(0,0,0,0.3)",
                  border: `2px solid ${active ? "#fbbf2466" : done ? "#fbbf2422" : "#312e81"}`,
                }}>
                  <div className="flex items-center gap-2 mb-1">
                    <div style={{
                      width: 16, height: 16, borderRadius: 2, fontSize: 8, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: done ? "#fbbf24" : "#1e1b4b",
                      color: done ? "#1e1b4b" : "#6366f1",
                      fontFamily: "'DotGothic16', monospace",
                    }}>{done ? "✓" : i + 1}</div>
                    <code style={{
                      fontSize: 10.5,
                      color: done ? "#fbbf24" : active ? "#e2e8f0" : "#6366f1",
                      fontFamily: "'DotGothic16', monospace",
                    }}>{s.cmd || s.autoCmd || (s.interactiveEdit ? `📝 ${s.interactiveEdit.file} を編集` : s.note)}</code>
                  </div>
                  <div style={{
                    fontSize: 9.5, color: "#818cf8", marginLeft: 24, lineHeight: 1.5,
                    fontFamily: "'DotGothic16', monospace",
                  }}>{s.note}</div>
                  {active && (
                    <button onClick={() => runStep(aq)} style={{
                      marginTop: 5, marginLeft: 24, padding: "2px 10px", borderRadius: 3, fontSize: 9.5,
                      fontWeight: 700, cursor: "pointer",
                      border: "2px solid #fbbf24",
                      background: "rgba(251,191,36,0.15)",
                      color: "#fbbf24",
                      fontFamily: "'DotGothic16', monospace",
                    }}>▶ じっこう</button>
                  )}
                </div>
              );
            })}
            {step >= aq.steps.length && (
              <div className="flex-shrink-0 flex items-center px-4" style={{
                color: "#fbbf24", fontSize: 13,
                fontFamily: "'DotGothic16', monospace",
              }}>
                🎉 クエストかんりょう！
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
