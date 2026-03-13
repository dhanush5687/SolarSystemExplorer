import { useEffect, useRef, useCallback } from "react";
import { Particle, ParticleType, Settings, Theme } from "../types/smash";

interface GameCanvasProps {
  settings: Settings;
  isActive: boolean;
  onExit: () => void;
  customMusicUrl?: string | null;
}

let nextId = 0;

const RAINBOW_COLORS = [
  "#ff3333", "#ff6b00", "#ffcc00", "#33cc33",
  "#3399ff", "#9933ff", "#ff66cc", "#ff9966",
  "#00ffcc", "#66ff66"
];
const SPACE_COLORS = ["#ffffff", "#ffe680", "#a0c8ff", "#ff9966", "#cc99ff", "#80ffff"];
const HEART_COLORS = ["#ff3366", "#ff6688", "#ff99aa", "#ff1155", "#ff66bb", "#ffaacc"];
const UNDERWATER_COLORS = ["#00bfff", "#00e5ff", "#40e0d0", "#7fffd4", "#87ceeb", "#1e90ff", "#00ced1"];

const FISH_EMOJIS = ["🐠", "🐟", "🐡", "🦈", "🐙", "🦑", "🐚", "🦐"];
const SPACE_EMOJIS = ["⭐", "🌟", "💫", "✨", "🌙", "☄️", "🪐", "🌠"];
const HEART_EMOJIS = ["❤️", "💕", "💖", "💗", "💓", "💝", "💞", "🌸"];
const RAINBOW_EMOJIS = ["🌈", "🎉", "🎊", "⭐", "💥", "✨", "🌸", "🦋"];

const FUNCTION_KEY_EMOJIS: Record<string, string> = {
  F1: "🆘", F2: "✏️", F3: "🔍", F4: "🔐", F5: "🔄",
  F6: "🎯", F7: "🎵", F8: "🕹️", F9: "📷", F10: "🔊",
  F11: "🖥️", F12: "🔧"
};

const ARROW_EMOJIS: Record<string, string> = {
  ArrowUp: "⬆️", ArrowDown: "⬇️", ArrowLeft: "⬅️", ArrowRight: "➡️"
};

interface KeyResult {
  text: string;
  isLetter: boolean;
}

function getKeyResult(key: string, code: string): KeyResult | null {
  if (key.length === 1 && key >= "a" && key <= "z") return { text: key.toUpperCase(), isLetter: true };
  if (key.length === 1 && key >= "A" && key <= "Z") return { text: key.toUpperCase(), isLetter: true };
  if (key.length === 1 && key >= "0" && key <= "9") return { text: key, isLetter: true };
  if (FUNCTION_KEY_EMOJIS[key]) return { text: FUNCTION_KEY_EMOJIS[key], isLetter: false };
  if (ARROW_EMOJIS[code]) return { text: ARROW_EMOJIS[code], isLetter: false };
  return null;
}

function getThemeColors(theme: Theme): string[] {
  switch (theme) {
    case "rainbow": return RAINBOW_COLORS;
    case "space": return SPACE_COLORS;
    case "hearts": return HEART_COLORS;
    case "underwater": return UNDERWATER_COLORS;
  }
}

function getThemeEmojis(theme: Theme): string[] {
  switch (theme) {
    case "rainbow": return RAINBOW_EMOJIS;
    case "space": return SPACE_EMOJIS;
    case "hearts": return HEART_EMOJIS;
    case "underwater": return FISH_EMOJIS;
  }
}

function getParticleType(theme: Theme, useEmoji: boolean): ParticleType {
  if (useEmoji) return "emoji";
  switch (theme) {
    case "rainbow": return Math.random() > 0.5 ? "circle" : "spark";
    case "space": return Math.random() > 0.5 ? "star" : "ring";
    case "hearts": return "heart";
    case "underwater": return Math.random() > 0.4 ? "fish" : "bubble";
  }
}

