import { useRef } from "react";
import { Settings, Theme } from "../types/smash";

interface ParentPanelProps {
  settings: Settings;
  onSettingsChange: (s: Partial<Settings>) => void;
  onClose: () => void;
  customMusicName: string | null;
  onMusicUpload: (file: File) => void;
  onMusicClear: () => void;
}

const themes: { id: Theme; emoji: string; label: string }[] = [
  { id: "rainbow", emoji: "🌈", label: "Rainbow" },
  { id: "space", emoji: "🌙", label: "Space" },
  { id: "hearts", emoji: "💖", label: "Hearts" },
  { id: "underwater", emoji: "🐠", label: "Ocean" },
];

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom: "1px solid rgba(159,211,255,0.1)",
      }}
    >
      <span style={{ color: "#c8e4ff", fontSize: "0.9rem" }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 48,
          height: 26,
          borderRadius: 13,
          background: value ? "#2a6ad8" : "rgba(255,255,255,0.15)",
          border: `2px solid ${value ? "#9fd3ff" : "rgba(159,211,255,0.3)"}`,
          cursor: "pointer",
          position: "relative",
          transition: "all 0.2s",
          padding: 0,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "#fff",
            position: "absolute",
            top: 2,
            left: value ? 26 : 2,
            transition: "left 0.2s",
          }}
        />
      </button>
    </div>
  );
}

export function ParentPanel({ settings, onSettingsChange, onClose, customMusicName, onMusicUpload, onMusicClear }: ParentPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("audio/")) {
      onMusicUpload(file);
    }
    e.target.value = "";
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(4, 10, 22, 0.8)",
        backdropFilter: "blur(10px)",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: "linear-gradient(145deg, rgba(11, 29, 51, 0.97), rgba(8, 18, 38, 0.99))",
          border: "2px solid rgba(159, 211, 255, 0.3)",
          borderRadius: 24,
          padding: "2rem",
          maxWidth: 380,
          width: "90vw",
          color: "#f3f7ff",
          fontFamily: '"Trebuchet MS", "Segoe UI", sans-serif',
          boxShadow: "0 0 40px rgba(80,160,255,0.15)",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, color: "#9fd3ff" }}>
            ⚙️ Settings
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              color: "#c8e4ff",
              padding: "4px 12px",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: "0.85rem",
            }}
          >
            Close
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: "0 0 10px", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", color: "#5a90b0", textTransform: "uppercase" }}>
            Theme
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => onSettingsChange({ theme: t.id })}
                style={{
                  background: settings.theme === t.id ? "rgba(30,100,200,0.5)" : "rgba(255,255,255,0.06)",
                  border: `2px solid ${settings.theme === t.id ? "#9fd3ff" : "rgba(159,211,255,0.2)"}`,
                  borderRadius: 10,
                  padding: "7px 12px",
                  cursor: "pointer",
                  color: "#f3f7ff",
                  fontSize: "0.8rem",
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: "0 0 10px", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", color: "#5a90b0", textTransform: "uppercase" }}>
            🔢 Objects per tap: {settings.perKeyCount}
          </p>
          <input
            type="range"
            min={1}
            max={5}
            value={settings.perKeyCount}
            onChange={(e) => onSettingsChange({ perKeyCount: Number(e.target.value) })}
            style={{ width: "100%", accentColor: "#4a9eff" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#5a7890", marginTop: 4 }}>
            <span>1 (calm)</span>
            <span>5 (chaos!)</span>
          </div>
        </div>

        <Toggle
          value={settings.idleDemo}
          onChange={(v) => onSettingsChange({ idleDemo: v })}
          label="🎮 Idle demo (auto-plays when idle)"
        />
        <Toggle
          value={settings.reduceMotion}
          onChange={(v) => onSettingsChange({ reduceMotion: v })}
          label="🐢 Reduce motion"
        />
        <Toggle
          value={settings.fullEmoji}
          onChange={(v) => onSettingsChange({ fullEmoji: v })}
          label="😀 Use full emoji mode"
        />

        <div style={{ borderBottom: "1px solid rgba(159,211,255,0.1)", paddingBottom: 12, marginBottom: 4 }}>
          <Toggle
            value={settings.muted}
            onChange={(v) => onSettingsChange({ muted: v })}
            label={settings.muted ? "🔇 Music muted" : "🎵 Music on"}
          />
        </div>

        <div style={{ padding: "14px 0", borderBottom: "1px solid rgba(159,211,255,0.1)" }}>
          <p style={{ margin: "0 0 10px", fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.1em", color: "#5a90b0", textTransform: "uppercase" }}>
            🎶 Background music
          </p>

          {customMusicName ? (
            <div style={{
              background: "rgba(30, 90, 180, 0.2)",
              border: "1px solid rgba(159,211,255,0.25)",
              borderRadius: 10,
              padding: "8px 12px",
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}>
              <span style={{ color: "#9fd3ff", fontSize: "0.82rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                ♪ {customMusicName}
              </span>
              <button
                onClick={onMusicClear}
                style={{
                  background: "rgba(255,80,80,0.2)",
                  border: "1px solid rgba(255,100,100,0.4)",
                  borderRadius: 6,
                  color: "#ffaaaa",
                  padding: "3px 8px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: "0.75rem",
                  flexShrink: 0,
                }}
              >
                ✕ Remove
              </button>
            </div>
          ) : (
            <p style={{ margin: "0 0 8px", fontSize: "0.78rem", color: "#5a7890" }}>
              Using default music. Upload your own MP3 below.
            </p>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mp3,audio/mpeg,audio/*"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: "100%",
              padding: "10px",
              background: "rgba(30,80,160,0.25)",
              border: "2px dashed rgba(159,211,255,0.35)",
              borderRadius: 10,
              color: "#9fd3ff",
              fontSize: "0.85rem",
              fontFamily: "inherit",
              cursor: "pointer",
              fontWeight: 600,
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "rgba(30,80,160,0.4)")}
            onMouseOut={(e) => (e.currentTarget.style.background = "rgba(30,80,160,0.25)")}
          >
            📂 {customMusicName ? "Replace song" : "Upload MP3"}
          </button>
        </div>

        <button
          onClick={handleFullscreen}
          style={{
            width: "100%",
            marginTop: 20,
            padding: "12px",
            background: "rgba(30,100,200,0.3)",
            border: "2px solid rgba(159,211,255,0.3)",
            borderRadius: 12,
            color: "#c8e4ff",
            fontSize: "0.9rem",
            fontFamily: "inherit",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          ⛶ Toggle Fullscreen
        </button>

        <p style={{ margin: "14px 0 0", fontSize: "0.68rem", color: "#3a6080", lineHeight: 1.5, textAlign: "center" }}>
          💡 Use iPad Guided Access or Android screen pinning to prevent little ones from leaving the app.
        </p>
      </div>
    </div>
  );
}
