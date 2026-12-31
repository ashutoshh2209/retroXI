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
        'group relative flex w-[62px] flex-col overflow-hidden rounded-lg border px-1 pt-1.5 pb-1 sm:w-[96px] sm:rounded-xl sm:px-2 sm:pt-2 sm:pb-1.5 md:w-[116px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span aria-hidden="true" className="retro-card__texture" />
      <span aria-hidden="true" className="retro-card__frame" />
      <span aria-hidden="true" className="retro-card__shine" />

      {/* Top row: Rating/Position/Club + Mini Jersey (shown from sm+) */}
      <div className="relative z-10 flex items-center justify-center gap-1 sm:justify-between">
        <div className="flex flex-col items-center leading-none">
          <span className="retro-card__rating font-display text-[17px] leading-[0.9] font-extrabold tabular-nums sm:text-[22px] md:text-[24px]">
            {player.rating}
          </span>
          <span className="retro-card__position mt-0.5 font-display text-[9px] font-bold tracking-[0.08em] uppercase sm:text-[10px] md:text-[11px]">
            {slotLabel ?? player.position}
          </span>
          <span className="retro-card__badge mt-0.5 inline-flex items-center justify-center rounded-sm px-1 py-[1px] font-display text-[7px] font-bold tracking-[0.08em] uppercase sm:mt-1 sm:text-[8px] sm:tracking-[0.1em]">
            {player.clubCode}
          </span>
        </div>

        <div className="hidden sm:block">
          <JerseyAvatar
            number={player.jerseyNumber}
            clubCode={player.clubCode}
            era={player.era}
            size="sm"
            className="retro-card__avatar drop-shadow-[0_4px_6px_rgba(0,0,0,0.38)]"
          />
        </div>
      </div>

      {/* Compact nameplate */}
      <div className="retro-card__nameplate relative z-10 mt-1 border-t pt-0.5 text-center sm:mt-1.5 sm:pt-1">
        <p className="retro-card__name truncate font-display text-[9.5px] leading-tight font-extrabold tracking-[0.03em] uppercase sm:text-[12px] sm:tracking-[0.05em] md:text-[13px]">
          {player.shortName}
        </p>
      </div>
    </CardTag>
  );
}
