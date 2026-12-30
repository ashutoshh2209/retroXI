import type { EraFilter } from '../types/player';

export interface EraFilterOption {
  value: EraFilter;
  label: string;
  activeClasses: string;
}

const ERA_OPTIONS: readonly EraFilterOption[] = [
  {
    value: 'all',
    label: 'All Eras',
    activeClasses:
      'border-amber-400/60 bg-amber-400/15 text-amber-300 shadow-[0_0_14px_-6px_rgba(251,191,36,0.65)]',
  },
  {
    value: 'modern',
    label: 'Modern',
    activeClasses:
      'border-emerald-400/60 bg-emerald-400/15 text-emerald-300 shadow-[0_0_14px_-6px_rgba(52,211,153,0.65)]',
  },
  {
    value: 'vintage',
    label: 'Vintage (90s–00s)',
    activeClasses:
      'border-orange-400/60 bg-orange-400/15 text-orange-300 shadow-[0_0_14px_-6px_rgba(251,146,60,0.65)]',
  },
  {
    value: 'icon',
    label: 'Icons Only',
    activeClasses:
      'border-cyan-400/60 bg-cyan-400/15 text-cyan-200 shadow-[0_0_14px_-6px_rgba(34,211,238,0.65)]',
  },
];

export interface EraFilterToggleProps {
  value: EraFilter;
  onChange: (filter: EraFilter) => void;
  availableCount?: number;
  className?: string;
}

export function EraFilterToggle({
  value,
  onChange,
  availableCount,
  className = '',
}: EraFilterToggleProps) {
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`.trim()}>
      <span className="font-display text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">
        Era Pool
      </span>

      <div
        role="group"
        aria-label="Filter draft pool by era"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 p-1 shadow-inner shadow-black/40"
      >
        {ERA_OPTIONS.map((option) => {
          const isActive = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
              className={[
                'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 sm:px-3.5',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
                isActive
                  ? option.activeClasses
                  : 'border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-100',
              ].join(' ')}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {typeof availableCount === 'number' && (
        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
          {availableCount} available
        </span>
      )}
    </div>
  );
}
