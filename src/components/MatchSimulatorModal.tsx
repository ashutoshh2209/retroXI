import { useEffect } from 'react';
import type {
  MatchEventType,
  MatchOutcome,
  MatchSimulationResult,
} from '../utils/matchEngine';

export interface MatchSimulatorModalProps {
  result: MatchSimulationResult;
  onPlayAgain: () => void;
  onClose: () => void;
}

const OUTCOME_META: Record<
  MatchOutcome,
  { badge: string; classes: string; border: string }
> = {
  win: {
    badge: 'Victory',
    classes: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300',
    border: 'border-emerald-500/30',
  },
  draw: {
    badge: 'Draw',
    classes: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    border: 'border-amber-500/30',
  },
  loss: {
    badge: 'Defeat',
    classes: 'border-rose-400/45 bg-rose-500/15 text-rose-300',
    border: 'border-rose-500/30',
  },
};

const EVENT_BADGE: Record<MatchEventType, { tag: string; dot: string }> = {
  goal: {
    tag: 'GOAL',
    dot: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]',
  },
  save: {
    tag: 'SAVE',
    dot: 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.75)]',
  },
  assist: {
    tag: 'PASS',
    dot: 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.65)]',
  },
  chance: {
    tag: 'CLOSE',
    dot: 'bg-slate-300',
  },
};

export function MatchSimulatorModal({
  result,
  onPlayAgain,
  onClose,
}: MatchSimulatorModalProps) {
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

  const outcome = OUTCOME_META[result.outcome];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-sim-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="retro-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="retro-panel-in flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] sm:rounded-3xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 px-4 py-3.5 sm:px-7 sm:py-4">
          <div>
            <p className="font-display text-xs font-semibold tracking-[0.22em] text-amber-300 uppercase">
              Full-Time Whistle &middot; {result.tactic.label}
            </p>
            <h2
              id="match-sim-title"
              className="font-display mt-0.5 text-2xl font-extrabold tracking-wide text-white uppercase sm:text-3xl"
            >
              Match Simulation
            </h2>
          </div>

          <span
            className={[
              'rounded-full border px-3 py-1 font-display text-sm font-bold tracking-[0.14em] uppercase',
              outcome.classes,
            ].join(' ')}
          >
            {outcome.badge}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-4 overflow-y-auto px-4 py-4 sm:gap-5 sm:px-7 sm:py-6">
          {/* Scoreboard */}
          <div
            className={[
              'rounded-2xl border bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-3.5 sm:p-5',
              outcome.border,
            ].join(' ')}
          >
            <div className="grid grid-cols-1 items-center gap-2.5 text-center sm:grid-cols-[1fr_auto_1fr] sm:gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-amber-300 uppercase">
                  Your Squad
                </p>
                <p className="font-display mt-0.5 text-base font-extrabold tracking-wide text-white uppercase sm:mt-1 sm:text-xl">
                  RetroXI
                </p>
              </div>

              <div className="mx-auto rounded-xl border border-slate-700/80 bg-slate-950/90 px-5 py-1.5 sm:px-6 sm:py-2">
                <p className="font-display text-3xl font-extrabold tracking-widest text-white tabular-nums sm:text-5xl">
                  {result.userScore}
                  <span className="mx-2 text-slate-500">–</span>
                  {result.opponentScore}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  Opponent
                </p>
                <p className="font-display mt-0.5 text-base font-extrabold tracking-wide text-slate-200 uppercase sm:mt-1 sm:text-xl">
                  {result.opponent.name}
                </p>
              </div>
            </div>

            {/* Weighted Probabilities */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                <span className="text-emerald-300">
                  Win {result.probabilities.win}%
                </span>
                <span className="text-amber-200">
                  Draw {result.probabilities.draw}%
                </span>
                <span className="text-rose-300">
                  Loss {result.probabilities.loss}%
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="bg-emerald-400 transition-all duration-300"
                  style={{ width: `${result.probabilities.win}%` }}
                />
                <div
                  className="bg-amber-400 transition-all duration-300"
                  style={{ width: `${result.probabilities.draw}%` }}
                />
                <div
                  className="bg-rose-400 transition-all duration-300"
                  style={{ width: `${result.probabilities.loss}%` }}
                />
              </div>
            </div>
          </div>

          {/* Head-to-Head Comparison */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-center">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                Overall Rating
              </p>
              <div className="mt-1.5 flex items-baseline justify-center gap-3 font-display text-2xl font-extrabold tabular-nums">
                <span className="text-amber-300">{result.userRating}</span>
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  vs
                </span>
                <span className="text-slate-300">{result.opponent.rating}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 text-center">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                Chemistry
              </p>
              <div className="mt-1.5 flex items-baseline justify-center gap-3 font-display text-2xl font-extrabold tabular-nums">
                <span className="text-emerald-400">{result.userChemistry}</span>
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  vs
                </span>
                <span className="text-slate-300">
                  {result.opponent.chemistry}
                </span>
              </div>
            </div>
          </div>

          {/* Key Match Events Timeline */}
          <div>
            <h3 className="font-display mb-3 text-sm font-bold tracking-[0.18em] text-slate-300 uppercase">
              Key Match Events
            </h3>
            <ol className="relative flex flex-col gap-3 border-l border-slate-800 pl-5">
              {result.events.map((event, idx) => {
                const meta = EVENT_BADGE[event.type];
                const isUser = event.side === 'user';

                return (
                  <li
                    key={`${event.minute}-${event.type}-${idx}`}
                    className="relative rounded-xl border border-slate-800/90 bg-slate-950/70 px-4 py-3"
                  >
                    <span
                      aria-hidden="true"
                      className={[
                        'absolute top-4 -left-[25px] h-2.5 w-2.5 rounded-full',
                        meta.dot,
                      ].join(' ')}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-extrabold text-amber-300 tabular-nums">
                          {event.minute}&apos;
                        </span>
                        <span
                          className={[
                            'rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase',
                            isUser
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-slate-800 text-slate-300',
                          ].join(' ')}
                        >
                          {meta.tag}
                        </span>
                        <span className="text-xs font-semibold text-slate-100">
                          {event.label}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {event.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            Back to Pitch
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="cursor-pointer rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-5 py-2 text-sm font-bold tracking-wide text-emerald-200 uppercase transition hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
