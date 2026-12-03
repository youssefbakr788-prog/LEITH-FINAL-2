# OUR LITTLE UNIVERSE ❤️ — For Lola

A mobile-first Arabic/English birthday surprise website with starfield, optional playful PIN, birthday reveal, galaxy navigation, interactive cake, photo book, 5-question quiz, envelope letter, 5 gifts, celebration and downloadable card.

## Quick start
1. Open `index.html` in your browser.
2. The default playful PIN is `0101`. There is also a skip option.
3. Open `content.js` to customize PIN, memory captions, quiz questions and gifts.
4. Add your own photos to `assets/memory-1.jpg` through `assets/memory-5.jpg`. Without images, placeholders are shown intentionally.
5. Edit `index.html` for the long letter text and names.
6. For free hosting, upload all files as-is to a new GitHub repository (do **not** replace your LEITH site), then configure GitHub Pages from the root of `main`.

## Important notes
- The site is functional offline except for its Google Fonts, which have system fallbacks. The background music is generated from WebAudio at user interaction, with no external track.
- The PIN is **not secure authentication**. Anyone with access to the deployed site can view the JavaScript and content. GitHub Pages sites should be regarded as public. Avoid uploading private pictures, secret audio or identifying sensitive info unless you accept public access. Use access-controlled hosting for truly private material.
- The birthday countdown uses `Africa/Cairo` date parts and targets Jan 1. The surprise is accessible ahead of the birthday for testing and preview. The countdown is informational, not a hard lock.
- The user's progress is saved only in localStorage on their device. There is no external database or hidden network transfer.
- Photos, personalized messages and any optional real soundtrack are **not included**. Replace sample content before sharing.
