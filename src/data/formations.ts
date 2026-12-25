import type { Formation, FormationId, FormationSlotDefinition } from '../types/player';

export type SupportedFormationId = Extract<FormationId, '4-3-3' | '4-4-2' | '3-5-2'>;

/** Pairs two connected slot IDs for future squad chemistry calculations. */
export type FormationLink = readonly [string, string];

export interface FormationWithLinks extends Formation {
  id: SupportedFormationId;
  description: string;
  links: FormationLink[];
  slots: FormationSlotDefinition[];
}

export const DEFAULT_FORMATION_ID: SupportedFormationId = '4-3-3';

export const FORMATIONS: readonly FormationWithLinks[] = [
  {
    id: '4-3-3',
    name: '4-3-3',
    description: 'Balanced attack with wide wingers and a compact midfield trio.',
    slots: [
      { slotId: 'gk', label: 'GK', position: 'GK', x: 50, y: 88 },
      { slotId: 'lb', label: 'LB', position: 'DEF', x: 14, y: 68 },
      { slotId: 'lcb', label: 'CB', position: 'DEF', x: 38, y: 72 },
      { slotId: 'rcb', label: 'CB', position: 'DEF', x: 62, y: 72 },
      { slotId: 'rb', label: 'RB', position: 'DEF', x: 86, y: 68 },
      { slotId: 'lcm', label: 'CM', position: 'MID', x: 26, y: 44 },
      { slotId: 'cm', label: 'CM', position: 'MID', x: 50, y: 48 },
      { slotId: 'rcm', label: 'CM', position: 'MID', x: 74, y: 44 },
      { slotId: 'lw', label: 'LW', position: 'FWD', x: 18, y: 19 },
      { slotId: 'st', label: 'ST', position: 'FWD', x: 50, y: 14 },
      { slotId: 'rw', label: 'RW', position: 'FWD', x: 82, y: 19 },
    ],
    links: [
      ['gk', 'lcb'],
      ['gk', 'rcb'],
      ['lb', 'lcb'],
      ['lcb', 'rcb'],
      ['rcb', 'rb'],
      ['lb', 'lcm'],
      ['lcb', 'lcm'],
      ['lcb', 'cm'],
      ['rcb', 'cm'],
      ['rcb', 'rcm'],
      ['rb', 'rcm'],
      ['lcm', 'cm'],
      ['cm', 'rcm'],
      ['lcm', 'lw'],
      ['cm', 'st'],
      ['rcm', 'rw'],
      ['lw', 'st'],
      ['st', 'rw'],
    ],
  },
  {
    id: '4-4-2',
    name: '4-4-2',
    description: 'Classic flat two-bank shape anchored by a twin striker partnership.',
    slots: [
      { slotId: 'gk', label: 'GK', position: 'GK', x: 50, y: 88 },
      { slotId: 'lb', label: 'LB', position: 'DEF', x: 14, y: 68 },
      { slotId: 'lcb', label: 'CB', position: 'DEF', x: 38, y: 72 },
      { slotId: 'rcb', label: 'CB', position: 'DEF', x: 62, y: 72 },
      { slotId: 'rb', label: 'RB', position: 'DEF', x: 86, y: 68 },
      { slotId: 'lm', label: 'LM', position: 'MID', x: 14, y: 42 },
      { slotId: 'lcm', label: 'CM', position: 'MID', x: 38, y: 46 },
      { slotId: 'rcm', label: 'CM', position: 'MID', x: 62, y: 46 },
      { slotId: 'rm', label: 'RM', position: 'MID', x: 86, y: 42 },
      { slotId: 'ls', label: 'ST', position: 'FWD', x: 34, y: 16 },
      { slotId: 'rs', label: 'ST', position: 'FWD', x: 66, y: 16 },
    ],
    links: [
      ['gk', 'lcb'],
      ['gk', 'rcb'],
      ['lb', 'lcb'],
      ['lcb', 'rcb'],
      ['rcb', 'rb'],
      ['lb', 'lm'],
      ['lcb', 'lcm'],
      ['rcb', 'rcm'],
      ['rb', 'rm'],
      ['lm', 'lcm'],
      ['lcm', 'rcm'],
      ['rcm', 'rm'],
      ['lm', 'ls'],
      ['lcm', 'ls'],
      ['rcm', 'rs'],
      ['rm', 'rs'],
      ['ls', 'rs'],
    ],
  },
  {
    id: '3-5-2',
    name: '3-5-2',
    description: 'Back-three foundation overloading the midfield with attacking wing-backs.',
    slots: [
      { slotId: 'gk', label: 'GK', position: 'GK', x: 50, y: 88 },
      { slotId: 'lcb', label: 'CB', position: 'DEF', x: 24, y: 72 },
      { slotId: 'cb', label: 'CB', position: 'DEF', x: 50, y: 74 },
      { slotId: 'rcb', label: 'CB', position: 'DEF', x: 76, y: 72 },
      { slotId: 'lwb', label: 'LWB', position: 'MID', x: 11, y: 46 },
      { slotId: 'lcm', label: 'CM', position: 'MID', x: 31, y: 46 },
      { slotId: 'cdm', label: 'CDM', position: 'MID', x: 50, y: 56 },
      { slotId: 'rcm', label: 'CM', position: 'MID', x: 69, y: 46 },
      { slotId: 'rwb', label: 'RWB', position: 'MID', x: 89, y: 46 },
      { slotId: 'ls', label: 'ST', position: 'FWD', x: 34, y: 16 },
      { slotId: 'rs', label: 'ST', position: 'FWD', x: 66, y: 16 },
    ],
    links: [
      ['gk', 'lcb'],
      ['gk', 'cb'],
      ['gk', 'rcb'],
      ['lcb', 'cb'],
      ['cb', 'rcb'],
      ['lcb', 'lwb'],
      ['lcb', 'cdm'],
      ['cb', 'cdm'],
      ['rcb', 'cdm'],
      ['rcb', 'rwb'],
      ['lwb', 'lcm'],
      ['lcm', 'cdm'],
      ['cdm', 'rcm'],
      ['rcm', 'rwb'],
      ['lcm', 'rcm'],
      ['lcm', 'ls'],
      ['rcm', 'rs'],
      ['ls', 'rs'],
    ],
  },
];

export const FORMATIONS_BY_ID: Record<SupportedFormationId, FormationWithLinks> = {
  '4-3-3': FORMATIONS[0],
  '4-4-2': FORMATIONS[1],
  '3-5-2': FORMATIONS[2],
};

export function getFormationById(id: SupportedFormationId): FormationWithLinks {
  return FORMATIONS_BY_ID[id];
}
