import { useEffect, useRef } from "react";
import { Settings, Theme } from "../types/smash";

interface WelcomeOverlayProps {
  settings: Settings;
  onStart: () => void;
  onThemeChange: (theme: Theme) => void;
}

const themes: { id: Theme; emoji: string; label: string }[] = [
  { id: "rainbow", emoji: "🌈", label: "Rainbow" },
  { id: "space", emoji: "🌙", label: "Space" },
  { id: "hearts", emoji: "💖", label: "Hearts" },
  { id: "underwater", emoji: "🐠", label: "Ocean" },
];

const RAINBOW = ["#ff3333","#ff6b00","#ffcc00","#33cc33","#3399ff","#9933ff","#ff66cc","#00ffcc"];
const SPACE   = ["#ffffff","#ffe680","#a0c8ff","#cc99ff","#80ffff"];
const HEART   = ["#ff3366","#ff6688","#ff99aa","#ff1155","#ff66bb"];
const OCEAN   = ["#00bfff","#00e5ff","#40e0d0","#7fffd4","#1e90ff"];

function themeColors(t: Theme) {
  if (t === "rainbow") return RAINBOW;
  if (t === "space")   return SPACE;
  if (t === "hearts")  return HEART;
  return OCEAN;
}

const ALL_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");

interface DemoLetter {
  char: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  created: number;
  lifetime: number;
  style: "tiny"|"small"|"medium"|"large"|"huge";
}

const WAVE_DEFS = [
  { delay: 0,   size: [16, 24],  style: "tiny"   as const, vy: -1.4, spread: 0.9, count: 4 },
  { delay: 140, size: [35, 52],  style: "small"  as const, vy: -1.8, spread: 0.7, count: 3 },
  { delay: 270, size: [68, 88],  style: "medium" as const, vy: -1.2, spread: 0.5, count: 2 },
  { delay: 400, size: [100,128], style: "large"  as const, vy: -0.8, spread: 0.4, count: 2 },
  { delay: 530, size: [148,172], style: "huge"   as const, vy: -0.5, spread: 0.2, count: 1 },
];

function drawLetter(ctx: CanvasRenderingContext2D, l: DemoLetter) {
  ctx.save();
  ctx.globalAlpha = l.opacity;
  ctx.translate(l.x, l.y);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const sz = l.size;

  if (l.style === "tiny") {
    ctx.font = `400 ${sz}px "Trebuchet MS", sans-serif`;
    ctx.shadowBlur = 4; ctx.shadowColor = l.color;
    ctx.fillStyle = l.color;
    ctx.fillText(l.char.toLowerCase(), 0, 0);
  } else if (l.style === "small") {
    ctx.font = `700 ${sz}px "Trebuchet MS", sans-serif`;
    ctx.shadowBlur = 8; ctx.shadowColor = l.color;
    ctx.fillStyle = l.color;
    ctx.fillText(l.char, 0, 0);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = sz * 0.05;
    ctx.strokeText(l.char, 0, 0);
  } else if (l.style === "medium") {
    ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
    ctx.shadowBlur = sz * 0.3; ctx.shadowColor = l.color;
    ctx.fillStyle = l.color;
    ctx.fillText(l.char, 0, 0);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = sz * 0.04;
    ctx.strokeText(l.char, 0, 0);
  } else if (l.style === "large") {
    ctx.font = `900 italic ${sz}px "Trebuchet MS", sans-serif`;
    ctx.shadowBlur = sz * 0.5; ctx.shadowColor = l.color;
    ctx.fillStyle = l.color;
    ctx.fillText(l.char, 0, 0);
    ctx.shadowBlur = sz * 0.8; ctx.shadowColor = "white";
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = sz * 0.06;
    ctx.strokeText(l.char, 0, 0);
  } else {
    ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
    ctx.shadowBlur = sz * 0.8; ctx.shadowColor = l.color;
    ctx.strokeStyle = l.color;
    ctx.lineWidth = sz * 0.08;
    ctx.strokeText(l.char, 0, 0);
    ctx.shadowBlur = sz; ctx.shadowColor = l.color;
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = sz * 0.03;
    ctx.strokeText(l.char, 0, 0);
  }
  ctx.shadowBlur = 0;
  ctx.restore();
}

