export type Theme = "rainbow" | "space" | "hearts" | "underwater";

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  type: ParticleType;
  emoji?: string;
  createdAt: number;
  lifetime: number;
}

export type ParticleType =
  | "circle"
  | "star"
  | "heart"
  | "fish"
  | "bubble"
  | "emoji"
  | "ring"
  | "spark"
  | "letter";

export interface Settings {
  theme: Theme;
  perKeyCount: number;
  idleDemo: boolean;
  reduceMotion: boolean;
  fullEmoji: boolean;
}
