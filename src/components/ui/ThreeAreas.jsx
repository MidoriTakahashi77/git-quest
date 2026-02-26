// ─── ThreeAreas — Git 3 areas visualization ───
import { useGame } from "../../state/game-context.jsx";
import { diffTrees } from "../../engine/virtual-fs.js";

const AREA_CONFIGS = {
  working:  { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", border: "#f59e0b" },
  staging:  { color: "#38bdf8", bg: "rgba(56,189,248,0.08)",  border: "#38bdf8" },
  repo:     { color: "#a78bfa", bg: "rgba(167,139,250,0.08)", border: "#a78bfa" },
};

function FileEntry({ name, status }) {
  const colors = {
    added: "#4ade80",
    modified: "#fbbf24",
    deleted: "#f87171",
    clean: "#94a3b8",
  };
  const icons = {
    added: "+",
    modified: "~",
    deleted: "×",
    clean: "・",
  };
  return (
    <div className="flex items-center gap-1.5 truncate" style={{ fontSize: 12 }}>
      <span style={{ color: colors[status], fontWeight: "bold", width: 12, textAlign: "center" }}>
        {icons[status]}
      </span>
      <span style={{ color: colors[status], fontFamily: "'DotGothic16', monospace" }} className="truncate">
        {name}
      </span>
    </div>
  );
}

function AreaColumn({ icon, label, sublabel, files, areaKey, hasChanges }) {
  const cfg = AREA_CONFIGS[areaKey];

  return (
    <div className="flex-1 min-w-0 px-3 py-2 rounded-lg" style={{
      background: hasChanges ? cfg.bg : "rgba(12,12,44,0.7)",
      border: `2px solid ${hasChanges ? cfg.border : "#1e1b4b"}`,
      fontFamily: "'DotGothic16', monospace",
      transition: "all 0.4s ease",
      boxShadow: hasChanges ? `0 0 12px ${cfg.color}30` : "none",
    }}>
      <div className="flex items-center gap-1.5 mb-1" style={{
        fontSize: 14, color: cfg.color, fontWeight: 700,
      }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span>{label}</span>
      </div>
      <div style={{ fontSize: 11, color: cfg.color, opacity: 0.7, marginBottom: 4 }}>
        {sublabel}
      </div>
      <div className="flex flex-col gap-0.5 overflow-y-auto" style={{ maxHeight: 52 }}>
        {files.length === 0 ? (
          <div style={{ fontSize: 11, color: "#475569" }}>（なし）</div>
        ) : (
          files.map(f => <FileEntry key={f.name} name={f.name} status={f.status} />)
        )}
      </div>
    </div>
  );
}

function Arrow({ label }) {
  return (
    <div className="flex flex-col items-center justify-center px-2" style={{
      fontSize: 11,
      color: "#e2e8f0",
      fontFamily: "'DotGothic16', monospace",
      flexShrink: 0,
    }}>
      <div style={{ whiteSpace: "nowrap", fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 18, color: "#fbbf24" }}>→</div>
    </div>
  );
}

function GitStructure({ state }) {
  const headCommitId = state.detached ? state.head : state.branches[state.head];
  const objectIds = state.commits.filter(c => !c.isGhost).map(c => c.id);
  const branchEntries = Object.entries(state.branches);
  const headDisplay = state.detached ? `${state.head} (はぐれ)` : state.head;

  return (
    <div style={{
      fontSize: 10, fontFamily: "'DotGothic16', monospace", color: "#c4b5fd",
      marginTop: 4, lineHeight: 1.6,
    }}>
      <div style={{ color: "#a78bfa", fontWeight: 700 }}>📂 .git/</div>
      <div style={{ paddingLeft: 12 }}>
        <div style={{ color: "#818cf8" }}>
          📦 objects/ <span style={{ color: "#6366f1" }}>— {objectIds.join(", ") || "空"}</span>
        </div>
        <div style={{ color: "#818cf8" }}>
          🗺 refs/heads/ <span style={{ color: "#6366f1" }}>— {branchEntries.map(([b]) => b).join(", ")}</span>
        </div>
        <div style={{ color: "#818cf8" }}>
          🗡 HEAD <span style={{ color: "#fbbf24" }}>→ {headDisplay}</span>
        </div>
      </div>
    </div>
  );
}

export default function ThreeAreas() {
  const { state } = useGame();

  // Uninitialized state
  if (!state.initialized) {
    return (
      <div className="flex items-center justify-center px-3 py-4" style={{
        background: "rgba(6,6,24,0.95)",
        borderTop: "2px solid #1e1b4b",
        borderBottom: "2px solid #1e1b4b",
        fontFamily: "'DotGothic16', monospace",
      }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 14, color: "#f59e0b", marginBottom: 4 }}>
            ⚠ まだ初期化されていません
          </div>
          <div style={{ fontSize: 11, color: "#818cf8" }}>
            git init を実行して冒険を始めよう！
          </div>
        </div>
      </div>
    );
  }

  const { workingDir, stagingArea } = state.vfs;

  // Get HEAD commit tree
  const headCommitId = state.detached ? state.head : state.branches[state.head];
  const headCommit = state.commits.find(c => c.id === headCommitId);
  const headTree = headCommit?.tree || new Map();

  // Compute file lists with status for each area
  const workingFiles = buildFileList(workingDir, stagingArea);
  const stagingFiles = buildFileList(stagingArea, headTree);
  const repoFiles = buildRepoFileList(headTree);

  // Detect if each area has changes (for highlight)
  const workingHasChanges = workingFiles.some(f => f.status !== "clean");
  const stagingHasChanges = stagingFiles.some(f => f.status !== "clean");

  return (
    <div className="flex items-stretch gap-2 px-3 py-2" style={{
      background: "rgba(6,6,24,0.95)",
      borderTop: "2px solid #1e1b4b",
      borderBottom: "2px solid #1e1b4b",
    }}>
      <AreaColumn
        areaKey="working"
        icon="🎒"
        label="作業ディレクトリ"
        sublabel="Working Directory"
        files={workingFiles}
        hasChanges={workingHasChanges}
      />
      <Arrow label="git add" />
      <AreaColumn
        areaKey="staging"
        icon="📜"
        label="ステージング"
        sublabel="Staging Area"
        files={stagingFiles}
        hasChanges={stagingHasChanges}
      />
      <Arrow label="git commit" />
      <div className="flex-1 min-w-0 px-3 py-2 rounded-lg" style={{
        background: "rgba(12,12,44,0.7)",
        border: "2px solid #1e1b4b",
        fontFamily: "'DotGothic16', monospace",
        transition: "all 0.4s ease",
      }}>
        <div className="flex items-center gap-1.5 mb-1" style={{
          fontSize: 14, color: "#a78bfa", fontWeight: 700,
        }}>
          <span style={{ fontSize: 16 }}>💎</span>
          <span>リポジトリ</span>
        </div>
        <div style={{ fontSize: 11, color: "#a78bfa", opacity: 0.7, marginBottom: 4 }}>
          HEAD → {headCommitId || "?"}
        </div>
        <GitStructure state={state} />
      </div>
    </div>
  );
}

/** Build file list showing what's changed vs the comparison tree */
function buildFileList(tree, comparisonTree) {
  const diff = diffTrees(comparisonTree, tree);
  const files = [];

  for (const path of tree.keys()) {
    let status = "clean";
    if (diff.added.includes(path)) status = "added";
    else if (diff.modified.includes(path)) status = "modified";
    files.push({ name: path, status });
  }

  for (const path of diff.deleted) {
    files.push({ name: path, status: "deleted" });
  }

  // Changed files first
  files.sort((a, b) => {
    const aChanged = a.status !== "clean" ? 0 : 1;
    const bChanged = b.status !== "clean" ? 0 : 1;
    if (aChanged !== bChanged) return aChanged - bChanged;
    return a.name.localeCompare(b.name);
  });

  return files;
}

function buildRepoFileList(headTree) {
  const files = [];
  for (const path of headTree.keys()) {
    files.push({ name: path, status: "clean" });
  }
  files.sort((a, b) => a.name.localeCompare(b.name));
  return files;
}
