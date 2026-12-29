import { describe, expect, it } from 'vitest';
import {
  ANGLE_UNLOCK_MS,
  createInitialState,
  createSeededRng,
  getMultiplier,
  getSpawnIntervalMs,
  MAX_CAPACITY,
  OPENER_TO_CLOSER,
  pickOpener,
  RUN_DURATION_MS,
  SPAWN_END_MS,
  SPAWN_START_MS,
} from '../engine';
import { gameReducer } from '../reducer';

describe('Balance the Stack — pure engine & reducer', () => {
  it('opens with ( [ { before 30s and includes < from 30s elapsed', () => {
    // rng = 0.99 selects the last item in the active pool
    expect(pickOpener(0, () => 0.99)).toBe('{');
    expect(pickOpener(ANGLE_UNLOCK_MS - 1, () => 0.99)).toBe('{');
    expect(pickOpener(ANGLE_UNLOCK_MS, () => 0.99)).toBe('<');
  });

  it('eases spawn interval from 1400ms at 0s to 600ms at 60s', () => {
    expect(getSpawnIntervalMs(0)).toBe(SPAWN_START_MS);
    expect(getSpawnIntervalMs(RUN_DURATION_MS / 2)).toBe(1000);
    expect(getSpawnIntervalMs(RUN_DURATION_MS)).toBe(SPAWN_END_MS);
  });

  it('allows depth 8 and ends the run when a push would make depth 9', () => {
    const rng = createSeededRng(42);
    let state = gameReducer(createInitialState(), { type: 'START' }, { rng });
    expect(state.stack).toHaveLength(1);

    // Push 7 more frames (total 8 — legal)
    for (let i = 0; i < 7; i++) {
      state = gameReducer(state, { type: 'TICK', dtMs: 1400 }, { rng });
    }
    expect(state.status).toBe('playing');
    expect(state.stack).toHaveLength(MAX_CAPACITY);

    // 9th push ends run with overflow
    state = gameReducer(state, { type: 'TICK', dtMs: 1400 }, { rng });
    expect(state.status).toBe('ended');
    expect(state.endReason).toBe('overflow');
  });

  it('awards +10 * multiplier (max 4x) on correct closer and ignores empty stack', () => {
    const rng = () => 0; // always '('
    let state = gameReducer(createInitialState(), { type: 'START' }, { rng });

    // Correct closer on 1st frame -> +10 (1x), stack becomes empty
    state = gameReducer(state, { type: 'PRESS_CLOSER', closer: ')' }, { rng });
    expect(state.score).toBe(10);
    expect(state.streak).toBe(1);
    expect(state.stack).toHaveLength(0);

    // Closer on empty stack is ignored
    const afterEmpty = gameReducer(
      state,
      { type: 'PRESS_CLOSER', closer: ')' },
      { rng }
    );
    expect(afterEmpty).toEqual(state);

    // Multiplier caps at 4
    expect(getMultiplier(0)).toBe(1);
    expect(getMultiplier(5)).toBe(2);
    expect(getMultiplier(10)).toBe(3);
    expect(getMultiplier(15)).toBe(4);
    expect(getMultiplier(40)).toBe(4);
  });

  it('resets streak and pushes one opener on wrong closer (including overflow)', () => {
    const rng = () => 0; // always '('
    let state = gameReducer(createInitialState(), { type: 'START' }, { rng });
    state = { ...state, streak: 7 };

    const top = state.stack[state.stack.length - 1]!;
    const wrongCloser = OPENER_TO_CLOSER[top.opener] === ')' ? ']' : ')';

    state = gameReducer(
      state,
      { type: 'PRESS_CLOSER', closer: wrongCloser },
      { rng }
    );
    expect(state.streak).toBe(0);
    expect(state.stack).toHaveLength(2);
  });

  it('ends the run at elapsedMs >= 60_000 and updates bestScore', () => {
    const rng = () => 0;
    let state = gameReducer(createInitialState(5), { type: 'START' }, { rng });
    state = gameReducer(state, { type: 'PRESS_CLOSER', closer: ')' }, { rng });
    expect(state.score).toBe(10);

    state = gameReducer(
      state,
      { type: 'TICK', dtMs: RUN_DURATION_MS },
      { rng }
    );
    expect(state.status).toBe('ended');
    expect(state.endReason).toBe('timeout');
    expect(state.bestScore).toBe(10);
  });

  it('supports PAUSE, RESUME, and RESET cleanly', () => {
    const rng = () => 0;
    let state = gameReducer(createInitialState(), { type: 'START' }, { rng });
    state = gameReducer(state, { type: 'PAUSE' }, { rng });
    expect(state.status).toBe('paused');

    // Ticks while paused do not advance elapsedMs
    const pausedTick = gameReducer(state, { type: 'TICK', dtMs: 500 }, { rng });
    expect(pausedTick.elapsedMs).toBe(0);

    state = gameReducer(state, { type: 'RESUME' }, { rng });
    expect(state.status).toBe('playing');

    state = gameReducer(state, { type: 'RESET' }, { rng });
    expect(state.status).toBe('idle');
    expect(state.stack).toHaveLength(0);
  });
});