function createParticles(
  x: number, y: number, settings: Settings, count: number,
  overrideText?: string
): Particle[] {
  const colors = getThemeColors(settings.theme);
  const emojis = getThemeEmojis(settings.theme);
  const particles: Particle[] = [];
  const hasOverride = !!overrideText;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = settings.reduceMotion ? 1 + Math.random() * 2 : 2 + Math.random() * 5;
    const type: ParticleType = hasOverride
      ? "emoji"
      : getParticleType(settings.theme, settings.fullEmoji);

    particles.push({
      id: nextId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (settings.reduceMotion ? 1 : 2),
      size: hasOverride ? 36 + Math.random() * 28 : 20 + Math.random() * 40,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      rotation: 0,
      rotationSpeed: settings.reduceMotion ? 0 : (Math.random() - 0.5) * 0.1,
      type,
      emoji: overrideText || emojis[Math.floor(Math.random() * emojis.length)],
      createdAt: performance.now(),
      lifetime: hasOverride ? 2200 + Math.random() * 800 : 1500 + Math.random() * 1000,
    });
  }

  return particles;
}

const LETTER_WAVES: Array<{
  delay: number;
  count: number;
  style: Particle["letterStyle"];
  sizeMin: number;
  sizeMax: number;
  spread: number;
  vy: number;
}> = [
  { delay: 0,   count: 4, style: "tiny",   sizeMin: 18,  sizeMax: 26,  spread: 0.9, vy: -1.4 },
  { delay: 140, count: 3, style: "small",  sizeMin: 38,  sizeMax: 55,  spread: 0.7, vy: -1.8 },
  { delay: 270, count: 2, style: "medium", sizeMin: 68,  sizeMax: 88,  spread: 0.5, vy: -1.2 },
  { delay: 400, count: 2, style: "large",  sizeMin: 100, sizeMax: 128, spread: 0.4, vy: -0.8 },
  { delay: 530, count: 1, style: "huge",   sizeMin: 148, sizeMax: 172, spread: 0.2, vy: -0.5 },
];

function createLetterParticle(
  cx: number, cy: number, W: number, H: number,
  letter: string, colors: string[],
  wave: typeof LETTER_WAVES[0]
): Particle {
  const x = Math.max(30, Math.min(W - 30, cx + (Math.random() - 0.5) * W * wave.spread));
  const y = Math.max(30, Math.min(H - 30, cy + (Math.random() - 0.5) * H * wave.spread));
  const vx = (Math.random() - 0.5) * 1.5;
  const vy = wave.vy + (Math.random() - 0.5) * 0.4;
  return {
    id: nextId++,
    x,
    y,
    vx,
    vy,
    size: wave.sizeMin + Math.random() * (wave.sizeMax - wave.sizeMin),
    color: colors[Math.floor(Math.random() * colors.length)],
    opacity: 1,
    rotation: 0,
    rotationSpeed: 0,
    type: "letter",
    emoji: letter,
    letterStyle: wave.style,
    createdAt: performance.now(),
    lifetime: 8000,
  };
}

/* ── Galaxy background ─────────────────────────────────────────── */

interface GalaxyStar {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  speed: number;
  color: string;
  opacity: number;
  twinklePhase: number;
  twinkleSpeed: number;
  layer: number;
}

const STAR_COLORS = [
  "#ffffff", "#f0f8ff", "#ffe4b5", "#add8e6",
  "#dda0dd", "#b0e0e6", "#ffd700", "#ffb6c1"
];

function seedGalaxyStars(count: number, W: number, H: number): GalaxyStar[] {
  const stars: GalaxyStar[] = [];
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(Math.random() * 3);
    const x = Math.random() * W;
    const y = Math.random() * H;
    stars.push({
      x,
      y,
      baseX: x,
      baseY: y,
      size: layer === 0 ? 0.5 + Math.random() * 0.8
          : layer === 1 ? 0.9 + Math.random() * 1.2
          : 1.4 + Math.random() * 2.0,
      speed: layer === 0 ? 0.06 + Math.random() * 0.04
           : layer === 1 ? 0.14 + Math.random() * 0.06
           : 0.28 + Math.random() * 0.12,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      opacity: 0.3 + Math.random() * 0.7,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.005 + Math.random() * 0.02,
      layer,
    });
  }
  return stars;
}