export function WelcomeOverlay({ settings, onStart, onThemeChange }: WelcomeOverlayProps) {
  const bgRef = useRef<HTMLCanvasElement>(null);
  const lettersRef = useRef<DemoLetter[]>([]);
  const rafRef = useRef<number>(0);
  const charIdxRef = useRef(0);
  const nextSpawnRef = useRef(performance.now());
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const cvs = bgRef.current;
    if (!cvs) return;

    const resize = () => {
      cvs.width = window.innerWidth;
      cvs.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnChar = (char: string) => {
      const W = cvs.width;
      const H = cvs.height;
      const colors = themeColors(settings.theme);
      const cx = W * 0.2 + Math.random() * W * 0.6;
      const cy = H * 0.25 + Math.random() * H * 0.5;

      timersRef.current.forEach(t => clearTimeout(t));
      timersRef.current = [];

      WAVE_DEFS.forEach((w) => {
        const t = setTimeout(() => {
          for (let i = 0; i < w.count; i++) {
            const x = Math.max(30, Math.min(W - 30, cx + (Math.random() - 0.5) * W * w.spread));
            const y = Math.max(30, Math.min(H - 30, cy + (Math.random() - 0.5) * H * w.spread));
            const sz = w.size[0] + Math.random() * (w.size[1] - w.size[0]);
            lettersRef.current.push({
              char,
              x, y,
              vx: (Math.random() - 0.5) * 1.2,
              vy: w.vy + (Math.random() - 0.5) * 0.4,
              size: sz,
              color: colors[Math.floor(Math.random() * colors.length)],
              opacity: 1,
              created: performance.now(),
              lifetime: 6500,
              style: w.style,
            });
          }
        }, w.delay);
        timersRef.current.push(t);
      });
    };

    const INTERVAL_MS = 750;

    const loop = (now: number) => {
      const ctx = cvs.getContext("2d");
      if (!ctx) { rafRef.current = requestAnimationFrame(loop); return; }

      ctx.clearRect(0, 0, cvs.width, cvs.height);

      if (now >= nextSpawnRef.current) {
        spawnChar(ALL_CHARS[charIdxRef.current]);
        charIdxRef.current = (charIdxRef.current + 1) % ALL_CHARS.length;
        nextSpawnRef.current = now + INTERVAL_MS;
      }

      lettersRef.current = lettersRef.current.filter((l) => {
        const progress = (now - l.created) / l.lifetime;
        if (progress >= 1) return false;
        l.x += l.vx;
        l.y += l.vy;
        l.vy *= 0.996;
        const fadeStart = 0.6;
        l.opacity = progress < fadeStart ? 1 : 1 - (progress - fadeStart) / (1 - fadeStart);
        drawLetter(ctx, l);
        return true;
      });

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      timersRef.current.forEach(t => clearTimeout(t));
    };
  }, [settings.theme]);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100 }}>
      <canvas
        ref={bgRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(6, 14, 31, 0.72)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{
            background: "linear-gradient(145deg, rgba(11, 29, 51, 0.95), rgba(8, 18, 38, 0.98))",
            border: "2px solid rgba(159, 211, 255, 0.35)",
            borderRadius: 28,
            padding: "2.5rem 2.5rem 2rem",
            maxWidth: 420,
            width: "90vw",
            textAlign: "center",
            boxShadow: "0 0 60px rgba(100, 180, 255, 0.15), 0 20px 60px rgba(0,0,0,0.5)",
            color: "#f3f7ff",
            fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
          }}
        >
          <div style={{ fontSize: 52, marginBottom: 8 }}>👶</div>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: "clamp(1.6rem, 5vw, 2.2rem)",
              fontWeight: 800,
              letterSpacing: "0.03em",
              background: "linear-gradient(135deg, #9fd3ff, #ffffff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Tiny Fingers
          </h1>
          <p style={{ margin: "0 0 8px", fontSize: "0.95rem", color: "#a0c8f8", lineHeight: 1.5 }}>
            A safe, colorful smash toy for curious little hands.
          </p>
          <p style={{ margin: "0 0 24px", fontSize: "0.82rem", color: "#6a9fc4" }}>
            Tap, click, or press any key to play!
          </p>

          <div style={{ marginBottom: 24 }}>
            <p style={{ margin: "0 0 12px", fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.1em", color: "#7ab8d9", textTransform: "uppercase" }}>
              Choose a theme
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onThemeChange(t.id)}
                  style={{
                    background: settings.theme === t.id
                      ? "linear-gradient(135deg, #1a4a8a, #2a6ab8)"
                      : "rgba(255,255,255,0.06)",
                    border: `2px solid ${settings.theme === t.id ? "#9fd3ff" : "rgba(159, 211, 255, 0.2)"}`,
                    borderRadius: 14,
                    padding: "10px 16px",
                    cursor: "pointer",
                    color: "#f3f7ff",
                    fontSize: "0.85rem",
                    fontFamily: "inherit",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    minWidth: 70,
                    transition: "all 0.2s",
                    boxShadow: settings.theme === t.id ? "0 0 16px rgba(159,211,255,0.3)" : "none",
                  }}
                >
                  <span style={{ fontSize: 22 }}>{t.emoji}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onStart}
            style={{
              width: "100%",
              padding: "14px",
              background: "linear-gradient(135deg, #1a6dd8, #0f4ab5)",
              border: "2px solid rgba(159, 211, 255, 0.5)",
              borderRadius: 16,
              color: "#f3f7ff",
              fontSize: "1.1rem",
              fontWeight: 700,
              fontFamily: "inherit",
              cursor: "pointer",
              letterSpacing: "0.04em",
              boxShadow: "0 4px 20px rgba(30, 120, 220, 0.4)",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            Start Playing 🎉
          </button>

          <p style={{ margin: "16px 0 0", fontSize: "0.7rem", color: "#4a7090", lineHeight: 1.5 }}>
            💡 Tip: Use your device's screen-lock or pinning feature to keep little ones safely in the app.
          </p>
        </div>
      </div>
    </div>
  );
}
