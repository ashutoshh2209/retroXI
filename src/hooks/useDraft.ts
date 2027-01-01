import { useCallback, useEffect, useMemo, useState } from 'react';
import { BENCH_SLOTS } from '../components/BenchRow';
import {
  DEFAULT_FORMATION_ID,
  FORMATIONS_BY_ID,
  getFormationById,
  type FormationWithLinks,
  type SupportedFormationId,
} from '../data/formations';
import type { EraFilter, FormationSlotDefinition, Player } from '../types/player';
import {
  calculateSquadRating,
  calculateTotalChemistry,
  type LinkStrength,
  type SquadLinkResult,
} from '../utils/chemistryEngine';
import { filterPlayersByEra, getDraftPool } from '../utils/draftEngine';
import { decodeSquad, resolveSharedSquad } from '../utils/squadShare';

const DRAFT_STORAGE_KEY = 'retroxi.draft.v1';
const VALID_ERA_FILTERS = new Set<EraFilter>([
  'all',
  'modern',
  'vintage',
  'icon',
]);

const EMPTY_BENCH: Array<Player | null> = Array.from(
  { length: BENCH_SLOTS.length },
  () => null,
);

interface PersistedDraft {
  version: 1;
  formationId: SupportedFormationId;
  eraFilter: EraFilter;
  squadIds: Record<string, string>;
  benchIds?: Array<string | null>;
}

function getAllDraftedIds(
  squad: Record<string, Player>,
  bench: ReadonlyArray<Player | null>,
): Set<string> {
  const ids = new Set<string>();
  for (const player of Object.values(squad)) {
    ids.add(player.id);
  }
  for (const player of bench) {
    if (player) {
      ids.add(player.id);
    }
  }
  return ids;
}

function loadSavedDraft(
  players: readonly Player[],
  fallbackFormation: SupportedFormationId,
): {
  formationId: SupportedFormationId;
  eraFilter: EraFilter;
  squad: Record<string, Player>;
  bench: Array<Player | null>;
  loadedFromShare: boolean;
} {
  const empty = {
    formationId: fallbackFormation,
    eraFilter: 'all' as EraFilter,
    squad: {} as Record<string, Player>,
    bench: [...EMPTY_BENCH],
    loadedFromShare: false,
  };

  if (typeof window === 'undefined') {
    return empty;
  }

  // Prefer a valid shared squad from URL hash/query over localStorage.
  const shareInput = window.location.hash || window.location.search;
  if (shareInput) {
    const decoded = decodeSquad(shareInput);
    if (decoded) {
      const resolved = resolveSharedSquad(decoded, players);
      return {
        formationId: resolved.formationId,
        eraFilter: 'all',
        squad: resolved.squad,
        bench: resolved.bench,
        loadedFromShare: true,
      };
    }
  }

  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return empty;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return empty;
    }

    const data = parsed as Partial<PersistedDraft>;
    if (data.version !== 1) {
      return empty;
    }

    const formationId: SupportedFormationId =
      data.formationId && data.formationId in FORMATIONS_BY_ID
        ? data.formationId
        : fallbackFormation;

    const eraFilter: EraFilter =
      data.eraFilter && VALID_ERA_FILTERS.has(data.eraFilter)
        ? data.eraFilter
        : 'all';

    const playerMap = new Map(players.map((p) => [p.id, p]));
    const usedPlayerIds = new Set<string>();

    const squad: Record<string, Player> = {};
    if (data.squadIds && typeof data.squadIds === 'object') {
      const validSlots = new Set(
        getFormationById(formationId).slots.map((s) => s.slotId),
      );

      for (const [slotId, playerId] of Object.entries(data.squadIds)) {
        if (!validSlots.has(slotId) || typeof playerId !== 'string') {
          continue;
        }
        const match = playerMap.get(playerId);
        if (!match || usedPlayerIds.has(match.id)) {
          continue;
        }
        squad[slotId] = match;
        usedPlayerIds.add(match.id);
      }
    }

    const bench: Array<Player | null> = [...EMPTY_BENCH];
    if (Array.isArray(data.benchIds)) {
      for (let i = 0; i < BENCH_SLOTS.length; i += 1) {
        const playerId = data.benchIds[i];
        if (typeof playerId !== 'string') {
          continue;
        }
        const match = playerMap.get(playerId);
        if (!match || usedPlayerIds.has(match.id)) {
          continue;
        }
        bench[i] = match;
        usedPlayerIds.add(match.id);
      }
    }

    return { formationId, eraFilter, squad, bench, loadedFromShare: false };
  } catch {
    return empty;
  }
}

