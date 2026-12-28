import type { LinkStrength } from '../utils/chemistryEngine';

export interface SquadStatsBarProps {
  rating: number;
  chemistry: number;
  linkCounts?: Record<LinkStrength, number>;
}

const MAX_RATING = 99;
const MAX_CHEMISTRY = 100;
const MAX_COMBINED = MAX_RATING + MAX_CHEMISTRY;

function clampPercent(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((value / max) * 100)));
}

function getRatingTierLabel(rating: number): { label: string; color: string } {
  if (rating === 0) return { label: 'Empty', color: 'text-slate-400' };
  if (rating >= 90) return { label: 'Iconic', color: 'text-cyan-300' };
  if (rating >= 85) return { label: 'Elite', color: 'text-amber-300' };
  if (rating >= 80) return { label: 'Strong', color: 'text-emerald-300' };
  return { label: 'Developing', color: 'text-slate-300' };
}

function getChemistryTierLabel(chemistry: number): {
  label: string;
  color: string;
} {
  if (chemistry === 0) return { label: 'No Links', color: 'text-slate-400' };
  if (chemistry >= 75) return { label: 'Electric', color: 'text-cyan-300' };
  if (chemistry >= 45) return { label: 'Synced', color: 'text-emerald-300' };
  return { label: 'Building', color: 'text-amber-300' };
}

export function SquadStatsBar({
  rating,
  chemistry,
  linkCounts,
}: SquadStatsBarProps) {
  const combined = rating + chemistry;
  const ratingPct = clampPercent(rating, MAX_RATING);
  const chemistryPct = clampPercent(chemistry, MAX_CHEMISTRY);
  const combinedPct = clampPercent(combined, MAX_COMBINED);

  const ratingTier = getRatingTierLabel(rating);
  const chemistryTier = getChemistryTierLabel(chemistry);

  return (
    <section
      aria-label="Squad rating and chemistry"
      className="rounded-2xl border border-slate-800/80 bg-slate-900/70 p-4 backdrop-blur-sm sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Overall Rating */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
              Overall Rating
            </span>
            <span className={`text-[11px] font-semibold ${ratingTier.color}`}>
              {ratingTier.label}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-extrabold text-amber-300 tabular-nums">
              {rating}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              / {MAX_RATING}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Overall Rating"
            aria-valuemin={0}
            aria-valuemax={MAX_RATING}
            aria-valuenow={rating}
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300 ease-out"
              style={{ width: `${ratingPct}%` }}
            />
          </div>
        </div>

        {/* Chemistry Score */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
              Chemistry
            </span>
            <span
              className={`text-[11px] font-semibold ${chemistryTier.color}`}
            >
              {chemistryTier.label}
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-extrabold text-emerald-400 tabular-nums">
              {chemistry}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              / {MAX_CHEMISTRY}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Chemistry Score"
            aria-valuemin={0}
            aria-valuemax={MAX_CHEMISTRY}
            aria-valuenow={chemistry}
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-300 transition-all duration-300 ease-out"
              style={{ width: `${chemistryPct}%` }}
            />
          </div>
        </div>

        {/* Combined Score */}
        <div className="rounded-xl border border-amber-400/25 bg-gradient-to-br from-slate-950/90 to-slate-900/90 p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.16em] text-slate-300 uppercase">
              Combined Score
            </span>
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-cyan-300 uppercase">
              OVR + CHEM
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-extrabold text-white tabular-nums">
              {combined}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              / {MAX_COMBINED}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Combined Score"
            aria-valuemin={0}
            aria-valuemax={MAX_COMBINED}
            aria-valuenow={combined}
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-300 transition-all duration-300 ease-out"
              style={{ width: `${combinedPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Compact Link Strength Legend */}
      {linkCounts && (
        <div className="mt-3 flex flex-wrap items-center justify-end gap-x-4 gap-y-1.5 border-t border-slate-800/80 pt-3 text-[11px] font-medium text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-full border border-dashed border-slate-400/60 bg-slate-500/20" />
            None / Empty
            <span className="font-semibold text-slate-300 tabular-nums">
              ({linkCounts.none})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-amber-400" />
            Weak
            <span className="font-semibold text-amber-300 tabular-nums">
              ({linkCounts.weak})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-emerald-400" />
            Strong
            <span className="font-semibold text-emerald-300 tabular-nums">
              ({linkCounts.strong})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-4 rounded-full bg-gradient-to-r from-cyan-300 via-yellow-200 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.65)]" />
            Perfect
            <span className="font-semibold text-cyan-300 tabular-nums">
              ({linkCounts.perfect})
            </span>
          </span>
        </div>
      )}
    </section>
  );
}
