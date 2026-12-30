/**
 * Normalized domain types for RetroXI players, card eras, formations, and draft state.
 */

export type Era = 'modern' | '2000s' | '90s' | 'icon';

export type EraFilter = 'all' | 'modern' | 'vintage' | 'icon';

export type CardTier = 'bronze' | 'silver' | 'gold' | 'vintage' | 'elite' | 'icon';

export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface PlayerStats {
  pac: number;
  sho: number;
  pas: number;
  dri: number;
  def: number;
  phy: number;
}

export interface Player {
  id: string;
  name: string;
  shortName: string;
  position: Position;
  rating: number;
  era: Era;
  tier: CardTier;
  /** 3-letter original club badge code (e.g., "LDN", "MAD", "MIL"). */
  clubCode: string;
  /** ISO 3166-1 alpha-2 country code (e.g., "BR", "FR", "JP"). */
  countryCode: string;
  jerseyNumber: number;
  stats: PlayerStats;
}

export type FormationId = '4-3-3' | '4-4-2' | '4-2-3-1' | '3-5-2' | '3-4-3';

export interface FormationSlotDefinition {
  slotId: string;
  label: string;
  position: Position;
  /** Normalized pitch coordinates (0–100%) for layout in later phases. */
  x: number;
  y: number;
}

export interface Formation {
  id: FormationId;
  name: string;
  slots: FormationSlotDefinition[];
}

export interface DraftSlot extends FormationSlotDefinition {
  player: Player | null;
}

export type DraftPhase = 'formation' | 'drafting' | 'complete';

export interface DraftState {
  formation: Formation;
  slots: DraftSlot[];
  activeSlotId: string | null;
  candidates: Player[];
  draftedIds: string[];
  squadRating: number;
  chemistry: number;
  isComplete: boolean;
  phase: DraftPhase;
}
