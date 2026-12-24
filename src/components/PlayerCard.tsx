import type { Era, Player } from '../types/player';
import { JerseyAvatar } from './JerseyAvatar';

const ERA_LABELS: Record<Era, string> = {
  modern: 'MODERN',
  '2000s': "2000's",
  '90s': "90's",
  icon: 'ICON',
};

const STAT_ENTRIES = [
  { key: 'pac', label: 'PAC' },
  { key: 'dri', label: 'DRI' },
  { key: 'sho', label: 'SHO' },
  { key: 'def', label: 'DEF' },
  { key: 'pas', label: 'PAS' },
  { key: 'phy', label: 'PHY' },
] as const;

export interface PlayerCardProps {
  player: Player;
  onClick?: (player: Player) => void;
  selected?: boolean;
  className?: string;
}

export function PlayerCard({
  player,
  onClick,
  selected = false,
  className = '',
}: PlayerCardProps) {
  const interactive = Boolean(onClick);
  const CardTag = interactive ? 'button' : 'article';

  return (
    <CardTag
      type={interactive ? 'button' : undefined}
      onClick={interactive ? () => onClick?.(player) : undefined}
      aria-label={`${player.name}, ${player.rating} overall ${player.position}, ${player.era} era`}
      className={[
        'retro-card',
        `retro-card--${player.era}`,
        selected ? 'retro-card--selected' : '',
        interactive ? 'cursor-pointer text-left' : '',
        'group relative flex w-[236px] flex-col overflow-hidden rounded-[18px] border p-3.5 text-slate-100',
        'bg-slate-900 border-slate-700 shadow-lg',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Decorative sheen & inner frame layers */}
      <span aria-hidden="true" className="retro-card__texture" />
      <span aria-hidden="true" className="retro-card__frame" />
      <span aria-hidden="true" className="retro-card__shine" />

      {/* Top metadata row: Era pill */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="retro-card__era-badge inline-flex items-center rounded-sm px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.16em] uppercase">
          {ERA_LABELS[player.era]}
        </span>
        <span className="retro-card__tier text-[10px] font-semibold tracking-[0.14em] uppercase opacity-75">
          #{player.jerseyNumber}
        </span>
      </div>

      {/* Upper showcase: Rating/badges rail + Jersey avatar */}
      <div className="relative z-10 mt-2 flex items-center justify-between gap-2">
        <div className="flex flex-col items-center">
          <span className="retro-card__rating font-display text-[48px] leading-[0.88] font-extrabold tracking-tight tabular-nums">
            {player.rating}
          </span>
          <span className="retro-card__position mt-1 font-display text-base font-bold tracking-[0.14em] uppercase">
            {player.position}
          </span>

          <div className="retro-card__divider my-2 h-px w-10 opacity-40" />

          <div className="flex flex-col items-center gap-1.5">
            <span
              title={`Club code: ${player.clubCode}`}
              className="retro-card__badge inline-flex h-5 min-w-[42px] items-center justify-center rounded-sm px-1.5 font-display text-[11px] font-bold tracking-[0.12em] uppercase"
            >
              {player.clubCode}
            </span>
            <span
              title={`Country code: ${player.countryCode}`}
              className="retro-card__badge retro-card__badge--country inline-flex h-5 min-w-[42px] items-center justify-center rounded-sm px-1.5 font-display text-[11px] font-bold tracking-[0.14em] uppercase"
            >
              {player.countryCode}
            </span>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-1">
          <JerseyAvatar
            number={player.jerseyNumber}
            clubCode={player.clubCode}
            era={player.era}
            size="lg"
            className="retro-card__avatar drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.03]"
          />
        </div>
      </div>

      {/* Nameplate */}
      <div className="retro-card__nameplate relative z-10 mt-2.5 border-y py-1.5 text-center">
        <h3 className="retro-card__name truncate font-display text-[22px] leading-tight font-extrabold tracking-[0.06em] uppercase">
          {player.shortName}
        </h3>
        <p className="retro-card__fullname truncate text-[10px] font-medium tracking-[0.08em] uppercase opacity-70">
          {player.name}
        </p>
      </div>

      {/* 6-attribute stats grid */}
      <dl className="retro-card__stats relative z-10 mt-2.5 grid grid-cols-2 gap-x-5 gap-y-1 px-2">
        {STAT_ENTRIES.map(({ key, label }) => (
          <div
            key={key}
            className="retro-card__stat-row flex items-baseline justify-between gap-2"
          >
            <dd className="retro-card__stat-value font-display text-[19px] leading-tight font-extrabold tabular-nums">
              {player.stats[key]}
            </dd>
            <dt className="retro-card__stat-label font-display text-[13px] font-semibold tracking-[0.1em] uppercase opacity-80">
              {label}
            </dt>
          </div>
        ))}
      </dl>

      {/* Bottom footer ornament */}
      <div className="relative z-10 mt-2.5 flex items-center justify-center gap-2 opacity-60">
        <span className="retro-card__divider h-px flex-1" />
        <span className="font-display text-[9px] font-bold tracking-[0.22em] uppercase">
          RetroXI
        </span>
        <span className="retro-card__divider h-px flex-1" />
      </div>
    </CardTag>
  );
}
