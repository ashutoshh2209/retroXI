import { DraftPickerModal } from './components/DraftPickerModal';
import { DraftToolbar } from './components/DraftToolbar';
import { FootballPitch } from './components/FootballPitch';
import { FormationSelector } from './components/FormationSelector';
import { PitchSlot } from './components/PitchSlot';
import { FORMATIONS } from './data/formations';
import rawPlayers from './data/mockPlayers.json';
import { useDraft } from './hooks/useDraft';
import type { Player } from './types/player';

const PLAYERS = rawPlayers as Player[];

const NAV_ITEMS = [
  { label: 'Draft', active: true },
  { label: 'Squad', active: false },
  { label: 'Archive', active: false },
] as const;

function App() {
  const {
    selectedFormation,
    formation,
    squad,
    activeSlotId,
    activeSlot,
    draftPool,
    draftedCount,
    openSlotDraft,
    rerollPool,
    selectPlayer,
    closeDraftModal,
    changeFormation,
    resetDraft,
  } = useDraft(PLAYERS);

  const slotMap = new Map(formation.slots.map((slot) => [slot.slotId, slot]));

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

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium tracking-wide text-emerald-300">
              Phase 4 &middot; Draft
            </span>
          </div>
        </div>
      </header>

      {/* Main Pitch & Draft Workspace */}
      <main className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_58%),linear-gradient(to_right,rgba(148,163,184,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.04)_1px,transparent_1px)] bg-[size:100%_100%,48px_48px,48px_48px]"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header & Formation Controls */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-sm lg:flex-row lg:items-center">
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.22em] text-emerald-400 uppercase">
                Tactical Board
              </p>
              <h1 className="font-display mt-0.5 text-3xl font-extrabold tracking-wide text-white uppercase sm:text-4xl">
                Build Your Starting XI
              </h1>
              <div className="mt-3">
                <FormationSelector
                  formations={FORMATIONS}
                  selectedId={selectedFormation}
                  onChange={changeFormation}
                />
              </div>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
                <p className="font-display text-2xl font-bold text-white tabular-nums">
                  {draftedCount}
                </p>
                <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Drafted
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
                <p className="font-display text-2xl font-bold text-emerald-400 tabular-nums">
                  {formation.links.length}
                </p>
                <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Links
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
                <p className="font-display text-2xl font-bold text-amber-300 uppercase">
                  {activeSlot ? activeSlot.label : '—'}
                </p>
                <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">
                  Active
                </p>
              </div>
            </div>
          </section>

          {/* Draft Progress & Controls */}
          <DraftToolbar
            draftedCount={draftedCount}
            totalSlots={formation.slots.length}
            canReroll={activeSlot !== null}
            onReroll={rerollPool}
            onReset={resetDraft}
          />

          {/* Interactive Football Pitch */}
          <section aria-label={`${formation.name} formation pitch`} className="pb-4">
            <FootballPitch
              overlay={
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                >
                  {formation.links.map(([fromId, toId]) => {
                    const from = slotMap.get(fromId);
                    const to = slotMap.get(toId);
                    if (!from || !to) return null;

                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="rgba(255, 255, 255, 0.2)"
                        strokeWidth="0.32"
                        strokeDasharray="1.2 1.2"
                      />
                    );
                  })}
                </svg>
              }
            >
              {formation.slots.map((slot) => (
                <PitchSlot
                  key={slot.slotId}
                  slot={slot}
                  player={squad[slot.slotId] ?? null}
                  selected={activeSlotId === slot.slotId}
                  onSelect={openSlotDraft}
                />
              ))}
            </FootballPitch>
          </section>
        </div>
      </main>

      {/* Draft Picker Modal */}
      {activeSlot && (
        <DraftPickerModal
          slot={activeSlot}
          candidates={draftPool}
          currentPlayer={squad[activeSlot.slotId] ?? null}
          onSelect={selectPlayer}
          onClose={closeDraftModal}
          onReroll={rerollPool}
        />
      )}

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