function drawBackground(ctx: CanvasRenderingContext2D, W: number, H: number, theme: Theme) {
  ctx.clearRect(0, 0, W, H);

  const grad = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);

  if (theme === "space" || theme === "rainbow") {
    grad.addColorStop(0, "#0d0a2a");
    grad.addColorStop(0.5, "#080818");
    grad.addColorStop(1, "#020208");
  } else if (theme === "hearts") {
    grad.addColorStop(0, "#1a0512");
    grad.addColorStop(0.5, "#0d0308");
    grad.addColorStop(1, "#020104");
  } else {
    grad.addColorStop(0, "#020d1a");
    grad.addColorStop(0.5, "#01080e");
    grad.addColorStop(1, "#010306");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

function drawNebulae(ctx: CanvasRenderingContext2D, W: number, H: number, theme: Theme, t: number) {
  const configs =
    theme === "hearts"
      ? [
          { cx: 0.3, cy: 0.4, r: 0.35, c1: "rgba(180,20,80,0.07)", c2: "transparent" },
          { cx: 0.7, cy: 0.6, r: 0.30, c1: "rgba(220,40,100,0.05)", c2: "transparent" },
          { cx: 0.5, cy: 0.2, r: 0.25, c1: "rgba(140,0,60,0.06)", c2: "transparent" },
        ]
      : theme === "underwater"
      ? [
          { cx: 0.25, cy: 0.5, r: 0.40, c1: "rgba(0,120,200,0.07)", c2: "transparent" },
          { cx: 0.75, cy: 0.3, r: 0.35, c1: "rgba(0,200,180,0.05)", c2: "transparent" },
          { cx: 0.5, cy: 0.75, r: 0.30, c1: "rgba(0,80,160,0.06)", c2: "transparent" },
        ]
      : [
          { cx: 0.25, cy: 0.35, r: 0.45, c1: "rgba(80,40,160,0.09)", c2: "transparent" },
          { cx: 0.75, cy: 0.65, r: 0.40, c1: "rgba(20,80,160,0.07)", c2: "transparent" },
          { cx: 0.5, cy: 0.5, r: 0.55, c1: "rgba(40,0,80,0.06)", c2: "transparent" },
        ];

  configs.forEach(({ cx, cy, r, c1, c2 }, i) => {
    const pulse = 1 + Math.sin(t * 0.0003 + i * 1.1) * 0.06;
    const rx = (cx + Math.sin(t * 0.0001 + i) * 0.02) * W;
    const ry = (cy + Math.cos(t * 0.00013 + i) * 0.015) * H;
    const radius = r * Math.max(W, H) * pulse;
    const ng = ctx.createRadialGradient(rx, ry, 0, rx, ry, radius);
    ng.addColorStop(0, c1);
    ng.addColorStop(1, c2);
    ctx.fillStyle = ng;
    ctx.fillRect(0, 0, W, H);
  });
}

function updateAndDrawStars(
  ctx: CanvasRenderingContext2D,
  stars: GalaxyStar[],
  W: number,
  H: number,
  now: number
) {
  for (const s of stars) {
    s.y += s.speed;
    if (s.y > H + 4) {
      s.y = -4;
      s.x = Math.random() * W;
    }

    const twinkle = 0.55 + 0.45 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
    const alpha = s.opacity * twinkle;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.shadowBlur = s.layer === 2 ? 6 : 2;
    ctx.shadowColor = s.color;
    ctx.fill();
    ctx.restore();
  }
}

/* ── Particle drawing ──────────────────────────────────────────── */

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.15);
  ctx.bezierCurveTo(x - s, y + s * 0.7, x, y + s * 1.1, x, y + s * 1.1);
  ctx.bezierCurveTo(x, y + s * 1.1, x + s, y + s * 0.7, x + s, y + s * 0.15);
  ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3);
  ctx.closePath();
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const spikes = 5;
  const outer = size / 2;
  const inner = outer * 0.4;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(x, y - outer);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(x + Math.cos(rot) * outer, y + Math.sin(rot) * outer);
    rot += step;
    ctx.lineTo(x + Math.cos(rot) * inner, y + Math.sin(rot) * inner);
    rot += step;
  }
  ctx.lineTo(x, y - outer);
  ctx.closePath();
}

