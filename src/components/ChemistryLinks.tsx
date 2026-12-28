import type { FormationSlotDefinition } from '../types/player';
import type { LinkStrength, SquadLinkResult } from '../utils/chemistryEngine';

export interface ChemistryLinksProps {
  slots: readonly FormationSlotDefinition[];
  links: readonly SquadLinkResult[];
}

interface LinkVisualStyle {
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string;
  opacity: number;
  glowFilter?: string;
  glowStroke?: string;
  glowWidth?: number;
}

const LINK_STYLES: Record<LinkStrength, LinkVisualStyle> = {
  none: {
    stroke: 'rgba(148, 163, 184, 0.34)',
    strokeWidth: 0.42,
    strokeDasharray: '1.1 1.1',
    opacity: 0.85,
  },
  weak: {
    stroke: '#f59e0b',
    strokeWidth: 0.62,
    opacity: 0.92,
    glowStroke: 'rgba(245, 158, 11, 0.3)',
    glowWidth: 1.5,
  },
  strong: {
    stroke: '#34d399',
    strokeWidth: 0.78,
    opacity: 0.96,
    glowStroke: 'rgba(52, 211, 153, 0.34)',
    glowWidth: 1.9,
  },
  perfect: {
    stroke: 'url(#chemistry-perfect-grad)',
    strokeWidth: 0.95,
    opacity: 1,
    glowFilter: 'url(#chemistry-perfect-glow)',
    glowStroke: 'rgba(34, 211, 238, 0.45)',
    glowWidth: 2.3,
  },
};

export function ChemistryLinks({ slots, links }: ChemistryLinksProps) {
  const slotMap = new Map(slots.map((slot) => [slot.slotId, slot]));

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-full w-full"
    >
      <defs>
        <linearGradient
          id="chemistry-perfect-grad"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>

        <filter
          id="chemistry-perfect-glow"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
        >
          <feGaussianBlur stdDeviation="0.55" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {links.map((link) => {
        const from = slotMap.get(link.fromSlotId);
        const to = slotMap.get(link.toSlotId);
        if (!from || !to) {
          return null;
        }

        const isUnfilled = !link.isFilled;
        const visual = LINK_STYLES[link.strength];
        const key = `${link.fromSlotId}-${link.toSlotId}`;
        const dashArray = isUnfilled
          ? '1.2 1.2'
          : link.strength === 'none'
            ? undefined
            : visual.strokeDasharray;
        const stroke = isUnfilled
          ? 'rgba(203, 213, 225, 0.24)'
          : link.strength === 'none'
            ? 'rgba(148, 163, 184, 0.5)'
            : visual.stroke;
        const strokeWidth = isUnfilled
          ? 0.34
          : link.strength === 'none'
            ? 0.5
            : visual.strokeWidth;

        return (
          <g key={key}>
            {visual.glowStroke && link.isFilled && (
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={visual.glowStroke}
                strokeWidth={visual.glowWidth}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            )}
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeLinecap="round"
              opacity={isUnfilled ? 0.78 : visual.opacity}
              filter={link.isFilled ? visual.glowFilter : undefined}
              className="transition-all duration-300"
            />
          </g>
        );
      })}
    </svg>
  );
}
