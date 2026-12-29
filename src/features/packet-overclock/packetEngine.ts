export type LaneIndex = 0 | 1 | 2;
export type PacketKind = 'valid' | 'bug' | 'cache';

export interface Packet {
  id: number;
  lane: LaneIndex;
  kind: PacketKind;
  label: string;
  yPercent: number; // 0 (top) -> 100 (bottom)
}

export type OverclockRank = 'Intern' | 'Senior' | 'Staff' | 'Kernel Wizard';

export interface OverclockState {
  status: 'idle' | 'playing' | 'paused' | 'ended';
  packets: Packet[];
  score: number;
  streak: number;
  bestScore: number;
  integrity: number;
  elapsedMs: number;
  slowMoRemainingMs: number;
  spawnAccumulatorMs: number;
  nextId: number;
}

export const MAX_INTEGRITY = 3;
export const CAPTURE_MIN_Y = 66;
export const CAPTURE_MAX_Y = 95;
export const SLOW_MO_DURATION_MS = 3000;

const VALID_LABELS = ['GET /auth', 'LLM /stream', 'POST /notes', 'WS /chat'];
const BUG_LABELS = ['SEGFAULT', '429 LIMIT', 'undefined'];

export function getOverclockMultiplier(streak: number): number {
  if (streak >= 18) return 8;
  if (streak >= 10) return 4;
  if (streak >= 4) return 2;
  return 1;
}

export function getDeveloperRank(score: number): OverclockRank {
  if (score >= 2000) return 'Kernel Wizard';
  if (score >= 900) return 'Staff';
  if (score >= 300) return 'Senior';
  return 'Intern';
}

export function getSpawnIntervalMs(elapsedMs: number): number {
  const progress = Math.min(1, Math.max(0, elapsedMs / 45_000));
  return Math.round(950 - 520 * progress); // 950ms -> 430ms
}

export function createInitialOverclockState(bestScore = 0): OverclockState {
  return {
    status: 'idle',
    packets: [],
    score: 0,
    streak: 0,
    bestScore,
    integrity: MAX_INTEGRITY,
    elapsedMs: 0,
    slowMoRemainingMs: 0,
    spawnAccumulatorMs: 0,
    nextId: 1,
  };
}

export type OverclockAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'TICK'; dtMs: number }
  | { type: 'ROUTE_LANE'; lane: LaneIndex };

function spawnPacket(id: number, rng: () => number): Packet {
  const lane = Math.min(2, Math.floor(rng() * 3)) as LaneIndex;
  const roll = rng();
  const kind: PacketKind = roll < 0.12 ? 'cache' : roll < 0.36 ? 'bug' : 'valid';
  const label =
    kind === 'cache'
      ? 'CACHE HIT'
      : kind === 'bug'
        ? (BUG_LABELS[Math.floor(rng() * BUG_LABELS.length)] ?? 'SEGFAULT')
        : (VALID_LABELS[Math.floor(rng() * VALID_LABELS.length)] ?? 'GET /auth');

  return { id, lane, kind, label, yPercent: 0 };
}

export function overclockReducer(
  state: OverclockState,
  action: OverclockAction,
  rng: () => number = Math.random
): OverclockState {
  switch (action.type) {
    case 'START': {
      const fresh = createInitialOverclockState(state.bestScore);
      return {
        ...fresh,
        status: 'playing',
        packets: [spawnPacket(1, rng)],
        nextId: 2,
      };
    }

    case 'PAUSE':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;

    case 'RESUME':
      return state.status === 'paused' ? { ...state, status: 'playing' } : state;

    case 'RESET':
      return createInitialOverclockState(state.bestScore);

    case 'TICK': {
      if (state.status !== 'playing' || action.dtMs <= 0) return state;

      const nextElapsed = state.elapsedMs + action.dtMs;
      const nextSlowMo = Math.max(0, state.slowMoRemainingMs - action.dtMs);
      const speedFactor = nextSlowMo > 0 ? 0.45 : 1;
      const baseSpeedPerSec = 36 + Math.min(34, nextElapsed / 1200);
      const dy = (baseSpeedPerSec * speedFactor * action.dtMs) / 1000;

      let integrity = state.integrity;
      let streak = state.streak;
      const surviving: Packet[] = [];

      for (const p of state.packets) {
        const nextY = p.yPercent + dy;
        if (nextY >= 100) {
          if (p.kind === 'valid') {
            integrity -= 1;
            streak = 0;
          }
          // Bugs and uncaptured cache packets pass harmlessly
        } else {
          surviving.push({ ...p, yPercent: nextY });
        }
      }

      if (integrity <= 0) {
        return {
          ...state,
          status: 'ended',
          integrity: 0,
          streak: 0,
          packets: surviving,
          elapsedMs: nextElapsed,
          bestScore: Math.max(state.bestScore, state.score),
        };
      }

      let nextAcc = state.spawnAccumulatorMs + action.dtMs;
      let nextId = state.nextId;
      const interval = getSpawnIntervalMs(nextElapsed);
      if (nextAcc >= interval) {
        nextAcc -= interval;
        surviving.push(spawnPacket(nextId, rng));
        nextId += 1;
      }

      return {
        ...state,
        packets: surviving,
        integrity,
        streak,
        elapsedMs: nextElapsed,
        slowMoRemainingMs: nextSlowMo,
        spawnAccumulatorMs: nextAcc,
        nextId,
      };
    }

    case 'ROUTE_LANE': {
      if (state.status !== 'playing') return state;

      // Find lowest packet in the lane inside capture window
      const candidates = state.packets
        .filter(
          (p) =>
            p.lane === action.lane &&
            p.yPercent >= CAPTURE_MIN_Y &&
            p.yPercent <= CAPTURE_MAX_Y
        )
        .sort((a, b) => b.yPercent - a.yPercent);

      const hit = candidates[0];
      if (!hit) return state;

      const remaining = state.packets.filter((p) => p.id !== hit.id);

      if (hit.kind === 'bug') {
        const nextIntegrity = state.integrity - 1;
        return {
          ...state,
          packets: remaining,
          streak: 0,
          integrity: Math.max(0, nextIntegrity),
          status: nextIntegrity <= 0 ? 'ended' : 'playing',
          bestScore: Math.max(state.bestScore, state.score),
        };
      }

      const nextStreak = state.streak + 1;
      const mult = getOverclockMultiplier(nextStreak);
      const pts = (hit.kind === 'cache' ? 25 : 15) * mult;
      const nextScore = state.score + pts;

      return {
        ...state,
        packets: remaining,
        score: nextScore,
        streak: nextStreak,
        bestScore: Math.max(state.bestScore, nextScore),
        slowMoRemainingMs:
          hit.kind === 'cache' ? SLOW_MO_DURATION_MS : state.slowMoRemainingMs,
      };
    }

    default:
      return state;
  }
}
