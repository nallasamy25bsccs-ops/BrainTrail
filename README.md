# BrainTrail

Logic puzzles for ages 8–15 — mobile-first, accessible, offline-ready, with **no ads, no chat, nickname only, and no personal data**.

## Features
- **4 Puzzle Types**: Sudoku (4×4, 6×6, 9×9), Number & Shape Patterns, 30 Original Riddles, and Solvable Mazes
- **Difficulty Path**: 10 levels per puzzle type, starting level adapted by age band (8–10, 11–12, 13–15)
- **3-Step Strategy Hints**: Strategy name, where to look, and a worked example (never reveals the answer)
- **Scoring & Badges**: 1–3 stars with gentle messages and achievement badges
- **Daily Trail & Strategy Journal**: 3 daily mixed puzzles with a kind streak (allows 1 missed day) and no-free-text strategy log
- **Classes & Tournaments**: 6-letter join codes, teacher student removal, seeded timed tournaments (1 attempt per student), and a friendly Top-3 + team goal leaderboard
- **Parent/Teacher View**: PIN-protected progress summary on device
- **Accessibility & PWA**: Dark mode, larger text, color-blind safe palette, read-aloud hints, sound toggle, and offline caching

## Setup
```bash
npm install
npm run dev      # local development server
npm run lint     # ESLint
npm test         # Vitest unit & core flow tests
npm run build    # TypeScript check + production build
```

## Environment Variables (Optional Firebase Sync)
Copy `.env.example` to `.env` to enable cloud sync. Leave blank to run fully offline.
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Screenshots
- Home & Daily Trail: `assets/screenshots/01-home.png` (placeholder)
- Puzzle Board: `assets/screenshots/02-puzzle.png` (placeholder)
- Tournament & Friendly Leaderboard: `assets/screenshots/03-tournament.png` (placeholder)
- Profile & Accessibility: `assets/screenshots/04-profile.png` (placeholder)

## Privacy Note for Parents
See [PRIVACY.md](./PRIVACY.md).
