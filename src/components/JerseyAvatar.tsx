import { useId } from 'react';
import type { Era } from '../types/player';

interface JerseyPalette {
  primary: string;
  secondary: string;
  accent: string;
  numeral: string;
}

const CLUB_PALETTES: Record<string, JerseyPalette> = {
  VAL: { primary: '#f8fafc', secondary: '#1e293b', accent: '#f97316', numeral: '#0f172a' },
  LDN: { primary: '#b91c1c', secondary: '#fef2f2', accent: '#fbbf24', numeral: '#ffffff' },
  OSK: { primary: '#0f766e', secondary: '#ccfbf1', accent: '#2dd4bf', numeral: '#f0fdfa' },
  PAR: { primary: '#1e3a8a', secondary: '#dc2626', accent: '#f8fafc', numeral: '#f8fafc' },
  TUR: { primary: '#1f2937', secondary: '#f3f4f6', accent: '#eab308', numeral: '#f8fafc' },
  DOR: { primary: '#facc15', secondary: '#111827', accent: '#374151', numeral: '#111827' },
  LIS: { primary: '#15803d', secondary: '#f0fdf4', accent: '#4ade80', numeral: '#ffffff' },
  MCR: { primary: '#0284c7', secondary: '#e0f2fe', accent: '#0c4a6e', numeral: '#ffffff' },
  SEV: { primary: '#fef2f2', secondary: '#dc2626', accent: '#991b1b', numeral: '#991b1b' },
  MAR: { primary: '#f8fafc', secondary: '#0284c7', accent: '#38bdf8', numeral: '#0369a1' },
  NAP: { primary: '#38bdf8', secondary: '#0c4a6e', accent: '#f8fafc', numeral: '#082f49' },
  AMS: { primary: '#dc2626', secondary: '#f8fafc', accent: '#111827', numeral: '#ffffff' },
  ZUR: { primary: '#1d4ed8', secondary: '#f8fafc', accent: '#93c5fd', numeral: '#ffffff' },
  BAV: { primary: '#991b1b', secondary: '#fef3c7', accent: '#1e3a8a', numeral: '#fef3c7' },
  BUA: { primary: '#7dd3fc', secondary: '#f8fafc', accent: '#0f172a', numeral: '#0f172a' },
  RIO: { primary: '#eab308', secondary: '#15803d', accent: '#1d4ed8', numeral: '#14532d' },
};

const ERA_FALLBACK_PALETTES: Record<Era, JerseyPalette> = {
  modern: { primary: '#0f172a', secondary: '#38bdf8', accent: '#f59e0b', numeral: '#f8fafc' },
  '2000s': { primary: '#1e40af', secondary: '#e2e8f0', accent: '#60a5fa', numeral: '#ffffff' },
  '90s': { primary: '#7f1d1d', secondary: '#f5efe2', accent: '#d97706', numeral: '#f5efe2' },
  icon: { primary: '#f5efe0', secondary: '#8b6f3d', accent: '#c9a44c', numeral: '#2b2214' },
};

const SIZE_MAP = {
  sm: 'h-12 w-12',
  md: 'h-24 w-24',
  lg: 'h-28 w-28',
} as const;

export interface JerseyAvatarProps {
  number: number;
  clubCode: string;
  era: Era;
  size?: keyof typeof SIZE_MAP;
  className?: string;
}

