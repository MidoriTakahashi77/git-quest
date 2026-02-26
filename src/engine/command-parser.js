// ─── Command Parser ───
// Parses git command strings into structured command objects

/**
 * Parse a command string into { type, args }
 * Handles quoting for commit messages etc.
 */
export function parseCommand(input) {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Tokenize, respecting quotes
  const tokens = tokenize(trimmed);
  if (tokens.length === 0) return null;

  // help / reset are special
  if (tokens[0] === "help") return { type: "help" };
  if (tokens[0] === "reset" && tokens.length === 1) return { type: "game-reset" };

  // Must start with "git"
  if (tokens[0] !== "git") return { type: "unknown", raw: tokens[0] };

  const cmd = tokens[1];
  if (!cmd) return { type: "error", message: "コマンドが ない！ help を見よう" };

  switch (cmd) {
    case "status":
      return { type: "status" };

    case "show": {
      return { type: "show", target: tokens[2] || null };
    }

    case "init":
      return { type: "init" };

    case "log":
      return { type: "log" };

    case "reflog":
      return { type: "reflog" };

    case "branch": {
      if (tokens.length === 2) return { type: "branch-list" };
      if (tokens[2] === "-d" || tokens[2] === "-D") {
        return { type: "branch-delete", name: tokens[3] };
      }
      return { type: "branch-create", name: tokens[2] };
    }

    case "checkout":
    case "switch": {
      if (tokens[2] === "-b") {
        return { type: "checkout-b", name: tokens[3] };
      }
      // HEAD@{n} support
      const target = tokens[2];
      if (target && target.startsWith("HEAD@{")) {
        const match = target.match(/^HEAD@\{(\d+)\}$/);
        if (match) return { type: "checkout-reflog", index: parseInt(match[1]) };
      }
      return { type: "checkout", target: tokens[2] };
    }

    case "commit": {
      let msg = "（メモなし）";
      const mi = tokens.indexOf("-m");
      if (mi !== -1 && tokens[mi + 1]) {
        msg = tokens[mi + 1];
      }
      return { type: "commit", message: msg };
    }

    case "merge":
      return { type: "merge", target: tokens[2] };

    case "add": {
      if (!tokens[2]) return { type: "error", message: "ファイル名を いれてくれ！" };
      if (tokens[2] === ".") return { type: "add-all" };
      return { type: "add", file: tokens[2] };
    }

    case "diff": {
      if (tokens[2] === "--staged") return { type: "diff-staged" };
      return { type: "diff" };
    }

    case "stash": {
      if (!tokens[2] || tokens[2] === "push") return { type: "stash-push" };
      if (tokens[2] === "pop") return { type: "stash-pop" };
      if (tokens[2] === "list") return { type: "stash-list" };
      return { type: "error", message: `stash ${tokens[2]} は つかえない！` };
    }

    case "reset": {
      const mode = tokens.find(t => t === "--soft" || t === "--mixed" || t === "--hard");
      const resetMode = mode ? mode.replace("--", "") : "mixed";
      const target = tokens.find(t => !t.startsWith("-") && t !== "git" && t !== "reset");
      return { type: "reset", mode: resetMode, target };
    }

    case "revert":
      return { type: "revert", target: tokens[2] };

    case "rebase":
      return { type: "rebase", target: tokens[2] };

    case "cherry-pick":
      return { type: "cherry-pick", target: tokens[2] };

    case "push":
      return { type: "push" };

    case "pull":
      return { type: "pull" };

    case "fetch":
      return { type: "fetch" };

    case "pr": {
      if (tokens[2] === "create") {
        return { type: "pr-create", title: tokens[3] || "冒険報告書" };
      }
      if (tokens[2] === "merge") {
        return { type: "pr-merge" };
      }
      return { type: "error", message: `pr ${tokens[2]} は つかえない！` };
    }

    default:
      return { type: "unknown-git", cmd };
  }
}

/** Tokenize respecting single and double quotes */
function tokenize(str) {
  const tokens = [];
  let current = "";
  let inQuote = null;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];

    if (inQuote) {
      if (ch === inQuote) {
        inQuote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === " " || ch === "\t") {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }

  if (current) tokens.push(current);
  return tokens;
}
