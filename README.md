# LEITH HERITAGE V4 — Egyptian Legacy

**Static GitHub Pages project.** Mobile-first RTL Arabic dashboard, with 4K-friendly desktop layout.

## Ready to deploy
1. Create a **new** GitHub repository (for example `LEITH-HERITAGE-V4`).
2. Upload **all files and the `assets` folder**, with `index.html` in the repository root.
3. Open Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save.
4. Site URL: `https://YOUR_USERNAME.github.io/LEITH-HERITAGE-V4/` (after Pages is enabled).
5. Open with code **lyf**. Note: this is a client-side convenience lock, **not** robust security on public GitHub Pages.

## Main pages
- **LEITH**: CEO dashboard, tasks, goals, focus minutes, life radar, 90-day Atlas heatmap, weekly review, short Quran verse and hadith.
- **NOOR**: five prayers, adhkar, tracking all 37 Juz Amma surahs.
- **RIZQ**: EGP transactions, monthly budget, 3 money envelopes, projects.
- **IDRIS**: courses, Pomodoro, notes, 200-lesson biomed academy.
- **ATLAS**: weight/water/sleep/walking, 7 habits, calendar, army-endurance routine, optional PPL+Arnold guide.

## Safety and data
- New storage namespaces: `leith_heritage_v4_state` and `leith_biomed_academy_v4`. Existing LEITH / Clean V1 / BIOMED V1 storage remains untouched. Older data can be brought in only via explicit import if compatible.
- Export a JSON backup often; the import feature **replaces current V4 site data** only after confirmation.
- Optional Supabase cloud sync uses a NEW `leith_cloud_state_v4` table on the connected LEITH-CORPORATION project. It is independent from V3 and uses user-scoped RLS. The V4 table was created and verified on 5 December 2026. The publishable client key is public; sign-in is still required, and cloud sync is opt-in.
- A static website hosted publicly is not a secure private vault. For strong privacy use authenticated backend / private hosting.
- The robots noindex tag discourages indexing, but does not guarantee invisibility.
- The header fonts use Google Fonts and the optional cloud client uses a CDN; offline usage might fallback to system fonts and cloud sync won't work.

## Files
- `index.html` — application shell
- `style.css` — complete 4K / desktop / mobile theme
- `app.js` — life modules and local app state
- `heritage.js` — life radar / heatmap / review
- `cloud.js` — opt-in Supabase client
- `biomed-academy.html` — 200-lesson curriculum
- `google.html` — Google Hub
- `assets/leith-mark.svg` — vector brandmark
- `assets/leith-mark.png` — high-resolution brand preview

## Visual design
- Branding fuses Egyptian lotus + pyramid/Benben silhouette + eight-point Islamic ornamentation.
- Steel / lapis blue / silver / black. No old large L orbit on the home hero.
- Full support for desktop 1920, 4K, tablet, Android/iPhone widths.

## Obsidian V6
Retains V4 storage key and existing cloud/Google files. Adds bodyComposition to the existing appState, spider chart and prayer lanterns. Import private body JSON via ATLAS > Body Composition > Import JSON, then Save. Do not publish the private JSON. Older V4 clients can discard the new field when saving, so update both devices before syncing. Export local and cloud backups first. Live cloud and browser tests are not verified. PIN is only a local UI lock.

## V7 — Realism prototype
New realism.js/css layer preserves the V6 files and storage key. Canvas avatar uses procedural ellipsoids projected from 3D coordinates; it is not a clinical anatomical mesh or photorealistic body scan. Glass water and three savings jars use CSS shading. Import the private JSON through ATLAS > file import; never upload private measurements to a public repository. Existing cloud code is unchanged and not live-tested. Browser navigation was blocked in the test environment; JavaScript syntax checks only. NOOR tree, Sleep Radar, IDRIS and Life Wheel retain their earlier implementations. No new external dependencies. Back up existing data before replacing files.
