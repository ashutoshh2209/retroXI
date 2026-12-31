import type { FormationSlotDefinition, Player, Position } from '../types/player';
import { MiniPlayerCard } from './MiniPlayerCard';

const POSITION_ACCENT: Record<Position, string> = {
  GK: 'border-amber-300/60 bg-amber-950/55 text-amber-200 group-hover:border-amber-300 group-hover:bg-amber-900/65',
  DEF: 'border-sky-300/55 bg-sky-950/55 text-sky-200 group-hover:border-sky-300 group-hover:bg-sky-900/65',
  MID: 'border-emerald-300/60 bg-emerald-950/60 text-emerald-200 group-hover:border-emerald-200 group-hover:bg-emerald-900/70',
  FWD: 'border-rose-300/55 bg-rose-950/55 text-rose-200 group-hover:border-rose-300 group-hover:bg-rose-900/65',
};

const POSITION_BADGE: Record<Position, string> = {
  GK: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
  DEF: 'bg-sky-400/20 text-sky-200 border-sky-300/40',
  MID: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/40',
  FWD: 'bg-rose-400/20 text-rose-200 border-rose-300/40',
};

export interface PitchSlotProps {
  slot: FormationSlotDefinition;
  player?: Player | null;
  selected?: boolean;
  onSelect: (slotId: string) => void;
}

export function PitchSlot({
  slot,
  player = null,
  selected = false,
  onSelect,
}: PitchSlotProps) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out"
      style={{
        left: `${slot.x}%`,
        top: `${slot.y}%`,
      }}
    >
      {player ? (
        <div key={player.id} className="retro-card-land">
          <MiniPlayerCard
            player={player}
            slotLabel={slot.label}
            selected={selected}
            onClick={() => onSelect(slot.slotId)}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onSelect(slot.slotId)}
          aria-label={`Select player for ${slot.label} slot`}
          className={[
            'group flex h-[68px] w-[54px] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed backdrop-blur-[3px]',
            'sm:h-[94px] sm:w-[78px] sm:gap-1.5 sm:rounded-xl md:h-[104px] md:w-[88px] md:gap-2',
            'shadow-[0_10px_24px_-12px_rgba(0,0,0,0.85)] transition-all duration-200',
            'hover:-translate-y-1 hover:shadow-[0_14px_28px_-10px_rgba(0,0,0,0.9)]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300',
            POSITION_ACCENT[slot.position],
            selected ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-emerald-950' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-current/40 bg-slate-950/55 font-display text-lg leading-none font-bold transition-transform duration-200 group-hover:scale-110 group-hover:bg-slate-950/80 sm:h-8 sm:w-8 sm:text-xl"
          >
            +
          </span>
          <span
            className={[
              'inline-flex items-center rounded-sm border px-1.5 py-0.5 font-display text-[11px] leading-none font-bold tracking-[0.14em] uppercase sm:text-xs',
              POSITION_BADGE[slot.position],
            ].join(' ')}
          >
            {slot.label}
          </span>
        </button>
      )}
    </div>
  );
}
