// ─── DQ-style Message Window ───
import { msgBorderColor } from "../../utils/colors.js";

export default function MessageWindow({ msg, onClose }) {
  if (!msg) return null;
  const borderColor = msgBorderColor(msg.type);

  return (
    <div className="absolute bottom-3 left-3 right-3 z-20 animate-msg-in" style={{
      maxWidth: 520,
      background: "#0c0c2c",
      border: `3px solid ${borderColor}`,
      borderRadius: 8,
      boxShadow: `0 0 20px ${borderColor}33, inset 0 0 30px rgba(0,0,0,0.5)`,
      padding: "14px 18px",
    }}>
      {/* Close button */}
      <button onClick={onClose} style={{
        position: "absolute", top: 6, right: 10,
        background: "none", border: "none", cursor: "pointer",
        color: borderColor, fontSize: 14,
        fontFamily: "'DotGothic16', monospace",
        opacity: 0.7,
      }}>✕</button>

      <div style={{
        fontSize: 14, fontWeight: 700, color: borderColor, marginBottom: 8,
        fontFamily: "'DotGothic16', monospace", letterSpacing: "0.05em",
        paddingRight: 20,
      }}>{msg.title}</div>
      {msg.lines.map((line, i) => (
        <div key={i} style={{
          fontSize: 12,
          color: line.startsWith("▶") ? "#fbbf24" : line === "" ? "transparent" : "#d1d5db",
          fontFamily: "'DotGothic16', monospace",
          lineHeight: 1.8,
          minHeight: line === "" ? 6 : "auto",
        }}>{line || " "}</div>
      ))}
    </div>
  );
}
