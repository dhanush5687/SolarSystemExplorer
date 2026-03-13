import "@fontsource/inter";
import { useState, useCallback, useRef } from "react";
import { GameCanvas } from "./components/GameCanvas";
import { WelcomeOverlay } from "./components/WelcomeOverlay";
import { ParentPanel } from "./components/ParentPanel";
import { Settings, Theme } from "./types/smash";

const DEFAULT_SETTINGS: Settings = {
  theme: "rainbow",
  perKeyCount: 3,
  idleDemo: true,
  reduceMotion: false,
  fullEmoji: false,
  muted: false,
};

function App() {
  const [isActive, setIsActive] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [customMusicUrl, setCustomMusicUrl] = useState<string | null>(null);
  const [customMusicName, setCustomMusicName] = useState<string | null>(null);
  const prevBlobRef = useRef<string | null>(null);

  const handleStart = useCallback(() => {
    setIsActive(true);
  }, []);

  const handleThemeChange = useCallback((theme: Theme) => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const handleSettingsChange = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleMusicUpload = useCallback((file: File) => {
    if (prevBlobRef.current) URL.revokeObjectURL(prevBlobRef.current);
    const url = URL.createObjectURL(file);
    prevBlobRef.current = url;
    setCustomMusicUrl(url);
    setCustomMusicName(file.name.replace(/\.[^.]+$/, ""));
  }, []);

  const handleMusicClear = useCallback(() => {
    if (prevBlobRef.current) URL.revokeObjectURL(prevBlobRef.current);
    prevBlobRef.current = null;
    setCustomMusicUrl(null);
    setCustomMusicName(null);
  }, []);

  const handleCanvasClick = useCallback(() => {
    if (isActive && showPanel) setShowPanel(false);
  }, [isActive, showPanel]);

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", userSelect: "none" }}>
      <GameCanvas
        settings={settings}
        isActive={isActive}
        onExit={() => setIsActive(false)}
        customMusicUrl={customMusicUrl}
      />

      {!isActive && (
        <WelcomeOverlay
          settings={settings}
          onStart={handleStart}
          onThemeChange={handleThemeChange}
        />
      )}

      {isActive && !showPanel && (
        <div style={{
          position: "fixed",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 50,
          background: "rgba(8, 18, 38, 0.6)",
          border: "1px solid rgba(159, 211, 255, 0.2)",
          borderRadius: 20,
          padding: "4px 14px",
          color: "rgba(159, 211, 255, 0.5)",
          fontSize: "0.7rem",
          fontFamily: '"Trebuchet MS", sans-serif',
          letterSpacing: "0.05em",
          pointerEvents: "none",
          backdropFilter: "blur(6px)",
        }}>
          Ctrl + Esc to exit
        </div>
      )}

      {isActive && !showPanel && (
        <button
          onClick={() => setShowPanel(true)}
          style={{
            position: "fixed",
            bottom: 18,
            right: 18,
            zIndex: 50,
            background: "rgba(11, 29, 51, 0.75)",
            border: "2px solid rgba(159, 211, 255, 0.3)",
            borderRadius: 50,
            width: 48,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            cursor: "pointer",
            color: "#9fd3ff",
            backdropFilter: "blur(8px)",
            transition: "opacity 0.2s",
            opacity: 0.6,
          }}
          onMouseOver={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseOut={(e) => (e.currentTarget.style.opacity = "0.6")}
          title="Settings"
        >
          ⚙️
        </button>
      )}

      {isActive && !showPanel && (
        <button
          onClick={() => setIsActive(false)}
          style={{
            position: "fixed",
            bottom: 18,
            left: 18,
            zIndex: 50,
            background: "rgba(11, 29, 51, 0.75)",
            border: "2px solid rgba(159, 211, 255, 0.3)",
            borderRadius: 50,
            width: 48,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            cursor: "pointer",
            color: "#9fd3ff",
            backdropFilter: "blur(8px)",
            transition: "opacity 0.2s",
            opacity: 0.5,
          }}
          onMouseOver={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseOut={(e) => (e.currentTarget.style.opacity = "0.5")}
          title="Back to menu"
        >
          🏠
        </button>
      )}

      {showPanel && (
        <ParentPanel
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onClose={() => setShowPanel(false)}
          customMusicName={customMusicName}
          onMusicUpload={handleMusicUpload}
          onMusicClear={handleMusicClear}
        />
      )}
    </div>
  );
}

export default App;