export function JerseyAvatar({
  number,
  clubCode,
  era,
  size = 'md',
  className = '',
}: JerseyAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const palette =
    CLUB_PALETTES[clubCode.toUpperCase()] ?? ERA_FALLBACK_PALETTES[era];

  const isIcon = era === 'icon';
  const fillPrimary = isIcon ? '#f6f0e2' : palette.primary;
  const fillSecondary = isIcon ? '#a6823a' : palette.secondary;
  const fillAccent = isIcon ? '#5a4320' : palette.accent;
  const numeralColor = isIcon ? '#2b2111' : palette.numeral;
  const jerseyOutline = isIcon ? '#8f6d2c' : 'rgba(15, 23, 42, 0.45)';

  return (
    <svg
      viewBox="0 0 120 112"
      role="img"
      aria-label={`${clubCode} #${number} ${era} era jersey`}
      className={`${SIZE_MAP[size]} shrink-0 select-none ${className}`}
    >
      <defs>
        <clipPath id={`jersey-clip-${uid}`}>
          <path d="M36 12 L18 22 L6 46 L24 55 L30 42 L30 102 Q60 107 90 102 L90 42 L96 55 L114 46 L102 22 L84 12 Q60 24 36 12 Z" />
        </clipPath>
        <linearGradient id={`jersey-shade-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="60" cy="106" rx="28" ry="4" fill="#000000" opacity="0.28" />

      {/* Main jersey body clipped for era patterns */}
      <g clipPath={`url(#jersey-clip-${uid})`}>
        <rect x="0" y="0" width="120" height="112" fill={fillPrimary} />

        {/* Era-specific pattern treatments */}
        {era === '90s' && (
          <g opacity="0.22" fill={fillSecondary}>
            <rect x="34" y="0" width="9" height="112" />
            <rect x="55" y="0" width="9" height="112" />
            <rect x="76" y="0" width="9" height="112" />
          </g>
        )}

        {era === '2000s' && (
          <g opacity="0.88" fill={fillSecondary}>
            <path d="M26 32 L38 40 L36 108 L26 108 Z" />
            <path d="M94 32 L82 40 L84 108 L94 108 Z" />
          </g>
        )}

        {era === 'modern' && (
          <g>
            <path
              d="M22 72 L102 42 L102 52 L22 82 Z"
              fill={fillSecondary}
              opacity="0.22"
            />
            <path
              d="M22 84 L102 54 L102 58 L22 88 Z"
              fill={fillAccent}
              opacity="0.6"
            />
          </g>
        )}

        {era === 'icon' && (
          <g>
            <rect x="0" y="40" width="120" height="3" fill={fillSecondary} opacity="0.7" />
            <rect x="0" y="84" width="120" height="4" fill={fillSecondary} opacity="0.55" />
            <rect x="28" y="10" width="3" height="98" fill={fillSecondary} opacity="0.2" />
            <rect x="89" y="10" width="3" height="98" fill={fillSecondary} opacity="0.2" />
          </g>
        )}

        {/* Sleeve cuffs */}
        <path
          d="M8 42 L26 51 L24 57 L6 48 Z"
          fill={fillAccent}
          opacity="0.95"
        />
        <path
          d="M112 42 L94 51 L96 57 L114 48 Z"
          fill={fillAccent}
          opacity="0.95"
        />

        {/* Collar trim by era */}
        {era === '90s' ? (
          <g>
            <path
              d="M36 11 L48 29 L60 21 L72 29 L84 11 L78 8 Q60 19 42 8 Z"
              fill={fillSecondary}
              stroke={fillAccent}
              strokeWidth="1.2"
            />
            <rect x="58.5" y="21" width="3" height="10" fill={fillAccent} />
          </g>
        ) : era === '2000s' ? (
          <path
            d="M38 11 L60 32 L82 11 L76 9 L60 25 L44 9 Z"
            fill={fillAccent}
          />
        ) : (
          <path
            d="M36 12 Q60 29 84 12 L79 9 Q60 22 41 9 Z"
            fill={fillAccent}
          />
        )}

        {/* Subtle chest fabric highlight/shade */}
        <rect x="0" y="0" width="120" height="112" fill={`url(#jersey-shade-${uid})`} />
      </g>

      {/* Crisp jersey silhouette outline */}
      <path
        d="M36 12 L18 22 L6 46 L24 55 L30 42 L30 102 Q60 107 90 102 L90 42 L96 55 L114 46 L102 22 L84 12 Q60 24 36 12 Z"
        fill="none"
        stroke={jerseyOutline}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Inner neckline opening */}
      <path
        d="M41 11 Q60 21 79 11 Q60 6 41 11 Z"
        fill={isIcon ? '#6e5225' : '#0f172a'}
        opacity="0.32"
      />

      {/* Squad Number */}
      <text
        x="60"
        y="71"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={numeralColor}
        stroke={isIcon ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.22)'}
        strokeWidth={isIcon ? '0.6' : '0.8'}
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: number >= 10 ? '36px' : '38px',
          fontWeight: 800,
          letterSpacing: '-0.03em',
        }}
      >
        {number}
      </text>
    </svg>
  );
}
