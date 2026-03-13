import { useEffect, useRef, useCallback } from "react";
import { Particle, ParticleType, Settings, Theme } from "../types/smash";

interface GameCanvasProps {
  settings: Settings;
  isActive: boolean;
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

function createParticles(x: number, y: number, settings: Settings, count: number): Particle[] {
  const colors = getThemeColors(settings.theme);
  const emojis = getThemeEmojis(settings.theme);
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = settings.reduceMotion ? 1 + Math.random() * 2 : 2 + Math.random() * 5;
    const type = getParticleType(settings.theme, settings.fullEmoji);

    particles.push({
      id: nextId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (settings.reduceMotion ? 1 : 2),
      size: 20 + Math.random() * 40,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: settings.reduceMotion ? 0 : (Math.random() - 0.5) * 0.1,
      type,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      createdAt: performance.now(),
      lifetime: 1500 + Math.random() * 1000,
    });
  }

  return particles;
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  const s = size * 0.5;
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

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  if (p.type === "emoji" && p.emoji) {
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

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "255,255,255";
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

export function GameCanvas({ settings, isActive }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const settingsRef = useRef(settings);
  const isActiveRef = useRef(isActive);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { isActiveRef.current = isActive; }, [isActive]);

  const spawnAt = useCallback((x: number, y: number) => {
    const count = settingsRef.current.perKeyCount * 5;
    const newParticles = createParticles(x, y, settingsRef.current, count);
    particlesRef.current.push(...newParticles);

    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (settingsRef.current.idleDemo) startIdleDemo();
    }, 5000);
  }, []);

  const startIdleDemo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    idleIntervalRef.current = setInterval(() => {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const count = settingsRef.current.perKeyCount * 3;
      particlesRef.current.push(...createParticles(x, y, settingsRef.current, count));
    }, 800);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    handleResize();
    window.addEventListener("resize", handleResize);

    const handleMouseDown = (e: MouseEvent) => {
      if (!isActiveRef.current) return;
      spawnAt(e.clientX, e.clientY);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isActiveRef.current || e.buttons === 0) return;
      spawnAt(e.clientX, e.clientY);
    };

    const handleTouch = (e: TouchEvent) => {
      if (!isActiveRef.current) return;
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        spawnAt(t.clientX, t.clientY);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isActiveRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      spawnAt(x, y);
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchstart", handleTouch, { passive: false });
    canvas.addEventListener("touchmove", handleTouch, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    if (settings.idleDemo) {
      idleTimerRef.current = setTimeout(() => startIdleDemo(), 3000);
    }

    const animate = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current = particlesRef.current.filter((p) => {
        const age = now - p.createdAt;
        const progress = age / p.lifetime;
        if (progress >= 1) return false;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.rotation += p.rotationSpeed;
        p.opacity = 1 - progress;

        drawParticle(ctx, p);
        return true;
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchstart", handleTouch);
      canvas.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (idleIntervalRef.current) clearInterval(idleIntervalRef.current);
    };
  }, [spawnAt, startIdleDemo, settings.idleDemo]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "radial-gradient(ellipse at center, #0b1d3e 0%, #060e1f 100%)",
        cursor: isActive ? "crosshair" : "default",
        touchAction: "none",
        userSelect: "none",
      }}
    />
  );
}