function saveDraft(
  formationId: SupportedFormationId,
  eraFilter: EraFilter,
  squad: Record<string, Player>,
  bench: ReadonlyArray<Player | null>,
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const squadIds: Record<string, string> = {};
    for (const [slotId, player] of Object.entries(squad)) {
      squadIds[slotId] = player.id;
    }
    const benchIds = bench.map((player) => (player ? player.id : null));
    const payload: PersistedDraft = {
      version: 1,
      formationId,
      eraFilter,
      squadIds,
      benchIds,
    };
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode security errors.
  }
}

function clearSavedDraft(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    if (window.location.hash.includes('squad=')) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
  } catch {
    // Ignore storage errors gracefully.
  }
}

export interface UseDraftResult {
  selectedFormation: SupportedFormationId;
  formation: FormationWithLinks;
  eraFilter: EraFilter;
  availablePoolCount: number;
  squad: Record<string, Player>;
  bench: Array<Player | null>;
  activeSlotId: string | null;
  activeBenchIndex: number | null;
  activeSlot: FormationSlotDefinition | null;
  activeCurrentPlayer: Player | null;
  draftPool: Player[];
  draftedCount: number;
  loadedFromShare: boolean;
  squadRating: number;
  chemistry: number;
  chemistryLinks: SquadLinkResult[];
  chemistryCounts: Record<LinkStrength, number>;
  openSlotDraft: (slotId: string) => void;
  openBenchDraft: (benchIndex: number) => void;
  swapBenchWithStarter: (benchIndex: number, starterSlotId: string) => void;
  rerollPool: () => void;
  selectPlayer: (player: Player) => void;
  closeDraftModal: () => void;
  changeFormation: (formationId: SupportedFormationId) => void;
  changeEraFilter: (filter: EraFilter) => void;
  resetDraft: () => void;
}

