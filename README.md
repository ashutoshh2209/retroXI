# RetroXI

**RetroXI** is an original, copyright-safe fantasy football draft web application featuring custom CSS modern and vintage trading cards. Draft a starting eleven across eras, balance ratings and chemistry, and explore stylized card aesthetics crafted entirely with HTML and CSS — no scraped player photography or copyrighted club crests.

## Planned Features

- **Multi-Era Trading Cards**: Custom CSS card frames spanning four eras — `modern`, `2000s`, `90s`, and `icon` — using crisp typography (`Barlow Condensed` and `Inter`), jersey numbers, 3-letter club codes, and ISO country badges.
- **Interactive Squad Draft**: Build a starting XI around selectable formations with position-matched draft picks.
- **Normalized Player Attributes**: Standardized `pac`, `sho`, `pas`, `dri`, `def`, and `phy` attribute ratings across every era and card tier.
- **Chemistry & Squad Rating**: Dynamic calculation of overall squad rating and era/nation/club chemistry links (upcoming phases).
- **Dark Sports-Dashboard UI**: High-contrast, responsive interface built with React, TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Google Fonts**: `Barlow Condensed` (card numerals & display headers) and `Inter` (UI text)

## Project Structure

```text
src/
├── components/   # Reusable UI and trading card components
├── data/         # Normalized mock datasets and static metadata
├── hooks/        # Custom React hooks (draft state, filters, etc.)
├── types/        # Shared TypeScript interfaces and domain types
├── utils/        # Rating, chemistry, and formatting helpers
├── App.tsx       # Application shell
├── index.css     # Tailwind imports and typography tokens
└── main.tsx      # Entry point
```

## Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build for production
npm run preview  # Preview the production build locally
```

## Legal Disclaimer

**RetroXI** is an unofficial, fan-made educational and portfolio project created solely to demonstrate frontend architecture, UI/CSS craftsmanship, and interactive web application design. It is **not affiliated with, endorsed by, sponsored by, or connected to EA Sports, FIFA, or any football club, league, governing body, or player**. All player entries, club codes, and card designs are original or stylized placeholders; no copyrighted club crests, trademarks, or scraped player photographs are used.
