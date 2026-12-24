import { useState } from 'react';
import { MiniPlayerCard } from './components/MiniPlayerCard';
import { PlayerCard } from './components/PlayerCard';
import mockPlayersData from './data/mockPlayers.json';
import type { Era, Player } from './types/player';

const players = mockPlayersData as Player[];

const ERA_ORDER: { id: Era; label: string; subtitle: string }[] = [
  { id: 'modern', label: 'Modern', subtitle: 'Dark metallic · Electric cyan' },
  { id: '2000s', label: "2000's", subtitle: 'Royal chrome · Stadium sheen' },
  { id: '90s', label: "90's", subtitle: 'Cream parchment · Heritage ink' },
  { id: 'icon', label: 'Icon', subtitle: 'Antique ivory · Champagne gold' },
];

const NAV_ITEMS = [
  { label: 'Draft', active: false },
  { label: 'Squad', active: false },
  { label: 'Archive', active: true },
] as const;

const showcaseByEra = ERA_ORDER.map((era) => ({
  ...era,
  samples: players.filter((player) => player.era === era.id).slice(0, 2),
}));

const miniPreviewPlayers = ERA_ORDER.map((era) =>
  players.find((player) => player.era === era.id),
).filter((player): player is Player => Boolean(player));

function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-400/40 bg-gradient-to-br from-amber-400/20 to-slate-900 shadow-inner shadow-amber-400/10"
            >
              <span className="font-display text-lg font-extrabold tracking-tight text-amber-300">
                XI
              </span>
            </div>
            <div className="leading-none">
              <span className="font-display text-2xl font-extrabold tracking-wider text-white uppercase">
                Retro<span className="text-amber-400">XI</span>
              </span>
              <p className="text-[10px] font-medium tracking-[0.18em] text-slate-400 uppercase">
                Fantasy Draft Studio
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <span
                key={item.label}
                aria-current={item.active ? 'page' : undefined}
                className={
                  item.active
                    ? 'rounded-md border border-slate-700/80 bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white'
                    : 'cursor-default rounded-md px-3.5 py-1.5 text-sm font-medium text-slate-500'
                }
              >
                {item.label}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-medium tracking-wide text-cyan-300">
              Phase 2 &middot; Cards
            </span>
          </div>
        </div>
      </header>

      {/* Main Showcase Area */}
      <main className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,158,11,0.08),transparent_55%),linear-gradient(to_right,rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:100%_100%,48px_48px,48px_48px]"
        />

        <div className="relative mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-sm font-semibold tracking-[0.22em] text-amber-400 uppercase">
                Temporary Showcase
              </p>
              <h1 className="font-display mt-1 text-4xl font-extrabold tracking-wide text-white uppercase sm:text-5xl">
                Multi-Era Card System
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                Original CSS trading cards and SVG jerseys across all four eras.
                Hover any card to preview the lift and sheen effect, or click to
                highlight.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-3 py-1.5 font-medium">
                {ERA_ORDER.length} Eras
              </span>
              <span className="rounded-md border border-slate-800 bg-slate-900/80 px-3 py-1.5 font-medium">
                {players.length} Mock Players
              </span>
            </div>
          </div>

          {/* Full PlayerCard Showcase Grid */}
          <section
            aria-label="Full trading card showcase"
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {showcaseByEra.map((era) => (
              <div key={era.id} className="flex flex-col items-center gap-4">
                <div className="w-full border-b border-slate-800/70 pb-2 text-center">
                  <h2 className="font-display text-xl font-bold tracking-[0.14em] text-white uppercase">
                    {era.label}
                  </h2>
                  <p className="text-[11px] text-slate-400">{era.subtitle}</p>
                </div>
                <div className="flex flex-col items-center gap-6">
                  {era.samples.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      selected={selectedId === player.id}
                      onClick={(clicked) =>
                        setSelectedId((prev) =>
                          prev === clicked.id ? null : clicked.id,
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* Compact Pitch-Scale MiniPlayerCard Preview */}
          <section
            aria-label="Compact pitch card preview"
            className="mt-14 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-6 backdrop-blur-sm sm:p-8"
          >
            <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-display text-xs font-semibold tracking-[0.2em] text-emerald-400 uppercase">
                  Pitch Variant
                </p>
                <h2 className="font-display text-2xl font-extrabold tracking-wide text-white uppercase">
                  MiniPlayerCard Preview
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Compact scale ready for upcoming formation pitch placement.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 rounded-xl border border-emerald-900/40 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.16),rgba(6,78,59,0.08)_60%,rgba(2,6,23,0.4))] px-4 py-8 sm:gap-8">
              {miniPreviewPlayers.map((player) => (
                <MiniPlayerCard
                  key={player.id}
                  player={player}
                  selected={selectedId === player.id}
                  onClick={(clicked) =>
                    setSelectedId((prev) =>
                      prev === clicked.id ? null : clicked.id,
                    )
                  }
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Footer with Non-Affiliation Disclaimer */}
      <footer className="border-t border-slate-800/80 bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p className="font-display text-sm font-bold tracking-wider text-slate-300 uppercase">
            Retro<span className="text-amber-400">XI</span>
          </p>
          <p className="max-w-3xl text-xs leading-relaxed text-slate-500">
            Unofficial fan-made educational and portfolio project. Not
            affiliated with, endorsed by, or connected to EA Sports, FIFA, or
            any football club, league, or player. No copyrighted club crests or
            scraped player photos are used.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
