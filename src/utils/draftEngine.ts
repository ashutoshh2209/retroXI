import type {
  Era,
  EraFilter,
  FormationSlotDefinition,
  Player,
} from '../types/player';

export function matchesEraFilter(era: Era, eraFilter: EraFilter): boolean {
  if (eraFilter === 'all') {
    return true;
  }
  if (eraFilter === 'vintage') {
    return era === '2000s' || era === '90s';
  }
  return era === eraFilter;
}

export function filterPlayersByEra(
  players: readonly Player[],
  eraFilter: EraFilter,
): Player[] {
  if (eraFilter === 'all') {
    return [...players];
  }
  return players.filter((player) => matchesEraFilter(player.era, eraFilter));
}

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
 * for a given formation slot, optionally scoped to an `EraFilter`.
 *
 * Prioritizes exact `position` matches and gracefully fills remaining slots
 * from other undrafted players in the filtered pool when fewer than `count`
 * exact matches remain.
 */
export function getDraftPool(
  players: readonly Player[],
  slot: Pick<FormationSlotDefinition, 'position'>,
  alreadyDraftedIds: ReadonlySet<string> | readonly string[],
  count = 5,
  rng: () => number = Math.random,
  eraFilter: EraFilter = 'all',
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
    if (!matchesEraFilter(player.era, eraFilter)) {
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
