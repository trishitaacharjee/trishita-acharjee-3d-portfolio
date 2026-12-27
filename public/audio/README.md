# Audio Assets — Trishita Acharjee's 3D Portfolio

Place your **own recorded voice clips** (`.mp3` or `.wav`) and optional ambient audio tracks here.
`useAudioManager.ts` automatically loads them via Howler.js and falls back gracefully (without errors) when any file is not yet added.

## Voice Recordings (Tani's Dialogue)

| File Name (`.mp3` or `.wav`) | Trigger |
|---|---|
| `welcome.mp3` | Opening line 1: *"Hey, stranger! Welcome to my little universe!..."* |
| `intro.mp3` | Opening line 2: *"Oh! I almost forgot. There's someone I'd love you to meet..."* |
| `intro-2.mp3` | Opening line 3: *"She's a technology enthusiast who loves exploring..."* |
| `about.mp3` | About Me island / prompt chip |
| `skills.mp3` | Skills island / prompt chip |
| `projects.mp3` | Projects island / prompt chip |
| `education.mp3` | Education island / prompt chip |
| `experience.mp3` | Career island / prompt chip |
| `contact.mp3` | Contact island / prompt chip |
| `reaction-happy.mp3` | Optional playful reaction when clicking Tani |

## Background Music & Ambient Layers

| File Name (`.mp3` or `.wav`) | Purpose |
|---|---|
| `ambient-bgm.mp3` | Looping dreamy background music (controlled via **Music** slider) |
| `ambient-wind.mp3` | Soft sky/wind environmental bed (loops quietly alongside BGM) |

## Procedural SFX (Built-in)
UI clicks, gentle sparkles, island discovery chimes, and portal activation whooshes are synthesized safely via Web Audio API with zero external downloads — controlled via the **SFX** slider.