export function useDraft(
  players: readonly Player[],
  initialFormation: SupportedFormationId = DEFAULT_FORMATION_ID,
  poolSize = 5,
): UseDraftResult {
  const [initialState] = useState(() =>
    loadSavedDraft(players, initialFormation),
  );

  const [selectedFormation, setSelectedFormation] =
    useState<SupportedFormationId>(initialState.formationId);
  const [eraFilter, setEraFilter] = useState<EraFilter>(initialState.eraFilter);
  const [squad, setSquad] = useState<Record<string, Player>>(initialState.squad);
  const [bench, setBench] = useState<Array<Player | null>>(initialState.bench);
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [activeBenchIndex, setActiveBenchIndex] = useState<number | null>(null);
  const [draftPool, setDraftPool] = useState<Player[]>([]);

  useEffect(() => {
    saveDraft(selectedFormation, eraFilter, squad, bench);
  }, [selectedFormation, eraFilter, squad, bench]);

  const formation = useMemo(
    () => getFormationById(selectedFormation),
    [selectedFormation],
  );

  const activeSlot = useMemo<FormationSlotDefinition | null>(() => {
    if (activeBenchIndex !== null) {
      const benchSlot = BENCH_SLOTS[activeBenchIndex];
      if (!benchSlot) {
        return null;
      }
      return {
        slotId: benchSlot.slotId,
        label: benchSlot.label,
        position: benchSlot.position,
        x: 0,
        y: 0,
      };
    }
    if (!activeSlotId) {
      return null;
    }
    return formation.slots.find((slot) => slot.slotId === activeSlotId) ?? null;
  }, [activeBenchIndex, activeSlotId, formation.slots]);

  const activeCurrentPlayer = useMemo<Player | null>(() => {
    if (activeBenchIndex !== null) {
      return bench[activeBenchIndex] ?? null;
    }
    if (activeSlotId) {
      return squad[activeSlotId] ?? null;
    }
    return null;
  }, [activeBenchIndex, activeSlotId, bench, squad]);

  const draftedCount = useMemo(() => Object.keys(squad).length, [squad]);

  const availablePoolCount = useMemo(() => {
    const draftedIds = getAllDraftedIds(squad, bench);
    return filterPlayersByEra(players, eraFilter).filter(
      (player) => !draftedIds.has(player.id),
    ).length;
  }, [bench, eraFilter, players, squad]);

  const squadRating = useMemo(() => calculateSquadRating(squad), [squad]);

  const chemistryResult = useMemo(
    () => calculateTotalChemistry(formation, squad),
    [formation, squad],
  );

  const buildPoolForSlot = useCallback(
    (
      slot: Pick<FormationSlotDefinition, 'position'>,
      currentSquad: Record<string, Player>,
      currentBench: ReadonlyArray<Player | null>,
      filter: EraFilter,
    ) => {
      const alreadyDraftedIds = getAllDraftedIds(currentSquad, currentBench);
      return getDraftPool(
        players,
        slot,
        alreadyDraftedIds,
        poolSize,
        Math.random,
        filter,
      );
    },
    [players, poolSize],
  );

  const openSlotDraft = useCallback(
    (slotId: string) => {
      const slot = formation.slots.find((item) => item.slotId === slotId);
      if (!slot) {
        return;
      }
      setActiveBenchIndex(null);
      setActiveSlotId(slotId);
      setDraftPool(buildPoolForSlot(slot, squad, bench, eraFilter));
    },
    [bench, buildPoolForSlot, eraFilter, formation.slots, squad],
  );

  const openBenchDraft = useCallback(
    (benchIndex: number) => {
      const benchSlot = BENCH_SLOTS[benchIndex];
      if (!benchSlot) {
        return;
      }
      setActiveSlotId(null);
      setActiveBenchIndex(benchIndex);
      setDraftPool(buildPoolForSlot(benchSlot, squad, bench, eraFilter));
    },
    [bench, buildPoolForSlot, eraFilter, squad],
  );

  const swapBenchWithStarter = useCallback(
    (benchIndex: number, starterSlotId: string) => {
      const benchPlayer = bench[benchIndex];
      const starterSlot = formation.slots.find(
        (slot) => slot.slotId === starterSlotId,
      );
      if (!benchPlayer || !starterSlot) {
        return;
      }

      const currentStarter = squad[starterSlotId] ?? null;
      const isCompatible = currentStarter
        ? currentStarter.position === benchPlayer.position
        : starterSlot.position === benchPlayer.position;
      if (!isCompatible) {
        return;
      }

      setSquad((prev) => ({ ...prev, [starterSlotId]: benchPlayer }));
      setBench((prev) => {
        const next = [...prev];
        next[benchIndex] = currentStarter;
        return next;
      });
      setActiveSlotId(null);
      setActiveBenchIndex(null);
      setDraftPool([]);
    },
    [bench, formation.slots, squad],
  );

  const rerollPool = useCallback(() => {
    if (!activeSlot) {
      return;
    }
    setDraftPool(buildPoolForSlot(activeSlot, squad, bench, eraFilter));
  }, [activeSlot, bench, buildPoolForSlot, eraFilter, squad]);

  const selectPlayer = useCallback(
    (player: Player) => {
      if (activeBenchIndex !== null) {
        setBench((prev) => {
          const next = [...prev];
          next[activeBenchIndex] = player;
          return next;
        });
        setActiveBenchIndex(null);
        setDraftPool([]);
        return;
      }

      if (!activeSlotId) {
        return;
      }
      setSquad((prev) => ({ ...prev, [activeSlotId]: player }));
      setActiveSlotId(null);
      setDraftPool([]);
    },
    [activeBenchIndex, activeSlotId],
  );

  const closeDraftModal = useCallback(() => {
    setActiveSlotId(null);
    setActiveBenchIndex(null);
    setDraftPool([]);
  }, []);

  const changeFormation = useCallback(
    (formationId: SupportedFormationId) => {
      if (formationId === selectedFormation) {
        return;
      }
      const totalSelected =
        Object.keys(squad).length + bench.filter(Boolean).length;
      if (totalSelected > 0) {
        const confirmed =
          typeof window === 'undefined'
            ? true
            : window.confirm(
                `Switching to ${formationId} will clear your current squad and bench (${Object.keys(squad).length} / 11 starters). Continue?`,
              );
        if (!confirmed) {
          return;
        }
      }
      setSelectedFormation(formationId);
      setSquad({});
      setBench([...EMPTY_BENCH]);
      setActiveSlotId(null);
      setActiveBenchIndex(null);
      setDraftPool([]);
    },
    [bench, selectedFormation, squad],
  );

  const changeEraFilter = useCallback(
    (filter: EraFilter) => {
      setEraFilter(filter);
      if (activeSlot) {
        setDraftPool(buildPoolForSlot(activeSlot, squad, bench, filter));
      }
    },
    [activeSlot, bench, buildPoolForSlot, squad],
  );

  const resetDraft = useCallback(() => {
    setSquad({});
    setBench([...EMPTY_BENCH]);
    setActiveSlotId(null);
    setActiveBenchIndex(null);
    setDraftPool([]);
    clearSavedDraft();
  }, []);

  return {
    selectedFormation,
    formation,
    eraFilter,
    availablePoolCount,
    squad,
    bench,
    activeSlotId,
    activeBenchIndex,
    activeSlot,
    activeCurrentPlayer,
    draftPool,
    draftedCount,
    loadedFromShare: initialState.loadedFromShare,
    squadRating,
    chemistry: chemistryResult.chemistry,
    chemistryLinks: chemistryResult.linkResults,
    chemistryCounts: chemistryResult.counts,
    openSlotDraft,
    openBenchDraft,
    swapBenchWithStarter,
    rerollPool,
    selectPlayer,
    closeDraftModal,
    changeFormation,
    changeEraFilter,
    resetDraft,
  };
}