function hexToRgb(hex: string): string {
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!r) return "255,255,255";
  return `${parseInt(r[1], 16)}, ${parseInt(r[2], 16)}, ${parseInt(r[3], 16)}`;
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  if (p.type === "letter" && p.emoji) {
    const sz = p.size;
    const style = p.letterStyle ?? "medium";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (style === "tiny") {
      ctx.font = `400 ${sz}px "Trebuchet MS", sans-serif`;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 4;
      ctx.shadowColor = p.color;
      ctx.fillText(p.emoji.toLowerCase(), 0, 0);
    } else if (style === "small") {
      ctx.font = `700 ${sz}px "Trebuchet MS", sans-serif`;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fillText(p.emoji, 0, 0);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = sz * 0.05;
      ctx.strokeText(p.emoji, 0, 0);
    } else if (style === "medium") {
      ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
      ctx.shadowBlur = sz * 0.3;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.fillText(p.emoji, 0, 0);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = sz * 0.04;
      ctx.strokeText(p.emoji, 0, 0);
    } else if (style === "large") {
      ctx.font = `900 italic ${sz}px "Trebuchet MS", sans-serif`;
      ctx.shadowBlur = sz * 0.5;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.fillText(p.emoji, 0, 0);
      ctx.shadowBlur = sz * 0.8;
      ctx.shadowColor = "white";
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = sz * 0.06;
      ctx.strokeText(p.emoji, 0, 0);
    } else if (style === "huge") {
      ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
      ctx.shadowBlur = sz * 0.8;
      ctx.shadowColor = p.color;
      ctx.fillStyle = "rgba(255,255,255,0)";
      ctx.fillText(p.emoji, 0, 0);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = sz * 0.08;
      ctx.strokeText(p.emoji, 0, 0);
      ctx.shadowBlur = sz;
      ctx.shadowColor = p.color;
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = sz * 0.03;
      ctx.strokeText(p.emoji, 0, 0);
    }
    ctx.shadowBlur = 0;
  } else if (p.type === "emoji" && p.emoji) {
    ctx.font = `${p.size}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.emoji, 0, 0);
  } else if (p.type === "circle") {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (p.type === "star") {
    drawStar(ctx, 0, 0, p.size);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (p.type === "heart") {
    drawHeart(ctx, 0, 0, p.size);
    ctx.fillStyle = p.color;
    ctx.fill();
  } else if (p.type === "fish") {
    ctx.font = `${p.size}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.emoji || "🐠", 0, 0);
  } else if (p.type === "bubble") {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = `rgba(${hexToRgb(p.color)}, 0.15)`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-p.size * 0.15, -p.size * 0.15, p.size * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fill();
  } else if (p.type === "ring") {
    ctx.beginPath();
    ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (p.type === "spark") {
    ctx.beginPath();
    ctx.moveTo(0, -p.size / 2);
    ctx.lineTo(p.size * 0.15, -p.size * 0.15);
    ctx.lineTo(p.size / 2, 0);
    ctx.lineTo(p.size * 0.15, p.size * 0.15);
    ctx.lineTo(0, p.size / 2);
    ctx.lineTo(-p.size * 0.15, p.size * 0.15);
    ctx.lineTo(-p.size / 2, 0);
    ctx.lineTo(-p.size * 0.15, -p.size * 0.15);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
  }

  ctx.restore();
}

/* ── Main component ────────────────────────────────────────────── */

