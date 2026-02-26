// ─── Initial State Factory ───
import { createInitialTree, cloneTree } from "../engine/virtual-fs.js";

export function createInitialState() {
  const initialTree = createInitialTree({
    "README.md": "# 冒険の始まり\nこの世界でGitを学ぼう！",
  });

  const c0 = {
    id: "c0",
    message: "ぼうけんのはじまり",
    parent: null,
    parents: [],
    branch: "main",
    ts: Date.now(),
    tree: cloneTree(initialTree),
    isMerge: false,
    isGhost: false,
  };

  return {
    // Commit graph
    commits: [c0],
    branches: { main: "c0" },
    head: "main",
    detached: false,
    counter: 1,

    // Virtual file system
    vfs: {
      workingDir: cloneTree(initialTree),
      stagingArea: cloneTree(initialTree),
    },

    // Reflog
    reflog: [
      { id: 0, action: "init", from: null, to: "c0", branch: "main", message: "ぼうけんのはじまり", ts: Date.now() },
    ],

    // Stash
    stash: [],

    // Conflict
    conflict: null,

    // Remote
    remote: {
      branches: { main: "c0" },
      commits: [c0],
      pullRequests: [],
    },

    // Team
    adventurers: [],

    // UI state
    log: [],
    msg: {
      title: "📖 ぼうけんのしょ — Git Quest",
      lines: [
        "ようこそ、勇者よ！",
        "",
        "▶ まずは下の「🏛 冒険の準備」クエストを選ぼう！",
        "▶ クエストの手順にそって ▶じっこう を押すだけ。",
        "",
        "Lv.1 → Lv.2 → Lv.3 と進めると Git マスターに！",
        "コマンド欄に直接入力してもOKだ。",
      ],
      type: "welcome",
    },
    showGuide: true,
    highlightFirstQuest: true,
    sidePanel: null,
    sidePanelData: null,

    // Initialized flag (git init)
    initialized: false,

    // Quest progress
    questProgress: {},

    // XP / Level
    xp: 0,
    level: 1,
  };
}

// ─── XP / Level system ───
const XP_TABLE = [0, 0, 30, 80, 150, 250, 400, 600, 850, 999];
const LEVEL_NAMES = [
  "",
  "かけだし冒険者",
  "見習い冒険者",
  "一人前の冒険者",
  "熟練の冒険者",
  "ベテラン冒険者",
  "マスター冒険者",
  "伝説の冒険者",
  "Git王",
  "全知全能",
];

export function getLevelInfo(xp) {
  let level = 1;
  for (let i = XP_TABLE.length - 1; i >= 0; i--) {
    if (xp >= XP_TABLE[i]) {
      level = i;
      break;
    }
  }
  const nextXp = XP_TABLE[Math.min(level + 1, XP_TABLE.length - 1)] || 999;
  return {
    level,
    name: LEVEL_NAMES[level] || "???",
    xp,
    nextXp,
    progress: Math.min(1, (xp - (XP_TABLE[level] || 0)) / Math.max(1, nextXp - (XP_TABLE[level] || 0))),
  };
}

export function questXP(questId) {
  // Basic quests give less XP, advanced give more
  const table = {
    init: 10, save: 10, route: 15, join: 20, full: 30,
    stash: 20, rebase: 30, "cherry-pick": 25, reset: 25, revert: 20, reflog: 35,
    remote: 25, conflict: 40, "rebase-vs-merge": 35, pr: 30,
  };
  return table[questId] || 15;
}
