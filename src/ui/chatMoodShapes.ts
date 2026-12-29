export type MoodKey =
  | 'wave'
  | 'bolt'
  | 'rocket'
  | 'chai'
  | 'star'
  | 'alien'
  | 'ghost'
  | 'bug'
  | 'ufo';

export type ChatShapeKey =
  | 'capsule'
  | 'leaf'
  | 'arch'
  | 'ticket'
  | 'bubble'
  | 'star'
  | 'dino'
  | 'stamp';

export const MOOD_KEYS: MoodKey[] = [
  'wave',
  'bolt',
  'rocket',
  'chai',
  'star',
  'alien',
  'ghost',
  'bug',
  'ufo',
];

export const MOOD_META: Record<MoodKey, { label: string; bg: string }> = {
  wave: { label: 'Hello', bg: '#FFD43B' },
  bolt: { label: 'Hyped', bg: '#22D3EE' },
  rocket: { label: 'Shipped', bg: '#FF4D8D' },
  chai: { label: 'Chai & Code', bg: '#4ADE80' },
  star: { label: 'Sparkle', bg: '#A855F7' },
  alien: { label: 'Cosmic', bg: '#4ADE80' },
  ghost: { label: 'Lurking', bg: '#22D3EE' },
  bug: { label: '0xBUG', bg: '#FF4D8D' },
  ufo: { label: 'Weird Vibe', bg: '#FB923C' },
};

const LEGACY_EMOJI_TO_MOOD: Record<string, MoodKey> = {
  '👋': 'wave',
  '⚡': 'bolt',
  '🚀': 'rocket',
  '☕': 'chai',
  '✨': 'star',
};

export const CHAT_SHAPES: Record<
  ChatShapeKey,
  { label: string; cardClass: string; compactClass: string; previewClass: string; dotColor: string }
> = {
  capsule: {
    label: 'Blob',
    cardClass:
      'rounded-[44px_26px_48px_22px/28px_42px_24px_40px] border-neo-cyan shadow-[6px_6px_0_#22D3EE] lg:-rotate-1 px-7 py-6',
    compactClass:
      'rounded-[34px_20px_36px_18px/22px_32px_20px_30px] border-neo-cyan shadow-[4px_4px_0_#22D3EE] px-5 py-3.5',
    previewClass: 'rounded-[10px_4px_10px_4px]',
    dotColor: 'bg-neo-cyan',
  },
  leaf: {
    label: 'Neko',
    cardClass:
      'rounded-[28px_28px_36px_14px] border-neo-pink shadow-[6px_6px_0_#FF4D8D] lg:rotate-1 px-6 py-5',
    compactClass:
      'rounded-[22px_22px_28px_12px] border-neo-pink shadow-[4px_4px_0_#FF4D8D] px-4 py-3',
    previewClass: 'rounded-t-md rounded-b-xl',
    dotColor: 'bg-neo-pink',
  },
  arch: {
    label: 'Cloud',
    cardClass:
      'rounded-[48px_48px_24px_38px/38px_32px_22px_34px] border-neo-lime shadow-[6px_6px_0_#4ADE80] lg:-rotate-[0.8deg] px-7 py-6',
    compactClass:
      'rounded-[36px_36px_20px_28px/28px_24px_18px_26px] border-neo-lime shadow-[4px_4px_0_#4ADE80] px-5 py-3.5',
    previewClass: 'rounded-[12px_12px_6px_10px]',
    dotColor: 'bg-neo-lime',
  },
  ticket: {
    label: 'Zig',
    cardClass:
      'rounded-[10px_48px_10px_48px] border-neo-purple shadow-[6px_6px_0_#A855F7] lg:rotate-[1.2deg] lg:-skew-x-1 px-7 py-5',
    compactClass:
      'rounded-[8px_34px_8px_34px] border-neo-purple shadow-[4px_4px_0_#A855F7] px-5 py-3',
    previewClass: 'rounded-tl-sm rounded-tr-xl rounded-br-sm rounded-bl-xl',
    dotColor: 'bg-neo-purple',
  },
  bubble: {
    label: 'Pop',
    cardClass:
      'rounded-[34px_34px_34px_6px] border-neo-yellow shadow-[6px_6px_0_#FFD43B] lg:-rotate-[0.7deg] px-6 py-5',
    compactClass:
      'rounded-[26px_26px_26px_4px] border-neo-yellow shadow-[4px_4px_0_#FFD43B] px-4 py-3',
    previewClass: 'rounded-xl rounded-bl-none',
    dotColor: 'bg-neo-yellow',
  },
  star: {
    label: 'Spark',
    cardClass:
      'rounded-[18px_46px_18px_46px] border-neo-cyan shadow-[6px_6px_0_#22D3EE] lg:rotate-[0.9deg] px-7 py-5',
    compactClass:
      'rounded-[14px_32px_14px_32px] border-neo-cyan shadow-[4px_4px_0_#22D3EE] px-5 py-3',
    previewClass: 'rounded-[6px_12px_6px_12px]',
    dotColor: 'bg-neo-cyan',
  },
  dino: {
    label: 'Dino',
    cardClass:
      'rounded-[24px_24px_38px_18px] border-neo-lime shadow-[6px_6px_0_#4ADE80] lg:-rotate-[0.9deg] px-6 py-5',
    compactClass:
      'rounded-[18px_18px_30px_14px] border-neo-lime shadow-[4px_4px_0_#4ADE80] px-4 py-3',
    previewClass: 'rounded-t-sm rounded-b-xl',
    dotColor: 'bg-neo-lime',
  },
  stamp: {
    label: 'Stamp',
    cardClass:
      'rounded-[20px] border-dashed border-neo-pink shadow-[6px_6px_0_#FF4D8D] lg:rotate-[0.7deg] px-6 py-5',
    compactClass:
      'rounded-[16px] border-dashed border-neo-pink shadow-[4px_4px_0_#FF4D8D] px-4 py-3',
    previewClass: 'rounded-md border-dashed',
    dotColor: 'bg-neo-pink',
  },
};