export function GameCanvas({ settings, isActive, onExit, customMusicUrl }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<GalaxyStar[]>([]);
  const rafRef = useRef<number>(0);
  const settingsRef = useRef(settings);
  const isActiveRef = useRef(isActive);
  const onExitRef = useRef(onExit);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMouseSpawnRef = useRef(0);
  const waveTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const musicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { isActiveRef.current = isActive; }, [isActive]);
  useEffect(() => { onExitRef.current = onExit; }, [onExit]);

  useEffect(() => {
    const src = customMusicUrl ?? "/sounds/background.mp3";
    const old = musicRef.current;
    const wasPlaying = old ? !old.paused : false;
    if (old) { old.pause(); old.src = ""; }

    const music = new Audio(src);
    music.loop = true;
    music.volume = 0.35;
    music.muted = settings.muted;
    musicRef.current = music;

    if (isActive && wasPlaying) music.play().catch(() => {});
    return () => { music.pause(); music.src = ""; };
  }, [customMusicUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!musicRef.current) return;
    if (isActive && !settings.muted) {
      musicRef.current.muted = false;
      musicRef.current.play().catch(() => {});
    } else if (!isActive) {
      musicRef.current.pause();
      musicRef.current.currentTime = 0;
    } else {
      musicRef.current.muted = true;
    }
  }, [isActive, settings.muted]);

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (idleIntervalRef.current) { clearInterval(idleIntervalRef.current); idleIntervalRef.current = null; }
    idleTimerRef.current = setTimeout(() => {
      if (settingsRef.current.idleDemo) startIdleDemo();
    }, 5000);
  }, []);

  const spawnAt = useCallback((x: number, y: number, overrideText?: string) => {
    const count = overrideText
      ? settingsRef.current.perKeyCount * 4
      : settingsRef.current.perKeyCount * 5;
    particlesRef.current.push(...createParticles(x, y, settingsRef.current, count, overrideText));
    resetIdleTimer();
  }, [resetIdleTimer]);

  const spawnLetterWaves = useCallback((letter: string) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const W = cvs.width;
    const H = cvs.height;
    const colors = getThemeColors(settingsRef.current.theme);
    const cx = W / 2 + (Math.random() - 0.5) * W * 0.3;
    const cy = H / 2 + (Math.random() - 0.5) * H * 0.3;

    waveTimersRef.current.forEach(t => clearTimeout(t));
    waveTimersRef.current = [];

    LETTER_WAVES.forEach((wave) => {
      const t = setTimeout(() => {
        for (let i = 0; i < wave.count; i++) {
          particlesRef.current.push(
            createLetterParticle(cx, cy, W, H, letter, colors, wave)
          );
        }
      }, wave.delay);
      waveTimersRef.current.push(t);
    });

    resetIdleTimer();
  }, [resetIdleTimer]);

  const startIdleDemo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    idleIntervalRef.current = setInterval(() => {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      particlesRef.current.push(...createParticles(x, y, settingsRef.current, settingsRef.current.perKeyCount * 3));
    }, 800);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const initCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      starsRef.current = seedGalaxyStars(320, canvas.width, canvas.height);
    };
    initCanvas();
    window.addEventListener("resize", initCanvas);

    const onMouseDown = (e: MouseEvent) => {
      if (!isActiveRef.current) return;
      spawnAt(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isActiveRef.current) return;
      const now = performance.now();
      if (now - lastMouseSpawnRef.current < 80) return;
      lastMouseSpawnRef.current = now;
      spawnAt(e.clientX, e.clientY);
    };

    const onTouch = (e: TouchEvent) => {
      if (!isActiveRef.current) return;
      e.preventDefault();
      Array.from(e.changedTouches).forEach(t => spawnAt(t.clientX, t.clientY));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isActiveRef.current) return;

      if (e.ctrlKey && e.key === "Escape") {
        onExitRef.current();
        return;
      }

      const cvs = canvasRef.current;
      if (!cvs) return;
      const result = getKeyResult(e.key, e.code);

      if (result?.isLetter) {
        spawnLetterWaves(result.text);
      } else if (result) {
        const x = Math.random() * cvs.width;
        const y = Math.random() * cvs.height;
        spawnAt(x, y, result.text);
      } else {
        const x = Math.random() * cvs.width;
        const y = Math.random() * cvs.height;
        spawnAt(x, y);
      }
    };

    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("touchstart", onTouch, { passive: false });
    canvas.addEventListener("touchmove", onTouch, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    if (settings.idleDemo) idleTimerRef.current = setTimeout(() => startIdleDemo(), 3000);

    const animate = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const theme = settingsRef.current.theme;

      drawBackground(ctx, W, H, theme);
      drawNebulae(ctx, W, H, theme, now);
      updateAndDrawStars(ctx, starsRef.current, W, H, now);

      particlesRef.current = particlesRef.current.filter((p) => {
        const progress = (now - p.createdAt) / p.lifetime;
        if (progress >= 1) return false;
        p.x += p.vx;
        p.y += p.vy;
        if (p.type === "letter") {
          p.vy *= 0.995;
        } else {
          p.vy += 0.05;
        }
        p.rotation += p.rotationSpeed;
        const fadeStart = 0.65;
        p.opacity = progress < fadeStart ? 1 : 1 - (progress - fadeStart) / (1 - fadeStart);
        drawParticle(ctx, p);
        return true;
      });

      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("touchstart", onTouch);
      canvas.removeEventListener("touchmove", onTouch);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", initCanvas);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
      waveTimersRef.current.forEach(t => clearTimeout(t));
    };
  }, [spawnAt, spawnLetterWaves, startIdleDemo, settings.idleDemo]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        cursor: isActive ? "crosshair" : "default",
        touchAction: "none",
        userSelect: "none",
      }}
    />
  );
}
