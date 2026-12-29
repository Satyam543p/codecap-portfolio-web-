export type Opener = '(' | '[' | '{' | '<';
export type Closer = ')' | ']' | '}' | '>';

export interface StackFrame {
  id: number;
  opener: Opener;
}

export type GameStatus = 'idle' | 'playing' | 'paused' | 'ended';
export type EndReason = 'overflow' | 'timeout' | null;

export interface GameState {
  status: GameStatus;
  endReason: EndReason;
  stack: StackFrame[];
  score: number;
  streak: number;
  bestScore: number;
  elapsedMs: number;
  spawnAccumulatorMs: number;
  nextFrameId: number;
}

export const MAX_CAPACITY = 8;
export const RUN_DURATION_MS = 60_000;
export const ANGLE_UNLOCK_MS = 30_000;
export const SPAWN_START_MS = 1400;
export const SPAWN_END_MS = 600;
export const MAX_MULTIPLIER = 4;

export const OPENER_TO_CLOSER: Record<Opener, Closer> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '<': '>',
};

export const CLOSER_TO_OPENER: Record<Closer, Opener> = {
  ')': '(',
  ']': '[',
  '}': '{',
  '>': '<',
};

export const BASE_OPENERS: readonly Opener[] = ['(', '[', '{'];
export const ALL_OPENERS: readonly Opener[] = ['(', '[', '{', '<'];

/** Deterministic seeded PRNG (Mulberry32) */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getSpawnIntervalMs(elapsedMs: number): number {
  const progress = Math.max(0, Math.min(1, elapsedMs / RUN_DURATION_MS));
  return Math.round(SPAWN_START_MS - (SPAWN_START_MS - SPAWN_END_MS) * progress);
}

export function getMultiplier(streak: number): number {
  return Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / 5));
}

export function pickOpener(elapsedMs: number, rng: () => number): Opener {
  const pool = elapsedMs >= ANGLE_UNLOCK_MS ? ALL_OPENERS : BASE_OPENERS;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx] ?? '(';
}

export function createInitialState(bestScore = 0): GameState {
  return {
    status: 'idle',
    endReason: null,
    stack: [],
    score: 0,
    streak: 0,
    bestScore,
    elapsedMs: 0,
    spawnAccumulatorMs: 0,
    nextFrameId: 1,
  };
}
