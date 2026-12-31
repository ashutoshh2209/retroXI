import { useEffect } from 'react';
import type { FormationSlotDefinition, Player } from '../types/player';
import { PlayerCard } from './PlayerCard';

export interface DraftPickerModalProps {
  slot: FormationSlotDefinition;
  candidates: Player[];
  currentPlayer?: Player | null;
  onSelect: (player: Player) => void;
  onClose: () => void;
  onReroll?: () => void;
}

export function DraftPickerModal({
  slot,
  candidates,
  currentPlayer = null,
  onSelect,
  onClose,
  onReroll,
}: DraftPickerModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="draft-picker-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="retro-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="retro-panel-in flex max-h-[92vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 px-4 py-3.5 sm:gap-3 sm:px-7 sm:py-4">
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.2em] text-emerald-400 uppercase">
              {currentPlayer ? 'Replace Player' : 'Select Player'}
            </p>
            <h2
              id="draft-picker-title"
              className="font-display mt-0.5 flex flex-wrap items-center gap-2.5 text-2xl font-extrabold tracking-wide text-white uppercase sm:text-3xl"
            >
              <span>{slot.label} Slot</span>
              <span className="rounded-md border border-amber-400/35 bg-amber-400/15 px-2 py-0.5 text-sm font-bold tracking-[0.14em] text-amber-200">
                {slot.position}
              </span>
            </h2>
            {currentPlayer && (
              <p className="mt-1 text-xs text-slate-400">
                Currently filled by{' '}
                <span className="font-semibold text-slate-200">
                  {currentPlayer.name} ({currentPlayer.rating})
                </span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {onReroll && (
              <button
                type="button"
                onClick={onReroll}
                className="cursor-pointer rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                Reroll Pool
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close draft picker"
              className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Candidate Cards */}
        <div className="overflow-y-auto px-3 py-5 sm:px-7 sm:py-6">
          {candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950/50 py-14 text-center">
              <p className="font-display text-lg font-bold tracking-wide text-slate-200 uppercase">
                No Undrafted Players Left
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Reset the draft to draw a fresh pool of candidates.
              </p>
            </div>
          ) : (
            <div className="flex snap-x snap-mandatory flex-nowrap items-stretch gap-3.5 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:gap-5 sm:overflow-visible sm:pb-0">
              {candidates.map((player, index) => (
                <div
                  key={player.id}
                  style={{ animationDelay: `${index * 55}ms` }}
                  className="retro-card-reveal flex shrink-0 snap-center flex-col items-center gap-2 transition-transform duration-200 hover:-translate-y-1.5"
                >
                  <PlayerCard
                    player={player}
                    onClick={onSelect}
                  />
                  {player.position !== slot.position && (
                    <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Out of pos ({player.position})
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
