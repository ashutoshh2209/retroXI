import { useCallback, useMemo, useState } from 'react';
import {
  DEFAULT_FORMATION_ID,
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
  const [selectedFormation, setSelectedFormation] =
    useState<SupportedFormationId>(initialFormation);
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [squad, setSquad] = useState<Record<string, Player>>({});
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);
  const [draftPool, setDraftPool] = useState<Player[]>([]);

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
