// ─── Layout Engine ───
// Topological sort + lane placement for commit graph visualization

/**
 * Compute layout positions for all commits.
 * Returns { pos, headId, w, h, BASE, LANE, bNames, lanes }
 */
export function computeLayout(state) {
  const { commits, branches, head, detached } = state;

  // Determine lane assignment based on branches
  const bNames = Object.keys(branches);
  const lanes = {};
  bNames.forEach((n, i) => { lanes[n] = i; });

  // Topological sort
  const topo = [];
  const vis = new Set();

  function visit(id) {
    if (vis.has(id)) return;
    vis.add(id);
    const c = commits.find(x => x.id === id);
    if (c) {
      (c.parents || []).forEach(visit);
      if (c.parent && !(c.parents || []).includes(c.parent)) visit(c.parent);
      topo.push(c);
    }
  }

  commits.forEach(c => visit(c.id));

  // Layout constants
  const STEP = 120;
  const PAD = 90;
  const BASE = 80;
  const LANE = 100;

  // Position each commit
  const pos = {};
  // Filter out ghost commits for position calculation but keep them for rendering
  const visibleTopo = topo.filter(c => !c.isGhost);
  const ghostTopo = topo.filter(c => c.isGhost);

  visibleTopo.forEach((c, i) => {
    const lane = lanes[c.branch] ?? 0;
    pos[c.id] = { x: PAD + i * STEP, y: BASE + lane * LANE };
  });

  // Place ghosts slightly offset from their original position
  ghostTopo.forEach((c) => {
    const lane = lanes[c.branch] ?? 0;
    // Find the original index based on parent
    const parentPos = pos[c.parent];
    if (parentPos) {
      pos[c.id] = { x: parentPos.x + STEP * 0.6, y: BASE + lane * LANE - 15 };
    } else {
      // Fallback
      pos[c.id] = { x: PAD + topo.indexOf(c) * STEP, y: BASE + lane * LANE };
    }
  });

  const headId = detached ? head : branches[head];
  const allPositioned = Object.values(pos);
  const maxX = allPositioned.length > 0 ? Math.max(...allPositioned.map(p => p.x)) : PAD;
  const w = Math.max(600, maxX + PAD + 100);
  const h = Math.max(300, BASE + bNames.length * LANE + 80);

  return { pos, headId, w, h, BASE, LANE, bNames, lanes };
}

/**
 * Compute edges between commits.
 */
export function computeEdges(commits, pos, branches) {
  const edges = [];

  commits.forEach(c => {
    const to = pos[c.id];
    if (!to) return;

    const ps = [...(c.parents || [])];
    if (c.parent && !ps.includes(c.parent)) ps.push(c.parent);

    ps.forEach(pid => {
      const from = pos[pid];
      if (from) {
        edges.push({
          from,
          to,
          commitId: c.id,
          parentId: pid,
          branch: c.branch,
          isMerge: c.isMerge && pid !== c.parent,
          mergeSource: c.mergeSource,
          isGhost: c.isGhost,
        });
      }
    });
  });

  return edges;
}

/**
 * Group branch signs by commit position.
 */
export function computeSigns(branches) {
  const signs = {};
  Object.entries(branches).forEach(([b, cid]) => {
    if (!signs[cid]) signs[cid] = [];
    signs[cid].push(b);
  });
  return signs;
}
