import { describe, expect, it } from 'vitest';
import {
  createInitialShooterState,
  shooterReducer,
  TARGET_COUNT,
} from '../shooterEngine';

describe('Floating SVG Shooter engine', () => {
  it('spawns TARGET_COUNT targets in outer gutters and starts muted', () => {
    const state = createInitialShooterState(0, () => 0.4);
    expect(state.targets).toHaveLength(TARGET_COUNT);
    expect(state.muted).toBe(true);
    expect(state.paused).toBe(false);
    for (const t of state.targets) {
      expect(t.xPercent <= 10 || t.xPercent >= 88).toBe(true);
    }
  });

  it('blasts a target, increments score and combo, and respawns replacement', () => {
    let state = createInitialShooterState(0, () => 0.2);
    const first = state.targets[0]!;

    state = shooterReducer(state, { type: 'BLAST_TARGET', id: first.id });
    expect(state.score).toBe(first.points);
    expect(state.combo).toBe(1);
    expect(state.bestScore).toBe(first.points);
    expect(state.targets[0]?.blasted).toBe(true);

    // Blasting same target twice does nothing
    const afterDouble = shooterReducer(state, {
      type: 'BLAST_TARGET',
      id: first.id,
    });
    expect(afterDouble.score).toBe(state.score);

    // Respawn replaces blasted target with a fresh id
    state = shooterReducer(
      state,
      { type: 'RESPAWN_TARGET', id: first.id, slotIndex: 0 },
      () => 0.6
    );
    expect(state.targets[0]?.id).not.toBe(first.id);
    expect(state.targets[0]?.blasted).toBe(false);
  });

  it('ignores blasts while paused and toggles mute/pause cleanly', () => {
    let state = createInitialShooterState(0, () => 0.1);
    const target = state.targets[0]!;

    state = shooterReducer(state, { type: 'TOGGLE_PAUSE' });
    expect(state.paused).toBe(true);

    const afterBlast = shooterReducer(state, {
      type: 'BLAST_TARGET',
      id: target.id,
    });
    expect(afterBlast.score).toBe(0);

    state = shooterReducer(state, { type: 'TOGGLE_MUTE' });
    expect(state.muted).toBe(false);
  });
});
