// ─── Remote / Team Simulation Engine ───
// Simulates a remote repository and team members

import { cloneTree } from "./virtual-fs.js";

/**
 * Push local branch commits to remote.
 * Copies new commits and updates remote branch pointer.
 */
export function pushToRemote(state) {
  const branch = state.head;
  if (state.detached) {
    return { error: "はぐれ状態では push できない！" };
  }

  const localTip = state.branches[branch];
  const remoteTip = state.remote.branches[branch];

  // Collect commits to push
  const toPush = [];
  let cur = localTip;
  const visited = new Set();
  const remoteCommitIds = new Set(state.remote.commits.map(c => c.id));

  while (cur && !visited.has(cur)) {
    visited.add(cur);
    if (remoteCommitIds.has(cur)) break;
    const commit = state.commits.find(c => c.id === cur);
    if (commit) {
      toPush.unshift(commit);
      cur = commit.parent;
    } else {
      break;
    }
  }

  if (toPush.length === 0 && remoteTip === localTip) {
    return { error: "すでに最新だ。push するものがない！" };
  }

  // Check for divergence (remote has commits local doesn't)
  if (remoteTip && !isAncestor(state.commits, remoteTip, localTip)) {
    return { error: "リモートが先に進んでいる！先に git pull しよう" };
  }

  const newRemoteCommits = [
    ...state.remote.commits,
    ...toPush.filter(c => !remoteCommitIds.has(c.id)),
  ];

  return {
    remote: {
      ...state.remote,
      branches: { ...state.remote.branches, [branch]: localTip },
      commits: newRemoteCommits,
    },
    pushed: toPush.length,
  };
}

/**
 * Fetch remote commits (don't merge).
 * Updates local knowledge of remote state.
 */
export function fetchFromRemote(state) {
  // In our simulation, fetch is mostly a no-op that "syncs" information
  // The remote state is always available; fetch just makes it visible
  return {
    fetched: true,
    remoteBranches: { ...state.remote.branches },
  };
}

/**
 * Pull = fetch + merge remote branch into current local branch.
 */
export function pullFromRemote(state) {
  const branch = state.head;
  if (state.detached) {
    return { error: "はぐれ状態では pull できない！" };
  }

  const remoteTip = state.remote.branches[branch];
  if (!remoteTip) {
    return { error: `リモートに「${branch}」ルートがない！` };
  }

  const localTip = state.branches[branch];
  if (localTip === remoteTip) {
    return { error: "すでに最新だ！" };
  }

  // Find new commits from remote
  const localCommitIds = new Set(state.commits.map(c => c.id));
  const newCommits = state.remote.commits.filter(c => !localCommitIds.has(c.id));

  return {
    newCommits,
    remoteTip,
    localTip,
    needsMerge: !isAncestor(state.commits, localTip, remoteTip),
  };
}

/**
 * Create a PR
 */
export function createPR(state, title) {
  const branch = state.head;
  if (branch === "main") {
    return { error: "main から PR は作れない！別ルートから作ろう" };
  }

  const existing = state.remote.pullRequests.find(
    pr => pr.branch === branch && pr.status === "open"
  );
  if (existing) {
    return { error: `「${branch}」の報告書はすでに提出済みだ！` };
  }

  const pr = {
    id: state.remote.pullRequests.length + 1,
    title,
    branch,
    target: "main",
    status: "open",
    commits: [],
    ts: Date.now(),
  };

  return { pr };
}

/**
 * Merge a PR (merge the PR's branch into main on remote)
 */
export function mergePR(state) {
  const openPR = state.remote.pullRequests.find(pr => pr.status === "open");
  if (!openPR) {
    return { error: "承認待ちの報告書がない！" };
  }

  return { pr: openPR };
}

/**
 * Simulate a teammate making changes.
 * Used by quests to create remote divergence.
 */
export function simulateTeammateCommit(state, { branch, message, files }) {
  const branchTip = state.remote.branches[branch];
  if (!branchTip) return state;

  const parentCommit = state.remote.commits.find(c => c.id === branchTip);
  const tree = parentCommit ? cloneTree(parentCommit.tree || new Map()) : new Map();

  // Apply file changes
  for (const [path, content] of Object.entries(files)) {
    if (content === null) {
      tree.delete(path);
    } else {
      tree.set(path, content);
    }
  }

  const newId = `r${state.remote.commits.length}`;
  const newCommit = {
    id: newId,
    message,
    parent: branchTip,
    parents: [branchTip],
    branch,
    ts: Date.now(),
    tree,
    isMerge: false,
    isGhost: false,
    isRemote: true,
  };

  return {
    ...state,
    remote: {
      ...state.remote,
      commits: [...state.remote.commits, newCommit],
      branches: { ...state.remote.branches, [branch]: newId },
    },
  };
}

// ─── Helpers ───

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
