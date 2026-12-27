# Trishita Acharjee — Dreamy 3D Floating Portfolio

An interactive, zero-cost, open-source 3D portfolio world guided by **Tani**, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Three.js**, **@react-three/fiber**, **@react-three/drei**, **GSAP**, **Howler.js**, and **Zustand**.

## Features (Phases 1–9 Complete)
- **7 Connected Floating Islands**: Welcome, About Me, Skills (interactive 3D orbs), Projects (interactive 3D monolith cards + detail modals), Education (`B.Tech` & `M.Tech`), Career (`Caze Labs` & `Majestic Computational Solution`), and Contact — linked by glowing arched bridges, drifting clouds, waterfalls, and atmospheric sparkles.
- **3D Assistant "Tani"**: Translucent white ghost-robot with glowing blue eyes, lavender accessories, star pendant, and **11 animation states** (`idle`, `blink`, `wave`, `happy`, `curiousTilt`, `thinking`, `excitedSpin`, `speaking`, `following`, `sleeping`, `react`), autonomous roaming, and guiding behavior.
- **Opening Dialogue & Prompt Chips**: 3-part introductory sequence with Continue / Skip / Repeat / Explore controls plus 6 interactive prompt chips driven by `src/data/dialogueData.ts`.
- **Modular Audio (`useAudioManager.ts`)**: Howler.js voice slots, looping ambient BGM/wind beds, built-in synthesized Web Audio UI/portal SFX, separate Music / SFX / Voice sliders, mute toggle, and graceful fallback when recordings aren't added yet. See `public/audio/README.md`.
- **Performance, Accessibility & Security**: High/Low graphics quality mode, `prefers-reduced-motion`, Pause/Resume, WebGL Error Boundary fallback, mobile touch joystick, input sanitization, honeypot spam protection, and `rel="noopener noreferrer"` on external links.
- **Zero-Cost Cloudflare Pages Ready**: Includes `wrangler.toml` and `public/_redirects`.

## Development

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## Editing Your Content
- Update profile details, links, dates, projects, education, and experience inside `src/data/portfolioData.ts`.
- Update Tani's dialogue and prompt chips inside `src/data/dialogueData.ts`.
- Drop recorded `.mp3`/`.wav` voice lines into `public/audio/`.
