import {
  createInitialState,
  getMultiplier,
  getSpawnIntervalMs,
  MAX_CAPACITY,
  OPENER_TO_CLOSER,
  pickOpener,
  RUN_DURATION_MS,
  type Closer,
  type GameState,
} from './engine';

export type GameAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'TICK'; dtMs: number }
  | { type: 'PRESS_CLOSER'; closer: Closer };

export interface ReducerDeps {
  rng: () => number;
}

function pushOpener(state: GameState, rng: () => number): GameState {
  if (state.stack.length >= MAX_CAPACITY) {
    return {
      ...state,
      status: 'ended',
      endReason: 'overflow',
      bestScore: Math.max(state.bestScore, state.score),
    };
  }

  const opener = pickOpener(state.elapsedMs, rng);
  return {
    ...state,
    stack: [...state.stack, { id: state.nextFrameId, opener }],
    nextFrameId: state.nextFrameId + 1,
  };
}

export function gameReducer(
  state: GameState,
  action: GameAction,
  deps: ReducerDeps = { rng: Math.random }
): GameState {
  switch (action.type) {
    case 'START': {
      const fresh = createInitialState(state.bestScore);
      const started: GameState = { ...fresh, status: 'playing' };
      return pushOpener(started, deps.rng);
    }

    case 'PAUSE': {
      if (state.status !== 'playing') return state;
      return { ...state, status: 'paused' };
    }

    case 'RESUME': {
      if (state.status !== 'paused') return state;
      return { ...state, status: 'playing' };
    }

    case 'RESET': {
      return createInitialState(state.bestScore);
    }

    case 'TICK': {
      if (state.status !== 'playing' || action.dtMs <= 0) return state;

      const nextElapsed = state.elapsedMs + action.dtMs;
      if (nextElapsed >= RUN_DURATION_MS) {
        return {
          ...state,
          status: 'ended',
          endReason: 'timeout',
          elapsedMs: RUN_DURATION_MS,
          bestScore: Math.max(state.bestScore, state.score),
        };
      }

      let nextState: GameState = {
        ...state,
        elapsedMs: nextElapsed,
        spawnAccumulatorMs: state.spawnAccumulatorMs + action.dtMs,
      };

      const interval = getSpawnIntervalMs(nextState.elapsedMs);
      if (nextState.spawnAccumulatorMs >= interval) {
        nextState = {
          ...nextState,
          spawnAccumulatorMs: nextState.spawnAccumulatorMs - interval,
        };
        nextState = pushOpener(nextState, deps.rng);
      }

      return nextState;
    }

    case 'PRESS_CLOSER': {
      if (state.status !== 'playing') return state;
      if (state.stack.length === 0) return state;

      const top = state.stack[state.stack.length - 1];
      if (!top) return state;

      const expected = OPENER_TO_CLOSER[top.opener];
      if (action.closer === expected) {
        const multiplier = getMultiplier(state.streak);
        const nextScore = state.score + 10 * multiplier;
        return {
          ...state,
          stack: state.stack.slice(0, -1),
          score: nextScore,
          streak: state.streak + 1,
          bestScore: Math.max(state.bestScore, nextScore),
        };
      }

      // Wrong closer: streak resets and one opener is pushed (overflow rule applies)
      const penalized: GameState = {
        ...state,
        streak: 0,
      };
      return pushOpener(penalized, deps.rng);
    }

    default:
      return state;
  }
}
