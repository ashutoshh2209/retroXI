import {
  FORMATIONS_BY_ID,
  getFormationById,
  type SupportedFormationId,
} from '../data/formations';
import type { Player } from '../types/player';

const BENCH_SIZE = 5;
const SHARE_PARAM = 'squad';

export interface SharedSquadIds {
  /** Map of starting slotId -> playerId. */
  squad: Record<string, string>;
  /** Ordered list of up to 5 bench playerIds (or null for empty slots). */
  bench: Array<string | null>;
}

interface EncodedPayloadV1 {
  v: 1;
  f: SupportedFormationId;
  /** Compact ordered array matching formation.slots ('' when empty). */
  s: string[];
  /** Compact ordered bench array ('' when empty). */
  b: string[];
}

export interface DecodedSquad {
  formationId: SupportedFormationId;
  squadIds: Record<string, string>;
  benchIds: Array<string | null>;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    '=',
  );
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a formation and its starting XI + bench player IDs into a compact,
 * URL-safe Base64 string requiring no backend storage.
 */
export function encodeSquad(
  formationId: SupportedFormationId,
  playerIds: SharedSquadIds | ReadonlyArray<string | null>,
): string {
  const formation = getFormationById(formationId);

  let s: string[];
  let b: string[];

  if (Array.isArray(playerIds)) {
    s = formation.slots.map((_, index) => playerIds[index] ?? '');
    b = Array.from({ length: BENCH_SIZE }, (_, index) => {
      const value = playerIds[formation.slots.length + index];
      return value ?? '';
    });
  } else {
    const mapped = playerIds as SharedSquadIds;
    s = formation.slots.map((slot) => mapped.squad[slot.slotId] ?? '');
    b = Array.from({ length: BENCH_SIZE }, (_, index) => mapped.bench[index] ?? '');
  }

  const payload: EncodedPayloadV1 = {
    v: 1,
    f: formationId,
    s,
    b,
  };

  return toBase64Url(JSON.stringify(payload));
}

function extractRawCode(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const stripped = trimmed.startsWith('#') || trimmed.startsWith('?')
    ? trimmed.slice(1)
    : trimmed;

  if (stripped.includes('=')) {
    const params = new URLSearchParams(stripped);
    const paramValue = params.get(SHARE_PARAM);
    return paramValue ? paramValue.trim() : null;
  }

  return stripped;
}

/**
 * Decodes a share code or URL hash (`#squad=...`) back into a formation ID
 * and slot/bench player ID maps. Returns `null` for invalid or corrupt input.
 */
export function decodeSquad(hash: string): DecodedSquad | null {
  const code = extractRawCode(hash);
  if (!code) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(fromBase64Url(code));
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const payload = parsed as Partial<EncodedPayloadV1>;
    if (payload.v !== 1 || !payload.f || !(payload.f in FORMATIONS_BY_ID)) {
      return null;
    }

    const formation = getFormationById(payload.f);
    const squadIds: Record<string, string> = {};

    if (Array.isArray(payload.s)) {
      formation.slots.forEach((slot, index) => {
        const value = payload.s?.[index];
        if (typeof value === 'string' && value.length > 0) {
          squadIds[slot.slotId] = value;
        }
      });
    }

    const benchIds: Array<string | null> = Array.from(
      { length: BENCH_SIZE },
      (_, index) => {
        if (!Array.isArray(payload.b)) {
          return null;
        }
        const value = payload.b[index];
        return typeof value === 'string' && value.length > 0 ? value : null;
      },
    );

    return {
      formationId: payload.f,
      squadIds,
      benchIds,
    };
  } catch {
    return null;
  }
}

/**
 * Builds a complete shareable URL using a `#squad=<code>` fragment so static
 * deployments never need server-side routing or storage.
 */
export function buildShareUrl(
  formationId: SupportedFormationId,
  playerIds: SharedSquadIds | ReadonlyArray<string | null>,
  baseUrl?: string,
): string {
  const code = encodeSquad(formationId, playerIds);
  const originAndPath =
    baseUrl ??
    (typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '');
  return `${originAndPath}#${SHARE_PARAM}=${code}`;
}

/**
 * Resolves decoded player IDs against the loaded dataset, dropping unknown
 * or duplicate IDs safely.
 */
export function resolveSharedSquad(
  decoded: DecodedSquad,
  players: readonly Player[],
): {
  formationId: SupportedFormationId;
  squad: Record<string, Player>;
  bench: Array<Player | null>;
} {
  const playerMap = new Map(players.map((p) => [p.id, p]));
  const usedIds = new Set<string>();
  const squad: Record<string, Player> = {};

  for (const [slotId, playerId] of Object.entries(decoded.squadIds)) {
    const player = playerMap.get(playerId);
    if (!player || usedIds.has(player.id)) {
      continue;
    }
    squad[slotId] = player;
    usedIds.add(player.id);
  }

  const bench: Array<Player | null> = Array.from(
    { length: BENCH_SIZE },
    (_, index) => {
      const playerId = decoded.benchIds[index];
      if (!playerId) {
        return null;
      }
      const player = playerMap.get(playerId);
      if (!player || usedIds.has(player.id)) {
        return null;
      }
      usedIds.add(player.id);
      return player;
    },
  );

  return {
    formationId: decoded.formationId,
    squad,
    bench,
  };
}
