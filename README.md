<p align="center">
  <img src="public/images/readme-header.jpg" alt="SONU CHOWMIN DUKAN — Desi Taste. Legendary Flavour." width="100%" />
</p>

# SONU-CHOWMIN-DUKAN-Cinematic-3D-Restaurant-Experience

**SONU CHOWMIN DUKAN** — *"Desi Taste. Legendary Flavour."*  
A production-ready, cinematic scroll-based 3D restaurant experience built with **Next.js App Router**, **React Three Fiber**, **Three.js**, **GLSL shaders**, **GSAP ScrollTrigger**, **Lenis**, **Zustand**, and **WhatsApp Direct Ordering**.

> **Visual Gallery & Documentation Wiki:** [Browse the 20-Image Project Wiki](https://github.com/Ranjeet7680/SONU-CHOWMIN-DUKAN-Cinematic-3D-Restaurant-Experience/wiki)

---

## Business Details

- **Restaurant:** SONU CHOWMIN DUKAN
- **Opening Hours:** 4:00 PM – 10:00 PM (`Asia/Kolkata`)
- **Phone / WhatsApp:** +91 90602 71631
- **Address:** Near PC28+28M, Dhanbad - Sindri Rd, Digwadih, Jorapokhar, Jharkhand 828110 (G/F Nanak Niwas, Near SBI Digwadih 10 No.)

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, GSAP + ScrollTrigger, Lenis Smooth Scroll, Lucide React
- **3D & Shaders:** Three.js, React Three Fiber, React Three Drei, Custom GLSL shaders (steam, glossy sauce splash, wok flames), Procedural Binary `.glb` models (`public/models/*.glb`) + Blender 4.x Python generator scripts (`scripts/blender/`)
- **State & Ordering:** Zustand (`localStorage` cart persistence), React Hook Form, Zod validation, dynamic WhatsApp ordering (`https://wa.me/919060271631`)

---

## Exact 12-Item Menu

| Category | Dish | Portions & Price |
|---|---|---|
| Chowmin | Veg Chowmin | Half ₹25 • Full ₹50 |
| Chowmin | Egg Chowmin | Half ₹30 • Full ₹60 |
| Chowmin | Chicken Chowmin | Half ₹50 • Full ₹100 |
| Special Chowmin | Special Veg Chowmin | ₹50 |
| Special Chowmin | Special Non-Veg Chowmin | ₹70 |
| Rolls | Veg Roll | ₹20 |
| Rolls | Egg Roll | ₹25 |
| Rolls | Lachha Egg Roll | ₹30 |
| Rolls | Chicken Egg Roll | ₹50 |
| Rolls | Lachha Egg Roll ₹60 | ₹60 |
| Starters | Chicken Chilli | Half ₹50 • Full ₹90 |
| Starters | Manchurian | Half ₹40 • Full ₹80 |

---

## Getting Started

```bash
npm install
npm run dev
```

### Verification & Production Build

```bash
node scripts/verify-assets.mjs
node scripts/test-logic.mts
node scripts/test-ai.mts
npm run typecheck
npm run build
npm run start
```

---

## Sonu AI Assistant & Backend Setup

Sonu AI ships with a transparent **Demo Mode (Local Engine)** grounded in `src/data/menu.ts` when `AI_API_KEY` is unset, and supports live OpenAI-compatible text + Realtime WebRTC sessions when server credentials are provided:

1. Copy `.env.example` to `.env.local` and configure `AI_PROVIDER`, `AI_API_KEY`, `AI_TEXT_MODEL`, `AI_REALTIME_MODEL`, and `AI_VOICE`.
2. Never expose `AI_API_KEY` to client components; `/api/ai/chat` and `/api/ai/realtime-session` enforce server-side execution, rate limiting, and Zod validation.
3. Optional PostgreSQL schema for persistent AI conversation & preferences is available at `db/schema.sql`.

### Regenerating 3D `.glb` Models

```bash
# Node.js procedural binary GLB generator (no Blender required)
npm run generate:models

# Optional Blender 4.x headless export
blender --background --python scripts/blender/generate_all_assets.py -- --out public/models
```

---

## Asset Attribution & Notes

- **3D Models (`public/models/*.glb`):** Original procedural multi-mesh glTF 2.0 binary models generated via `scripts/optimization/generate-glb-models.mjs` (matching `scripts/blender/generate_all_assets.py`), keeping file sizes between 92 KB and 550 KB for fast mobile loading.
- **Photography & Emblem (`public/images/*.jpg`, `public/logo/sonu-emblem.jpg`):** Bespoke dark-studio visuals generated for Sonu Chowmin Dukan (`lachha-egg-roll-60.jpg` shares the Lachha Egg Roll studio image pending owner confirmation of the exact ₹60 variant).
- **Credits:** © 2026 Sonu Chowmin Dukan. All Rights Reserved. Designed & Developed by Ranjeet Kumar.
