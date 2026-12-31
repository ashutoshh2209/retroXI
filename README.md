# RetroXI

**RetroXI** is an original, copyright-safe fantasy football draft web application featuring custom CSS modern and vintage trading cards. Build a starting eleven across eras, optimize squad chemistry on an interactive pitch, simulate a full match against a generated opponent, and export your squad as a shareable PNG — with zero scraped player photos or copyrighted club crests.

## Features

- **72-Player Balanced Multi-Era Dataset**: 18 players per era (`modern`, `2000s`, `90s`, and `icon`), each containing `3 GK`, `5 DEF`, `5 MID`, and `5 FWD` so a complete XI can be drafted inside any era filter.
- **Custom CSS Era Trading Cards**: Distinct handcrafted themes (`modern`, `2000s`, `90s`, `icon`) with subtle shine overlays, card reveal animations, and `prefers-reduced-motion` support.
- **Interactive Formations & Pitch**: Switch cleanly between `4-3-3`, `4-4-2`, and `3-5-2` with pure CSS/SVG pitch markings, interactive slot pickers, duplicate prevention, pool rerolling, and player replacement.
- **Era Pool Filtering**: Toggle seamlessly between **All Eras**, **Modern**, **Vintage (90s–00s)**, and **Icons Only** without losing your in-progress squad.
- **Live Squad Rating & Chemistry Engine**: Calculates rounded average overall rating (`0–99`), normalized chemistry (`0–100`) from shared `clubCode`, `countryCode`, and `era`, combined score (`0–199`), and color-coded SVG link lines on the pitch (empty/none, amber weak, emerald strong, glowing cyan/gold perfect).
- **Weighted Match Simulator**: Unlocks once all 11 slots are filled. Generates a fictional opponent squad, computes weighted win/draw/loss probabilities (`65%` rating / `35%` chemistry), simulates a realistic scoreline, and renders a chronological timeline of 3–5 key match events with a **Play Again** button.
- **Downloadable Squad PNG Export**: Uses `html-to-image` to capture the `<SquadStatsBar />` and `<FootballPitch />` at `2×` pixel ratio into a ready-to-share `retroxi-<formation>-squad.png` image.
- **CSV-to-JSON Helper Script**: Includes a zero-dependency Python script (`scripts/csv_to_players.py`) showing how to normalize public football stats CSVs into RetroXI's player schema.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **`html-to-image`** (client-side DOM-to-PNG export)
- **Python 3.9+** stdlib (optional CSV conversion utility)
- **Fonts**: `Barlow Condensed` (display numerals & headers) and `Inter` (UI copy)

## Project Structure

```text
scripts/
└── csv_to_players.py            # Stdlib Python helper: CSV -> normalized players JSON
src/
├── components/
│   ├── ChemistryLinks.tsx       # Color-coded SVG chemistry lines overlay
│   ├── DraftPickerModal.tsx     # 5-card candidate picker modal with animations
│   ├── DraftToolbar.tsx         # Progress bar, Export PNG, Simulate Match, Reset
│   ├── EraFilterToggle.tsx      # All / Modern / Vintage / Icons Only control
│   ├── FootballPitch.tsx        # Pure CSS/SVG responsive football pitch
│   ├── FormationSelector.tsx    # 4-3-3 / 4-4-2 / 3-5-2 selector
│   ├── JerseyAvatar.tsx         # Stylized original jersey graphic
│   ├── MatchSimulatorModal.tsx  # Scoreboard, probabilities & event timeline modal
│   ├── MiniPlayerCard.tsx       # Compact card rendered on pitch slots
│   ├── PitchSlot.tsx            # Interactive empty or filled formation slot
│   ├── PlayerCard.tsx           # Full trading card used in the draft picker
│   └── SquadStatsBar.tsx        # Live OVR, Chemistry, Combined score & legend
├── data/
│   ├── formations.ts            # Slot coordinates and adjacency links
│   └── mockPlayers.json         # 72 balanced fictional players across 4 eras
├── hooks/
│   └── useDraft.ts              # Draft state, era filter, rating & chemistry memos
├── styles/
│   └── cards.css                # Era themes, shine effects & reveal animations
├── types/
│   └── player.ts                # Domain interfaces and EraFilter type
├── utils/
│   ├── chemistryEngine.ts       # Pure rating & link chemistry calculations
│   ├── draftEngine.ts           # Shuffled pool generator with era filtering
│   └── matchEngine.ts           # Weighted match simulator & event generator
├── App.tsx                      # Application shell & PNG export orchestration
├── index.css                    # Tailwind imports & typography tokens
└── main.tsx                     # Entry point
```

## Setup & Local Development

```bash
npm install
npm run dev      # Start local Vite dev server
npm run build    # Type-check with tsc and build production bundle to dist/
npm run preview  # Preview the production build locally
```

### Optional: Converting a Custom Player CSV

```bash
python scripts/csv_to_players.py path/to/stats.csv --out src/data/players.json --default-era modern
```

No external Python packages or API keys are required. Run `python scripts/csv_to_players.py --help` for supported columns and options.

## Deployment

RetroXI is a pure static client-side app (no backend server or environment variables required).

### Deploy to Vercel

1. Push the repository to GitHub.
2. Import the repository in the Vercel dashboard.
3. Keep the detected Vite defaults:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Deploy to Netlify

1. Push the repository to GitHub.
2. Choose **Add new site → Import an existing project** in Netlify.
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Click **Deploy site**.

## Legal Disclaimer

**RetroXI** is an unofficial, fan-made educational and portfolio project created solely to demonstrate frontend architecture, UI/CSS craftsmanship, and interactive web application design. It is **not affiliated with, endorsed by, sponsored by, or connected to EA Sports, FIFA, or any football club, league, governing body, or player**. All player entries, club codes, and card designs are original or stylized placeholders; no copyrighted club crests, trademarks, or scraped player photographs are used.
