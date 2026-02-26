// ─── Git Engine — Core State Machine ───
// Pure functions: (state, command) → newState
// No React dependency.

import { parseCommand } from "./command-parser.js";
import { cloneTree, diffTrees, fileStatus, formatDiff, treesEqual } from "./virtual-fs.js";
import { findCommonAncestor, threeWayMerge } from "./conflict-detector.js";
import { pushToRemote, pullFromRemote, fetchFromRemote, createPR, mergePR } from "./remote-engine.js";
import * as rpg from "../utils/rpg-text.js";

// ─── Log helpers ───
function addLog(log, type, text) {
  return [...log, { type, text }];
}

// ─── Ancestry check ───
function isAncestor(commits, ancestorId, descendantId) {
  let cur = descendantId;
  const visited = new Set();
  while (cur && !visited.has(cur)) {
    visited.add(cur);
    if (cur === ancestorId) return true;
    const c = commits.find(x => x.id === cur);
    if (c) cur = c.parent;
    else break;
  }
  return false;
}

// ─── Get current commit ID ───
function headCommitId(state) {
  return state.detached ? state.head : state.branches[state.head];
}

// ─── Get commit by ID ───
function getCommit(state, id) {
  return state.commits.find(c => c.id === id);
}

// ─── Get head tree (files at HEAD commit) ───
function headTree(state) {
  const id = headCommitId(state);
  const c = getCommit(state, id);
  return c?.tree || new Map();
}

// ─── Add reflog entry ───
function addReflog(reflog, action, from, to, branch, message) {
  return [
    { id: reflog.length, action, from, to, branch, message, ts: Date.now() },
    ...reflog,
  ];
}

