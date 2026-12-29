export type SvgKind =
  | 'braces'
  | 'tags'
  | 'terminal'
  | 'bug'
  | 'gear'
  | 'branch'
  | 'star'
  | 'bolt';

export type NeoColor =
  | '#FFD43B'
  | '#FF4D8D'
  | '#22D3EE'
  | '#4ADE80'
  | '#A855F7'
  | '#FB923C';

export interface SvgTarget {
  id: number;
  kind: SvgKind;
  color: NeoColor;
  xPercent: number;
  yPercent: number;
  points: number;
  blasted: boolean;
}

export interface ShooterState {
  targets: SvgTarget[];
  score: number;
  combo: number;
  bestScore: number;
  paused: boolean;
  muted: boolean;
  nextId: number;
}

export const SVG_KINDS: readonly SvgKind[] = [
  'braces',
  'tags',
  'terminal',
  'bug',
  'gear',
  'branch',
  'star',
  'bolt',
];

export const NEO_COLORS: readonly NeoColor[] = [
  '#FFD43B',
  '#FF4D8D',
  '#22D3EE',
  '#4ADE80',
  '#A855F7',
  '#FB923C',
];

export const TARGET_COUNT = 6;

export function createTarget(
  id: number,
  slotIndex: number,
  rng: () => number = Math.random
): SvgTarget {
  const kind = SVG_KINDS[Math.floor(rng() * SVG_KINDS.length)] ?? 'braces';
  const color = NEO_COLORS[Math.floor(rng() * NEO_COLORS.length)] ?? '#FFD43B';

  // Alternate left and right outer gutters so center reading columns stay clear
  const isLeft = slotIndex % 2 === 0;
  const xPercent = isLeft
    ? 1 + Math.round(rng() * 2) // 1%..3%
    : 93 + Math.round(rng() * 3); // 93%..96%

  const bandStart = 14 + Math.floor(slotIndex / 2) * 26;
  const yPercent = Math.min(82, bandStart + Math.round(rng() * 14));

  return {
    id,
    kind,
    color,
    xPercent,
    yPercent,
    points: kind === 'star' || kind === 'bolt' ? 20 : 10,
    blasted: false,
  };
}

export function createInitialShooterState(
  bestScore = 0,
  rng: () => number = Math.random
): ShooterState {
  const targets: SvgTarget[] = [];
  for (let i = 0; i < TARGET_COUNT; i++) {
    targets.push(createTarget(i + 1, i, rng));
  }
  return {
    targets,
    score: 0,
    combo: 0,
    bestScore,
    paused: false,
    muted: true, // muted by default
    nextId: TARGET_COUNT + 1,
  };
}

export type ShooterAction =
  | { type: 'BLAST_TARGET'; id: number }
  | { type: 'RESPAWN_TARGET'; id: number; slotIndex: number }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'RESET_SCORE' };

export function shooterReducer(
  state: ShooterState,
  action: ShooterAction,
  rng: () => number = Math.random
): ShooterState {
  switch (action.type) {
    case 'BLAST_TARGET': {
      if (state.paused) return state;
      const target = state.targets.find((t) => t.id === action.id);
      if (!target || target.blasted) return state;

      const nextCombo = state.combo + 1;
      const bonus = Math.min(3, Math.floor(nextCombo / 4));
      const gained = target.points + bonus * 5;
      const nextScore = state.score + gained;

      return {
        ...state,
        score: nextScore,
        combo: nextCombo,
        bestScore: Math.max(state.bestScore, nextScore),
        targets: state.targets.map((t) =>
          t.id === action.id ? { ...t, blasted: true } : t
        ),
      };
    }

    case 'RESPAWN_TARGET': {
      const idx = state.targets.findIndex((t) => t.id === action.id);
      if (idx === -1) return state;
      const replacement = createTarget(state.nextId, action.slotIndex, rng);
      const nextTargets = [...state.targets];
      nextTargets[idx] = replacement;
      return {
        ...state,
        targets: nextTargets,
        nextId: state.nextId + 1,
      };
    }

    case 'TOGGLE_PAUSE':
      return { ...state, paused: !state.paused };

    case 'TOGGLE_MUTE':
      return { ...state, muted: !state.muted };

    case 'RESET_SCORE':
      return { ...state, score: 0, combo: 0 };

    default:
      return state;
  }
}
