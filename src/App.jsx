// ─── App — Top-level layout ───
import { useGame } from "./state/game-context.jsx";
import StatusBar from "./components/ui/StatusBar.jsx";
import FieldMap from "./components/map/FieldMap.jsx";
import MessageWindow from "./components/ui/MessageWindow.jsx";
import SidePanel from "./components/ui/SidePanel.jsx";
import QuestBoard from "./components/quest/QuestBoard.jsx";
import CmdInput from "./components/terminal/CmdInput.jsx";
import Onboarding from "./components/ui/Onboarding.jsx";
import ThreeAreas from "./components/ui/ThreeAreas.jsx";

export default function App() {
  const { state, closeMessage, dismissOnboarding } = useGame();
  const showSidePanel = state.sidePanel || state.conflict;

  return (
    <div className="flex flex-col w-full h-screen" style={{
      background: "#0a0a1a", color: "#e2e8f0",
    }}>
      {/* Onboarding overlay */}
      {state.showGuide && <Onboarding onComplete={dismissOnboarding} />}

      {/* Header / Status Bar */}
      <div data-tour="status">
        <StatusBar />
      </div>

      {/* Main area: Map + Side Panel */}
      <div className="relative flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
        {/* Field Map */}
        <div data-tour="map"
          className={`relative ${showSidePanel ? "w-3/5" : "w-full"} h-full overflow-hidden`}
          style={{ transition: "width 0.3s ease" }}>
          <FieldMap />
          {!state.showGuide && <MessageWindow msg={state.msg} onClose={closeMessage} />}

          {/* Legend */}
          <div className="absolute top-3 left-3 z-10 flex gap-3 px-3 py-1.5 rounded"
            style={{
              background: "rgba(12,12,44,0.9)",
              border: "2px solid #312e81",
              fontSize: 10,
              fontFamily: "'DotGothic16', monospace",
              color: "#818cf8",
            }}>
            <span>💎 セーブ</span>
            <span>🗺 ルート</span>
            <span>🗡 勇者</span>
            <span>🏰 合流</span>
            {state.stash.length > 0 && <span>📦 預かり</span>}
            {state.detached && <span style={{ color: "#f97316" }}>⚠ はぐれ</span>}
          </div>
        </div>

        {/* Side Panel */}
        {showSidePanel && (
          <div className="w-2/5 h-full overflow-hidden" style={{
            transition: "width 0.3s ease",
          }}>
            <SidePanel />
          </div>
        )}
      </div>

      {/* 3 Areas Visualization */}
      <div data-tour="three-areas">
        <ThreeAreas />
      </div>

      {/* Quest Board */}
      <div data-tour="quest">
        <QuestBoard />
      </div>

      {/* Terminal */}
      <div data-tour="terminal" style={{ height: 160, flexShrink: 0 }}>
        <CmdInput />
      </div>
    </div>
  );
}
