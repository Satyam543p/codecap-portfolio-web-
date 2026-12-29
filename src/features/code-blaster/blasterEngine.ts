export type VirusKind = 'SyntaxError' | 'NullPtr' | 'SegFault' | 'InfiniteLoop';

export type PowerUpKind = 'try/catch' | 'async/await' | 'git reset';

export interface CodeBullet {
  id: number;
  x: number; // 0..100
  y: number; // 0..100 (moves upward toward 0)
  token: string;
}

export interface VirusEnemy {
  id: number;
  kind: VirusKind;
  x: number; // 6..94
  y: number; // 0..100
  vx: number;
  vy: number;
  color: string;
  hp: number;
  maxHp?: number;
  hitFlashMs?: number;
  isMini?: boolean;
}

export interface PowerUpDrop {
  id: number;
  kind: PowerUpKind;
  x: number;
  y: number;
  vy: number;
}

export interface SparkParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  lifeMs: number;
  maxLifeMs: number;
}

export interface ScorePopup {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  lifeMs: number;
}

export type BlasterRank = 'Intern' | 'Senior' | 'Staff' | 'Kernel Wizard';

export interface BlasterState {
  status: 'idle' | 'playing' | 'paused' | 'ended';
  playerX: number; // 8..92
  turretTilt: number; // -1..1
  turretRecoilMs: number;
  muzzleFlashMs: number;
  screenShakeMs: number;
  slowMoMs: number;
  shieldMs: number;
  flashResetMs: number;
  bullets: CodeBullet[];
  viruses: VirusEnemy[];
  powerUps: PowerUpDrop[];
  sparks: SparkParticle[];
  popups: ScorePopup[];
  score: number;
  streak: number;
  bestScore: number;
  lives: number;
  wave: number;
  spawnAccumulatorMs: number;
  fireCooldownMs: number;
  nextId: number;
}

export const MAX_LIVES = 3;
const CODE_TOKENS = ['return;', 'break;', '0xFF', 'free()', '</>', 'fix()'];
const VIRUS_KINDS: readonly VirusKind[] = [
  'SyntaxError',
  'NullPtr',
  'SegFault',
  'InfiniteLoop',
];
const POWERUP_KINDS: readonly PowerUpKind[] = [
  'try/catch',
  'async/await',
  'git reset',
];
const VIRUS_COLORS: Record<VirusKind, string> = {
  SyntaxError: '#FF4D8D',
  NullPtr: '#FFD43B',
  SegFault: '#FB923C',
  InfiniteLoop: '#A855F7',
};

export function getBlasterMultiplier(streak: number): number {
  if (streak >= 16) return 8;
  if (streak >= 9) return 4;
  if (streak >= 4) return 2;
  return 1;
}

export function getBlasterRank(score: number): BlasterRank {
  if (score >= 2000) return 'Kernel Wizard';
  if (score >= 900) return 'Staff';
  if (score >= 300) return 'Senior';
  return 'Intern';
}

export function createInitialBlasterState(bestScore = 0): BlasterState {
  return {
    status: 'idle',
    playerX: 50,
    turretTilt: 0,
    turretRecoilMs: 0,
    muzzleFlashMs: 0,
    screenShakeMs: 0,
    slowMoMs: 0,
    shieldMs: 0,
    flashResetMs: 0,
    bullets: [],
    viruses: [],
    powerUps: [],
    sparks: [],
    popups: [],
    score: 0,
    streak: 0,
    bestScore,
    lives: MAX_LIVES,
    wave: 1,
    spawnAccumulatorMs: 0,
    fireCooldownMs: 0,
    nextId: 1,
  };
}

export type BlasterAction =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'SET_PLAYER_X'; x: number }
  | { type: 'MOVE_PLAYER'; dx: number }
  | { type: 'FIRE' }
  | { type: 'TICK'; dtMs: number };

function spawnVirus(id: number, wave: number, rng: () => number): VirusEnemy {
  const kind = VIRUS_KINDS[Math.floor(rng() * VIRUS_KINDS.length)] ?? 'SyntaxError';
  const x = 10 + Math.round(rng() * 80);

  if (kind === 'SyntaxError') {
    // Fast, 1 HP, drops straight down
    return {
      id,
      kind,
      x,
      y: 4,
      vx: 0,
      vy: 17 + Math.min(22, wave * 2.4),
      color: VIRUS_COLORS[kind],
      hp: 1,
      maxHp: 1,
      hitFlashMs: 0,
    };
  }

  const hp = kind === 'InfiniteLoop' ? 3 : kind === 'SegFault' ? 2 : 1;
  const speedScale = kind === 'InfiniteLoop' ? 0.8 : 1;
  const vx = (rng() > 0.5 ? 1 : -1) * (8 + Math.min(18, wave * 2)) * speedScale;
  const vy = (11 + Math.min(18, wave * 2)) * speedScale;

  return {
    id,
    kind,
    x,
    y: 4,
    vx,
    vy,
    color: VIRUS_COLORS[kind],
    hp,
    maxHp: hp,
    hitFlashMs: 0,
  };
}

