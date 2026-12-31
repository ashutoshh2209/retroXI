import type { ReactNode } from 'react';

export interface FootballPitchProps {
  /** Optional layer rendered beneath slots (e.g., future chemistry link lines). */
  overlay?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function FootballPitch({
  overlay,
  children,
  className = '',
}: FootballPitchProps) {
  return (
    <div
      className={[
        'relative mx-auto w-full max-w-[820px] overflow-hidden rounded-2xl border border-emerald-900/70 sm:rounded-3xl',
        'shadow-[0_28px_70px_-24px_rgba(0,0,0,0.88),inset_0_0_0_1px_rgba(167,243,208,0.08)]',
        'aspect-[70/96] min-h-[470px] sm:aspect-[70/92] sm:min-h-[660px] md:min-h-[700px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        backgroundImage: [
          'radial-gradient(ellipse at 50% 45%, rgba(52, 211, 153, 0.18) 0%, transparent 62%)',
          'repeating-linear-gradient(to bottom, #0f5c3a 0px, #0f5c3a 7.69%, #0b4a2f 7.69%, #0b4a2f 15.38%)',
        ].join(', '),
      }}
    >
      {/* Subtle pitch texture / floodlight vignette for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(ellipse at center, transparent 48%, rgba(2, 6, 23, 0.62) 100%)',
            'linear-gradient(to bottom, rgba(2, 6, 23, 0.25) 0%, transparent 18%, transparent 82%, rgba(2, 6, 23, 0.3) 100%)',
          ].join(', '),
        }}
      />

      {/* Pure SVG pitch markings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 700 920"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
      >
        <g
          fill="none"
          stroke="rgba(236, 253, 245, 0.42)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Outer touchlines & goal lines */}
          <rect x="28" y="30" width="644" height="860" rx="4" />

          {/* Subtle goal nets */}
          <rect
            x="298"
            y="14"
            width="104"
            height="16"
            fill="rgba(236, 253, 245, 0.06)"
            stroke="rgba(236, 253, 245, 0.32)"
          />
          <rect
            x="298"
            y="890"
            width="104"
            height="16"
            fill="rgba(236, 253, 245, 0.06)"
            stroke="rgba(236, 253, 245, 0.32)"
          />

          {/* Halfway line & center circle */}
          <line x1="28" y1="460" x2="672" y2="460" />
          <circle cx="350" cy="460" r="82" />
          <circle
            cx="350"
            cy="460"
            r="4.5"
            fill="rgba(236, 253, 245, 0.55)"
            stroke="none"
          />

          {/* Top penalty box, 6-yard box, spot, and arc */}
          <rect x="150" y="30" width="400" height="148" />
          <rect x="250" y="30" width="200" height="54" />
          <circle
            cx="350"
            cy="132"
            r="3.5"
            fill="rgba(236, 253, 245, 0.55)"
            stroke="none"
          />
          <path d="M 284 178 A 82 82 0 0 0 416 178" />

          {/* Bottom penalty box, 6-yard box, spot, and arc */}
          <rect x="150" y="742" width="400" height="148" />
          <rect x="250" y="836" width="200" height="54" />
          <circle
            cx="350"
            cy="788"
            r="3.5"
            fill="rgba(236, 253, 245, 0.55)"
            stroke="none"
          />
          <path d="M 284 742 A 82 82 0 0 1 416 742" />

          {/* Corner arcs */}
          <path d="M 28 50 A 20 20 0 0 0 48 30" />
          <path d="M 652 30 A 20 20 0 0 0 672 50" />
          <path d="M 28 870 A 20 20 0 0 1 48 890" />
          <path d="M 652 890 A 20 20 0 0 1 672 870" />
        </g>
      </svg>

      {/* Optional chemistry link overlay */}
      {overlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[5]"
        >
          {overlay}
        </div>
      )}

      {/* Positioned formation slots */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
