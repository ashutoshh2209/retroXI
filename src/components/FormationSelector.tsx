import type {
  FormationWithLinks,
  SupportedFormationId,
} from '../data/formations';

export interface FormationSelectorProps {
  formations: readonly FormationWithLinks[];
  selectedId: SupportedFormationId;
  onChange: (formationId: SupportedFormationId) => void;
  className?: string;
}

export function FormationSelector({
  formations,
  selectedId,
  onChange,
  className = '',
}: FormationSelectorProps) {
  const activeFormation = formations.find((f) => f.id === selectedId);

  return (
    <div className={`flex flex-col gap-2.5 ${className}`.trim()}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display text-xs font-semibold tracking-[0.18em] text-slate-400 uppercase">
          Formation
        </span>

        <div
          role="group"
          aria-label="Select formation"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1 shadow-inner shadow-black/40"
        >
          {formations.map((formation) => {
            const isActive = formation.id === selectedId;

            return (
              <button
                key={formation.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(formation.id)}
                className={[
                  'cursor-pointer rounded-lg px-4 py-1.5 font-display text-base font-bold tracking-[0.1em] transition-all duration-200',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400',
                  isActive
                    ? 'border border-amber-400/60 bg-amber-400/15 text-amber-300 shadow-[0_0_16px_-6px_rgba(251,191,36,0.65)]'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/80 hover:text-slate-100',
                ].join(' ')}
              >
                {formation.name}
              </button>
            );
          })}
        </div>
      </div>

      {activeFormation && (
        <p className="text-xs text-slate-400">{activeFormation.description}</p>
      )}
    </div>
  );
}