export const SHAPE_KEYS: ChatShapeKey[] = [
  'capsule',
  'leaf',
  'arch',
  'ticket',
  'bubble',
  'star',
  'dino',
  'stamp',
];

export function pickRandomShape(): ChatShapeKey {
  return SHAPE_KEYS[Math.floor(Math.random() * SHAPE_KEYS.length)] ?? 'capsule';
}

export function normalizeMood(token: string): MoodKey {
  if (token in MOOD_META) return token as MoodKey;
  return LEGACY_EMOJI_TO_MOOD[token] ?? 'bolt';
}

export function extractMoodShapeAndText(
  raw: string,
  fallbackIdx: number,
): { mood: MoodKey; shape: ChatShapeKey; text: string } {
  const withShape = raw.match(
    /^\[(wave|bolt|rocket|chai|star|alien|ghost|bug|ufo|👋|⚡|🚀|☕|✨)\|(capsule|leaf|arch|ticket|bubble|star|dino|stamp)\]\s*(.*)$/s,
  );
  if (withShape && withShape[1] && withShape[2]) {
    return {
      mood: normalizeMood(withShape[1]),
      shape: withShape[2] as ChatShapeKey,
      text: withShape[3] ?? '',
    };
  }
  const moodOnly = raw.match(
    /^\[(wave|bolt|rocket|chai|star|alien|ghost|bug|ufo|👋|⚡|🚀|☕|✨)\]\s*(.*)$/s,
  );
  const fallbackShape = SHAPE_KEYS[fallbackIdx % SHAPE_KEYS.length] ?? 'capsule';
  if (moodOnly && moodOnly[1]) {
    return {
      mood: normalizeMood(moodOnly[1]),
      shape: fallbackShape,
      text: moodOnly[2] ?? '',
    };
  }
  return {
    mood: 'bolt',
    shape: fallbackShape,
    text: raw,
  };
}
