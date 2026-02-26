// ─── Game Context — useReducer + Context ───
import { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import { exec } from "../engine/git-engine.js";
import { createInitialState, questXP } from "./initial-state.js";

const GameContext = createContext(null);

// ─── Reducer ───
function gameReducer(state, action) {
  switch (action.type) {
    case "EXEC_COMMAND": {
      const result = exec(state, action.input);
      if (result === null) {
        // game-reset signal
        return createInitialState();
      }
      return { ...result, showGuide: false, highlightFirstQuest: false };
    }

    case "RESOLVE_CONFLICT": {
      // action: { file, resolution: "ours" | "theirs" | "both" | string }
      if (!state.conflict) return state;
      const { file, resolution } = action;
      const conflict = state.conflict.files[file];
      if (!conflict) return state;

      let content;
      if (resolution === "ours") {
        content = conflict.ours || "";
      } else if (resolution === "theirs") {
        content = conflict.theirs || "";
      } else if (resolution === "both") {
        content = [conflict.ours || "", conflict.theirs || ""].filter(Boolean).join("\n");
      } else {
        content = resolution; // Custom resolution
      }

      const newWorkingDir = new Map(state.vfs.workingDir);
      newWorkingDir.set(file, content);

      return {
        ...state,
        vfs: { ...state.vfs, workingDir: newWorkingDir },
      };
    }

    case "EDIT_FILE": {
      // action: { file, content }
      const newWorkingDir = new Map(state.vfs.workingDir);
      newWorkingDir.set(action.file, action.content);
      return {
        ...state,
        vfs: { ...state.vfs, workingDir: newWorkingDir },
      };
    }

    case "COMPLETE_QUEST": {
      const { questId } = action;
      if (state.questProgress[questId]) return state;
      const xpGain = questXP(questId);
      return {
        ...state,
        questProgress: { ...state.questProgress, [questId]: true },
        xp: state.xp + xpGain,
      };
    }

    case "CLOSE_SIDE_PANEL":
      return { ...state, sidePanel: null, sidePanelData: null };

    case "SET_SIDE_PANEL":
      return { ...state, sidePanel: action.panel, sidePanelData: action.data || null };

    case "SET_STATE":
      return action.state;

    case "CLOSE_MESSAGE":
      return { ...state, msg: null };

    case "DISMISS_ONBOARDING":
      return { ...state, showGuide: false };

    case "SET_MSG":
      return { ...state, msg: action.msg };

    default:
      return state;
  }
}

// ─── Provider ───
export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, null, () => {
    // Try to load from localStorage
    try {
      const saved = localStorage.getItem("git-quest-save");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Restore Maps from arrays
        return restoreMaps(parsed);
      }
    } catch { /* ignore */ }
    return createInitialState();
  });

  // Save to localStorage on state change
  useEffect(() => {
    try {
      const serializable = serializeMaps(state);
      localStorage.setItem("git-quest-save", JSON.stringify(serializable));
    } catch { /* ignore */ }
  }, [state]);

  const execCommand = useCallback((input) => {
    dispatch({ type: "EXEC_COMMAND", input });
  }, []);

  const resolveConflict = useCallback((file, resolution) => {
    dispatch({ type: "RESOLVE_CONFLICT", file, resolution });
  }, []);

  const editFile = useCallback((file, content) => {
    dispatch({ type: "EDIT_FILE", file, content });
  }, []);

  const completeQuest = useCallback((questId) => {
    dispatch({ type: "COMPLETE_QUEST", questId });
  }, []);

  const closeSidePanel = useCallback(() => {
    dispatch({ type: "CLOSE_SIDE_PANEL" });
  }, []);

  const setSidePanel = useCallback((panel, data) => {
    dispatch({ type: "SET_SIDE_PANEL", panel, data });
  }, []);

  const closeMessage = useCallback(() => {
    dispatch({ type: "CLOSE_MESSAGE" });
  }, []);

  const dismissOnboarding = useCallback(() => {
    dispatch({ type: "DISMISS_ONBOARDING" });
  }, []);

  const resetGame = useCallback(() => {
    const fresh = createInitialState();
    dispatch({ type: "SET_STATE", state: fresh });
    localStorage.removeItem("git-quest-save");
  }, []);

  return (
    <GameContext.Provider value={{
      state,
      execCommand,
      resolveConflict,
      editFile,
      completeQuest,
      closeSidePanel,
      setSidePanel,
      closeMessage,
      dismissOnboarding,
      resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}

// ─── Map serialization for localStorage ───
function serializeMaps(obj) {
  if (obj instanceof Map) {
    return { __type: "Map", entries: Array.from(obj.entries()) };
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeMaps);
  }
  if (obj && typeof obj === "object" && !(obj instanceof Date)) {
    const result = {};
    for (const [k, v] of Object.entries(obj)) {
      result[k] = serializeMaps(v);
    }
    return result;
  }
  return obj;
}

function restoreMaps(obj) {
  if (obj && typeof obj === "object" && obj.__type === "Map") {
    return new Map(obj.entries.map(([k, v]) => [k, restoreMaps(v)]));
  }
  if (Array.isArray(obj)) {
    return obj.map(restoreMaps);
  }
  if (obj && typeof obj === "object") {
    const result = {};
    for (const [k, v] of Object.entries(obj)) {
      result[k] = restoreMaps(v);
    }
    return result;
  }
  return obj;
}
