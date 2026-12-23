# LEITH V8 — SENTINEL
Personal Life Operating System · Arabic / English · desktop and mobile.

## Installation (GitHub Pages)
1. Export a **full backup** using the cloud dialog in your old LEITH site. Save it privately.
2. Unzip this archive. Upload **all root files and directories**, including `assets/` and `vendor/`, to your existing GitHub Pages repository on a new branch first. Do not upload the private body JSON or any user data.
3. Enable Pages: Settings → Pages → Deploy from a branch → select your branch → / (root). Open the published HTTPS address. For testing in another repository, import your backup if needed.
4. On your original same-origin site, the existing storage key is unchanged; data can be reused. A different domain/origin or browser requires backup import or verified cloud download.
5. Update every client to V8 before writing/syncing: older versions can drop the new `sentinel` field. Export backups before syncing. Do not open two incompatible versions on the same origin at once.

## Features
- Original Egyptian-inspired PNG brand logo, metallic falcon core, and photographic glass bottle asset; animated water-fill layer.
- Desktop sidebar, compact one-screen dashboard, mobile bottom navigation plus existing menu. Five original departments remain.
- Daily task list, editable habits with streaks, mood radar, sleep radar and seven-day history, hydration increments and adjustable display goal, reading progress, weekly events, expandable 2027 goal branches, original seven-axis life wheel and spider chart.
- ATLAS: actual Z-Anatomy GLB muscle meshes using bundled Three.js and meshopt decoder. Drag, click muscle names, highlight broad groups, rotate/zoom, uniform-material mode, existing body-composition history, JSON measurement import and approximate fallback. This is an educational anatomy mesh, not a body scan or skin model; device-specific performance varies.
- NOOR prayer tracking, lanterns, Juz Amma and adhkar; RIZQ budget, transactions and envelopes; IDRIS courses, notes, timer, academy curriculum and Google Hub preserved from V7.
- Local typed commands; optional speech recognition only when browser supports it. 12 assistant roles describe the intended workflow, not 12 AI models or autonomous agents. No LLM API/server, external automation or paid AI integration is enabled.
- Plugin controls hide individual landing-page cards without deleting data. Lite mode reduces animation effects.
- Same state key `leith_heritage_v4_state`, backup schema version 4; V8 additions live under `sentinel`. Existing Supabase and Google Hub files/config are retained. Sign-in and cloud operation need internet and existing valid redirect configuration. Cloud was not connected to live user data during development.
- Service worker caches the app shell after a successful HTTPS/localhost visit; GLB is cached after a successful first load. Offline cloud, Google OAuth, speech recognition and remote fonts are not guaranteed. Direct file:// opening is not recommended (ES modules and GLB need HTTP origin).
- No PIN screen by default, as previously requested. This is not a secure vault; public GitHub source is public, local records are in browser storage and cloud access needs its own authentication.

## Licenses
- `assets/muscles.glb` (7,546,876 bytes; SHA256 b2bd504021bc433e0486261fd45ab72d504464cbb5013cefeb03d8a68d281d5c): Z-Anatomy contributors, derived from BodyParts3D © DBCLS, CC BY-SA 4.0. Downloaded unchanged from https://github.com/dev-christianmendes/anatomia_humana_3d/blob/main/frontend/public/models/z-anatomy-muscles.glb . See `assets/muscles-LICENSE.json` for attribution and original pipeline modifications; original source https://github.com/Z-Anatomy/Models-of-human-anatomy ; license https://creativecommons.org/licenses/by-sa/4.0/ . The model and its derivatives remain under that license.
- Three.js r170 and meshoptimizer MIT; license files in `vendor/`. Loader imports were adapted to relative local paths.
- Generated logo, falcon and bottle are original visual assets for this project.

## Privacy
Do not publish personal health measurements, financial data, Google access tokens or service-role/API secrets in the repository. Do not replace your live repository until you have a backup and tested the new branch. The educational anatomy visualization and personal logs are not diagnoses or individualized medical advice.
