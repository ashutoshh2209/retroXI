import { TACTIC_PRESETS, type TacticId } from '../utils/matchEngine';

export interface TacticsSelectorProps {
  selectedId: TacticId;
  onChange: (tacticId: TacticId) => void;
  className?: string;
}

export function TacticsSelector({
  selectedId,
  onChange,
  className = '',
}: TacticsSelectorProps) {
  const activePreset = TACTIC_PRESETS.find((preset) => preset.id === selectedId);

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="font-display text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">
          Tactics
        </span>

        <div
          role="group"
          aria-label="Select tactical style"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/90 p-1 shadow-inner shadow-black/40"
        >
          {TACTIC_PRESETS.map((preset) => {
            const isActive = preset.id === selectedId;

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(preset.id)}
                className={[
                  'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-wide transition-all duration-200 sm:px-3.5',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
                  isActive
                    ? preset.activeClasses
                    : 'border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-100',
                ].join(' ')}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {activePreset && (
        <p className="text-xs text-slate-400">{activePreset.description}</p>
      )}
    </div>
  );
}
