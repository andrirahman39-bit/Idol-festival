# JKT48 Rhythm Dream — prototype 0.1

A fan-made, Holodream-inspired five-lane rhythm-game starter. This prototype uses an original synthesized practice sound and placeholder character art. It is not an official JKT48 product.

## What's included
- Responsive mobile-first menu
- Five-lane tap gameplay (touch) and A/S/D/F/G keyboard controls
- Basic score, combo, accuracy, and results
- Original synthesized hit sounds
- Capacitor configuration for a later Android APK build

## Test locally
Requires Node.js:
```bash
npm install
npm run start
```
The Vite project root is `www/`; the production build is written to `dist/` for Capacitor.
Open the local address shown by Vite.

## Android packaging
A native Android build normally needs Android SDK/Gradle. The easiest phone-only path is to use a cloud build workflow after the web prototype is working. We will add and test that workflow in a later step.

## JKT48 assets
Use member names, photos, voices, logos, and likenesses only when you have permission. Replace the placeholder card after obtaining authorized assets. Use music you own or are licensed to use.

## Next milestones
1. Add a real beatmap editor and accurate timing.
2. Add song selection and licensed audio.
3. Add character cards and collection screens.
4. Add Capacitor Android packaging and cloud APK build.
