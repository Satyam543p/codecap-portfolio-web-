import { describe, expect, it } from 'vitest';
import {
  blasterReducer,
  createInitialBlasterState,
  getBlasterMultiplier,
  getBlasterRank,
} from '../blasterEngine';

describe('CODE BLASTER engine', () => {
  it('calculates multipliers and Developer Ranks accurately', () => {
    expect(getBlasterMultiplier(0)).toBe(1);
    expect(getBlasterMultiplier(4)).toBe(2);
    expect(getBlasterMultiplier(9)).toBe(4);
    expect(getBlasterMultiplier(16)).toBe(8);

    expect(getBlasterRank(0)).toBe('Intern');
    expect(getBlasterRank(300)).toBe('Senior');
    expect(getBlasterRank(900)).toBe('Staff');
    expect(getBlasterRank(2000)).toBe('Kernel Wizard');
  });

  it('fires code bullets and destroys colliding viruses', () => {
    let state = blasterReducer(
      createInitialBlasterState(),
      { type: 'START' },
      () => 0.5
    );
    const virus = state.viruses[0]!;
    state = {
      ...state,
      playerX: virus.x,
      viruses: [{ ...virus, y: 50, hp: 1 }],
      bullets: [{ id: 99, x: virus.x, y: 54, token: 'return;' }],
    };

    state = blasterReducer(state, { type: 'TICK', dtMs: 50 }, () => 0.5);
    expect(state.score).toBe(15);
    expect(state.streak).toBe(1);
    expect(state.viruses.find((v) => v.id === virus.id)).toBeUndefined();
  });

  it('decrements lives when a virus reaches the server core and ends at 0', () => {
    let state = blasterReducer(
      createInitialBlasterState(),
      { type: 'START' },
      () => 0.5
    );
    state = {
      ...state,
      lives: 1,
      viruses: [{ ...state.viruses[0]!, y: 89 }],
    };

    state = blasterReducer(state, { type: 'TICK', dtMs: 50 }, () => 0.5);
    expect(state.lives).toBe(0);
    expect(state.status).toBe('ended');
  });

  it('splits NullPtr into 2 mini-bugs on destruction and damages multi-HP InfiniteLoop', () => {
    let state = blasterReducer(
      createInitialBlasterState(),
      { type: 'START' },
      () => 0.5
    );
    state = {
      ...state,
      viruses: [
        {
          id: 200,
          kind: 'NullPtr',
          x: 40,
          y: 50,
          vx: 10,
          vy: 12,
          color: '#FFD43B',
          hp: 1,
          maxHp: 1,
        },
        {
          id: 201,
          kind: 'InfiniteLoop',
          x: 70,
          y: 50,
          vx: 8,
          vy: 10,
          color: '#A855F7',
          hp: 3,
          maxHp: 3,
        },
      ],
      bullets: [
        { id: 301, x: 40, y: 54, token: 'free()' },
        { id: 302, x: 70, y: 54, token: 'break;' },
      ],
    };

    state = blasterReducer(state, { type: 'TICK', dtMs: 50 }, () => 0.5);
    const miniBugs = state.viruses.filter((v) => v.isMini);
    expect(miniBugs).toHaveLength(2);

    const loopBug = state.viruses.find((v) => v.id === 201);
    expect(loopBug?.hp).toBe(2);
    expect(loopBug?.hitFlashMs).toBeGreaterThan(0);
  });

  it('applies try/catch, async/await, and git reset power-ups when collected', () => {
    let state = blasterReducer(
      createInitialBlasterState(),
      { type: 'START' },
      () => 0.5
    );
    state = {
      ...state,
      playerX: 50,
      lives: 2,
      viruses: [
        {
          id: 20,
          kind: 'SyntaxError',
          x: 20,
          y: 30,
          vx: 0,
          vy: 18,
          color: '#FF4D8D',
          hp: 1,
        },
      ],
      powerUps: [
        { id: 30, kind: 'try/catch', x: 50, y: 80, vy: 16 },
        { id: 31, kind: 'async/await', x: 50, y: 80, vy: 16 },
        { id: 32, kind: 'git reset', x: 50, y: 80, vy: 16 },
      ],
    };

    state = blasterReducer(state, { type: 'TICK', dtMs: 50 }, () => 0.5);
    expect(state.lives).toBe(3);
    expect(state.slowMoMs).toBe(5000);
    expect(state.flashResetMs).toBe(220);
    expect(state.viruses.find((v) => v.id === 20)).toBeUndefined();
  });

  it('unlocks Dual Laser at Wave 2 and Tri-Shot Overclock at Wave 4', () => {
    const start = blasterReducer(createInitialBlasterState(), { type: 'START' }, () => 0.5);

    const wave2 = blasterReducer({ ...start, wave: 2, bullets: [] }, { type: 'FIRE' }, () => 0.5);
    expect(wave2.bullets).toHaveLength(2);

    const wave4 = blasterReducer({ ...start, wave: 4, bullets: [] }, { type: 'FIRE' }, () => 0.5);
    expect(wave4.bullets).toHaveLength(3);
  });
});
