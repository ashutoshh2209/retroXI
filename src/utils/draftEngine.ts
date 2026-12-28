import type { FormationSlotDefinition, Player } from '../types/player';

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generate a shuffled draft pool of up to `count` undrafted candidate players
 * for a given formation slot.
 *
 * Prioritizes exact `position` matches and gracefully fills remaining slots
 * from other undrafted players when fewer than `count` exact matches remain.
 */
export function getDraftPool(
  players: readonly Player[],
  slot: Pick<FormationSlotDefinition, 'position'>,
  alreadyDraftedIds: ReadonlySet<string> | readonly string[],
  count = 5,
  rng: () => number = Math.random,
): Player[] {
  if (count <= 0) {
    return [];
  }

  const draftedSet =
    alreadyDraftedIds instanceof Set
      ? alreadyDraftedIds
      : new Set(alreadyDraftedIds);

  const exactMatches: Player[] = [];
  const fallbacks: Player[] = [];

  for (const player of players) {
    if (draftedSet.has(player.id)) {
      continue;
    }
    if (player.position === slot.position) {
      exactMatches.push(player);
    } else {
      fallbacks.push(player);
    }
  }

  const pickedExact = shuffle(exactMatches, rng).slice(0, count);
  if (pickedExact.length >= count) {
    return pickedExact;
  }

  const remainingNeeded = count - pickedExact.length;
  const pickedFallbacks = shuffle(fallbacks, rng).slice(0, remainingNeeded);
  return shuffle([...pickedExact, ...pickedFallbacks], rng);
}
