export type MatchOutcome = 'win' | 'draw' | 'loss';

export type MatchEventType = 'goal' | 'save' | 'assist' | 'chance';

export type TacticId =
  | 'high-press'
  | 'counter-attack'
  | 'tiki-taka'
  | 'park-the-bus';

export interface TacticPreset {
  id: TacticId;
  label: string;
  description: string;
  activeClasses: string;
  /** Slight adjustment to effective team power in match simulation. */
  powerBonus: number;
  /** Additional chemistry bonus scaled by userChemistry / 100. */
  chemistrySynergy: number;
  /** Adjustment to base draw likelihood in percentage points. */
  drawDelta: number;
  /** Goal ceiling modifier for lower- or higher-scoring matches. */
  maxGoalAdjust: number;
}

export const TACTIC_PRESETS: readonly TacticPreset[] = [
  {
    id: 'high-press',
    label: 'High Press',
    description:
      'Aggressive front-foot pressing that lowers draws and fuels high-tempo chances.',
    activeClasses:
      'border-rose-400/60 bg-rose-500/15 text-rose-200 shadow-[0_0_14px_-6px_rgba(251,113,133,0.65)]',
    powerBonus: 1.4,
    chemistrySynergy: 0.4,
    drawDelta: -4,
    maxGoalAdjust: 1,
  },
  {
    id: 'counter-attack',
    label: 'Counter-Attack',
    description:
      'Compact shape springing rapid transitions behind the opponent back line.',
    activeClasses:
      'border-amber-400/60 bg-amber-400/15 text-amber-200 shadow-[0_0_14px_-6px_rgba(251,191,36,0.65)]',
    powerBonus: 1.0,
    chemistrySynergy: 0.6,
    drawDelta: -1,
    maxGoalAdjust: 0,
  },
  {
    id: 'tiki-taka',
    label: 'Tiki-Taka',
    description:
      'Short-passing control that rewards high squad chemistry with clinical build-up.',
    activeClasses:
      'border-cyan-400/60 bg-cyan-500/15 text-cyan-200 shadow-[0_0_14px_-6px_rgba(34,211,238,0.65)]',
    powerBonus: 0.4,
    chemistrySynergy: 2.2,
    drawDelta: 1,
    maxGoalAdjust: 0,
  },
  {
    id: 'park-the-bus',
    label: 'Park the Bus',
    description:
      'Disciplined low block that boosts draw resilience and keeps scores tight.',
    activeClasses:
      'border-emerald-400/60 bg-emerald-500/15 text-emerald-200 shadow-[0_0_14px_-6px_rgba(52,211,153,0.65)]',
    powerBonus: 0.5,
    chemistrySynergy: 0.8,
    drawDelta: 7,
    maxGoalAdjust: -1,
  },
];

export const DEFAULT_TACTIC_ID: TacticId = 'counter-attack';

export function getTacticPreset(tacticId: TacticId): TacticPreset {
  return (
    TACTIC_PRESETS.find((preset) => preset.id === tacticId) ??
    TACTIC_PRESETS[1]
  );
}

export interface MatchEvent {
  minute: number;
  side: 'user' | 'opponent';
  type: MatchEventType;
  label: string;
  description: string;
}

export interface MatchProbabilities {
  win: number;
  draw: number;
  loss: number;
}

export interface OpponentSquad {
  name: string;
  rating: number;
  chemistry: number;
}

export interface MatchSimulationResult {
  opponent: OpponentSquad;
  tactic: TacticPreset;
  userRating: number;
  userChemistry: number;
  userScore: number;
  opponentScore: number;
  outcome: MatchOutcome;
  probabilities: MatchProbabilities;
  events: MatchEvent[];
}

const OPPONENT_NAMES: readonly string[] = [
  'Athletic Valletta',
  'Northgate Legends XI',
  'Metropolitan 90s',
  'Coastal Heritage FC',
  'Ironbridge Classics',
  'Harborview All-Stars',
  'Continental Vintage XI',
  'Crownfield Rovers',
  'Silvercrest Icons',
  'Redwood United XI',
];

