export type VirusKind =
  | 'SyntaxError'
  | 'NullPtr'
  | 'SegFault'
  | 'InfiniteLoop'
  | 'MemoryLeak'
  | 'GoldenByte'
  | 'KernelPanic';

export type PowerUpKind = 'try/catch' | 'async/await' | 'git reset';

export interface CodeBullet {
  id: number;
  x: number; // 0..100
  y: number; // 0..100 (moves upward toward 0)
  vx?: number;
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
  isBoss?: boolean;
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
  waveBannerText: string | null;
  waveBannerMs: number;
  unlockedAchievements: string[];
  achievementToast: string | null;
  achievementToastMs: number;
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
  'MemoryLeak',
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
  MemoryLeak: '#22D3EE',
  GoldenByte: '#FACC15',
  KernelPanic: '#EF4444',
};

const SCORE_ACHIEVEMENTS: readonly {
  score: number;
  id: string;
  label: string;
  reward?: 'shield' | 'life';
}[] = [
  { score: 100, id: 'first-blood', label: '100 PTS // FIRST BLOOD!' },
  { score: 250, id: 'dual-laser', label: '250 PTS // DUAL LASER UNLOCKED!' },
  { score: 500, id: 'kernel-hunter', label: '500 PTS // +SHIELD GRANTED!', reward: 'shield' },
  { score: 1000, id: 'overclocked', label: '1000 PTS // TRI-SHOT OVERCLOCK!' },
  { score: 1500, id: 'speed-demon', label: '1500 PTS // +1 LIFE RESTORED!', reward: 'life' },
  { score: 2000, id: 'kernel-wizard', label: '2000 PTS // KERNEL WIZARD!' },
];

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
    waveBannerText: null,
    waveBannerMs: 0,
    unlockedAchievements: [],
    achievementToast: null,
    achievementToastMs: 0,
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
  // Rare GoldenByte bonus comet from Wave 2+
  if (wave >= 2 && rng() < 0.09) {
    const goRight = rng() > 0.5;
    return {
      id,
      kind: 'GoldenByte',
      x: goRight ? 10 : 90,
      y: 12 + Math.round(rng() * 18),
      vx: (goRight ? 1 : -1) * (28 + Math.min(14, wave * 1.5)),
      vy: 6,
      color: VIRUS_COLORS.GoldenByte,
      hp: 1,
      maxHp: 1,
      hitFlashMs: 0,
    };
  }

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

  if (kind === 'MemoryLeak') {
    // Zig-zag sine-wave drifter
    return {
      id,
      kind,
      x,
      y: 4,
      vx: (rng() > 0.5 ? 1 : -1) * 18,
      vy: 12 + Math.min(14, wave * 1.6),
      color: VIRUS_COLORS.MemoryLeak,
      hp: 2,
      maxHp: 2,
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
      const baseToken =
        CODE_TOKENS[state.nextId % CODE_TOKENS.length] ?? 'return;';
      if (state.wave >= 4) {
        return {
          ...state,
          fireCooldownMs: 110,
          muzzleFlashMs: 85,
          turretRecoilMs: 95,
          bullets: [
            ...state.bullets,
            { id: state.nextId, x: state.playerX, y: 84, vx: 0, token: baseToken },
            {
              id: state.nextId + 1,
              x: Math.max(4, state.playerX - 3),
              y: 85,
              vx: -14,
              token: CODE_TOKENS[(state.nextId + 1) % CODE_TOKENS.length] ?? '0xFF',
            },
            {
              id: state.nextId + 2,
              x: Math.min(96, state.playerX + 3),
              y: 85,
              vx: 14,
              token: CODE_TOKENS[(state.nextId + 2) % CODE_TOKENS.length] ?? 'fix()',
            },
          ],
          nextId: state.nextId + 3,
        };
      }
      if (state.wave >= 2) {
        return {
          ...state,
          fireCooldownMs: 125,
          muzzleFlashMs: 85,
          turretRecoilMs: 95,
          bullets: [
            ...state.bullets,
            {
              id: state.nextId,
              x: Math.max(4, state.playerX - 2.4),
              y: 84,
              vx: 0,
              token: baseToken,
            },
            {
              id: state.nextId + 1,
              x: Math.min(96, state.playerX + 2.4),
              y: 84,
              vx: 0,
              token: CODE_TOKENS[(state.nextId + 1) % CODE_TOKENS.length] ?? 'free()',
            },
          ],
          nextId: state.nextId + 2,
        };
      }
      return {
        ...state,
        fireCooldownMs: 135,
        muzzleFlashMs: 85,
        turretRecoilMs: 95,
        bullets: [
          ...state.bullets,
          { id: state.nextId, x: state.playerX, y: 84, vx: 0, token: baseToken },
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
      let waveBannerMs = Math.max(0, state.waveBannerMs - action.dtMs);
      let waveBannerText = waveBannerMs > 0 ? state.waveBannerText : null;
      let achievementToastMs = Math.max(0, state.achievementToastMs - action.dtMs);
      let achievementToast = achievementToastMs > 0 ? state.achievementToast : null;
      const nextTilt = Math.abs(state.turretTilt) < 0.08 ? 0 : state.turretTilt * 0.84;

      const enemyTimeScale = slowMoMs > 0 ? 0.42 : 1;

      // Advance bullets upward (with optional spread vx on Wave 4+ Tri-Shot)
      const movedBullets = state.bullets
        .map((b) => ({
          ...b,
          x: b.x + (b.vx ?? 0) * dtSec,
          y: b.y - 84 * dtSec,
        }))
        .filter((b) => b.y > 0 && b.x > 0 && b.x < 100);

      // Advance viruses with wall bounce (plus sine zig-zag for MemoryLeak)
      const movedViruses = state.viruses.map((v) => {
        const waveOffsetVx =
          v.kind === 'MemoryLeak' ? Math.sin((v.y + v.id * 17) * 0.16) * 24 : v.vx;
        let nx = v.x + waveOffsetVx * dtSec * enemyTimeScale;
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
        const hitRadius = v.isBoss ? 10.5 : v.isMini ? 6.2 : 7.5;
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
          const pts =
            (v.isBoss
              ? 120
              : v.kind === 'GoldenByte'
                ? 75
                : v.kind === 'MemoryLeak'
                  ? 25
                  : v.isMini
                    ? 10
                    : 15) * mult;
          score += pts;
          screenShakeMs = Math.max(screenShakeMs, v.isBoss ? 240 : 110);

          const burst = createBurstSparks(
            nextId,
            v.x,
            v.y,
            v.color,
            v.isBoss ? 14 : v.isMini ? 4 : 7,
            rng,
          );
          nextSparks.push(...burst.sparks);
          nextId = burst.nextId;

          nextPopups.push({
            id: nextId,
            x: v.x,
            y: Math.max(8, v.y - 3),
            text: v.isBoss
              ? `BOSS DOWN +${pts}!`
              : mult > 1
                ? `+${pts} · ${mult}x!`
                : `+${pts}`,
            color: v.isBoss ? '#FFD43B' : mult >= 4 ? '#FFD43B' : '#4ADE80',
            lifeMs: v.isBoss ? 1100 : 650,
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
          } else if (v.isBoss || v.kind === 'GoldenByte' || (!v.isMini && rng() < 0.14)) {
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

      const unlockedAchievements = [...state.unlockedAchievements];
      for (const ach of SCORE_ACHIEVEMENTS) {
        if (score >= ach.score && !unlockedAchievements.includes(ach.id)) {
          unlockedAchievements.push(ach.id);
          achievementToast = ach.label;
          achievementToastMs = 2800;
          if (ach.reward === 'shield') {
            shieldMs = Math.max(shieldMs, 5000);
          } else if (ach.reward === 'life') {
            if (lives < MAX_LIVES) lives += 1;
            else shieldMs = Math.max(shieldMs, 5000);
          }
        }
      }

      const wave = 1 + Math.floor(score / 250);
      if (wave > state.wave) {
        waveBannerMs = 2400;
        if (wave === 2) {
          waveBannerText = 'WAVE 2 // DUAL LASER UNLOCKED!';
        } else if (wave === 4) {
          waveBannerText = 'WAVE 4 // TRI-SHOT OVERCLOCK!';
        } else if (wave % 3 === 0) {
          waveBannerText = `WAVE ${wave} // KERNEL PANIC BOSS!`;
          const bossHp = 5 + wave;
          activeViruses.push({
            id: nextId,
            kind: 'KernelPanic',
            x: 50,
            y: 8,
            vx: 11,
            vy: 6.5,
            color: VIRUS_COLORS.KernelPanic,
            hp: bossHp,
            maxHp: bossHp,
            hitFlashMs: 0,
            isBoss: true,
          });
          nextId += 1;
        } else {
          waveBannerText = `WAVE ${wave} // SURGE LEVEL UP!`;
        }
      }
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
        waveBannerText,
        waveBannerMs,
        unlockedAchievements,
        achievementToast,
        achievementToastMs,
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