function createBurstSparks(
  startId: number,
  x: number,
  y: number,
  color: string,
  count: number,
  rng: () => number
): { sparks: SparkParticle[]; nextId: number } {
  const sparks: SparkParticle[] = [];
  let id = startId;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (rng() - 0.5) * 0.4;
    const speed = 18 + rng() * 28;
    sparks.push({
      id,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color,
      lifeMs: 320,
      maxLifeMs: 320,
    });
    id += 1;
  }
  return { sparks, nextId: id };
}

export function blasterReducer(
  state: BlasterState,
  action: BlasterAction,
  rng: () => number = Math.random
): BlasterState {
  switch (action.type) {
    case 'START': {
      const fresh = createInitialBlasterState(state.bestScore);
      return {
        ...fresh,
        status: 'playing',
        viruses: [spawnVirus(1, 1, rng)],
        nextId: 2,
      };
    }

    case 'PAUSE':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;

    case 'RESUME':
      return state.status === 'paused' ? { ...state, status: 'playing' } : state;

    case 'RESET':
      return createInitialBlasterState(state.bestScore);

    case 'SET_PLAYER_X': {
      const nextX = Math.max(8, Math.min(92, action.x));
      const delta = nextX - state.playerX;
      const tilt = Math.abs(delta) < 0.25 ? state.turretTilt : Math.sign(delta);
      return { ...state, playerX: nextX, turretTilt: tilt };
    }

    case 'MOVE_PLAYER': {
      const nextX = Math.max(8, Math.min(92, state.playerX + action.dx));
      const tilt = action.dx === 0 ? state.turretTilt : Math.sign(action.dx);
      return {
        ...state,
        playerX: nextX,
        turretTilt: tilt,
      };
    }

    case 'FIRE': {
      if (state.status !== 'playing' || state.fireCooldownMs > 0) return state;
      const token =
        CODE_TOKENS[state.nextId % CODE_TOKENS.length] ?? 'return;';
      return {
        ...state,
        fireCooldownMs: 135,
        muzzleFlashMs: 85,
        turretRecoilMs: 95,
        bullets: [
          ...state.bullets,
          { id: state.nextId, x: state.playerX, y: 84, token },
        ],
        nextId: state.nextId + 1,
      };
    }

    case 'TICK': {
      if (state.status !== 'playing' || action.dtMs <= 0) return state;

      const dtSec = action.dtMs / 1000;
      const nextCooldown = Math.max(0, state.fireCooldownMs - action.dtMs);
      const nextMuzzle = Math.max(0, state.muzzleFlashMs - action.dtMs);
      const nextRecoil = Math.max(0, state.turretRecoilMs - action.dtMs);
      let screenShakeMs = Math.max(0, state.screenShakeMs - action.dtMs);
      let slowMoMs = Math.max(0, state.slowMoMs - action.dtMs);
      let shieldMs = Math.max(0, state.shieldMs - action.dtMs);
      let flashResetMs = Math.max(0, state.flashResetMs - action.dtMs);
      const nextTilt = Math.abs(state.turretTilt) < 0.08 ? 0 : state.turretTilt * 0.84;

      const enemyTimeScale = slowMoMs > 0 ? 0.42 : 1;

      // Advance bullets upward
      const movedBullets = state.bullets
        .map((b) => ({ ...b, y: b.y - 84 * dtSec }))
        .filter((b) => b.y > 0);

      // Advance viruses with wall bounce
      const movedViruses = state.viruses.map((v) => {
        let nx = v.x + v.vx * dtSec * enemyTimeScale;
        let nvx = v.vx;
        if (nx <= 8) {
          nx = 8;
          nvx = Math.abs(nvx);
        } else if (nx >= 92) {
          nx = 92;
          nvx = -Math.abs(nvx);
        }
        return {
          ...v,
          x: nx,
          y: v.y + v.vy * dtSec * enemyTimeScale,
          vx: nvx,
          hitFlashMs: Math.max(0, (v.hitFlashMs ?? 0) - action.dtMs),
        };
      });

      // Advance existing sparks & popups
      const nextSparks: SparkParticle[] = state.sparks
        .map((s) => ({
          ...s,
          x: s.x + s.vx * dtSec,
          y: s.y + s.vy * dtSec,
          lifeMs: s.lifeMs - action.dtMs,
        }))
        .filter((s) => s.lifeMs > 0);

      const nextPopups: ScorePopup[] = state.popups
        .map((p) => ({
          ...p,
          y: p.y - 12 * dtSec,
          lifeMs: p.lifeMs - action.dtMs,
        }))
        .filter((p) => p.lifeMs > 0);

      // Advance power-ups
      const movedPowerUps = state.powerUps.map((p) => ({
        ...p,
        y: p.y + p.vy * dtSec,
      }));

      // Resolve bullet-virus collisions
      const hitBulletIds = new Set<number>();
      const remainingViruses: VirusEnemy[] = [];
      const newPowerUps: PowerUpDrop[] = [];
      let score = state.score;
      let streak = state.streak;
      let nextId = state.nextId;

      for (const v of movedViruses) {
        let hp = v.hp;
        let wasHit = false;
        const hitRadius = v.isMini ? 6.2 : 7.5;
        for (const b of movedBullets) {
          if (hitBulletIds.has(b.id)) continue;
          if (Math.abs(b.x - v.x) < hitRadius && Math.abs(b.y - v.y) < hitRadius) {
            hitBulletIds.add(b.id);
            hp -= 1;
            wasHit = true;
            if (hp <= 0) break;
          }
        }

        if (hp <= 0) {
          streak += 1;
          const mult = getBlasterMultiplier(streak);
          const pts = (v.isMini ? 10 : 15) * mult;
          score += pts;
          screenShakeMs = Math.max(screenShakeMs, 110);

          const burst = createBurstSparks(nextId, v.x, v.y, v.color, v.isMini ? 4 : 7, rng);
          nextSparks.push(...burst.sparks);
          nextId = burst.nextId;

          nextPopups.push({
            id: nextId,
            x: v.x,
            y: Math.max(8, v.y - 3),
            text: mult > 1 ? `+${pts} · ${mult}x!` : `+${pts}`,
            color: mult >= 4 ? '#FFD43B' : '#4ADE80',
            lifeMs: 650,
          });
          nextId += 1;

          // NullPtr splits into 2 fast mini-bugs on destruction
          if (v.kind === 'NullPtr' && !v.isMini) {
            const splitSpeed = 20 + Math.min(12, state.wave * 1.5);
            remainingViruses.push(
              {
                id: nextId,
                kind: 'NullPtr',
                x: Math.max(8, v.x - 4),
                y: v.y,
                vx: -splitSpeed,
                vy: v.vy * 1.28,
                color: VIRUS_COLORS.NullPtr,
                hp: 1,
                maxHp: 1,
                hitFlashMs: 0,
                isMini: true,
              },
              {
                id: nextId + 1,
                kind: 'NullPtr',
                x: Math.min(92, v.x + 4),
                y: v.y,
                vx: splitSpeed,
                vy: v.vy * 1.28,
                color: VIRUS_COLORS.NullPtr,
                hp: 1,
                maxHp: 1,
                hitFlashMs: 0,
                isMini: true,
              }
            );
            nextId += 2;
          } else if (!v.isMini && rng() < 0.14) {
            const pKind = POWERUP_KINDS[Math.floor(rng() * POWERUP_KINDS.length)] ?? 'try/catch';
            newPowerUps.push({
              id: nextId,
              kind: pKind,
              x: v.x,
              y: v.y,
              vy: 16,
            });
            nextId += 1;
          }
        } else {
          if (wasHit) {
            screenShakeMs = Math.max(screenShakeMs, 70);
          }
          remainingViruses.push({
            ...v,
            hp,
            hitFlashMs: wasHit ? 140 : v.hitFlashMs ?? 0,
          });
        }
      }

      // Resolve power-up collection (turret catch or bullet hit)
      let lives = state.lives;
      let triggeredGitReset = false;
      const activePowerUps: PowerUpDrop[] = [];

      for (const p of [...movedPowerUps, ...newPowerUps]) {
        if (p.y > 95) continue;
        const caughtByTurret = p.y >= 78 && Math.abs(p.x - state.playerX) < 11;
        let shotByBullet = false;
        for (const b of movedBullets) {
          if (hitBulletIds.has(b.id)) continue;
          if (Math.abs(b.x - p.x) < 7 && Math.abs(b.y - p.y) < 7) {
            hitBulletIds.add(b.id);
            shotByBullet = true;
            break;
          }
        }

        if (caughtByTurret || shotByBullet) {
          if (p.kind === 'try/catch') {
            if (lives < MAX_LIVES) {
              lives += 1;
              nextPopups.push({
                id: nextId,
                x: p.x,
                y: p.y,
                text: 'TRY/CATCH +1 ♥',
                color: '#4ADE80',
                lifeMs: 850,
              });
            } else {
              shieldMs = 6000;
              nextPopups.push({
                id: nextId,
                x: p.x,
                y: p.y,
                text: 'TRY/CATCH SHIELD!',
                color: '#4ADE80',
                lifeMs: 850,
              });
            }
            nextId += 1;
          } else if (p.kind === 'async/await') {
            slowMoMs = 5000;
            nextPopups.push({
              id: nextId,
              x: p.x,
              y: p.y,
              text: 'ASYNC SLOW-MO!',
              color: '#22D3EE',
              lifeMs: 850,
            });
            nextId += 1;
          } else if (p.kind === 'git reset') {
            triggeredGitReset = true;
            flashResetMs = 220;
            screenShakeMs = 180;
            nextPopups.push({
              id: nextId,
              x: 50,
              y: 45,
              text: 'GIT RESET --HARD!',
              color: '#FF4D8D',
              lifeMs: 900,
            });
            nextId += 1;
          }
        } else {
          activePowerUps.push(p);
        }
      }

      const remainingBullets = movedBullets.filter((b) => !hitBulletIds.has(b.id));

      // Apply git reset screen clear or check viruses breaching bottom server core
      const activeViruses: VirusEnemy[] = [];
      if (triggeredGitReset) {
        for (const v of remainingViruses) {
          score += 15 * getBlasterMultiplier(Math.max(1, streak));
          const burst = createBurstSparks(nextId, v.x, v.y, v.color, 5, rng);
          nextSparks.push(...burst.sparks);
          nextId = burst.nextId;
        }
      } else {
        for (const v of remainingViruses) {
          if (v.y >= 88) {
            if (shieldMs > 0) {
              shieldMs = 0;
              screenShakeMs = 150;
              nextPopups.push({
                id: nextId,
                x: v.x,
                y: 80,
                text: 'SHIELD BLOCKED!',
                color: '#4ADE80',
                lifeMs: 800,
              });
              nextId += 1;
            } else {
              lives -= 1;
              streak = 0;
              screenShakeMs = 180;
            }
          } else {
            activeViruses.push(v);
          }
        }
      }

      const bestScore = Math.max(state.bestScore, score);
      if (lives <= 0) {
        return {
          ...state,
          status: 'ended',
          lives: 0,
          streak: 0,
          score,
          bestScore,
          turretTilt: nextTilt,
          turretRecoilMs: nextRecoil,
          muzzleFlashMs: nextMuzzle,
          screenShakeMs,
          slowMoMs: 0,
          shieldMs: 0,
          flashResetMs,
          bullets: remainingBullets,
          viruses: activeViruses,
          powerUps: activePowerUps,
          sparks: nextSparks,
          popups: nextPopups,
          fireCooldownMs: nextCooldown,
        };
      }

      const wave = 1 + Math.floor(score / 250);
      const spawnInterval = Math.max(450, 1200 - wave * 90);
      let spawnAcc = state.spawnAccumulatorMs + action.dtMs * enemyTimeScale;

      if (spawnAcc >= spawnInterval) {
        spawnAcc -= spawnInterval;
        activeViruses.push(spawnVirus(nextId, wave, rng));
        nextId += 1;
      }

      return {
        ...state,
        score,
        streak,
        bestScore,
        lives,
        wave,
        turretTilt: nextTilt,
        turretRecoilMs: nextRecoil,
        muzzleFlashMs: nextMuzzle,
        screenShakeMs,
        slowMoMs,
        shieldMs,
        flashResetMs,
        bullets: remainingBullets,
        viruses: activeViruses,
        powerUps: activePowerUps,
        sparks: nextSparks,
        popups: nextPopups,
        spawnAccumulatorMs: spawnAcc,
        fireCooldownMs: nextCooldown,
        nextId,
      };
    }

    default:
      return state;
  }
}
