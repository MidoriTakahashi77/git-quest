// ─── 3-Way Merge Conflict Detection ───
// File-level conflict detection (not line-level, for educational simplicity)

/**
 * Find the common ancestor of two commits.
 * Simple BFS-based approach.
 */
export function findCommonAncestor(commits, id1, id2) {
  const ancestors1 = new Set();
  const queue = [id1];

  // Collect all ancestors of id1
  while (queue.length > 0) {
    const cur = queue.shift();
    if (ancestors1.has(cur)) continue;
    ancestors1.add(cur);
    const c = commits.find(x => x.id === cur);
    if (c) {
      if (c.parent) queue.push(c.parent);
      (c.parents || []).forEach(p => queue.push(p));
    }
  }

  // BFS from id2, first hit in ancestors1 is the common ancestor
  const queue2 = [id2];
  const visited = new Set();
  while (queue2.length > 0) {
    const cur = queue2.shift();
    if (visited.has(cur)) continue;
    visited.add(cur);
    if (ancestors1.has(cur)) return cur;
    const c = commits.find(x => x.id === cur);
    if (c) {
      if (c.parent) queue2.push(c.parent);
      (c.parents || []).forEach(p => queue2.push(p));
    }
  }

  return null; // No common ancestor
}

/**
 * Perform 3-way merge at file level.
 * Returns { merged: Map, conflicts: { [path]: { base, ours, theirs } } }
 */
export function threeWayMerge(baseTree, oursTree, theirsTree) {
  const merged = new Map();
  const conflicts = {};

  // Collect all file paths
  const allPaths = new Set([
    ...baseTree.keys(),
    ...oursTree.keys(),
    ...theirsTree.keys(),
  ]);

  for (const path of allPaths) {
    const base = baseTree.get(path) ?? null;
    const ours = oursTree.get(path) ?? null;
    const theirs = theirsTree.get(path) ?? null;

    // Both unchanged from base
    if (ours === base && theirs === base) {
      if (base !== null) merged.set(path, base);
      continue;
    }

    // Only ours changed
    if (ours !== base && theirs === base) {
      if (ours !== null) merged.set(path, ours);
      // ours === null means deletion
      continue;
    }

    // Only theirs changed
    if (ours === base && theirs !== base) {
      if (theirs !== null) merged.set(path, theirs);
      continue;
    }

    // Both changed the same way
    if (ours === theirs) {
      if (ours !== null) merged.set(path, ours);
      continue;
    }

    // Both changed differently → CONFLICT!
    conflicts[path] = { base, ours, theirs };
    // Keep ours in merged as default (will be overwritten on resolution)
    if (ours !== null) merged.set(path, ours);
  }

  return { merged, conflicts };
}

/**
 * Check if merge would result in conflicts.
 * Returns conflicting file paths or empty array.
 */
export function detectConflicts(commits, oursId, theirsId) {
  const baseId = findCommonAncestor(commits, oursId, theirsId);
  const baseCommit = commits.find(c => c.id === baseId);
  const oursCommit = commits.find(c => c.id === oursId);
  const theirsCommit = commits.find(c => c.id === theirsId);

  const baseTree = baseCommit?.tree || new Map();
  const oursTree = oursCommit?.tree || new Map();
  const theirsTree = theirsCommit?.tree || new Map();

  const { conflicts } = threeWayMerge(baseTree, oursTree, theirsTree);
  return Object.keys(conflicts);
}
