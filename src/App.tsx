import { useCallback, useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { BenchRow } from './components/BenchRow';
import { ChemistryLinks } from './components/ChemistryLinks';
import { DraftPickerModal } from './components/DraftPickerModal';
import { DraftToolbar } from './components/DraftToolbar';
import { EraFilterToggle } from './components/EraFilterToggle';
import { FootballPitch } from './components/FootballPitch';
import { FormationSelector } from './components/FormationSelector';
import { MatchSimulatorModal } from './components/MatchSimulatorModal';
import { PitchSlot } from './components/PitchSlot';
import { SquadStatsBar } from './components/SquadStatsBar';
import { TacticsSelector } from './components/TacticsSelector';
import { FORMATIONS } from './data/formations';
import rawPlayers from './data/mockPlayers.json';
import { useDraft } from './hooks/useDraft';
import type { Player } from './types/player';
import {
  DEFAULT_TACTIC_ID,
  simulateMatch,
  type MatchSimulationResult,
  type TacticId,
} from './utils/matchEngine';
import { buildShareUrl } from './utils/squadShare';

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
    eraFilter,
    availablePoolCount,
    squad,
    bench,
    activeSlotId,
    activeBenchIndex,
    activeSlot,
    activeCurrentPlayer,
    draftPool,
    draftedCount,
    loadedFromShare,
    squadRating,
    chemistry,
    chemistryLinks,
    chemistryCounts,
    openSlotDraft,
    openBenchDraft,
    swapBenchWithStarter,
    rerollPool,
    selectPlayer,
    closeDraftModal,
    changeFormation,
    changeEraFilter,
    resetDraft,
  } = useDraft(PLAYERS);

  const [selectedTactic, setSelectedTactic] =
    useState<TacticId>(DEFAULT_TACTIC_ID);
  const [matchResult, setMatchResult] = useState<MatchSimulationResult | null>(
    null,
  );
  const [isExporting, setIsExporting] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(() =>
    loadedFromShare ? 'Shared squad loaded!' : null,
  );
  const exportRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setShareCopied(false);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    if (!loadedFromShare) {
      return;
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3000);
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [loadedFromShare]);

  const handleCopyShareLink = useCallback(async () => {
    const squadIds: Record<string, string> = {};
    for (const [slotId, player] of Object.entries(squad)) {
      squadIds[slotId] = player.id;
    }
    const benchIds = bench.map((player) => (player ? player.id : null));
    const url = buildShareUrl(selectedFormation, {
      squad: squadIds,
      bench: benchIds,
    });

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const helper = document.createElement('textarea');
        helper.value = url;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }

      if (typeof window !== 'undefined') {
        const hashPart = url.slice(url.indexOf('#'));
        window.history.replaceState(null, '', hashPart);
      }
      setShareCopied(true);
      showToast('Copied! Share link ready to paste.');
    } catch {
      showToast('Could not copy share link automatically.');
    }
  }, [bench, selectedFormation, showToast, squad]);

  const handleSimulateMatch = useCallback(() => {
    setMatchResult(simulateMatch(squadRating, chemistry, selectedTactic));
  }, [squadRating, chemistry, selectedTactic]);

  const handleCloseMatch = useCallback(() => {
    setMatchResult(null);
  }, []);

  const handleExportPng = useCallback(async () => {
    const node = exportRef.current;
    if (!node || isExporting) {
      return;
    }

    setIsExporting(true);
    setExportNotice(null);

    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#020617',
      });

      const link = document.createElement('a');
      link.download = `retroxi-${formation.id}-squad.png`;
      link.href = dataUrl;
      link.click();
      setExportNotice(`Saved retroxi-${formation.id}-squad.png`);
    } catch {
      setExportNotice('Could not export PNG. Try again in a moment.');
    } finally {
      setIsExporting(false);
    }
  }, [formation.id, isExporting]);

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
              v1.0 &middot; Playable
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
              <div className="mt-3 flex flex-col gap-3">
                <FormationSelector
                  formations={FORMATIONS}
                  selectedId={selectedFormation}
                  onChange={changeFormation}
                />
                <EraFilterToggle
                  value={eraFilter}
                  onChange={changeEraFilter}
                  availableCount={availablePoolCount}
                />
                <TacticsSelector
                  selectedId={selectedTactic}
                  onChange={setSelectedTactic}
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
            isExporting={isExporting}
            shareCopied={shareCopied}
            hasAnyPlayers={draftedCount > 0 || bench.some(Boolean)}
            onReroll={rerollPool}
            onCopyShareLink={handleCopyShareLink}
            onExportPng={handleExportPng}
            onSimulateMatch={handleSimulateMatch}
            onReset={resetDraft}
          />

          {exportNotice && (
            <p
              role="status"
              aria-live="polite"
              className="text-right text-xs font-medium text-cyan-300"
            >
              {exportNotice}
            </p>
          )}

          {/* Shareable Snapshot Region: Stats Bar + Pitch */}
          <div
            ref={exportRef}
            className="flex flex-col gap-5 rounded-3xl bg-slate-950 p-2 sm:p-3"
          >
            {/* Live Squad Rating & Chemistry */}
            <SquadStatsBar
              rating={squadRating}
              chemistry={chemistry}
              linkCounts={chemistryCounts}
            />

            {/* Interactive Football Pitch */}
            <section aria-label={`${formation.name} formation pitch`} className="pb-2">
              <FootballPitch
                overlay={
                  <ChemistryLinks
                    slots={formation.slots}
                    links={chemistryLinks}
                  />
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

          {/* Substitutes Bench */}
          <BenchRow
            bench={bench}
            formationSlots={formation.slots}
            squad={squad}
            activeBenchIndex={activeBenchIndex}
            onSelectBenchSlot={openBenchDraft}
            onSwapWithStarter={swapBenchWithStarter}
          />
        </div>
      </main>

      {/* Draft Picker Modal */}
      {activeSlot && (
        <DraftPickerModal
          slot={activeSlot}
          candidates={draftPool}
          currentPlayer={activeCurrentPlayer}
          onSelect={selectPlayer}
          onClose={closeDraftModal}
          onReroll={rerollPool}
        />
      )}

      {/* Match Simulator Modal */}
      {matchResult && (
        <MatchSimulatorModal
          result={matchResult}
          onPlayAgain={handleSimulateMatch}
          onClose={handleCloseMatch}
        />
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="retro-panel-in fixed right-4 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-slate-900/95 px-4 py-2.5 text-xs font-semibold text-emerald-200 shadow-[0_14px_36px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md sm:right-6 sm:bottom-6 sm:text-sm"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-emerald-400"
          />
          {toastMessage}
        </div>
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
