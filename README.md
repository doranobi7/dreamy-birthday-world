# A Dreamy 3D Birthday World ♡

A standalone, interactive 3D birthday surprise web experience built with **React**, **Vite**, **Three.js / React Three Fiber**, and **Framer Motion**.

## Features

- **Opening Surprise Screen**: Pastel pink & lavender sky with floating clouds, petals, stars, hearts, and an animated 3D teddy bear carrying a gift.
- **Birthday Gift Invitation Password Gate**: Heart-shaped frame, animated 3D teddy bear, numeric keypad (mouse, touch, and keyboard input), error feedback, and unlock animation.
- **9-Scene Cinematic 3D Journey**:
  1. **The Beginning** — Walking through the flower garden with animated butterflies and an orange tabby cat.
  2. **The Castle** — Pastel pink & cream fantasy castle, arched bridge, gazebo, and wishing well.
  3. **The Picnic** — Cozy picnic setup beneath a giant pastel blossom tree.
  4. **The Teddy Surprise** — Cute 3D teddy bear carrying a wrapped birthday gift.
  5. **Floating Islands** — Flying on a pastel pink winged dragon past sky islands and a glowing waterfall.
  6. **The Magical Swing** — Crescent-moon swing swaying over the meadow.
  7. **The Starry Night** — Sky turns deep purple & starry as glowing lanterns float upward.
  8. **The Heart Surprise** — Glowing heart constellation & fireworks in the night sky.
  9. **Final Birthday Message** — Grand customizable birthday message overlay with free **Explore World** & **Replay Journey** modes.
- **Interactive Elements**: Free orbit exploration, clickable gift box, blooming clickable flowers, clickable landmarks, synthesized music box & sound effects toggles, plus a **2D Storybook fallback** for devices without WebGL.

## Customization

Edit one file: `src/config/birthdayConfig.ts`

- `recipientName` — Birthday recipient's name shown in `"HAPPY BIRTHDAY, [NAME]! ♡"`
- `gateWelcomeName` — Name shown on the Castle Welcome Gate
- `birthdayDate` — Date badge shown in the finale
- `passcode` — Numeric/symbol passcode (placeholder default: `"1234"`)
- `devBypass` — Set to `true` (or open `?dev=1`) to skip the password screen during development
- `characters.birthdayGirl` / `characters.giftGiver` — Customize `hairStyle` (`long`, `bob`, `ponytail`, `short`, `curly`), `outfitStyle` (`princess-dress`, `cozy-hoodie`, `cardigan-skirt`, `casual-jeans`), colors, and crown toggle

> **Note:** The passcode gate is a playful frontend surprise gate, not real security. Never store sensitive passwords in a static frontend site.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploying to GitHub Pages

`vite.config.ts` is pre-configured with `base: './'` so all assets resolve cleanly on GitHub Pages.

1. Run `npm run build` to generate the `dist/` folder.
2. Push this standalone repository to GitHub (e.g. a brand new repo).
3. Publish the `dist/` folder via GitHub Actions or `gh-pages`:
   ```bash
   npx gh-pages -d dist
   ```
   Or configure **Settings → Pages → GitHub Actions** to build with `npm run build` and upload `./dist`.
