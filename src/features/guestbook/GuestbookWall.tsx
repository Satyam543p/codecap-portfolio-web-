import {
  Check,
  CheckCircle2,
  Dices,
  GitCommitHorizontal,
  Pencil,
  Pin,
  Send,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  fetchGuestbook,
  submitGuestbookEntry,
} from '../../content/adapters/contentClient';
import type { GuestbookEntry } from '../../content/schema';
import { Button } from '../../ui';

type MoodKey =
  | 'wave'
  | 'bolt'
  | 'rocket'
  | 'chai'
  | 'star'
  | 'alien'
  | 'ghost'
  | 'bug'
  | 'ufo';
type ChatShapeKey =
  | 'capsule'
  | 'leaf'
  | 'arch'
  | 'ticket'
  | 'bubble'
  | 'star'
  | 'dino'
  | 'stamp';

const MOOD_KEYS: MoodKey[] = [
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

const MOOD_META: Record<MoodKey, { label: string; bg: string }> = {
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

const MAX_MESSAGE_CHARS = 240;
const SESSION_NOTES_KEY = 'codecap-my-guestbook-notes-v1';

const CHAT_SHAPES: Record<
  ChatShapeKey,
  { label: string; cardClass: string; previewClass: string; dotColor: string }
> = {
  capsule: {
    label: 'Blob',
    cardClass:
      'rounded-[44px_26px_48px_22px/28px_42px_24px_40px] border-neo-cyan shadow-[6px_6px_0_#22D3EE] lg:-rotate-1 px-7 py-6',
    previewClass: 'rounded-[10px_4px_10px_4px]',
    dotColor: 'bg-neo-cyan',
  },
  leaf: {
    label: 'Neko',
    cardClass:
      'rounded-[28px_28px_36px_14px] border-neo-pink shadow-[6px_6px_0_#FF4D8D] lg:rotate-1 px-6 py-5',
    previewClass: 'rounded-t-md rounded-b-xl',
    dotColor: 'bg-neo-pink',
  },
  arch: {
    label: 'Cloud',
    cardClass:
      'rounded-[48px_48px_24px_38px/38px_32px_22px_34px] border-neo-lime shadow-[6px_6px_0_#4ADE80] lg:-rotate-[0.8deg] px-7 py-6',
    previewClass: 'rounded-[12px_12px_6px_10px]',
    dotColor: 'bg-neo-lime',
  },
  ticket: {
    label: 'Zig',
    cardClass:
      'rounded-[10px_48px_10px_48px] border-neo-purple shadow-[6px_6px_0_#A855F7] lg:rotate-[1.2deg] lg:-skew-x-1 px-7 py-5',
    previewClass: 'rounded-tl-sm rounded-tr-xl rounded-br-sm rounded-bl-xl',
    dotColor: 'bg-neo-purple',
  },
  bubble: {
    label: 'Pop',
    cardClass:
      'rounded-[34px_34px_34px_6px] border-neo-yellow shadow-[6px_6px_0_#FFD43B] lg:-rotate-[0.7deg] px-6 py-5',
    previewClass: 'rounded-xl rounded-bl-none',
    dotColor: 'bg-neo-yellow',
  },
  star: {
    label: 'Spark',
    cardClass:
      'rounded-[18px_46px_18px_46px] border-neo-cyan shadow-[6px_6px_0_#22D3EE] lg:rotate-[0.9deg] px-7 py-5',
    previewClass: 'rounded-[6px_12px_6px_12px]',
    dotColor: 'bg-neo-cyan',
  },
  dino: {
    label: 'Dino',
    cardClass:
      'rounded-[24px_24px_38px_18px] border-neo-lime shadow-[6px_6px_0_#4ADE80] lg:-rotate-[0.9deg] px-6 py-5',
    previewClass: 'rounded-t-sm rounded-b-xl',
    dotColor: 'bg-neo-lime',
  },
  stamp: {
    label: 'Stamp',
    cardClass:
      'rounded-[20px] border-dashed border-neo-pink shadow-[6px_6px_0_#FF4D8D] lg:rotate-[0.7deg] px-6 py-5',
    previewClass: 'rounded-md border-dashed',
    dotColor: 'bg-neo-pink',
  },
};

const SHAPE_KEYS: ChatShapeKey[] = [
  'capsule',
  'leaf',
  'arch',
  'ticket',
  'bubble',
  'star',
  'dino',
  'stamp',
];

function MoodSvg({ mood, size = 22 }: { mood: MoodKey; size?: number }) {
  switch (mood) {
    case 'wave':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" fill="#FFD43B" stroke="#050608" strokeWidth="2.1" />
          <circle cx="7.4" cy="13.4" r="1.4" fill="#FF4D8D" opacity="0.85" />
          <circle cx="16.6" cy="13.4" r="1.4" fill="#FF4D8D" opacity="0.85" />
          <circle cx="9.2" cy="10.4" r="1.35" fill="#050608" />
          <circle cx="14.8" cy="10.4" r="1.35" fill="#050608" />
          <circle cx="9.6" cy="9.9" r="0.45" fill="#FFFBEB" />
          <circle cx="15.2" cy="9.9" r="0.45" fill="#FFFBEB" />
          <path d="M8.6 14.5Q12 17.6 15.4 14.5" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bolt':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13.5 2L4.2 13.8H11.6L10.4 22L19.8 10.2H12.4L13.5 2Z"
            fill="#FFD43B"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M12.5 5.5L8.2 12.2H12.8L12 17.2" stroke="#FB923C" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'rocket':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.5 16.5L3.5 20.5L6.5 19.5L8 21L9.5 17.5Z" fill="#FB923C" stroke="#050608" strokeWidth="1.6" strokeLinejoin="round" />
          <path
            d="M14.5 3.8C17.8 3.8 20.2 6.2 20.2 9.5C18.2 13.8 14.8 16.8 10.2 17.8L6.2 13.8C7.2 9.2 10.2 5.8 14.5 3.8Z"
            fill="#FFFBEB"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="14.2" cy="9.8" r="2.2" fill="#22D3EE" stroke="#050608" strokeWidth="1.6" />
          <path d="M15.8 4.2C17.8 4.8 19.2 6.2 19.8 8.2" stroke="#FF4D8D" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'chai':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7.8 5.2Q8.8 3 9.8 5.2M11.8 5.2Q12.8 3 13.8 5.2" stroke="#22D3EE" strokeWidth="1.9" strokeLinecap="round" />
          <rect x="4" y="8" width="12.5" height="11.2" rx="3.5" fill="#FB923C" stroke="#050608" strokeWidth="2.1" />
          <path d="M5.5 9.5H15" stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16.5 11H18.7C19.8 11 20.3 11.8 20.3 13.2C20.3 14.5 19.8 15.2 18.7 15.2H16.5" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8.2" cy="13.8" r="1" fill="#050608" />
          <circle cx="12.3" cy="13.8" r="1" fill="#050608" />
          <path d="M9.3 15.7Q10.3 16.7 11.3 15.7" stroke="#050608" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.4L14.7 8.4L21.2 9.2L16.3 13.7L17.7 20.2L12 16.8L6.3 20.2L7.7 13.7L2.8 9.2L9.3 8.4L12 2.4Z"
            fill="#FFD43B"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="10.1" cy="11.3" r="1.05" fill="#050608" />
          <circle cx="13.9" cy="11.3" r="1.05" fill="#050608" />
          <circle cx="8.5" cy="13" r="0.9" fill="#FF4D8D" />
          <circle cx="15.5" cy="13" r="0.9" fill="#FF4D8D" />
        </svg>
      );
    case 'alien':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M8.5 5.8L6.5 3M15.5 5.8L17.5 3" stroke="#050608" strokeWidth="2" strokeLinecap="round" />
          <circle cx="6.2" cy="2.8" r="1.2" fill="#FFD43B" stroke="#050608" strokeWidth="1.4" />
          <circle cx="17.8" cy="2.8" r="1.2" fill="#FFD43B" stroke="#050608" strokeWidth="1.4" />
          <path
            d="M5 12C5 7.8 8 5.2 12 5.2C16 5.2 19 7.8 19 12C19 16.6 15.6 20.5 12 20.5C8.4 20.5 5 16.6 5 12Z"
            fill="#4ADE80"
            stroke="#050608"
            strokeWidth="2.1"
          />
          <ellipse cx="9.1" cy="12" rx="1.8" ry="2.4" transform="rotate(-14 9.1 12)" fill="#050608" />
          <ellipse cx="14.9" cy="12" rx="1.8" ry="2.4" transform="rotate(14 14.9 12)" fill="#050608" />
          <circle cx="9.5" cy="11.2" r="0.6" fill="#FFFBEB" />
          <circle cx="15.3" cy="11.2" r="0.6" fill="#FFFBEB" />
          <path d="M10.2 16.4Q12 17.7 13.8 16.4" stroke="#050608" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'ghost':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5.5 12.2C5.5 7.4 8.4 4.2 12 4.2C15.6 4.2 18.5 7.4 18.5 12.2V19.6L15.8 17.8L13.5 19.8L12 18L10.5 19.8L8.2 17.8L5.5 19.6V12.2Z"
            fill="#E0F2FE"
            stroke="#050608"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="9.6" cy="11.2" r="1.4" fill="#050608" />
          <circle cx="14.4" cy="11.2" r="1.4" fill="#050608" />
          <circle cx="7.8" cy="13.4" r="1.1" fill="#FF4D8D" opacity="0.8" />
          <circle cx="16.2" cy="13.4" r="1.1" fill="#FF4D8D" opacity="0.8" />
          <ellipse cx="12" cy="14.2" rx="1.2" ry="1.4" fill="#A855F7" stroke="#050608" strokeWidth="1.2" />
        </svg>
      );
    case 'bug':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 10.5L2.8 9.2M5 14L2.5 14M5.4 17.2L3.2 18.8M19 10.5L21.2 9.2M19 14L21.5 14M18.6 17.2L20.8 18.8" stroke="#050608" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M9.5 6.5L7.8 3.5M14.5 6.5L16.2 3.5" stroke="#050608" strokeWidth="1.9" strokeLinecap="round" />
          <ellipse cx="12" cy="13.2" rx="6.6" ry="6.8" fill="#FF4D8D" stroke="#050608" strokeWidth="2.1" />
          <circle cx="9.6" cy="11.8" r="1.9" fill="#FFFBEB" stroke="#050608" strokeWidth="1.4" />
          <circle cx="14.4" cy="11.8" r="1.9" fill="#FFFBEB" stroke="#050608" strokeWidth="1.4" />
          <circle cx="9.9" cy="11.9" r="0.9" fill="#050608" />
          <circle cx="14.7" cy="11.9" r="0.9" fill="#050608" />
          <path d="M9.8 15.8Q12 17.2 14.2 15.8" stroke="#050608" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'ufo':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 15.5L7 21H17L15 15.5Z" fill="#22D3EE" opacity="0.7" />
          <path d="M8 10.5C8 7.5 9.8 5.5 12 5.5C14.2 5.5 16 7.5 16 10.5" fill="#A855F7" stroke="#050608" strokeWidth="2" />
          <ellipse cx="12" cy="12.5" rx="9" ry="3.6" fill="#FFD43B" stroke="#050608" strokeWidth="2.1" />
          <circle cx="7.5" cy="12.5" r="1" fill="#FF4D8D" />
          <circle cx="12" cy="12.8" r="1" fill="#4ADE80" />
          <circle cx="16.5" cy="12.5" r="1" fill="#22D3EE" />
        </svg>
      );
  }
}

