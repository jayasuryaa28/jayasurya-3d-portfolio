# JAYASURYA.EXE — 3D Retro RPG Portfolio

An interactive **Minecraft × Super Mario** inspired 3D side-scroller portfolio built with **Three.js**, **TypeScript**, and **Vite**.

**Live Site (GitHub Pages):** https://jayasuryaa28.github.io/jayasurya-3d-portfolio/

---

## Features

- **3D WebGL World (`Three.js`):**
  - Custom 3D voxel Mario-style hero with articulated walking, squash-and-stretch jump physics, landing dust, and outfit color shifts per level.
  - Minecraft-style stepped voxel hills, 2-tier trees, drifting clouds, flying birds, paved road with dashed stripes, Puducherry coastal lighthouse, green Warp Pipes, and a Level 8 Brick Victory Castle + Goal Flagpole.
  - Real-time `PCFSoftShadowMap` shadows and a dynamic hero `PointLight`.
- **Interactive Block-Smashing Mini-Game:**
  - Jump underneath (`Space` / `↑`) or click directly on floating **Brick Blocks** to shatter them into 3D debris fragments.
  - Hit **`?` Mystery Blocks** to bounce them, pop out spinning 3D Gold Coins, and increment the `COINS` counter.
- **9 Scroll-Driven Levels:**
  - **Level 00 · Hero:** Puducherry 3D World & live IST clock.
  - **Level 01–04 · Journey:** Roots & Leadership (SIH Quantum Coders, Science Club President, HDFD), B.Tech CSE (RGCET), AI & 3D Lab, and Boss Stage.
  - **Level 05 · Arcade Street (10 Projects & Innovations):** Filterable grid & detail modal for *Curly Call AI*, *Cinegen AI*, *Curly Cuisine*, *Payanam*, *Worigen*, *Yāl Isai*, *Flynet*, *DevDoctor AI*, *Magical Portfolio*, and *The Last Tree*.
  - **Level 06 · QSIL Research:** *Quantum Spacetime Interlock Law* inverse-design pipeline & DOI (`10.5281/zenodo.22996262`).
  - **Level 07 · Trophy Room:** 7 Certifications & Leadership milestones + 5 Services.
  - **Level 08 · Player 2 · Press Start:** Interactive quest selector & contact links.
- **Retro HUD & Audio:**
  - 8-bit Web Audio API sound synthesizer (`SND: ON/OFF`), CRT scanlines toggle (`CRT: ON/OFF`), collectible 3D skill coins (`INVENTORY`), and level quick-jump bar (`0–8`).

---

## Controls

| Input | Action |
| :--- | :--- |
| **Scroll / Mouse Wheel** | Move forward & backward through levels |
| **`←` `→` or `A` `D`** | Walk left / right |
| **`Space` / `↑` / `W`** | Jump & smash blocks from below |
| **Click Block / Canvas** | Smash floating block or jump |

---

## Tech Stack

- **3D Engine:** Three.js (`three`, `@types/three`)
- **Language:** TypeScript (strict mode)
- **Bundler:** Vite
- **Audio:** Web Audio API (procedural 8-bit SFX)
- **Deployment:** GitHub Actions → GitHub Pages

---

## Local Development

```bash
npm install
npm run dev
```

To type-check and create a production build:

```bash
npm run build
```

---

## Connect

- **Email:** jayasurya28806@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/jayasurya-m-a88401306/
- **Portfolio:** https://jayasuryaa28.github.io/magicalportfolio/
- **QSIL Research DOI:** https://doi.org/10.5281/zenodo.22996262
