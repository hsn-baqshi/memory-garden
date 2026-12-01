# Princess Poppy's Memory Garden

A gentle memory game for toddlers and preschoolers, starring Princess Poppy and her friends — the duck, the cat, the unicorn, the horse, and the princess.

**Play online:** https://hsn-baqshi.github.io/memory-garden/

## The five memory games

| Game | What the child does | Memory skill |
| --- | --- | --- |
| **Peek-a-Boo Meadow** | Look at the garden friends, then say who is hiding | Recognition and missing-item recall |
| **Castle Windows** | Watch the windows light up, then tap the same pattern | Sequence and pattern memory |
| **Mirror Lake** | See where the treasure appears, then find that water spot | Spatial memory |
| **Lantern Trail** | Watch a line of lantern pictures, then rebuild the order | Ordered recall |
| **Counting Clouds** | Glance at a group of friends, then choose how many | Quantity memory and subitising |

Each game has **8 levels** and each level has **5 short rounds**. Every level changes the number of items, the peek time, or the number of answer choices, so the difficulty grows gently. All 8 levels in a game are open from the start — a child can play any of them in any order. Each replay is freshly arranged, so a child with a strong memory cannot simply memorise last time's answers.

## Why it suits a strong visual memory

The core loop is **show → hide → do something with what you saw**. It never stops at matching two identical cards. The child has to remember a missing friend, a sequence, a place, an order, or a quantity. Every answer is also named aloud, so visual memory is paired with vocabulary rather than left as a silent tap.

## Child-safe by design

- No timers, no losing states, no ads, no accounts, no analytics, no in-app purchases
- Wrong answers are soft: the card wiggles, a kind voice says “Good try! Let’s look again,” and the child retries
- A glowing hint appears after a few seconds of waiting on level 1
- Progress is stored only on the device
- Works fully offline after the first visit

## Collecting

- **3 stars** for every completed level — 120 stars in total
- **10 friend stickers**, one after every 4 completed levels
- Portraits, animals, and sparkles throughout

## Narration and art

All narration is pre-recorded offline with the warm child voice `en-US-AnaNeural`, so the game never depends on a browser text-to-speech voice. Art is original storybook illustration generated for this project: the garden backgrounds, Poppy, the unicorn, the princess, the shell, and the app icon. Animal and object cards were painted to match the same soft gouache style.

## Development

```bash
npm install
npm start          # http://127.0.0.1:8128
npm test           # Playwright: 7 end-to-end tests
npm run build:sw   # rebuild the offline precache after changing files
```

The game is plain HTML, CSS, and JavaScript with no runtime dependencies.

- `www/js/main.js` — all five mini-games, level recipes, progress, and rewards
- `www/js/audio.js` — recorded narration, ducking music, and sound effects
- `www/css/style.css` — tablet layouts and storybook styling
- `tools/generate-audio.py` — regenerate narration with `en-US-AnaNeural`
- `tools/build-sw.js` — regenerate `www/sw.js`
- `tests/game.spec.js` — full-flow tests, layout checks, and offline verification

## Install on an iPad

1. Open the live URL in Safari
2. Tap **Share → Add to Home Screen**
3. Open it from the home screen — it runs full-screen and works without Wi-Fi

## Licence

Original project. Art, narration, and code were created for this game.