function pickRandomShape(): ChatShapeKey {
  return SHAPE_KEYS[Math.floor(Math.random() * SHAPE_KEYS.length)] ?? 'capsule';
}

function normalizeMood(token: string): MoodKey {
  if (token in MOOD_META) return token as MoodKey;
  return LEGACY_EMOJI_TO_MOOD[token] ?? 'bolt';
}

function extractMoodShapeAndText(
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
    return { mood: normalizeMood(moodOnly[1]), shape: fallbackShape, text: moodOnly[2] ?? '' };
  }
  return { mood: 'bolt', shape: fallbackShape, text: raw };
}

function readSessionNotes(): GuestbookEntry[] {
  try {
    const raw = window.sessionStorage.getItem(SESSION_NOTES_KEY);
    return raw ? (JSON.parse(raw) as GuestbookEntry[]) : [];
  } catch {
    return [];
  }
}

function writeSessionNotes(notes: GuestbookEntry[]): void {
  try {
    window.sessionStorage.setItem(SESSION_NOTES_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage errors
  }
}

export function GuestbookWall() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [sessionNotes, setSessionNotes] = useState<GuestbookEntry[]>(() => readSessionNotes());
  const [author, setAuthor] = useState('');
  const [handleOrSite, setHandleOrSite] = useState('');
  const [mood, setMood] = useState<MoodKey>('wave');
  const [selectedShape, setSelectedShape] = useState<ChatShapeKey | 'random'>('random');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Inline session edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    void fetchGuestbook().then((res) => {
      if (active) setEntries(res.entries);
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep the floating bug mascot clear of the GuestbookWall form and notes
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const setHidden = (hide: boolean) => {
      if (hide) document.body.dataset.hideMascot = 'true';
      else delete document.body.dataset.hideMascot;
      window.dispatchEvent(new Event('codecap:mascot-visibility'));
    };

    const observer = new IntersectionObserver(
      (obsEntries) => {
        const isVisible = obsEntries.some((entry) => entry.isIntersecting);
        setHidden(isVisible);
      },
      { threshold: 0.08 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      setHidden(false);
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim() || submitting) return;
    setSubmitting(true);
    setNotice(null);
    const finalShape =
      selectedShape === 'random' ? pickRandomShape() : selectedShape;
    const formattedMsg = `[${mood}|${finalShape}] ${message.trim()}`;

    try {
      const { entry, persisted } = await submitGuestbookEntry({
        author,
        roleOrOrg: handleOrSite,
        message: formattedMsg,
      });
      // Keep a session copy so the sender can see & edit their note right away in this session
      const nextSession = [entry, ...sessionNotes];
      setSessionNotes(nextSession);
      writeSessionNotes(nextSession);

      setAuthor('');
      setHandleOrSite('');
      setMessage('');
      setNotice({
        kind: 'ok',
        text: persisted
          ? `Note posted live (${CHAT_SHAPES[finalShape].label} shape)! You can edit it below during this session.`
          : `Note added in ${CHAT_SHAPES[finalShape].label} shape! You can edit it below during this session.`,
      });
    } catch {
      setNotice({
        kind: 'err',
        text: 'Could not reach backend right now. Please try again shortly.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = (entry: GuestbookEntry, currentMood: MoodKey, currentShape: ChatShapeKey) => {
    if (!editDraft.trim()) return;
    const updatedMessage = `[${currentMood}|${currentShape}] ${editDraft.trim()}`;
    const updatedSession = sessionNotes.map((n) =>
      n.id === entry.id ? { ...n, message: updatedMessage } : n,
    );
    setSessionNotes(updatedSession);
    writeSessionNotes(updatedSession);
    setEditingId(null);
    setEditDraft('');
  };

  // Keep pinned entry (explicitly pinned in CMS or fallback seed-1) at the very top
  const sessionIds = new Set(sessionNotes.map((n) => n.id));
  const rawOthers = entries.filter((e) => !sessionIds.has(e.id));
  const hasExplicitPinned = rawOthers.some((e) => e.pinned);
  const pinnedEntries = rawOthers.filter((e, idx) =>
    hasExplicitPinned
      ? Boolean(e.pinned)
      : e.id === 'seed-1' || (idx === rawOthers.length - 1 && e.author === 'Satyam Pandey'),
  );
  const pinnedIds = new Set(pinnedEntries.map((p) => p.id));
  const visitorEntries = [
    ...sessionNotes,
    ...rawOthers.filter((e) => !pinnedIds.has(e.id)),
  ];
  const combinedEntries = [...pinnedEntries, ...visitorEntries];

  return (
    <section
      ref={sectionRef}
      aria-label="Feedback and guestbook"
      className="relative z-30 space-y-6 sm:space-y-7 pt-10 sm:pt-14 !mt-14 sm:!mt-20 border-t-2 border-[#2E3444]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0f131d] border-2 border-neo-yellow shadow-[3px_3px_0_#FFD43B] -rotate-1">
          <GitCommitHorizontal className="h-4 w-4 text-neo-yellow" aria-hidden="true" />
          <h2 className="font-display text-lg sm:text-xl text-ink">
            Visitor Commit Wall
          </h2>
        </div>
        <span className="px-3 py-1 rounded-full border border-[#2E3444] bg-[#0f131d] font-mono-data text-xs text-ink-soft tabular-nums">
          {`${combinedEntries.length} ${combinedEntries.length === 1 ? 'note' : 'notes'}`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-7 lg:gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Sculptural Transmission Console Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="relative z-30 lg:col-span-5 lg:sticky lg:top-20 p-3.5 sm:p-5 rounded-[24px] sm:rounded-tl-[36px] sm:rounded-br-[36px] sm:rounded-tr-[14px] sm:rounded-bl-[14px] bg-[#0f131d] border-2 border-neo-yellow shadow-[4px_4px_0_#FFD43B] sm:shadow-[6px_6px_0_#FFD43B] space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-neo-pink" />
                <span className="h-2.5 w-2.5 rounded-full bg-neo-yellow" />
                <span className="h-2.5 w-2.5 rounded-full bg-neo-lime" />
              </span>
              <span className="font-mono-data text-xs font-extrabold text-neo-yellow">
                LEAVE A NOTE
              </span>
            </div>
            <span className="font-mono-data text-[10px] text-slate-400">
              feat(guestbook)
            </span>
          </div>

          <input
            type="text"
            required
            maxLength={80}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name *"
            aria-label="Your name"
            className="w-full rounded-xl border-2 border-[#232938] bg-[#080B10] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-ink-soft focus:border-neo-yellow focus:outline-none"
          />

          <input
            type="text"
            maxLength={100}
            value={handleOrSite}
            onChange={(e) => setHandleOrSite(e.target.value)}
            placeholder="@handle / website or role (optional)"
            aria-label="Handle, website, or role"
            className="w-full rounded-xl border-2 border-[#232938] bg-[#080B10] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-ink-soft focus:border-neo-yellow focus:outline-none"
          />

          {/* Custom Neobrutalist SVG Mood Selector — single compact row */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-data text-[11px] text-ink-soft">
                Mood badge
              </span>
              <span
                className="font-mono-data text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-[#050608] text-[#050608]"
                style={{ backgroundColor: MOOD_META[mood].bg }}
              >
                {MOOD_META[mood].label}
              </span>
            </div>
            <div
              className="flex items-center gap-1.5 overflow-x-auto py-0.5"
              role="group"
              aria-label="Select mood badge"
            >
              {MOOD_KEYS.map((key) => {
                const selected = mood === key;
                const meta = MOOD_META[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    title={meta.label}
                    aria-label={`Mood: ${meta.label}`}
                    onClick={() => setMood(key)}
                    style={{
                      backgroundColor: selected ? meta.bg : `${meta.bg}22`,
                      borderColor: selected ? '#050608' : `${meta.bg}66`,
                    }}
                    className={`h-8 w-8 shrink-0 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                      selected
                        ? 'shadow-[2px_2px_0_#050608] -translate-y-0.5 scale-105'
                        : 'hover:scale-105'
                    }`}
                  >
                    <MoodSvg mood={key} size={19} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8 Weird-But-Cute Chat Bubble Shapes */}
          <div className="space-y-1">
            <span className="block font-mono-data text-[11px] text-ink-soft">
              Chat bubble shape
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 whitespace-nowrap sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Select chat bubble shape">
              <button
                type="button"
                aria-pressed={selectedShape === 'random'}
                onClick={() => setSelectedShape('random')}
                className={`inline-flex items-center gap-1 px-2 h-7 rounded-full border-2 font-mono-data text-[10px] font-bold transition-all cursor-pointer ${
                  selectedShape === 'random'
                    ? 'bg-neo-pink text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                    : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-pink'
                }`}
              >
                <Dices className="h-3 w-3" aria-hidden="true" />
                Random
              </button>
              {SHAPE_KEYS.map((key) => {
                const spec = CHAT_SHAPES[key];
                const active = selectedShape === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedShape(key)}
                    title={spec.label}
                    className={`inline-flex items-center gap-1 px-2 h-7 rounded-lg border-2 font-mono-data text-[10px] transition-all cursor-pointer ${
                      active
                        ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] font-extrabold shadow-[2px_2px_0_#050608]'
                        : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-3.5 border border-current ${spec.previewClass}`}
                    />
                    {spec.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <textarea
              rows={2}
              required
              maxLength={MAX_MESSAGE_CHARS}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share feedback, a quick thought, or say hi…"
              aria-label="Guestbook message"
              className="w-full rounded-xl border-2 border-[#232938] bg-[#080B10] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-ink-soft focus:border-neo-yellow focus:outline-none"
            />
            <div className="flex items-center justify-between font-mono-data text-[10px]">
              <span className="text-ink-soft">Editable in this session after sending</span>
              <span
                className={
                  message.length >= 210 ? 'text-neo-yellow font-bold' : 'text-ink-soft'
                }
              >
                {message.length} / {MAX_MESSAGE_CHARS}
              </span>
            </div>
          </div>

          <Button
            type="submit"
            size="sm"
            variant="yellow"
            disabled={submitting || !author.trim() || !message.trim()}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {submitting ? 'Sending…' : 'Send Note'}
          </Button>

          {notice && (
            <div
              role="status"
              className={`flex items-start gap-2 rounded-xl border-2 px-3 py-2.5 font-mono-data text-xs ${
                notice.kind === 'ok'
                  ? 'border-neo-lime/70 bg-[#112017] text-neo-lime'
                  : 'border-neo-pink bg-[#1E1018] text-neo-pink'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{notice.text}</span>
            </div>
          )}
        </form>

        {/* Right: Creator Pinned Note(s) + Connected Visitor Commit Stream */}
        <div className="lg:col-span-7 space-y-6">
          {pinnedEntries.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 font-mono-data text-[11px] font-bold uppercase tracking-wider text-neo-yellow">
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Creator // Pinned</span>
              </div>
              <ul className="space-y-3">
                {pinnedEntries.map((entry, idx) => {
                  const { mood: entryMood, text } = extractMoodShapeAndText(
                    entry.message,
                    idx,
                  );
                  const moodMeta = MOOD_META[entryMood];
                  return (
                    <li
                      key={entry.id}
                      className="relative border-2 bg-[#0f131d] !p-3.5 sm:!p-5 space-y-1.5 sm:space-y-2.5 rounded-[24px] sm:rounded-[32px] rounded-tl-md border-neo-yellow shadow-[4px_4px_0_#FFD43B] sm:shadow-[5px_5px_0_#FFD43B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-label={moodMeta.label}
                            style={{ backgroundColor: moodMeta.bg }}
                            className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg sm:rounded-xl -rotate-6 border-2 border-[#050608] shadow-[2px_2px_0_#050608]"
                          >
                            <MoodSvg mood={entryMood} />
                          </span>
                          <div className="font-mono-data text-xs">
                            <span className="text-neo-yellow font-bold">{entry.author}</span>
                            {entry.roleOrOrg ? (
                              <span className="text-ink-soft"> · {entry.roleOrOrg}</span>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neo-yellow text-[#0B0D12] border border-[#050608] font-mono-data text-[10px] font-extrabold">
                            <Pin className="h-2.5 w-2.5" aria-hidden="true" />
                            PINNED
                          </span>
                          <span className="font-mono-data text-[11px] text-ink-soft">
                            {entry.createdAt.slice(0, 10)}
                          </span>
                        </div>
                      </div>
                      <p className="text-[13px] sm:text-sm leading-snug sm:leading-relaxed text-ink/95 pl-0.5">
                        {text}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="space-y-3">
            {pinnedEntries.length > 0 && (
              <div className="flex items-center gap-2 pt-1 font-mono-data text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                <span>Visitor Feedback ({visitorEntries.length})</span>
                <span className="h-px flex-1 bg-[#2E3444]" aria-hidden="true" />
              </div>
            )}
            <ul className="relative border-l-2 border-[#2E3444] pl-4 sm:pl-7 space-y-4 sm:space-y-6 ml-2 sm:ml-3">
              {visitorEntries.map((entry, idx) => {
            const { mood: entryMood, shape: shapeKey, text } = extractMoodShapeAndText(
              entry.message,
              idx,
            );
            const isPinned = pinnedIds.has(entry.id);
            const isOwnSession = sessionIds.has(entry.id);
            const isEditing = editingId === entry.id;
            const shape = CHAT_SHAPES[shapeKey];
            const moodMeta = MOOD_META[entryMood];

            return (
              <li
                key={entry.id}
                className={`relative border-2 bg-[#0f131d] !p-3.5 sm:!p-5 space-y-1.5 sm:space-y-2.5 transition-transform duration-200 hover:-translate-y-0.5 lg:hover:rotate-0 ${
                  isPinned
                    ? 'rounded-[24px] sm:rounded-[32px] rounded-tl-md border-neo-yellow shadow-[4px_4px_0_#FFD43B] sm:shadow-[5px_5px_0_#FFD43B] lg:-rotate-[0.5deg]'
                    : shape.cardClass
                }`}
              >
                {/* Commit Rail Node */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[25px] sm:-left-[37px] top-5 sm:top-6 h-3.5 w-3.5 rounded-full border-2 border-[#050608] ${
                    isPinned ? 'bg-neo-yellow' : shape.dotColor
                  }`}
                />

                {/* Weird-but-Cute Neko Ears on 'leaf' shape */}
                {!isPinned && shapeKey === 'leaf' && (
                  <>
                    <span
                      aria-hidden="true"
                      className="absolute -top-3 left-7 h-4 w-4 rotate-45 rounded-tl-sm border-l-2 border-t-2 border-neo-pink bg-[#0f131d]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-3 right-9 h-4 w-4 rotate-45 rounded-tl-sm border-l-2 border-t-2 border-neo-pink bg-[#0f131d]"
                    />
                  </>
                )}

                {/* Cute Dino Dorsal Spikes on 'dino' shape */}
                {!isPinned && shapeKey === 'dino' && (
                  <div aria-hidden="true" className="absolute -top-3 left-10 flex gap-2">
                    <span className="h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime bg-[#0f131d]" />
                    <span className="h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime bg-[#0f131d]" />
                    <span className="h-3.5 w-3.5 rotate-45 border-l-2 border-t-2 border-neo-lime bg-[#0f131d]" />
                  </div>
                )}

                {/* Cute Comic Speech Tail on 'bubble' shape */}
                {!isPinned && shapeKey === 'bubble' && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-2.5 left-5 h-4 w-4 rotate-45 rounded-br-sm border-r-2 border-b-2 border-neo-yellow bg-[#0f131d]"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-label={moodMeta.label}
                      style={{ backgroundColor: moodMeta.bg }}
                      className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-lg sm:rounded-xl -rotate-6 border-2 border-[#050608] shadow-[2px_2px_0_#050608]"
                    >
                      <MoodSvg mood={entryMood} />
                    </span>
                    <div className="font-mono-data text-xs">
                      <span className="text-neo-cyan font-bold">{entry.author}</span>
                      {entry.roleOrOrg ? (
                        <span className="text-ink-soft"> · {entry.roleOrOrg}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isOwnSession && !isEditing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(entry.id);
                          setEditDraft(text);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neo-cyan/15 border border-neo-cyan/60 font-mono-data text-[10px] font-bold text-neo-cyan hover:bg-neo-cyan hover:text-[#0B0D12] transition-colors cursor-pointer"
                      >
                        <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                        Edit
                      </button>
                    )}
                    {isPinned && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neo-yellow text-[#0B0D12] border border-[#050608] font-mono-data text-[10px] font-extrabold">
                        <Pin className="h-2.5 w-2.5" aria-hidden="true" />
                        PINNED
                      </span>
                    )}
                    <span className="font-mono-data text-[11px] text-ink-soft">
                      {entry.createdAt.slice(0, 10)}
                    </span>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-2 pt-1">
                    <textarea
                      rows={2}
                      maxLength={MAX_MESSAGE_CHARS}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      aria-label="Edit your note"
                      className="w-full rounded-xl border-2 border-neo-cyan bg-[#080B10] px-3 py-2 font-mono-data text-xs text-ink focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(entry, entryMood, shapeKey)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-neo-lime text-[#0B0D12] border border-[#050608] font-mono-data text-[11px] font-extrabold cursor-pointer"
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#141923] text-slate-300 border border-[#2E3444] font-mono-data text-[11px] cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[13px] sm:text-sm leading-snug sm:leading-relaxed text-ink/90 pl-0.5">{text}</p>
                )}
              </li>
            );
          })}

          {combinedEntries.length < 3 && (
            <li className="relative rounded-tl-[28px] rounded-br-[28px] rounded-tr-[10px] rounded-bl-[10px] border-2 border-dashed border-[#2E3444] bg-[#0f131d] p-5 text-center font-mono-data text-xs text-ink-soft">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] sm:-left-[37px] top-6 h-3 w-3 rounded-full border-2 border-[#2E3444] bg-[#0B0E14]"
              />
              Wall is warming up — leave the next note on the left ←
            </li>
          )}
        </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
