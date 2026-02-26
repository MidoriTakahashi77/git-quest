// ─── Terminal — Command input + log display ───
import { useState, useRef, useEffect } from "react";
import { useGame } from "../../state/game-context.jsx";

export default function CmdInput() {
  const { state, execCommand } = useGame();
  const [input, setInput] = useState("");
  const [hist, setHist] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.log.length]);

  const submit = () => {
    if (!input.trim()) return;
    setHist(p => [input, ...p]);
    setHIdx(-1);
    execCommand(input);
    setInput("");
  };

  const onKey = (e) => {
    if (e.key === "Enter") {
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hist.length) {
        const n = Math.min(hIdx + 1, hist.length - 1);
        setHIdx(n);
        setInput(hist[n]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx > 0) {
        setHIdx(hIdx - 1);
        setInput(hist[hIdx - 1]);
      } else {
        setHIdx(-1);
        setInput("");
      }
    }
  };

  const colorMap = {
    err: "#f87171",
    ok: "#34d399",
    warn: "#facc15",
    cmd: "#64748b",
    info: "#60a5fa",
  };

  return (
    <div className="flex flex-col h-full" style={{
      background: "#0c0c2c",
      borderTop: "3px solid #4338ca",
    }} onClick={() => inputRef.current?.focus()}>
      {/* Log output */}
      <div className="flex-1 overflow-y-auto px-4 py-2" style={{
        scrollbarWidth: "thin",
        scrollbarColor: "#312e81 #0c0c2c",
      }}>
        {state.log.map((e, i) => (
          <div key={i} style={{
            color: colorMap[e.type] || "#94a3b8",
            fontSize: 12,
            lineHeight: 1.7,
            fontFamily: "'DotGothic16', monospace",
            whiteSpace: "pre-wrap",
          }}>{e.text}</div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="flex items-center px-4 py-2.5" style={{
        borderTop: "2px solid #312e81",
      }}>
        <span style={{
          color: "#fbbf24",
          fontFamily: "'DotGothic16', monospace",
          fontSize: 13,
          marginRight: 8,
        }}>▸</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKey}
          placeholder='git commit -m "hello" / help'
          autoFocus
          className="flex-1 bg-transparent outline-none"
          style={{
            color: "#e2e8f0",
            fontFamily: "'DotGothic16', monospace",
            fontSize: 13,
            caretColor: "#fbbf24",
          }}
        />
      </div>
    </div>
  );
}
