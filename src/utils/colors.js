// ─── Route Colors ───
export const ROUTE_COLORS = [
  "#f59e0b", "#3b82f6", "#ec4899", "#10b981",
  "#a855f7", "#ef4444", "#06b6d4", "#84cc16",
];

export function routeColor(name, branches) {
  const idx = Object.keys(branches).indexOf(name);
  return ROUTE_COLORS[Math.max(0, idx) % ROUTE_COLORS.length];
}

// ─── Message border colors by type ───
export const MSG_COLORS = {
  commit: "#f59e0b",
  branch: "#3b82f6",
  checkout: "#10b981",
  "checkout-b": "#10b981",
  merge: "#ec4899",
  ff: "#ec4899",
  conflict: "#ef4444",
  stash: "#a855f7",
  rebase: "#06b6d4",
  reflog: "#8b5cf6",
  reset: "#f97316",
  revert: "#f97316",
  remote: "#22c55e",
  "cherry-pick": "#06b6d4",
  error: "#ef4444",
  info: "#6366f1",
  help: "#6366f1",
  welcome: "#6366f1",
  detach: "#f97316",
  diff: "#a855f7",
  pr: "#22c55e",
};

export function msgBorderColor(type) {
  return MSG_COLORS[type] || "#6366f1";
}