// ════════════════════════════════════════
//   MAIN EXECUTION
// ════════════════════════════════════════
export function exec(state, input) {
  const cmd = parseCommand(input);
  if (!cmd) return state;

  const nLog = addLog(state.log, "cmd", `▸ ${input.trim()}`);

  const err = (text, extra = []) => ({
    ...state,
    log: addLog(nLog, "err", `× ${text}`),
    msg: rpg.errorMsg(text, extra),
  });

  // ─── Conflict guard ───
  if (state.conflict && !["add", "add-all", "commit", "status", "diff", "diff-staged", "show", "log", "reflog"].includes(cmd.type)) {
    return err("矛盾の解消中だ！ git add → git commit で完了しよう");
  }

  switch (cmd.type) {
    case "help":
      return {
        ...state,
        log: nLog,
        msg: {
          title: "📜 コマンドいちらん",
          type: "help",
          lines: [
            'git commit -m "msg" … セーブポイントを作成',
            "git branch <名前> … 新しいルートを発見",
            "git checkout <名前> … ルートを移動",
            "git checkout -b <名前> … ルート発見+移動",
            "git merge <名前> … ルートを合流させる",
            "git add <file|.> … 記録の準備",
            "git diff / diff --staged … 変更を確認",
            "git stash / stash pop … アイテム預かり",
            "git reset --soft/--mixed/--hard <id>",
            "git revert <id> … 安全な取り消し",
            "git rebase <名前> … 歴史の書き換え",
            "git cherry-pick <id> … 宝物の選択",
            "git reflog … 冒険の全記録",
            "git push / pull / fetch … 王城との連携",
            "git show <id> … セーブポイントの中身を見る",
            "git init … 冒険者ギルドに登録",
            "git log / status / branch … 情報を見る",
            "reset … 冒険をやりなおす",
          ],
        },
      };

    case "game-reset":
      return null; // Signal to reset to initial state

    case "unknown":
      return err(`「${cmd.raw}」は つかえない！ "help" をためそう`);

    case "unknown-git":
      return err(`「git ${cmd.cmd}」は つかえない！ "help" を見よう`);

    case "error":
      return err(cmd.message);

    // ────────────── INIT ──────────────
    case "init": {
      return {
        ...state,
        initialized: true,
        log: addLog(nLog, "ok", "🏛 冒険者ギルドに登録した！"),
        msg: {
          title: "🏛 git init — 冒険者ギルドに登録！",
          type: "info",
          lines: [
            "リポジトリが初期化された！",
            "",
            "📂 .git/ の中身（冒険者ギルド本部）:",
            "",
            "  📦 objects/ … セーブクリスタルの倉庫",
            "    コミットやファイルの実体が保存される",
            "",
            "  🗺 refs/ … 道しるべの台帳",
            "    ブランチやタグの一覧",
            "",
            "  🗡 HEAD … 勇者の現在地メモ",
            "    いま自分がどのブランチにいるか",
            "",
            "▶ ファイルを作って git add → git commit しよう！",
          ],
        },
      };
    }

    // ────────────── SHOW ──────────────
    case "show": {
      const targetId = cmd.target || headCommitId(state);
      const commit = getCommit(state, targetId);
      if (!commit) return err(`「${targetId}」は みつからない！`);

      const parentCommit = commit.parent ? getCommit(state, commit.parent) : null;
      const parentTree = parentCommit?.tree || new Map();
      const d = diffTrees(parentTree, commit.tree);

      const allChanged = [...d.added, ...d.modified, ...d.deleted];
      const lines = [
        `💎 セーブポイント ${commit.id}`,
        `メッセージ: 「${commit.message}」`,
        `ルート: ${commit.branch}`,
        `親: ${commit.parent || "なし"}`,
        commit.isMerge ? `合流元: ${commit.mergeSource}` : null,
        "",
        `📂 変更ファイル (${allChanged.length}件):`,
        ...d.added.map(f => `  + ${f} (新規)`),
        ...d.modified.map(f => `  M ${f} (変更)`),
        ...d.deleted.map(f => `  - ${f} (削除)`),
        ...(allChanged.length === 0 ? ["  （変更なし）"] : []),
        "",
        `📦 ファイル一覧 (tree):`,
        ...[...commit.tree.keys()].map(f => `  ${f}`),
      ].filter(Boolean);

      return {
        ...state,
        log: addLog(nLog, "info", `🔍 show ${commit.id}`),
        msg: rpg.infoMsg(`🔍 ${commit.id} の中身`, lines),
        sidePanel: "show",
        sidePanelData: {
          commit,
          diff: d,
          parentTree,
        },
      };
    }

    // ────────────── STATUS ──────────────
    case "status": {
      const loc = headCommitId(state);
      const ht = headTree(state);
      const fs = fileStatus(state.vfs.workingDir, state.vfs.stagingArea, ht);

      const lines = [
        state.detached
          ? `⚠ はぐれ状態（${state.head}に直接いる）`
          : `現在のルート: ${state.head}`,
        `現在地: ${loc}`,
      ];

      if (state.conflict) {
        lines.push("", "⚔ 矛盾の解消中！");
        Object.keys(state.conflict.files).forEach(f => {
          const resolved = state.conflict.resolved[f];
          lines.push(resolved ? `  ✓ ${f} (解消済み)` : `  ✗ ${f} (未解消)`);
        });
      }

      if (fs.hasStaged) {
        lines.push("", "📜 記録準備済み (staged):");
        fs.staged.added.forEach(f => lines.push(`  + ${f}`));
        fs.staged.modified.forEach(f => lines.push(`  M ${f}`));
        fs.staged.deleted.forEach(f => lines.push(`  - ${f}`));
      }
      if (fs.hasUnstaged) {
        lines.push("", "🎒 未準備の変更 (unstaged):");
        fs.unstaged.added.forEach(f => lines.push(`  + ${f}`));
        fs.unstaged.modified.forEach(f => lines.push(`  M ${f}`));
        fs.unstaged.deleted.forEach(f => lines.push(`  - ${f}`));
      }
      if (!fs.hasStaged && !fs.hasUnstaged && !state.conflict) {
        lines.push("", "変更なし — カバンは整理されている");
      }

      return {
        ...state,
        log: addLog(nLog, "info", `📍 ${state.head} / ${loc}`),
        msg: rpg.infoMsg("📍 いまの じょうきょう", lines),
      };
    }

    // ────────────── LOG ──────────────
    case "log": {
      const entries = [];
      let cur = headCommitId(state);
      const vis = new Set();
      while (cur && !vis.has(cur)) {
        vis.add(cur);
        const c = getCommit(state, cur);
        if (c) {
          if (!c.isGhost) entries.push(`📕 ${c.id} 「${c.message}」`);
          cur = c.parent;
        } else break;
      }
      return {
        ...state,
        log: addLog(nLog, "info", entries.join("\n")),
        msg: rpg.infoMsg("📕 ぼうけんのきろく", entries.length ? entries : ["きろく が ない…"]),
      };
    }

    // ────────────── REFLOG ──────────────
    case "reflog": {
      const entries = state.reflog.slice(0, 20);
      return {
        ...state,
        log: addLog(nLog, "info", "📓 reflog 表示"),
        msg: rpg.reflogMsg(entries),
        sidePanel: "reflog",
      };
    }

    // ────────────── BRANCH ──────────────
    case "branch-list": {
      const list = Object.entries(state.branches).map(([b, c]) =>
        `${b === state.head && !state.detached ? "🗡" : "　"} ${b} → ${c}`
      );
      return {
        ...state,
        log: addLog(nLog, "info", list.join("\n")),
        msg: rpg.infoMsg("🗺 ルートいちらん", list),
      };
    }

    case "branch-create": {
      const name = cmd.name;
      if (!name) return err("ルート名を いれてくれ！");
      if (state.branches[name]) return err(`「${name}」は もうある！`);
      const cur = headCommitId(state);
      return {
        ...state,
        branches: { ...state.branches, [name]: cur },
        log: addLog(nLog, "ok", `🗺 「${name}」ルート発見！`),
        msg: rpg.branchMsg(name, cur),
      };
    }

    case "branch-delete": {
      const name = cmd.name;
      if (!name) return err("ルート名を いれてくれ！");
      if (name === "main") return err("main ルートは けせない！");
      if (!state.branches[name]) return err(`「${name}」ルートは ない！`);
      if (state.head === name) return err("いまいる ルートは けせない！");
      const nb = { ...state.branches };
      delete nb[name];
      return {
        ...state,
        branches: nb,
        log: addLog(nLog, "ok", `🗑 「${name}」ルート消滅`),
        msg: rpg.infoMsg("🗑 ルートが きえた…", [
          `「${name}」ルートが地図から消えた。`,
          "※セーブポイント自体は残っている",
        ]),
      };
    }

    // ────────────── CHECKOUT ──────────────
    case "checkout": {
      const tgt = cmd.target;
      if (!tgt) return err("いきさきを いれてくれ！");

      const fromId = headCommitId(state);

      // Branch checkout
      if (state.branches[tgt]) {
        const toId = state.branches[tgt];
        const toCommit = getCommit(state, toId);
        const tree = toCommit?.tree || new Map();
        return {
          ...state,
          head: tgt,
          detached: false,
          vfs: {
            workingDir: cloneTree(tree),
            stagingArea: cloneTree(tree),
          },
          log: addLog(nLog, "ok", `🗡 「${tgt}」ルートへ！`),
          msg: rpg.checkoutMsg(tgt, fromId, toId),
          reflog: addReflog(state.reflog, "checkout", fromId, toId, tgt, `checkout: ${tgt}へ移動`),
          sidePanel: null,
        };
      }

      // Commit checkout (detached HEAD)
      const cm = getCommit(state, tgt);
      if (cm) {
        const tree = cm.tree || new Map();
        return {
          ...state,
          head: tgt,
          detached: true,
          vfs: {
            workingDir: cloneTree(tree),
            stagingArea: cloneTree(tree),
          },
          log: addLog(nLog, "warn", `⚠ はぐれ状態: ${tgt}`),
          msg: rpg.detachedMsg(tgt),
          reflog: addReflog(state.reflog, "checkout", fromId, tgt, state.head, `checkout: ${tgt}に直接移動`),
          sidePanel: null,
        };
      }

      return err(`「${tgt}」は みつからない！`);
    }

    case "checkout-b": {
      const name = cmd.name;
      if (!name) return err("ルート名を いれてくれ！");
      if (state.branches[name]) return err(`「${name}」は もうある！`);
      const cur = headCommitId(state);
      return {
        ...state,
        branches: { ...state.branches, [name]: cur },
        head: name,
        detached: false,
        log: addLog(nLog, "ok", `🗺🗡 「${name}」発見 → 移動！`),
        msg: rpg.checkoutBranchMsg(name, cur),
        reflog: addReflog(state.reflog, "checkout", cur, cur, name, `checkout: ${name}を作成して移動`),
      };
    }

    case "checkout-reflog": {
      const idx = cmd.index;
      const entry = state.reflog[idx];
      if (!entry) return err(`HEAD@{${idx}} は みつからない！`);
      const targetId = entry.to;
      const cm = getCommit(state, targetId);
      if (!cm) return err(`セーブポイント ${targetId} は みつからない！`);
      const fromId = headCommitId(state);
      const tree = cm.tree || new Map();
      return {
        ...state,
        head: targetId,
        detached: true,
        vfs: {
          workingDir: cloneTree(tree),
          stagingArea: cloneTree(tree),
        },
        log: addLog(nLog, "ok", `📓 HEAD@{${idx}} → ${targetId} へ！`),
        msg: rpg.detachedMsg(targetId),
        reflog: addReflog(state.reflog, "checkout", fromId, targetId, state.head, `checkout: HEAD@{${idx}}から${targetId}へ`),
      };
    }

    // ────────────── COMMIT ──────────────
    case "commit": {
      if (state.detached) return err("はぐれ状態では セーブできない！", ["git checkout -b <名前> でルートを作ろう"]);

      // If in conflict resolution, check all files are resolved
      if (state.conflict) {
        const unresolved = Object.keys(state.conflict.files).filter(
          f => !state.conflict.resolved[f]
        );
        if (unresolved.length > 0) {
          return err("まだ解消されていない矛盾がある！", unresolved.map(f => `  ✗ ${f}`));
        }
      }

      const pid = state.branches[state.head];
      const nid = `c${state.counter}`;

      // Build tree from staging area
      const tree = cloneTree(state.vfs.stagingArea);

      // Build commit
      const nc = {
        id: nid,
        message: cmd.message,
        parent: pid,
        parents: state.conflict?.type === "merge"
          ? [pid, state.conflict.theirCommitId]
          : [pid],
        branch: state.head,
        ts: Date.now(),
        tree,
        isMerge: state.conflict?.type === "merge",
        mergeSource: state.conflict?.source,
        isGhost: false,
      };

      return {
        ...state,
        commits: [...state.commits, nc],
        branches: { ...state.branches, [state.head]: nid },
        counter: state.counter + 1,
        vfs: {
          workingDir: cloneTree(tree),
          stagingArea: cloneTree(tree),
        },
        conflict: null,
        log: addLog(nLog, "ok", `📕 [${nid}] 「${cmd.message}」`),
        msg: rpg.commitMsg(nid, cmd.message, state.head),
        reflog: addReflog(state.reflog, "commit", pid, nid, state.head, `commit: ${cmd.message}`),
      };
    }

    // ────────────── ADD ──────────────
    case "add": {
      const file = cmd.file;
      if (!state.vfs.workingDir.has(file)) {
        return err(`「${file}」は カバンにない！`);
      }

      // If in conflict, mark file as resolved
      if (state.conflict && state.conflict.files[file]) {
        const newResolved = { ...state.conflict.resolved, [file]: true };
        const newStaging = cloneTree(state.vfs.stagingArea);
        newStaging.set(file, state.vfs.workingDir.get(file));
        return {
          ...state,
          vfs: { ...state.vfs, stagingArea: newStaging },
          conflict: { ...state.conflict, resolved: newResolved },
          log: addLog(nLog, "ok", `📜 ${file} を記録準備 (矛盾解消)`),
          msg: rpg.infoMsg("📜 矛盾を解消した！", [
            `${file} の矛盾が解消された。`,
            "",
            `解消済み: ${Object.keys(newResolved).length}/${Object.keys(state.conflict.files).length}`,
            ...(Object.keys(newResolved).length === Object.keys(state.conflict.files).length
              ? ["", "▶ 全て解消！ git commit で記録しよう"]
              : []),
          ]),
        };
      }

      const newStaging = cloneTree(state.vfs.stagingArea);
      newStaging.set(file, state.vfs.workingDir.get(file));
      return {
        ...state,
        vfs: { ...state.vfs, stagingArea: newStaging },
        log: addLog(nLog, "ok", `📜 ${file} を記録準備`),
        msg: rpg.infoMsg("📜 記録の準備をした", [
          `${file} を巻物に記した。`,
          "",
          "▶ git commit で冒険の書に記録しよう",
        ]),
      };
    }

    case "add-all": {
      const newStaging = cloneTree(state.vfs.workingDir);

      // If in conflict, mark all conflict files as resolved
      if (state.conflict) {
        const newResolved = {};
        for (const f of Object.keys(state.conflict.files)) {
          newResolved[f] = true;
        }
        return {
          ...state,
          vfs: { ...state.vfs, stagingArea: newStaging },
          conflict: { ...state.conflict, resolved: newResolved },
          log: addLog(nLog, "ok", "📜 全ファイルを記録準備"),
          msg: rpg.infoMsg("📜 全ての矛盾を解消した！", [
            "全ファイルの矛盾が解消された。",
            "",
            "▶ git commit で記録しよう",
          ]),
        };
      }

      return {
        ...state,
        vfs: { ...state.vfs, stagingArea: newStaging },
        log: addLog(nLog, "ok", "📜 全ファイルを記録準備"),
        msg: rpg.infoMsg("📜 全て記録準備した", [
          "カバンの中身を全て巻物に記した。",
          "",
          "▶ git commit で冒険の書に記録しよう",
        ]),
      };
    }

    // ────────────── DIFF ──────────────
    case "diff": {
      const stagingArea = state.vfs.stagingArea;
      const workingDir = state.vfs.workingDir;
      const d = diffTrees(stagingArea, workingDir);
      const allChanged = [...d.added, ...d.modified, ...d.deleted];

      if (allChanged.length === 0) {
        return {
          ...state,
          log: addLog(nLog, "info", "変更なし"),
          msg: rpg.infoMsg("📋 カバンの中身確認", ["変更はない。"]),
          sidePanel: null,
        };
      }

      const diffLines = [];
      for (const f of d.added) {
        diffLines.push(...formatDiff(null, workingDir.get(f), f));
      }
      for (const f of d.modified) {
        diffLines.push(...formatDiff(stagingArea.get(f), workingDir.get(f), f));
      }
      for (const f of d.deleted) {
        diffLines.push(...formatDiff(stagingArea.get(f), null, f));
      }

      return {
        ...state,
        log: addLog(nLog, "info", diffLines.join("\n")),
        msg: rpg.infoMsg("📋 カバンの中身確認 (unstaged)", [
          `変更ファイル: ${allChanged.length}`,
          ...allChanged.map(f => `  ${f}`),
        ]),
        sidePanel: "diff",
        sidePanelData: { type: "unstaged", lines: diffLines },
      };
    }

    case "diff-staged": {
      const ht = headTree(state);
      const stagingArea = state.vfs.stagingArea;
      const d = diffTrees(ht, stagingArea);
      const allChanged = [...d.added, ...d.modified, ...d.deleted];

      if (allChanged.length === 0) {
        return {
          ...state,
          log: addLog(nLog, "info", "ステージング変更なし"),
          msg: rpg.infoMsg("📋 メモの確認", ["記録準備中の変更はない。"]),
          sidePanel: null,
        };
      }

      const diffLines = [];
      for (const f of d.added) {
        diffLines.push(...formatDiff(null, stagingArea.get(f), f));
      }
      for (const f of d.modified) {
        diffLines.push(...formatDiff(ht.get(f), stagingArea.get(f), f));
      }
      for (const f of d.deleted) {
        diffLines.push(...formatDiff(ht.get(f), null, f));
      }

      return {
        ...state,
        log: addLog(nLog, "info", diffLines.join("\n")),
        msg: rpg.infoMsg("📋 メモの確認 (staged)", [
          `準備済みファイル: ${allChanged.length}`,
          ...allChanged.map(f => `  ${f}`),
        ]),
        sidePanel: "diff",
        sidePanelData: { type: "staged", lines: diffLines },
      };
    }

    // ────────────── MERGE ──────────────
    case "merge": {
      const tgt = cmd.target;
      if (!tgt) return err("合流させるルートを いれてくれ！");
      if (!state.branches[tgt]) return err(`「${tgt}」ルートは ない！`);
      if (state.detached) return err("はぐれ状態では 合流できない！");
      if (tgt === state.head) return err("おなじルートには 合流できない！");

      const curId = state.branches[state.head];
      const tgtId = state.branches[tgt];

      // Fast-forward check
      if (isAncestor(state.commits, curId, tgtId)) {
        const tgtCommit = getCommit(state, tgtId);
        const tree = tgtCommit?.tree || new Map();
        return {
          ...state,
          branches: { ...state.branches, [state.head]: tgtId },
          vfs: {
            workingDir: cloneTree(tree),
            stagingArea: cloneTree(tree),
          },
          log: addLog(nLog, "ok", `⚡ はやあし合流 → ${tgtId}`),
          msg: rpg.ffMsg(state.head, tgt, curId, tgtId),
          reflog: addReflog(state.reflog, "merge", curId, tgtId, state.head, `merge: ${tgt}をFF合流`),
        };
      }

      // 3-way merge
      const baseId = findCommonAncestor(state.commits, curId, tgtId);
      const baseCommit = getCommit(state, baseId);
      const curCommit = getCommit(state, curId);
      const tgtCommit = getCommit(state, tgtId);

      const baseTree = baseCommit?.tree || new Map();
      const oursTree = curCommit?.tree || new Map();
      const theirsTree = tgtCommit?.tree || new Map();

      const { merged, conflicts } = threeWayMerge(baseTree, oursTree, theirsTree);

      if (Object.keys(conflicts).length > 0) {
        // Conflict!
        return {
          ...state,
          vfs: {
            workingDir: cloneTree(merged),
            stagingArea: cloneTree(oursTree),
          },
          conflict: {
            type: "merge",
            source: tgt,
            files: conflicts,
            resolved: {},
            theirCommitId: tgtId,
          },
          log: addLog(nLog, "err", `⚔ 矛盾発生！ ${Object.keys(conflicts).join(", ")}`),
          msg: rpg.conflictMsg(tgt),
          sidePanel: "conflict",
        };
      }

      // No conflict: auto-merge
      const nid = `c${state.counter}`;
      const mc = {
        id: nid,
        message: `${tgt}と合流！`,
        parent: curId,
        parents: [curId, tgtId],
        branch: state.head,
        isMerge: true,
        mergeSource: tgt,
        ts: Date.now(),
        tree: merged,
        isGhost: false,
      };
      return {
        ...state,
        commits: [...state.commits, mc],
        branches: { ...state.branches, [state.head]: nid },
        counter: state.counter + 1,
        vfs: {
          workingDir: cloneTree(merged),
          stagingArea: cloneTree(merged),
        },
        log: addLog(nLog, "ok", `🏰 合流 → [${nid}]`),
        msg: rpg.mergeMsg(state.head, tgt, nid, curId, tgtId),
        reflog: addReflog(state.reflog, "merge", curId, nid, state.head, `merge: ${tgt}と合流`),
      };
    }

    // ────────────── STASH ──────────────
    case "stash-push": {
      const ht = headTree(state);
      const hasChanges =
        !treesEqual(state.vfs.workingDir, ht) ||
        !treesEqual(state.vfs.stagingArea, ht);

      if (!hasChanges) return err("預けるアイテムがない！ 変更がないぞ");

      const stashEntry = {
        message: `stash@{${state.stash.length}}: WIP on ${state.head}`,
        workingDir: cloneTree(state.vfs.workingDir),
        stagingArea: cloneTree(state.vfs.stagingArea),
        fromBranch: state.head,
        fromCommit: headCommitId(state),
        ts: Date.now(),
      };

      return {
        ...state,
        stash: [stashEntry, ...state.stash],
        vfs: {
          workingDir: cloneTree(ht),
          stagingArea: cloneTree(ht),
        },
        log: addLog(nLog, "ok", `📦 アイテムを預けた (${state.stash.length + 1}件)`),
        msg: rpg.stashMsg(state.stash.length + 1),
      };
    }

    case "stash-pop": {
      if (state.stash.length === 0) return err("預かり所は からっぽだ！");

      const [top, ...rest] = state.stash;
      return {
        ...state,
        stash: rest,
        vfs: {
          workingDir: cloneTree(top.workingDir),
          stagingArea: cloneTree(top.stagingArea),
        },
        log: addLog(nLog, "ok", "📦 アイテムを受け取った！"),
        msg: rpg.stashPopMsg(),
      };
    }

    case "stash-list": {
      if (state.stash.length === 0) {
        return {
          ...state,
          log: addLog(nLog, "info", "預かり所は からっぽ"),
          msg: rpg.infoMsg("📦 アイテム預かり所", ["何も預けていない。"]),
          sidePanel: "stash",
        };
      }

      const lines = state.stash.map((s, i) =>
        `stash@{${i}}: ${s.fromBranch} / ${s.fromCommit}`
      );
      return {
        ...state,
        log: addLog(nLog, "info", lines.join("\n")),
        msg: rpg.infoMsg("📦 アイテム預かり所", lines),
        sidePanel: "stash",
      };
    }

    // ────────────── RESET ──────────────
    case "reset": {
      if (state.detached) return err("はぐれ状態では reset できない！");
      const mode = cmd.mode;
      let targetId = cmd.target;

      if (!targetId) {
        // Default: reset to HEAD (useful with --mixed/--hard to unstage)
        targetId = headCommitId(state);
      }

      const targetCommit = getCommit(state, targetId);
      if (!targetCommit) return err(`「${targetId}」は みつからない！`);

      const fromId = headCommitId(state);
      const tree = targetCommit.tree || new Map();

      // Ghost-ify orphaned commits
      const newCommits = state.commits.map(c => {
        if (c.id === targetId || isAncestor(state.commits, c.id, targetId)) return c;
        // Check if any other branch still points to/through this commit
        const reachable = Object.entries(state.branches).some(([b, bid]) => {
          if (b === state.head) return false;
          return isAncestor(state.commits, c.id, bid);
        });
        if (reachable) return c;
        // Not reachable from any branch (after reset) → ghost
        return { ...c, isGhost: true };
      });

      let newVfs;
      if (mode === "soft") {
        // Keep staging + working dir
        newVfs = state.vfs;
      } else if (mode === "mixed") {
        // Reset staging, keep working dir
        newVfs = {
          workingDir: state.vfs.workingDir,
          stagingArea: cloneTree(tree),
        };
      } else {
        // hard: reset everything
        newVfs = {
          workingDir: cloneTree(tree),
          stagingArea: cloneTree(tree),
        };
      }

      return {
        ...state,
        commits: newCommits,
        branches: { ...state.branches, [state.head]: targetId },
        vfs: newVfs,
        conflict: null,
        log: addLog(nLog, "ok", `⏪ ${mode} reset → ${targetId}`),
        msg: rpg.resetMsg(mode, targetId),
        reflog: addReflog(state.reflog, "reset", fromId, targetId, state.head, `reset --${mode}: ${targetId}に時間を戻した`),
      };
    }

    // ────────────── REVERT ──────────────
    case "revert": {
      if (state.detached) return err("はぐれ状態では revert できない！");
      const targetId = cmd.target;
      if (!targetId) return err("取り消すセーブポイントを いれてくれ！");

      const targetCommit = getCommit(state, targetId);
      if (!targetCommit) return err(`「${targetId}」は みつからない！`);

      const parentCommit = getCommit(state, targetCommit.parent);
      const parentTree = parentCommit?.tree || new Map();
      const targetTree = targetCommit.tree || new Map();

      // Create reverse diff: revert target's changes
      const curTree = headTree(state);
      const reversed = cloneTree(curTree);

      // For each file changed in target vs parent, reverse the change
      for (const [path, content] of targetTree) {
        const parentContent = parentTree.get(path);
        if (parentContent === undefined) {
          // File was added in target → delete it
          reversed.delete(path);
        } else if (content !== parentContent) {
          // File was modified in target → restore parent version
          reversed.set(path, parentContent);
        }
      }
      // Files deleted in target → restore them
      for (const [path, content] of parentTree) {
        if (!targetTree.has(path)) {
          reversed.set(path, content);
        }
      }

      const pid = state.branches[state.head];
      const nid = `c${state.counter}`;
      const nc = {
        id: nid,
        message: `Revert "${targetCommit.message}"`,
        parent: pid,
        parents: [pid],
        branch: state.head,
        ts: Date.now(),
        tree: reversed,
        isGhost: false,
      };

      return {
        ...state,
        commits: [...state.commits, nc],
        branches: { ...state.branches, [state.head]: nid },
        counter: state.counter + 1,
        vfs: {
          workingDir: cloneTree(reversed),
          stagingArea: cloneTree(reversed),
        },
        log: addLog(nLog, "ok", `🔄 revert ${targetId} → [${nid}]`),
        msg: rpg.revertMsg(targetId, nid),
        reflog: addReflog(state.reflog, "revert", pid, nid, state.head, `revert: ${targetId}を取り消し`),
      };
    }

    // ────────────── REBASE ──────────────
    case "rebase": {
      if (state.detached) return err("はぐれ状態では rebase できない！");
      const target = cmd.target;
      if (!target) return err("リベース先のルートを いれてくれ！");
      if (!state.branches[target]) return err(`「${target}」ルートは ない！`);
      if (target === state.head) return err("おなじルートには rebase できない！");

      const curId = state.branches[state.head];
      const targetId = state.branches[target];

      // Already ancestor? Nothing to do
      if (isAncestor(state.commits, targetId, curId)) {
        return err("すでにリベース済みだ！");
      }

      // Collect commits to replay (from current branch, not in target)
      const baseId = findCommonAncestor(state.commits, curId, targetId);
      const toReplay = [];
      let cur = curId;
      while (cur && cur !== baseId) {
        const c = getCommit(state, cur);
        if (c) {
          toReplay.unshift(c);
          cur = c.parent;
        } else break;
      }

      if (toReplay.length === 0) {
        return err("リプレイするコミットがない！");
      }

      // Check for conflicts
      const targetCommit = getCommit(state, targetId);
      const targetTree = targetCommit?.tree || new Map();
      const baseCommit = getCommit(state, baseId);
      const baseTree = baseCommit?.tree || new Map();

      // Replay commits on top of target
      let newCommits = [...state.commits];
      let parentId = targetId;
      let counter = state.counter;
      const replayedIds = [];

      for (const c of toReplay) {
        // Simple: apply the diff from this commit relative to its parent
        const oldParent = getCommit(state, c.parent);
        const oldParentTree = oldParent?.tree || new Map();
        const commitTree = c.tree || new Map();

        // Build new tree: start from current parent, apply changes from commit
        const curParent = newCommits.find(x => x.id === parentId);
        const curParentTree = curParent?.tree || new Map();
        const newTree = cloneTree(curParentTree);

        // Apply changes (diff between commit and its old parent)
        for (const [path, content] of commitTree) {
          const oldContent = oldParentTree.get(path);
          if (content !== oldContent) {
            // Check for conflict with target
            const targetContent = curParentTree.get(path);
            const baseContent = oldParentTree.get(path);
            if (targetContent !== undefined && targetContent !== baseContent && content !== targetContent) {
              // Conflict during rebase
              return {
                ...state,
                conflict: {
                  type: "rebase",
                  source: target,
                  files: { [path]: { base: baseContent, ours: content, theirs: targetContent } },
                  resolved: {},
                  theirCommitId: targetId,
                },
                vfs: {
                  workingDir: cloneTree(newTree),
                  stagingArea: cloneTree(curParentTree),
                },
                log: addLog(nLog, "err", `⚔ リベース中に矛盾発生！ ${path}`),
                msg: rpg.conflictMsg(target),
                sidePanel: "conflict",
              };
            }
            newTree.set(path, content);
          }
        }
        // Handle deletions
        for (const path of oldParentTree.keys()) {
          if (!commitTree.has(path) && oldParentTree.has(path)) {
            newTree.delete(path);
          }
        }

        const newId = `c${counter}`;
        const newCommit = {
          ...c,
          id: newId,
          parent: parentId,
          parents: [parentId],
          ts: Date.now(),
          tree: newTree,
          isGhost: false,
        };
        newCommits.push(newCommit);
        replayedIds.push(newId);
        parentId = newId;
        counter++;
      }

      // Ghost-ify old commits
      newCommits = newCommits.map(c => {
        if (toReplay.some(r => r.id === c.id)) {
          return { ...c, isGhost: true };
        }
        return c;
      });

      const newTip = parentId;
      const tipCommit = newCommits.find(c => c.id === newTip);
      const tipTree = tipCommit?.tree || new Map();

      return {
        ...state,
        commits: newCommits,
        branches: { ...state.branches, [state.head]: newTip },
        counter,
        vfs: {
          workingDir: cloneTree(tipTree),
          stagingArea: cloneTree(tipTree),
        },
        log: addLog(nLog, "ok", `📜 rebase → ${replayedIds.join(", ")}`),
        msg: rpg.rebaseMsg(state.head, target, toReplay.length),
        reflog: addReflog(state.reflog, "rebase", curId, newTip, state.head, `rebase: ${target}の上に書き換え`),
      };
    }

    // ────────────── CHERRY-PICK ──────────────
    case "cherry-pick": {
      if (state.detached) return err("はぐれ状態では cherry-pick できない！");
      const targetId = cmd.target;
      if (!targetId) return err("選ぶセーブポイントを いれてくれ！");

      const targetCommit = getCommit(state, targetId);
      if (!targetCommit) return err(`「${targetId}」は みつからない！`);

      const parentCommit = getCommit(state, targetCommit.parent);
      const parentTree = parentCommit?.tree || new Map();
      const targetTree = targetCommit.tree || new Map();

      // Apply the diff of target commit onto current tree
      const curTree = headTree(state);
      const newTree = cloneTree(curTree);

      for (const [path, content] of targetTree) {
        const parentContent = parentTree.get(path);
        if (content !== parentContent) {
          newTree.set(path, content);
        }
      }
      for (const path of parentTree.keys()) {
        if (!targetTree.has(path)) {
          newTree.delete(path);
        }
      }

      const pid = state.branches[state.head];
      const nid = `c${state.counter}`;
      const nc = {
        id: nid,
        message: targetCommit.message,
        parent: pid,
        parents: [pid],
        branch: state.head,
        ts: Date.now(),
        tree: newTree,
        isGhost: false,
      };

      return {
        ...state,
        commits: [...state.commits, nc],
        branches: { ...state.branches, [state.head]: nid },
        counter: state.counter + 1,
        vfs: {
          workingDir: cloneTree(newTree),
          stagingArea: cloneTree(newTree),
        },
        log: addLog(nLog, "ok", `💎 cherry-pick ${targetId} → [${nid}]`),
        msg: rpg.cherryPickMsg(targetId, nid),
        reflog: addReflog(state.reflog, "cherry-pick", pid, nid, state.head, `cherry-pick: ${targetId}を複製`),
      };
    }

    // ────────────── PUSH ──────────────
    case "push": {
      const result = pushToRemote(state);
      if (result.error) return err(result.error);

      return {
        ...state,
        remote: result.remote,
        log: addLog(nLog, "ok", `🏰 push → ${result.pushed}件送信`),
        msg: rpg.pushMsg(state.head),
      };
    }

    // ────────────── PULL ──────────────
    case "pull": {
      const result = pullFromRemote(state);
      if (result.error) return err(result.error);

      // Add new commits to local
      const localCommitIds = new Set(state.commits.map(c => c.id));
      const newCommits = result.newCommits.filter(c => !localCommitIds.has(c.id));
      const allCommits = [...state.commits, ...newCommits];

      if (!result.needsMerge) {
        // Fast-forward
        const tipCommit = allCommits.find(c => c.id === result.remoteTip);
        const tree = tipCommit?.tree || new Map();
        return {
          ...state,
          commits: allCommits,
          branches: { ...state.branches, [state.head]: result.remoteTip },
          vfs: {
            workingDir: cloneTree(tree),
            stagingArea: cloneTree(tree),
          },
          log: addLog(nLog, "ok", `🏰 pull → ${newCommits.length}件受信 (FF)`),
          msg: rpg.pullMsg(state.head, newCommits.length),
          reflog: addReflog(state.reflog, "pull", result.localTip, result.remoteTip, state.head, `pull: ${newCommits.length}件受信`),
        };
      }

      // Need merge — trigger merge flow
      const mergeState = { ...state, commits: allCommits };
      const merged = exec(mergeState, `git merge ${state.head}`);
      // This is a simplification; in reality we'd merge remote tracking branch
      return {
        ...(merged || mergeState),
        log: addLog(nLog, "ok", `🏰 pull + merge → ${newCommits.length}件`),
        msg: rpg.pullMsg(state.head, newCommits.length),
      };
    }

    // ────────────── FETCH ──────────────
    case "fetch": {
      fetchFromRemote(state);
      return {
        ...state,
        log: addLog(nLog, "ok", "🔭 リモート情報を確認"),
        msg: rpg.fetchMsg(),
      };
    }

    // ────────────── PR ──────────────
    case "pr-create": {
      const result = createPR(state, cmd.title);
      if (result.error) return err(result.error);

      return {
        ...state,
        remote: {
          ...state.remote,
          pullRequests: [...state.remote.pullRequests, result.pr],
        },
        log: addLog(nLog, "ok", `📋 PR作成: ${cmd.title}`),
        msg: rpg.prCreateMsg(cmd.title),
        sidePanel: "pr",
      };
    }

    case "pr-merge": {
      const result = mergePR(state);
      if (result.error) return err(result.error);

      const pr = result.pr;
      const branchTip = state.remote.branches[pr.branch];
      const newPRs = state.remote.pullRequests.map(p =>
        p.id === pr.id ? { ...p, status: "merged" } : p
      );

      return {
        ...state,
        remote: {
          ...state.remote,
          pullRequests: newPRs,
          branches: { ...state.remote.branches, main: branchTip },
        },
        log: addLog(nLog, "ok", `📋 PR承認: ${pr.title}`),
        msg: rpg.prMergeMsg(pr.title),
      };
    }

    default:
      return err("そのコマンドは まだ つかえない！");
  }
}
