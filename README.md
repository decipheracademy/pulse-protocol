# Pulse Protocol — Operation Recovery (v2)

All 9 issues from testing are addressed in this build.

## Deploy free on GitHub Pages
1. Create a new GitHub repo (public).
2. Upload everything in this folder, keeping the structure (`index.html`, `verify.html`, `data.js`, `audio.js`, `fx.js`, `game.js`, `assets/images/`, `assets/audio/`).
3. Settings → Pages → Source: "Deploy from a branch" → `main` → `/ (root)`.
4. Live at `https://<your-username>.github.io/<repo-name>/`.

## Test locally first
```
cd pulse-protocol
python3 -m http.server 8000
```
Visit `http://localhost:8000`.

## What changed since v1

1. **Responsive header** — score, combo bar, and timer now use fluid sizing (`clamp()`), so nothing clips on narrow phone screens. Combo label text hides under 380px width, keeping just the bar and multiplier visible.
2. **Grade select is now 12 individual buttons** (Grade 1 through Grade 12), not 6 paired "Band" cards — matches the reference `index.html` pattern. Each grade still maps internally to the band that defines its puzzle content/difficulty.
3. **Cipher decoy symbols now show plausible letters**, not "?" — a decoy and a real key symbol are visually indistinguishable, so students can't identify decoys just by looking for the question mark.
4. **Agent registration screen added** before grade select — captures name and session code, both required to continue. This also feeds the verify code (see below).
5. **Richer visuals** — ambient particle field (`fx.js`) runs behind every screen, band-card and button interactions have glow/press feedback, zone transitions and countdown have motion. Respects `prefers-reduced-motion`.
6. **No avatars anywhere** — icons only, confirmed across every screen.
7. **Background music swapped** — `bgmusic.mp3` (your file) now plays as the looping background track via a real `<audio>` element; all sound *effects* remain procedural (Web Audio API, no extra files).
8. **Session code field** added to the new registration screen, required alongside name.
9. **Verify code system (Option B, no backend)**:
   - Every result card shows AGENT / GRADE / SESSION / TIME and a `VERIFY: XXX-XXX` code.
   - The code is a deterministic hash of session code + name + grade + score + time — same inputs always produce the same code, so an edited screenshot won't recompute to match.
   - **`verify.html`** is the facilitator-side checker: open it, type in exactly what's on the student's card, click Generate, then type the code shown on their card to compare. Match = legitimate, no match = likely edited.
   - Run it the same way as the main game (`http://localhost:8000/verify.html`) or open the file directly — it needs no images/audio, so it works standalone.

## Still first-pass / worth a closer look before full launch
- Zone 2 hit-zone coordinates are estimated, not pixel-calibrated — nudge the `box` values in `data.js` if any tap zone feels off during a real playtest.
- Verify code is a tamper-*friction* layer, not cryptographic proof — it stops someone editing a score in a screenshot, but can't detect a fabricated run played under a fake name. Flagged clearly to you earlier; noting it here too so it isn't forgotten at launch.
- Haven't tested tap accuracy or `bgmusic.mp3` autoplay behavior on a real phone yet — mobile browsers can be strict about audio autoplay before a user gesture, so confirm the music actually starts after the "Start Mission" tap on-device.
