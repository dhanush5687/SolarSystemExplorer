# Tiny Fingers — Baby Smash Toy

## Overview

A clone of tinyfingers.net — a colorful, fullscreen baby/toddler smash toy built as a web application. Babies and young children can tap, click, or press any key to generate colorful animated shapes and particles. Parents can customize the experience through a settings panel.

---

## User Preferences

Preferred communication style: Simple, everyday language.

---

## System Architecture

### Frontend Architecture

- **Framework:** React (with TypeScript), bootstrapped via Vite
- **Rendering:** HTML5 Canvas API via `useRef` + `requestAnimationFrame` (no Three.js used in main app)
- **Component Structure:**
  - `App.tsx` — Root component managing game state, active/inactive modes, settings panel
  - `GameCanvas.tsx` — Canvas-based particle engine; handles mouse, touch, and keyboard input; animates particles per frame
  - `WelcomeOverlay.tsx` — Initial welcome screen with theme picker and Start button
  - `ParentPanel.tsx` — Settings panel for adults (theme, particles per tap, idle demo, motion, emoji mode, fullscreen)
  - `types/smash.ts` — TypeScript types for Particle, Theme, Settings, ParticleType
- **UI:** Inline styles (no Tailwind for core game UI), navy dark blue palette, emoji icons, responsive
- **State Management:** Local React `useState` in App.tsx (no Zustand needed)
- **Routing:** None (single page)

### Themes

| Theme | Particle Types | Colors |
|---|---|---|
| Rainbow | Circles, sparks | Bright multi-color |
| Space | Stars, rings | Blues, whites, purples |
| Hearts | Heart shapes | Pinks and reds |
| Ocean | Fish emojis, bubbles | Teals and blues |

### Features

- Touch, mouse click/drag, and keyboard interactions all spawn particles
- Idle demo mode: auto-plays after 5 seconds of no interaction
- Reduce motion: limits velocity for accessibility
- Full emoji mode: replaces custom shapes with emojis
- Per-tap count slider (1–5 objects per interaction)
- Fullscreen toggle
- Settings cog button visible during play
- Home button to return to welcome screen

### Backend Architecture

- **Server:** Express.js running via `tsx` (TypeScript execution)
- **Structure:** Minimal scaffolding — `server/index.ts` sets up middleware and logging; `server/routes.ts` is empty
- **Vite Integration:** In development, Vite runs in middleware mode inside the Express server for HMR. In production, built static files are served from `dist/public`

### Data Layer

- **ORM:** Drizzle ORM configured for PostgreSQL (not actively used)
- **Schema:** `shared/schema.ts` — users table only (scaffolding)
- **Note:** The baby toy feature is entirely client-side with no database usage

### Path Aliases

- `@/*` maps to `client/src/*`
- `@shared/*` maps to `shared/*`

### Build & Dev

- **Dev:** `tsx server/index.ts` runs the Express + Vite middleware stack
- **Build:** Vite builds frontend to `dist/public`; esbuild bundles server to `dist/index.js`

---

## External Dependencies

| Dependency | Purpose |
|---|---|
| `react` / `react-dom` | UI framework |
| `@fontsource/inter` | Self-hosted font |
| `express` | Node.js HTTP server |
| `vite` / `@vitejs/plugin-react` | Frontend build tool |
| `typescript` | Type safety |
| `tailwindcss` | Available but not used in core game UI |
