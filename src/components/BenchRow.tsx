import type { FormationSlotDefinition, Player, Position } from '../types/player';
import { MiniPlayerCard } from './MiniPlayerCard';

export interface BenchSlotDefinition {
  index: number;
  slotId: string;
  label: string;
  position: Position;
}

export const BENCH_SLOTS: readonly BenchSlotDefinition[] = [
  { index: 0, slotId: 'bench-0', label: 'SUB 1', position: 'GK' },
  { index: 1, slotId: 'bench-1', label: 'SUB 2', position: 'DEF' },
  { index: 2, slotId: 'bench-2', label: 'SUB 3', position: 'MID' },
  { index: 3, slotId: 'bench-3', label: 'SUB 4', position: 'FWD' },
  { index: 4, slotId: 'bench-4', label: 'FLEX', position: 'MID' },
];

const POSITION_STYLES: Record<Position, string> = {
  GK: 'border-amber-300/45 bg-amber-950/40 text-amber-200 hover:border-amber-300/80',
  DEF: 'border-sky-300/45 bg-sky-950/40 text-sky-200 hover:border-sky-300/80',
  MID: 'border-emerald-300/45 bg-emerald-950/40 text-emerald-200 hover:border-emerald-300/80',
  FWD: 'border-rose-300/45 bg-rose-950/40 text-rose-200 hover:border-rose-300/80',
};

export interface BenchRowProps {
  bench: ReadonlyArray<Player | null>;
  formationSlots: readonly FormationSlotDefinition[];
  squad: Readonly<Record<string, Player>>;
  activeBenchIndex: number | null;
  onSelectBenchSlot: (benchIndex: number) => void;
  onSwapWithStarter: (benchIndex: number, starterSlotId: string) => void;
}

export function BenchRow({
  bench,
  formationSlots,
  squad,
  activeBenchIndex,
  onSelectBenchSlot,
  onSwapWithStarter,
}: BenchRowProps) {
  const filledCount = bench.filter(Boolean).length;

  return (
    <section
      aria-label="Substitutes bench"
      className="mx-auto w-full max-w-[820px] rounded-2xl border border-slate-800/85 bg-slate-900/70 p-4 backdrop-blur-sm sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <h2 className="font-display text-base font-extrabold tracking-[0.14em] text-white uppercase sm:text-lg">
            Substitutes Bench
          </h2>
          <span className="rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 tabular-nums">
            {filledCount} / {BENCH_SLOTS.length}
          </span>
        </div>
        <p className="text-[11px] text-slate-400">
          Draft extra depth and swap into a matching starter slot
        </p>
      </div>

      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pb-0">
        {BENCH_SLOTS.map((slot) => {
          const player = bench[slot.index] ?? null;
          const isSelected = activeBenchIndex === slot.index;
          const compatibleStarters = player
            ? formationSlots.filter((starter) => {
                const current = squad[starter.slotId];
                return current
                  ? current.position === player.position
                  : starter.position === player.position;
              })
            : [];

          return (
            <div
              key={slot.slotId}
              className={[
                'flex shrink-0 snap-center flex-col items-center gap-2 rounded-xl border p-2.5 transition-colors',
                isSelected
                  ? 'border-amber-300/70 bg-slate-950/90'
                  : 'border-slate-800/90 bg-slate-950/55',
              ].join(' ')}
            >
              <div className="flex w-full items-center justify-between text-[10px] font-bold tracking-[0.12em] uppercase">
                <span className="text-slate-400">{slot.label}</span>
                <span className="text-slate-300">
                  {player ? player.position : slot.position}
                </span>
              </div>

              {player ? (
                <div key={player.id} className="retro-card-land">
                  <MiniPlayerCard
                    player={player}
                    slotLabel={player.position}
                    selected={isSelected}
                    onClick={() => onSelectBenchSlot(slot.index)}
                    className="!w-[98px] sm:!w-[106px]"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectBenchSlot(slot.index)}
                  aria-label={`Draft player for ${slot.label} (${slot.position})`}
                  className={[
                    'flex h-[74px] w-[98px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed transition sm:h-[82px] sm:w-[106px]',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300',
                    POSITION_STYLES[slot.position],
                  ].join(' ')}
                >
                  <span aria-hidden="true" className="font-display text-lg font-bold leading-none">
                    +
                  </span>
                  <span className="font-display text-[11px] font-bold tracking-[0.12em] uppercase">
                    {slot.position}
                  </span>
                </button>
              )}

              {player && compatibleStarters.length > 0 && (
                <label className="w-full">
                  <span className="sr-only">
                    Swap {player.shortName} into a matching starting slot
                  </span>
                  <select
                    value=""
                    onChange={(event) => {
                      if (event.target.value) {
                        onSwapWithStarter(slot.index, event.target.value);
                      }
                    }}
                    className="w-full cursor-pointer rounded-lg border border-emerald-500/35 bg-emerald-950/50 px-2 py-1 text-[10px] font-semibold text-emerald-200 transition hover:border-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-300"
                  >
                    <option value="">Swap into XI…</option>
                    {compatibleStarters.map((starter) => {
                      const current = squad[starter.slotId];
                      return (
                        <option key={starter.slotId} value={starter.slotId}>
                          {starter.label} ·{' '}
                          {current ? current.shortName : 'Empty'}
                        </option>
                      );
                    })}
                  </select>
                </label>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
