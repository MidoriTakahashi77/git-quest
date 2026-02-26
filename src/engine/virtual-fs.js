// ─── Virtual File System ───
// All file operations work on Map<string, string> (path → content)

/** Create a deep copy of a file map */
export function cloneTree(tree) {
  return new Map(tree);
}

/** Get diff between two trees. Returns { added, modified, deleted } */
export function diffTrees(base, target) {
  const added = [];
  const modified = [];
  const deleted = [];

  // Check target for new/modified files
  for (const [path, content] of target) {
    if (!base.has(path)) {
      added.push(path);
    } else if (base.get(path) !== content) {
      modified.push(path);
    }
  }

  // Check base for deleted files
  for (const path of base.keys()) {
    if (!target.has(path)) {
      deleted.push(path);
    }
  }

  return { added, modified, deleted };
}

/** Check if two trees are identical */
export function treesEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const [path, content] of a) {
    if (b.get(path) !== content) return false;
  }
  return true;
}

/** Get file status summary for git status display */
export function fileStatus(workingDir, stagingArea, headTree) {
  const staged = diffTrees(headTree, stagingArea);
  const unstaged = diffTrees(stagingArea, workingDir);

  return {
    staged,   // Changes ready to commit
    unstaged, // Changes not yet staged
    hasStaged: staged.added.length + staged.modified.length + staged.deleted.length > 0,
    hasUnstaged: unstaged.added.length + unstaged.modified.length + unstaged.deleted.length > 0,
  };
}

/** Apply file changes from one tree onto another (simple overwrite) */
export function applyTree(base, changes) {
  const result = cloneTree(base);
  for (const [path, content] of changes) {
    if (content === null) {
      result.delete(path);
    } else {
      result.set(path, content);
    }
  }
  return result;
}

/** Create initial file tree for a quest */
export function createInitialTree(files = {}) {
  const tree = new Map();
  for (const [path, content] of Object.entries(files)) {
    tree.set(path, content);
  }
  return tree;
}

/** Format diff output for display */
export function formatDiff(oldContent, newContent, filename) {
  const lines = [];
  lines.push(`--- a/${filename}`);
  lines.push(`+++ b/${filename}`);

  if (oldContent === undefined || oldContent === null) {
    // New file
    lines.push("(新しいファイル)");
    newContent.split("\n").forEach(l => lines.push(`+ ${l}`));
  } else if (newContent === undefined || newContent === null) {
    // Deleted file
    lines.push("(削除されたファイル)");
    oldContent.split("\n").forEach(l => lines.push(`- ${l}`));
  } else {
    // Modified: simple line-by-line diff
    const oldLines = oldContent.split("\n");
    const newLines = newContent.split("\n");
    const maxLen = Math.max(oldLines.length, newLines.length);

    for (let i = 0; i < maxLen; i++) {
      const ol = oldLines[i];
      const nl = newLines[i];
      if (ol === nl) {
        lines.push(`  ${ol ?? ""}`);
      } else {
        if (ol !== undefined) lines.push(`- ${ol}`);
        if (nl !== undefined) lines.push(`+ ${nl}`);
      }
    }
  }

  return lines;
}
