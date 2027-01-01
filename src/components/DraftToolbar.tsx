export interface DraftToolbarProps {
  draftedCount: number;
  totalSlots?: number;
  canReroll?: boolean;
  isExporting?: boolean;
  shareCopied?: boolean;
  hasAnyPlayers?: boolean;
  onReroll?: () => void;
  onCopyShareLink?: () => void;
  onExportPng?: () => void;
  onSimulateMatch?: () => void;
  onReset: () => void;
}

export function DraftToolbar({
  draftedCount,
  totalSlots = 11,
  canReroll = false,
  isExporting = false,
  shareCopied = false,
  hasAnyPlayers,
  onReroll,
  onCopyShareLink,
  onExportPng,
  onSimulateMatch,
  onReset,
}: DraftToolbarProps) {
  const canShare = hasAnyPlayers ?? draftedCount > 0;
  const pct = totalSlots > 0 ? Math.min(100, (draftedCount / totalSlots) * 100) : 0;
  const isComplete = draftedCount >= totalSlots && totalSlots > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/65 px-4 py-3 backdrop-blur-sm sm:px-5">
      {/* Progress */}
      <div className="flex min-w-[190px] flex-1 flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
            Draft Progress
          </span>
          <span
            className={[
              'font-display text-base font-extrabold tabular-nums',
              isComplete ? 'text-emerald-400' : 'text-white',
            ].join(' ')}
          >
            {draftedCount} / {totalSlots} Drafted
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={draftedCount}
          aria-valuemin={0}
          aria-valuemax={totalSlots}
          aria-label="Draft progress"
          className="h-2 w-full overflow-hidden rounded-full bg-slate-800"
        >
          <div
            className={[
              'h-full rounded-full transition-all duration-300 ease-out',
              isComplete
                ? 'bg-gradient-to-r from-emerald-400 to-teal-300'
                : 'bg-gradient-to-r from-amber-400 to-emerald-400',
            ].join(' ')}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {onCopyShareLink && (
          <button
            type="button"
            onClick={onCopyShareLink}
            disabled={!canShare}
            title={
              canShare
                ? 'Copy a shareable link containing your exact XI and bench'
                : 'Draft at least one player to generate a share link'
            }
            className={[
              'cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold tracking-wide uppercase transition disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm',
              shareCopied
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                : 'border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:border-indigo-300 hover:bg-indigo-500/25',
            ].join(' ')}
          >
            {shareCopied ? 'Copied!' : 'Copy Share Link'}
          </button>
        )}
        {onExportPng && (
          <button
            type="button"
            onClick={onExportPng}
            disabled={draftedCount === 0 || isExporting}
            title={
              draftedCount === 0
                ? 'Draft at least one player to export a PNG'
                : 'Download your squad stats and pitch as a PNG image'
            }
            className="cursor-pointer rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold tracking-wide text-cyan-200 uppercase transition hover:border-cyan-300 hover:bg-cyan-500/25 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            {isExporting ? 'Exporting…' : 'Export Squad PNG'}
          </button>
        )}
        {onSimulateMatch && (
          <button
            type="button"
            onClick={onSimulateMatch}
            disabled={!isComplete}
            title={
              isComplete
                ? 'Simulate a match with your completed XI'
                : `Draft all ${totalSlots} players to unlock match simulation`
            }
            className="cursor-pointer rounded-xl border border-amber-400/50 bg-amber-400/20 px-3.5 py-2 text-xs font-bold tracking-wide text-amber-200 uppercase transition hover:border-amber-300 hover:bg-amber-400/30 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            Simulate Match
          </button>
        )}
        {onReroll && (
          <button
            type="button"
            onClick={onReroll}
            disabled={!canReroll}
            className="cursor-pointer rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold tracking-wide text-emerald-200 uppercase transition hover:border-emerald-400 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            Reroll Pool
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          disabled={draftedCount === 0}
          className="cursor-pointer rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-rose-200 uppercase transition hover:border-rose-400 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
        >
          Reset Draft
        </button>
      </div>
    </div>
  );
}
