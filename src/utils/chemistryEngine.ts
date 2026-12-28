import type { FormationWithLinks } from '../data/formations';
import type { Player } from '../types/player';

export type LinkStrength = 'none' | 'weak' | 'strong' | 'perfect';

export const LINK_SCORE: Record<LinkStrength, number> = {
  none: 0,
  weak: 1,
  strong: 2,
  perfect: 3,
};

export interface LinkMatches {
  club: boolean;
  country: boolean;
  era: boolean;
}

export interface LinkEvaluation {
  strength: LinkStrength;
  score: number;
  matches: LinkMatches;
  isFilled: boolean;
}

export interface SquadLinkResult extends LinkEvaluation {
  fromSlotId: string;
  toSlotId: string;
}

export interface ChemistryResult {
  /** Normalized squad chemistry on a 0–100 scale. */
  chemistry: number;
  rawScore: number;
  maxScore: number;
  linkResults: SquadLinkResult[];
  counts: Record<LinkStrength, number>;
}

/**
 * Computes the rounded average overall rating of the currently drafted players.
 * Returns 0 when the squad is empty.
 */
export function calculateSquadRating(
  squad: Readonly<Record<string, Player | null | undefined>>,
): number {
  let total = 0;
  let count = 0;

  for (const player of Object.values(squad)) {
    if (!player) continue;
    total += player.rating;
    count += 1;
  }

  if (count === 0) {
    return 0;
  }

  return Math.round(total / count);
}

/**
 * Evaluates chemistry strength between two adjacent players based on shared
 * club code, nationality (countryCode), and card era.
 */
export function evaluateLink(
  playerA: Player | null | undefined,
  playerB: Player | null | undefined,
): LinkEvaluation {
  if (!playerA || !playerB) {
    return {
      strength: 'none',
      score: LINK_SCORE.none,
      matches: { club: false, country: false, era: false },
      isFilled: false,
    };
  }

  const club =
    playerA.clubCode.trim().toUpperCase() ===
    playerB.clubCode.trim().toUpperCase();
  const country =
    playerA.countryCode.trim().toUpperCase() ===
    playerB.countryCode.trim().toUpperCase();
  const era = playerA.era === playerB.era;

  const matchCount = Number(club) + Number(country) + Number(era);

  let strength: LinkStrength = 'none';
  if (matchCount === 3) {
    strength = 'perfect';
  } else if (matchCount === 2) {
    strength = 'strong';
  } else if (matchCount === 1) {
    strength = 'weak';
  }

  return {
    strength,
    score: LINK_SCORE[strength],
    matches: { club, country, era },
    isFilled: true,
  };
}

/**
 * Sums link scores across formation.links, normalizes onto a 0–100 scale,
 * and returns per-link metadata for pitch overlay rendering.
 */
export function calculateTotalChemistry(
  formation: FormationWithLinks,
  squad: Readonly<Record<string, Player | null | undefined>>,
): ChemistryResult {
  const counts: Record<LinkStrength, number> = {
    none: 0,
    weak: 0,
    strong: 0,
    perfect: 0,
  };

  let rawScore = 0;

  const linkResults: SquadLinkResult[] = formation.links.map(
    ([fromSlotId, toSlotId]) => {
      const evaluation = evaluateLink(squad[fromSlotId], squad[toSlotId]);
      rawScore += evaluation.score;
      counts[evaluation.strength] += 1;

      return {
        fromSlotId,
        toSlotId,
        ...evaluation,
      };
    },
  );

  const maxScore = formation.links.length * LINK_SCORE.perfect;
  const chemistry =
    maxScore > 0 ? Math.min(100, Math.round((rawScore / maxScore) * 100)) : 0;

  return {
    chemistry,
    rawScore,
    maxScore,
    linkResults,
    counts,
  };
}
