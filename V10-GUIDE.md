# LEITH V10 — LEGACY

## Upgrade from V9 / V9.1
1. Export a backup from the currently deployed site first. Keep backup JSON private; never upload it to the public repository.
2. Extract this archive. Upload the **contents** into the root of the existing GitHub Pages repository. Preserve the assets/ and vendor/ directories. Do not delete old files or change the Pages URL.
3. Commit and wait for Pages deployment. Refresh the site; the header should show LEGACY · V10.
4. Verify the local data and try a new daily mission. Use existing Cloud Sync to check the connection, then test from the other device. Do not overwrite a newer cloud backup with stale data.
5. If the existing site used a different domain or browser, localStorage does not transfer automatically. Restore a private backup only after checking existing data.

## Features
Daily Mission XP (100 maximum per date), eight rank badges, retrospective calendar, streaks and personal records, daily reflections, walking log and goal, bedtime/wake time and self-rated sleep quality, historical measurement/workout records, old site departments and Academy. Personal activities are not a measure of worth. Worship is not awarded points. A correction to a previous checkmark recalculates that day's XP.

The existing same-origin state key and version are preserved; new records are nested in sentinel.legacy and included in the existing app/cloud backup payload. Cloud sync is unchanged; end-to-end authenticated two-device sync was not tested.
The human 3D body mesh is no longer loaded. The existing ATLAS water bottle is an image with animated water overlay (not a rotatable 3D model). Exercise selections are examples; no complete new photo library is included. Step data is entered manually. The visual design is a functional interpretation of the concept artwork, not a pixel-exact replica.