const USER_GOAL_LINES_BY_TACTIC: Record<TacticId, readonly string[]> = {
  'high-press': [
    'High turnover inside the final third sets up an instant strike.',
    'Relentless counter-press forces an error and a composed low finish.',
    'Quick pressing trap wins possession high and ends in the top corner.',
  ],
  'counter-attack': [
    'Lightning breakaway down the flank finished clinically across the keeper.',
    'Length-of-the-pitch counter ends with a calm one-on-one chip.',
    'Blistering transition splits the high line before anyone recovers.',
  ],
  'tiki-taka': [
    'Fourteen-pass carousel unlocks the box for an effortless tap-in.',
    'Crisp one-touch triangles leave the defense chasing shadows.',
    'Patient midfield probing opens a killer seam for a curled finish.',
  ],
  'park-the-bus': [
    'Steely defense clears danger and launches a rare, clinical breakaway goal.',
    'Deflected set-piece scramble falls kindly at the far post.',
    'Disciplined low block absorbs pressure before striking late on the counter.',
  ],
};

const TACTIC_ASSIST_LINES: Record<TacticId, readonly string[]> = {
  'high-press': [
    'Tenacious midfield recovery sparks a wave of attacking pressure.',
    'Aggressively stepped-up back line keeps the opponent pinned deep.',
  ],
  'counter-attack': [
    'Direct diagonal ball releases the winger into acres of open grass.',
    'Early vertical pass beats the midfield press in a single stride.',
  ],
  'tiki-taka': [
    'Silky third-man run carves open the half-space with effortless tempo.',
    'Hypnotic passing sequence keeps RetroXI firmly in control of rhythm.',
  ],
  'park-the-bus': [
    'Compact back line suffocates the lane and forces a rushed long shot.',
    'Crucial recovery block inside the six-yard box preserves shape.',
  ],
};

const OPPONENT_GOAL_LINES: readonly string[] = [
  'Sharp near-post run beats the offside trap for a tap-in.',
  'Long-range drive clips the inside of the post on the way in.',
  'Quick throw-in catches the defense flat-footed inside the area.',
  'Towering header from a corner kick finds the bottom corner.',
];

const SAVE_LINES: readonly string[] = [
  'Reflex fingertip save tips a rising shot over the crossbar.',
  'Keeper rushes off the line to smother a dangerous one-on-one.',
  'Full-stretch dive pushes a curling effort around the upright.',
];

const ASSIST_LINES: readonly string[] = [
  'Thread-the-needle through ball splits both center backs.',
  'Brilliant switch of play sets up a dangerous attacking wave.',
  'Quick flick around the corner opens acres of midfield space.',
];

const CHANCE_LINES: readonly string[] = [
  'Rattles the woodwork from twenty-five yards out!',
  'Low cross flashes inches past the stretching striker.',
  'Goal-line clearance keeps the match hanging in the balance.',
];

function randomInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)] ?? items[0];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function calculatePower(rating: number, chemistry: number): number {
  // Rating weighs 65%, chemistry weighs 35% (scaled to roughly 0–99).
  return rating * 0.65 + (chemistry * 0.99) * 0.35;
}

/**
 * Generates an opponent squad and calculates weighted match probabilities,
 * final scoreline, and 3–5 chronological key match events influenced by
 * the selected tactical style preset.
 */
