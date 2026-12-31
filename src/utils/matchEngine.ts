export type MatchOutcome = 'win' | 'draw' | 'loss';

export type MatchEventType = 'goal' | 'save' | 'assist' | 'chance';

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

const USER_GOAL_LINES: readonly string[] = [
  'Sweeping counter-attack finished low into the far corner.',
  'Crisp one-two at the edge of the box unlocks the back line.',
  'Curled free kick bends neatly past the diving keeper.',
  'Clinical first-time volley off a pinpoint back-post cross.',
];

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
 * final scoreline, and 3–5 chronological key match events.
 */
export function simulateMatch(
  userRating: number,
  userChemistry: number,
  rng: () => number = Math.random,
): MatchSimulationResult {
  const safeRating = clamp(Math.round(userRating), 0, 99);
  const safeChem = clamp(Math.round(userChemistry), 0, 100);

  const opponent: OpponentSquad = {
    name: pickOne(OPPONENT_NAMES, rng),
    rating: randomInt(79, 92, rng),
    chemistry: randomInt(38, 92, rng),
  };

  const userPower = calculatePower(safeRating, safeChem);
  const oppPower = calculatePower(opponent.rating, opponent.chemistry);
  const delta = userPower - oppPower;

  // Logistic-style weighted probabilities that always sum cleanly to 100%.
  const drawRaw = clamp(28 - Math.abs(delta) * 0.45, 14, 30);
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

  if (outcome === 'win') {
    opponentScore = randomInt(0, 2, rng);
    userScore = opponentScore + randomInt(1, 2, rng);
  } else if (outcome === 'draw') {
    const goals = randomInt(0, 3, rng);
    userScore = goals;
    opponentScore = goals;
  } else {
    userScore = randomInt(0, 2, rng);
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
          ? pickOne(USER_GOAL_LINES, rng)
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
        description: pickOne(ASSIST_LINES, rng),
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
    userRating: safeRating,
    userChemistry: safeChem,
    userScore,
    opponentScore,
    outcome,
    probabilities,
    events,
  };
}
