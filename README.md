# Trishita Acharjee — Interactive 3D Portfolio (Phase 1)

A dreamy, open-source 3D portfolio built with **React**, **Vite**, **Tailwind CSS**, **Three.js**, **@react-three/fiber**, **@react-three/drei**, **GSAP**, **Howler.js**, and **Zustand**.

## Phase 1 Features
- **Loading Screen → Welcome Overlay** with **Enter My World** (unlocks Web Audio API).
- **Minimal HUD** with recruiter quick-jump navigation drawer (`About`, `Skills`, `Projects`, `Education`, `Career`, `Contact`) and mute/volume controls.
- **Welcome Island (`World.jsx`)**: Pastel lavender/sky-blue shader sky dome, soft fog, directional shadows, glowing flowers, stylized trees, floating sparkles, and a shimmering central portal.
- **Tani (`Tani.jsx`)**: Procedural translucent white ghost-robot with blinking glowing blue eyes and a star pendant, idle bob, GSAP spin-hop on click, proximity approach, and interactive dialogue box.
- **Controls**: Smooth third-person orbit/follow camera with `WASD` / `Arrow` movement, mouse drag/zoom, and mobile touch controls.
- **Voice Line Ready**: Drop local `.mp3`/`.wav` files into `public/audio/` (see `public/audio/README.md`) for Howler.js playback with graceful fallback.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
