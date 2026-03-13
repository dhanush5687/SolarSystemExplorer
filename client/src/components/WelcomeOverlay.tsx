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

export function WelcomeOverlay({ settings, onStart, onThemeChange }: WelcomeOverlayProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(6, 14, 31, 0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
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
  );
}
