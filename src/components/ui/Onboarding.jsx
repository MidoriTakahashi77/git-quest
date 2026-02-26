// ─── Onboarding — Step-by-step UI tour with spotlight ───
import { useState, useEffect } from "react";

const STEPS = [
  {
    selector: "[data-tour='map']",
    title: "フィールドマップ",
    text: "ここが冒険の世界（= Gitリポジトリ）だ。\nコミットやブランチがRPGの世界として表示される。",
    tooltip: "inside-center",
  },
  {
    selector: "[data-tour='crystal']",
    title: "💎 セーブポイント = コミット",
    text: "このクリスタルが「コミット」＝セーブポイント。\nc0 は最初のコミット「ぼうけんのはじまり」。\nコマンドを実行すると c1, c2… と増えていく。",
    tooltip: "right-of",
  },
  {
    selector: "[data-tour='hero']",
    title: "🗡 勇者 = HEAD（現在地）",
    text: "バウンドするキャラが「HEAD」。\nGitで「今いる場所」を意味する。\ngit checkout で別の場所に移動できる。",
    tooltip: "right-of",
  },
  {
    selector: "[data-tour='sign']",
    title: "🗺 道しるべ = ブランチ",
    text: "「main」と書かれた看板が「ブランチ」。\n冒険ルートの名前を示す道しるべだ。\n光っているのが今いるルート。",
    tooltip: "right-of",
  },
  {
    selector: "[data-tour='status']",
    title: "⚔ ステータスバー",
    text: "レベル・経験値・クエスト達成数を表示。\nクエストをクリアすると経験値が貯まり\nレベルが上がっていく！",
    tooltip: "below",
  },
  {
    selector: "[data-tour='quest']",
    title: "📜 クエストボード",
    text: "ここからクエスト（チュートリアル）を選べる。\nLv.1 基本 → Lv.2 応用 → Lv.3 チーム と進めよう。\nボタンを押して「▶じっこう」するだけ！",
    tooltip: "above",
  },
  {
    selector: "[data-tour='terminal']",
    title: "⌨ コマンド端末",
    text: "Gitコマンドを直接入力できる場所。\n例: git commit -m \"hello\"\nクエスト以外にも自由に試してみよう。",
    tooltip: "above",
  },
  {
    selector: "[data-tour='quest']",
    title: "🎉 準備完了！",
    text: "まずは光っている「📕 セーブしよう」を\n押して最初のクエストを始めよう！",
    tooltip: "above",
  },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [spotRect, setSpotRect] = useState(null);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    const measure = () => {
      const el = document.querySelector(current.selector);
      if (el) {
        const r = el.getBoundingClientRect();
        const pad = 6;
        setSpotRect({ x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 });
      }
    };
    measure();
    // Re-measure on resize
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [step, current.selector]);

  // Calculate tooltip position that stays on screen
  const tooltipStyle = (() => {
    if (!spotRect) return { top: "50%", left: "50%", transform: "translate(-50%,-50%)" };
    const s = spotRect;
    const TW = 340; // tooltip max width

    switch (current.tooltip) {
      case "inside-center":
        return {
          top: s.y + s.h / 2,
          left: s.x + s.w / 2,
          transform: "translate(-50%, -50%)",
        };
      case "right-of": {
        // Place to the right of the element, clamped to screen
        const leftPos = s.x + s.w + 16;
        const fits = leftPos + TW < window.innerWidth - 10;
        if (fits) {
          return { top: Math.max(10, s.y - 10), left: leftPos };
        }
        // Fallback: below the element
        return {
          top: s.y + s.h + 12,
          left: Math.max(10, Math.min(s.x, window.innerWidth - TW - 20)),
        };
      }
      case "below":
        return {
          top: s.y + s.h + 10,
          left: Math.max(10, Math.min(s.x, window.innerWidth - TW - 20)),
        };
      case "above":
        return {
          bottom: window.innerHeight - s.y + 10,
          left: Math.max(10, Math.min(s.x, window.innerWidth - TW - 20)),
        };
      default:
        return {
          top: s.y + s.h + 10,
          left: Math.max(10, s.x),
        };
    }
  })();

  return (
    <>
      {/* SVG overlay with spotlight cutout */}
      <svg style={{
        position: "fixed", inset: 0, zIndex: 100,
        width: "100%", height: "100%", pointerEvents: "none",
      }}>
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            {spotRect && (
              <rect
                x={spotRect.x} y={spotRect.y}
                width={spotRect.w} height={spotRect.h}
                rx="8" fill="black"
              />
            )}
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.7)" mask="url(#spotlight-mask)" />
      </svg>

      {/* Spotlight border glow */}
      {spotRect && (
        <div style={{
          position: "fixed", zIndex: 101, pointerEvents: "none",
          left: spotRect.x, top: spotRect.y,
          width: spotRect.w, height: spotRect.h,
          border: "2px solid #fbbf24",
          borderRadius: 8,
          boxShadow: "0 0 16px rgba(251,191,36,0.4), inset 0 0 16px rgba(251,191,36,0.1)",
          animation: "pulseGlow 1.5s ease-in-out infinite",
        }} />
      )}

      {/* Click blocker */}
      <div style={{ position: "fixed", inset: 0, zIndex: 100 }} />

      {/* Tooltip */}
      <div key={step} style={{
        position: "fixed", zIndex: 102,
        ...tooltipStyle,
        maxWidth: 340, minWidth: 260,
        background: "#0c0c2c",
        border: "3px solid #fbbf24",
        borderRadius: 10,
        boxShadow: "0 0 30px rgba(251,191,36,0.3)",
        padding: "14px 18px",
        animation: "msgIn 0.25s ease-out",
      }}>
        {/* Step dots */}
        <div className="flex items-center gap-1" style={{ marginBottom: 8 }}>
          {STEPS.map((_, i) => (
            <div key={i} style={{
              width: i === step ? 16 : 6, height: 6, borderRadius: 3,
              background: i === step ? "#fbbf24" : i < step ? "#fbbf2466" : "#312e81",
              transition: "all 0.2s",
            }} />
          ))}
          <span style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 9,
            color: "#818cf8", marginLeft: 6,
          }}>
            {step + 1}/{STEPS.length}
          </span>
        </div>

        {/* Title */}
        <div style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 13, fontWeight: 700,
          color: "#fbbf24", marginBottom: 8,
        }}>
          {current.title}
        </div>

        {/* Description */}
        <div style={{
          fontFamily: "'DotGothic16', monospace", fontSize: 11,
          color: "#d1d5db", lineHeight: 1.9, whiteSpace: "pre-line",
        }}>
          {current.text}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between" style={{ marginTop: 12 }}>
          <button onClick={onComplete} style={{
            fontFamily: "'DotGothic16', monospace", fontSize: 10,
            color: "#6366f1", background: "none", border: "none", cursor: "pointer",
          }}>
            スキップ
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} style={{
                fontFamily: "'DotGothic16', monospace", fontSize: 10,
                padding: "4px 12px", borderRadius: 4, cursor: "pointer",
                background: "transparent", border: "2px solid #6366f1", color: "#6366f1",
              }}>
                ◀ もどる
              </button>
            )}
            <button onClick={() => isLast ? onComplete() : setStep(step + 1)} style={{
              fontFamily: "'DotGothic16', monospace", fontSize: 10,
              padding: "4px 14px", borderRadius: 4, cursor: "pointer",
              background: "rgba(251,191,36,0.15)", border: "2px solid #fbbf24", color: "#fbbf24",
            }}>
              {isLast ? "▶ 冒険をはじめる！" : "つぎへ ▶"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