export function simulateMatch(
  userRating: number,
  userChemistry: number,
  tacticId: TacticId = DEFAULT_TACTIC_ID,
  rng: () => number = Math.random,
): MatchSimulationResult {
  const safeRating = clamp(Math.round(userRating), 0, 99);
  const safeChem = clamp(Math.round(userChemistry), 0, 100);
  const tactic = getTacticPreset(tacticId);

  const opponent: OpponentSquad = {
    name: pickOne(OPPONENT_NAMES, rng),
    rating: randomInt(79, 92, rng),
    chemistry: randomInt(38, 92, rng),
  };

  const tacticBoost =
    tactic.powerBonus + tactic.chemistrySynergy * (safeChem / 100);
  const userPower = calculatePower(safeRating, safeChem) + tacticBoost;
  const oppPower = calculatePower(opponent.rating, opponent.chemistry);
  const delta = userPower - oppPower;

  // Logistic-style weighted probabilities that always sum cleanly to 100%.
  const drawRaw = clamp(
    28 - Math.abs(delta) * 0.45 + tactic.drawDelta,
    10,
    38,
  );
  const winShare = 1 / (1 + Math.exp(-delta / 7.5));
  const remaining = 100 - drawRaw;
  const winPct = Math.round(remaining * winShare);
  const drawPct = Math.round(drawRaw);
  const lossPct = Math.max(0, 100 - winPct - drawPct);

  const probabilities: MatchProbabilities = {
    win: winPct,
    draw: drawPct,
    loss: lossPct,
  };

  const roll = rng() * 100;
  let outcome: MatchOutcome = 'loss';
  if (roll < winPct) {
    outcome = 'win';
  } else if (roll < winPct + drawPct) {
    outcome = 'draw';
  }

  let userScore = 0;
  let opponentScore = 0;
  const maxBaseGoals = clamp(2 + tactic.maxGoalAdjust, 1, 3);

  if (outcome === 'win') {
    opponentScore = randomInt(0, maxBaseGoals, rng);
    userScore = opponentScore + randomInt(1, 2, rng);
  } else if (outcome === 'draw') {
    const goals = randomInt(0, maxBaseGoals, rng);
    userScore = goals;
    opponentScore = goals;
  } else {
    userScore = randomInt(0, maxBaseGoals, rng);
    opponentScore = userScore + randomInt(1, 2, rng);
  }

  // Build 3–5 sorted key match events reflecting the final scoreline.
  const targetEventCount = randomInt(3, 5, rng);
  const events: MatchEvent[] = [];

  const totalGoals = userScore + opponentScore;
  const goalSides: Array<'user' | 'opponent'> = [
    ...Array<'user'>(userScore).fill('user'),
    ...Array<'opponent'>(opponentScore).fill('opponent'),
  ];

  // Shuffle goal order so matches feel dramatic and unpredictable.
  for (let i = goalSides.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [goalSides[i], goalSides[j]] = [goalSides[j], goalSides[i]];
  }

  // Reserve up to 3–4 goal highlights so total events always stays in [3, 5].
  const maxGoalHighlights = Math.min(totalGoals, targetEventCount);
  const usedMinutes = new Set<number>();
  const nextMinute = (min: number, max: number): number => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const m = randomInt(min, max, rng);
      if (!usedMinutes.has(m)) {
        usedMinutes.add(m);
        return m;
      }
    }
    let fallback = min;
    while (usedMinutes.has(fallback) && fallback < 90) {
      fallback += 1;
    }
    usedMinutes.add(fallback);
    return fallback;
  };

  for (let i = 0; i < maxGoalHighlights; i += 1) {
    const side = goalSides[i] ?? 'user';
    events.push({
      minute: nextMinute(8, 89),
      side,
      type: 'goal',
      label: side === 'user' ? 'Goal — RetroXI' : `Goal — ${opponent.name}`,
      description:
        side === 'user'
          ? pickOne(USER_GOAL_LINES_BY_TACTIC[tactic.id], rng)
          : pickOne(OPPONENT_GOAL_LINES, rng),
    });
  }

  // Pad with saves, assists, or woodwork/big chances until we have 3–5 events.
  const fillerTypes: MatchEventType[] = ['save', 'assist', 'chance'];
  let fillerIndex = 0;
  while (events.length < targetEventCount) {
    const type = fillerTypes[fillerIndex % fillerTypes.length] ?? 'save';
    fillerIndex += 1;
    const side: 'user' | 'opponent' = rng() < 0.58 ? 'user' : 'opponent';

    if (type === 'save') {
      events.push({
        minute: nextMinute(6, 88),
        side,
        type: 'save',
        label: side === 'user' ? 'Big Save — RetroXI GK' : `Big Save — ${opponent.name}`,
        description: pickOne(SAVE_LINES, rng),
      });
    } else if (type === 'assist') {
      events.push({
        minute: nextMinute(6, 86),
        side,
        type: 'assist',
        label: side === 'user' ? 'Key Pass — RetroXI' : `Key Pass — ${opponent.name}`,
        description:
          side === 'user'
            ? pickOne(TACTIC_ASSIST_LINES[tactic.id], rng)
            : pickOne(ASSIST_LINES, rng),
      });
    } else {
      events.push({
        minute: nextMinute(10, 90),
        side,
        type: 'chance',
        label: side === 'user' ? 'Close Call — RetroXI' : `Close Call — ${opponent.name}`,
        description: pickOne(CHANCE_LINES, rng),
      });
    }
  }

  events.sort((a, b) => a.minute - b.minute);

  return {
    opponent,
    tactic,
    userRating: safeRating,
    userChemistry: safeChem,
    userScore,
    opponentScore,
    outcome,
    probabilities,
    events,
  };
}
