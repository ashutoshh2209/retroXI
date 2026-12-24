import type { Player } from '../types/player';
import { JerseyAvatar } from './JerseyAvatar';

export interface MiniPlayerCardProps {
  player: Player;
  slotLabel?: string;
  selected?: boolean;
  onClick?: (player: Player) => void;
  className?: string;
}

export function MiniPlayerCard({
  player,
  slotLabel,
  selected = false,
  onClick,
  className = '',
}: MiniPlayerCardProps) {
  const interactive = Boolean(onClick);
  const CardTag = interactive ? 'button' : 'article';

  return (
    <CardTag
      type={interactive ? 'button' : undefined}
      onClick={interactive ? () => onClick?.(player) : undefined}
      aria-label={`${player.name}, ${player.rating} ${slotLabel ?? player.position}, ${player.era} era`}
      className={[
        'retro-card',
        'retro-card--mini',
        `retro-card--${player.era}`,
        selected ? 'retro-card--selected' : '',
        interactive ? 'cursor-pointer text-left' : '',
        'group relative flex w-[116px] flex-col overflow-hidden rounded-xl border px-2 pt-2 pb-1.5',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span aria-hidden="true" className="retro-card__texture" />
      <span aria-hidden="true" className="retro-card__frame" />
      <span aria-hidden="true" className="retro-card__shine" />

      {/* Top row: Rating/Position/Club + Mini Jersey */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        <div className="flex flex-col items-center leading-none">
          <span className="retro-card__rating font-display text-[24px] leading-[0.88] font-extrabold tabular-nums">
            {player.rating}
          </span>
          <span className="retro-card__position mt-0.5 font-display text-[11px] font-bold tracking-[0.1em] uppercase">
            {slotLabel ?? player.position}
          </span>
          <span className="retro-card__badge mt-1 inline-flex items-center justify-center rounded-sm px-1 py-[1px] font-display text-[8px] font-bold tracking-[0.1em] uppercase">
            {player.clubCode}
          </span>
        </div>

        <JerseyAvatar
          number={player.jerseyNumber}
          clubCode={player.clubCode}
          era={player.era}
          size="sm"
          className="retro-card__avatar drop-shadow-[0_4px_6px_rgba(0,0,0,0.38)]"
        />
      </div>

      {/* Compact nameplate */}
      <div className="retro-card__nameplate relative z-10 mt-1.5 border-t pt-1 text-center">
        <p className="retro-card__name truncate font-display text-[13px] leading-tight font-extrabold tracking-[0.05em] uppercase">
          {player.shortName}
        </p>
      </div>
    </CardTag>
  );
}
