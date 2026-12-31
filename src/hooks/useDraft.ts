import { useCallback, useEffect, useMemo, useState } from 'react';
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

const DRAFT_STORAGE_KEY = 'retroxi.draft.v1';
const VALID_ERA_FILTERS = new Set<EraFilter>([
  'all',
  'modern',
  'vintage',
  'icon',
]);

interface PersistedDraft {
  version: 1;
  formationId: SupportedFormationId;
  eraFilter: EraFilter;
  squadIds: Record<string, string>;
}

function loadSavedDraft(
  players: readonly Player[],
  fallbackFormation: SupportedFormationId,
): {
  formationId: SupportedFormationId;
  eraFilter: EraFilter;
  squad: Record<string, Player>;
} {
  const empty = {
    formationId: fallbackFormation,
    eraFilter: 'all' as EraFilter,
    squad: {} as Record<string, Player>,
  };

  if (typeof window === 'undefined') {
    return empty;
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

    const squad: Record<string, Player> = {};
    if (data.squadIds && typeof data.squadIds === 'object') {
      const playerMap = new Map(players.map((p) => [p.id, p]));
      const validSlots = new Set(
        getFormationById(formationId).slots.map((s) => s.slotId),
      );
      const usedPlayerIds = new Set<string>();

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

    return { formationId, eraFilter, squad };
  } catch {
    return empty;
  }
}

function saveDraft(
  formationId: SupportedFormationId,
  eraFilter: EraFilter,
  squad: Record<string, Player>,
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const squadIds: Record<string, string> = {};
    for (const [slotId, player] of Object.entries(squad)) {
      squadIds[slotId] = player.id;
    }
    const payload: PersistedDraft = {
      version: 1,
      formationId,
      eraFilter,
      squadIds,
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
  activeSlotId: string | null;
  activeSlot: FormationSlotDefinition | null;
  draftPool: Player[];
  draftedCount: number;
  squadRating: number;
  chemistry: number;
  chemistryLinks: SquadLinkResult[];
  chemistryCounts: Record<LinkStrength, number>;
  openSlotDraft: (slotId: string) => void;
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
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [draftPool, setDraftPool] = useState<Player[]>([]);

  useEffect(() => {
    saveDraft(selectedFormation, eraFilter, squad);
  }, [selectedFormation, eraFilter, squad]);

  const formation = useMemo(
    () => getFormationById(selectedFormation),
    [selectedFormation],
  );

  const activeSlot = useMemo(
    () =>
      activeSlotId
        ? (formation.slots.find((slot) => slot.slotId === activeSlotId) ?? null)
        : null,
    [formation.slots, activeSlotId],
  );

  const draftedCount = useMemo(() => Object.keys(squad).length, [squad]);

  const availablePoolCount = useMemo(() => {
    const draftedIds = new Set(Object.values(squad).map((player) => player.id));
    return filterPlayersByEra(players, eraFilter).filter(
      (player) => !draftedIds.has(player.id),
    ).length;
  }, [eraFilter, players, squad]);

  const squadRating = useMemo(() => calculateSquadRating(squad), [squad]);

  const chemistryResult = useMemo(
    () => calculateTotalChemistry(formation, squad),
    [formation, squad],
  );

  const buildPoolForSlot = useCallback(
    (
      slot: FormationSlotDefinition,
      currentSquad: Record<string, Player>,
      filter: EraFilter,
    ) => {
      const alreadyDraftedIds = new Set(
        Object.values(currentSquad).map((player) => player.id),
      );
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
      setActiveSlotId(slotId);
      setDraftPool(buildPoolForSlot(slot, squad, eraFilter));
    },
    [buildPoolForSlot, eraFilter, formation.slots, squad],
  );

  const rerollPool = useCallback(() => {
    if (!activeSlot) {
      return;
    }
    setDraftPool(buildPoolForSlot(activeSlot, squad, eraFilter));
  }, [activeSlot, buildPoolForSlot, eraFilter, squad]);

  const selectPlayer = useCallback(
    (player: Player) => {
      if (!activeSlotId) {
        return;
      }
      setSquad((prev) => ({ ...prev, [activeSlotId]: player }));
      setActiveSlotId(null);
      setDraftPool([]);
    },
    [activeSlotId],
  );

  const closeDraftModal = useCallback(() => {
    setActiveSlotId(null);
    setDraftPool([]);
  }, []);

  const changeFormation = useCallback(
    (formationId: SupportedFormationId) => {
      if (formationId === selectedFormation) {
        return;
      }
      if (Object.keys(squad).length > 0) {
        const confirmed =
          typeof window === 'undefined'
            ? true
            : window.confirm(
                `Switching to ${formationId} will clear your current drafted squad (${Object.keys(squad).length} / 11). Continue?`,
              );
        if (!confirmed) {
          return;
        }
      }
      setSelectedFormation(formationId);
      setSquad({});
      setActiveSlotId(null);
      setDraftPool([]);
    },
    [selectedFormation, squad],
  );

  const changeEraFilter = useCallback(
    (filter: EraFilter) => {
      setEraFilter(filter);
      if (activeSlot) {
        setDraftPool(buildPoolForSlot(activeSlot, squad, filter));
      }
    },
    [activeSlot, buildPoolForSlot, squad],
  );

  const resetDraft = useCallback(() => {
    setSquad({});
    setActiveSlotId(null);
    setDraftPool([]);
    clearSavedDraft();
  }, []);

  return {
    selectedFormation,
    formation,
    eraFilter,
    availablePoolCount,
    squad,
    activeSlotId,
    activeSlot,
    draftPool,
    draftedCount,
    squadRating,
    chemistry: chemistryResult.chemistry,
    chemistryLinks: chemistryResult.linkResults,
    chemistryCounts: chemistryResult.counts,
    openSlotDraft,
    rerollPool,
    selectPlayer,
    closeDraftModal,
    changeFormation,
    changeEraFilter,
    resetDraft,
  };
}
