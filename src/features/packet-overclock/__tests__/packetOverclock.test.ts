import { describe, expect, it } from 'vitest';
import {
  CAPTURE_MIN_Y,
  createInitialOverclockState,
  getDeveloperRank,
  getOverclockMultiplier,
  overclockReducer,
  SLOW_MO_DURATION_MS,
} from '../packetEngine';

describe('PACKET OVERCLOCK engine', () => {
  it('scales multiplier 1x -> 2x -> 4x -> 8x and assigns Developer Ranks', () => {
    expect(getOverclockMultiplier(0)).toBe(1);
    expect(getOverclockMultiplier(4)).toBe(2);
    expect(getOverclockMultiplier(10)).toBe(4);
    expect(getOverclockMultiplier(18)).toBe(8);

    expect(getDeveloperRank(0)).toBe('Intern');
    expect(getDeveloperRank(300)).toBe('Senior');
    expect(getDeveloperRank(900)).toBe('Staff');
    expect(getDeveloperRank(2000)).toBe('Kernel Wizard');
  });

  it('routes valid packets in capture zone and activates CACHE HIT slow-mo', () => {
    // rng=0.5 -> valid packet in lane 1
    let state = overclockReducer(
      createInitialOverclockState(),
      { type: 'START' },
      () => 0.5
    );
    const p = state.packets[0]!;
    state = {
      ...state,
      packets: [{ ...p, kind: 'cache', yPercent: CAPTURE_MIN_Y + 5 }],
    };

    state = overclockReducer(state, { type: 'ROUTE_LANE', lane: p.lane });
    expect(state.score).toBe(25);
    expect(state.streak).toBe(1);
    expect(state.slowMoRemainingMs).toBe(SLOW_MO_DURATION_MS);
  });

  it('penalizes routing a bug and ends run at 0 integrity', () => {
    let state = overclockReducer(
      createInitialOverclockState(),
      { type: 'START' },
      () => 0.5
    );
    const p = state.packets[0]!;
    state = {
      ...state,
      streak: 6,
      integrity: 1,
      packets: [{ ...p, kind: 'bug', yPercent: CAPTURE_MIN_Y + 10 }],
    };

    state = overclockReducer(state, { type: 'ROUTE_LANE', lane: p.lane });
    expect(state.integrity).toBe(0);
    expect(state.streak).toBe(0);
    expect(state.status).toBe('ended');
  });
});
