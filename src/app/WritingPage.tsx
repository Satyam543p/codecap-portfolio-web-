import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Dices,
  Heart,
  MessageCircle,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { MarkdownRenderer } from '../components/ui/MarkdownRenderer';
import { WritingCoverVisual } from '../components/ui/WritingCoverVisual';
import { fetchPublishedPosts, getInitialPosts } from '../content/adapters/contentClient';
import {
  addPostCommentRemote,
  deletePostCommentRemote,
  editPostCommentRemote,
  fetchAllPostEngagements,
  getPostEngagement,
  togglePostLikeRemote,
  type PostEngagement,
} from '../content/adapters/postEngagement';
import type { Post } from '../content/schema';
import {
  CHAT_SHAPES,
  MOOD_KEYS,
  MOOD_META,
  SHAPE_KEYS,
  extractMoodShapeAndText,
  pickRandomShape,
  type ChatShapeKey,
  type MoodKey,
} from '../ui/chatMoodShapes';
import { MoodSvg } from '../ui/MoodSvg';

const SCULPTURAL_SHAPES = [
  {
    wrapper: 'w-[88%] sm:w-[82%] self-start -rotate-1 lg:w-[58%] lg:self-start lg:-rotate-2 lg:hover:rotate-0 transition-transform duration-200',
    card: 'rounded-[28px] sm:rounded-[36px] bg-[#0f131d] border-2 border-neo-yellow shadow-[-4px_-4px_12px_rgba(255,255,255,0.03),8px_8px_22px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]',
    badge: 'bg-neo-yellow text-[#0B0D12]',
    accent: 'text-neo-yellow',
  },
  {
    wrapper: 'w-[88%] sm:w-[82%] self-end rotate-1 lg:w-[58%] lg:self-end lg:rotate-2 lg:hover:rotate-0 transition-transform duration-200',
    card: 'rounded-tl-[32px] rounded-br-[32px] rounded-tr-[12px] rounded-bl-[12px] sm:rounded-tl-[44px] sm:rounded-br-[44px] sm:rounded-tr-[14px] sm:rounded-bl-[14px] bg-[#0f131d] border-2 border-neo-cyan/80 shadow-[-4px_-4px_12px_rgba(255,255,255,0.03),6px_6px_18px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]',
    badge: 'bg-neo-cyan text-[#0B0D12]',
    accent: 'text-neo-cyan',
  },
  {
    wrapper: 'w-[88%] sm:w-[82%] self-start ml-2 -rotate-1 lg:w-[58%] lg:self-start lg:ml-8 lg:-rotate-2 lg:hover:rotate-0 transition-transform duration-200',
    card: 'rounded-t-[30px] rounded-b-[14px] sm:rounded-t-[40px] sm:rounded-b-[18px] bg-[#0f131d] border-2 border-neo-pink/80 shadow-[-4px_-4px_12px_rgba(255,255,255,0.03),6px_6px_18px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]',
    badge: 'bg-neo-pink text-[#0B0D12]',
    accent: 'text-neo-pink',
  },
  {
    wrapper: 'w-[88%] sm:w-[82%] self-end mr-2 rotate-1 lg:w-[58%] lg:self-end lg:mr-8 lg:rotate-2 lg:hover:rotate-0 transition-transform duration-200',
    card: 'rounded-tr-[32px] rounded-bl-[32px] rounded-tl-[12px] rounded-br-[12px] sm:rounded-tr-[44px] sm:rounded-bl-[44px] sm:rounded-tl-[14px] sm:rounded-br-[14px] bg-[#0f131d] border-2 border-neo-lime/80 shadow-[-4px_-4px_12px_rgba(255,255,255,0.03),6px_6px_18px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)]',
    badge: 'bg-neo-lime text-[#0B0D12]',
    accent: 'text-neo-lime',
  },
] as const;

function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

const STREAM_CATEGORIES = [
  'All',
  'AI',
  'Tech',
  'GATE',
  'Achievement',
  'Fun',
  'Build Log',
] as const;

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  AI: ['ai', 'langgraph', 'langchain', 'llm', 'agent', 'openrouter', 'rag'],
  Tech: ['tech', 'react', 'typescript', 'ts', 'mern', 'fastapi', 'python', 'architecture', 'full-stack'],
  GATE: ['gate', 'gate cse', 'algorithms', 'c'],
  Achievement: ['achievement', 'nptel', 'iit ropar', 'award', 'milestone', 'gold'],
  Fun: ['fun', 'arcade', 'game', 'experiment', 'design', 'art'],
  'Build Log': ['build log', 'engineering', 'notes', 'shipping'],
};

const CATEGORY_SLUGS: Record<string, string> = {
  AI: 'ai',
  Tech: 'tech',
  GATE: 'gate',
  Achievement: 'achievement',
  Fun: 'fun',
  'Build Log': 'build',
};

function matchesCategory(post: Post, category: string): boolean {
  if (category === 'All') return true;
  const targetSlug = CATEGORY_SLUGS[category];
  if (targetSlug && post.category === targetSlug) return true;
  const keywords = CATEGORY_KEYWORDS[category] ?? [category.toLowerCase()];
  const haystack = [
    ...post.tags.map((t) => t.toLowerCase()),
    post.title.toLowerCase(),
  ];
  return haystack.some((item) =>
    keywords.some((kw) => item === kw || item.includes(kw)),
  );
}

function getTagToneClass(tag: string): string {
  const lower = tag.toLowerCase();
  if (lower.includes('react')) return 'border-neo-cyan/50 bg-neo-cyan/10 text-neo-cyan';
  if (lower.includes('typescript') || lower.includes('ts')) {
    return 'border-sky-400/50 bg-sky-400/10 text-sky-300';
  }
  if (lower.includes('gate')) return 'border-neo-yellow/50 bg-neo-yellow/10 text-neo-yellow';
  return 'border-white/20 bg-white/[0.05] text-slate-200';
}

type DateFilterKey = 'all' | 'today' | 'week' | 'month' | 'year' | 'exact';

const DATE_FILTERS: { key: DateFilterKey; label: string }[] = [
  { key: 'all', label: 'All Time' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'year', label: 'This Year' },
  { key: 'exact', label: 'Specific Date' },
];

function matchesDateFilter(
  publishedAt: string,
  filter: DateFilterKey,
  exactDate: string,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'exact') {
    if (!exactDate) return true;
    return publishedAt.slice(0, 10) === exactDate;
  }
  const parsed = new Date(`${publishedAt}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (filter === 'today') {
    return parsed.getTime() === todayStart.getTime();
  }
  if (filter === 'week') {
    const weekAgo = new Date(todayStart);
    weekAgo.setDate(weekAgo.getDate() - 6);
    return parsed >= weekAgo && parsed <= todayStart;
  }
  if (filter === 'month') {
    return (
      parsed.getFullYear() === now.getFullYear() &&
      parsed.getMonth() === now.getMonth()
    );
  }
  return parsed.getFullYear() === now.getFullYear();
}

export function WritingPage() {
  const initialPosts = useMemo(() => getInitialPosts(), []);
  const [posts, setPosts] = useState<Post[]>(initialPosts.posts);
  const [source, setSource] = useState<'api' | 'static'>(initialPosts.source);
  const [activeTag, setActiveTag] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<DateFilterKey>('all');
  const [exactDate, setExactDate] = useState<string>('');
  const [readingSlug, setReadingSlug] = useState<string | null>(null);
  const [mobileRepliesOpen, setMobileRepliesOpen] = useState(false);
  const [inlineReplySlug, setInlineReplySlug] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(() => initialPosts.source !== 'api');
  const [engagementMap, setEngagementMap] = useState<Record<string, PostEngagement>>(() => {
    const initial: Record<string, PostEngagement> = {};
    for (const p of initialPosts.posts) {
      initial[p.slug] = getPostEngagement(p.slug);
    }
    return initial;
  });

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyMood, setReplyMood] = useState<MoodKey>('bolt');
  const [replyShape, setReplyShape] = useState<ChatShapeKey | 'random'>('random');
  const [myReplyIds, setMyReplyIds] = useState<string[]>(() => {
    try {
      const raw = window.sessionStorage.getItem('codecap-my-writing-replies');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editingReplyText, setEditingReplyText] = useState('');
  const [adminToken] = useState<string>(() => {
    try {
      return window.sessionStorage.getItem('codecap-admin-token') ?? '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    let active = true;
    void Promise.all([fetchPublishedPosts(), fetchAllPostEngagements([])]).then(
      ([res, bulkEngagements]) => {
        if (!active) return;
        setPosts(res.posts);
        setSource(res.source);
        setSyncing(false);
        const merged: Record<string, PostEngagement> = { ...bulkEngagements };
        for (const p of res.posts) {
          merged[p.slug] = bulkEngagements[p.slug] ?? getPostEngagement(p.slug);
        }
        setEngagementMap(merged);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const activePost = readingSlug ? posts.find((p) => p.slug === readingSlug) ?? null : null;

  const allTags = useMemo(() => {
    const base = new Set<string>(STREAM_CATEGORIES);
    for (const p of posts) {
      for (const t of p.tags) {
        const covered = STREAM_CATEGORIES.some(
          (cat) => cat !== 'All' && matchesCategory({ ...p, tags: [t], title: '' }, cat),
        );
        if (!covered) base.add(t);
      }
    }
    return Array.from(base);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter(
      (p) =>
        matchesCategory(p, activeTag) &&
        matchesDateFilter(p.publishedAt, dateFilter, exactDate),
    );
  }, [posts, activeTag, dateFilter, exactDate]);

  const handleToggleLike = async (slug: string) => {
    const prevEng = engagementMap[slug] ?? { liked: false, likesCount: 0, comments: [] };
    const nextLiked = !prevEng.liked;
    setEngagementMap((prev) => ({
      ...prev,
      [slug]: {
        ...prevEng,
        liked: nextLiked,
        likesCount: Math.max(0, prevEng.likesCount + (nextLiked ? 1 : -1)),
      },
    }));
    try {
      const updated = await togglePostLikeRemote(slug);
      setEngagementMap((prev) => ({ ...prev, [slug]: updated }));
    } catch {
      setEngagementMap((prev) => ({ ...prev, [slug]: prevEng }));
    }
  };

  const handleAddComment = async (e: FormEvent, slug: string) => {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim()) return;
    const chosenShape = replyShape === 'random' ? pickRandomShape() : replyShape;
    const encodedText = `[${replyMood}|${chosenShape}] ${commentText.trim()}`;
    try {
      const updated = await addPostCommentRemote(slug, commentAuthor, encodedText);
      setEngagementMap((prev) => ({ ...prev, [slug]: updated }));
      const newest = updated.comments[0];
      if (newest) {
        const nextIds = [newest.id, ...myReplyIds];
        setMyReplyIds(nextIds);
        try {
          window.sessionStorage.setItem('codecap-my-writing-replies', JSON.stringify(nextIds));
        } catch {
          // ignore storage errors
        }
      }
      setCommentText('');
    } catch {
      // Keep input intact if network request fails
    }
  };

  const handleSaveReplyEdit = async (
    slug: string,
    commentId: string,
    originalRaw: string,
    idx: number,
  ) => {
    if (!editingReplyText.trim()) return;
    const parsed = extractMoodShapeAndText(originalRaw, idx);
    const encoded = `[${parsed.mood}|${parsed.shape}] ${editingReplyText.trim()}`;
    const updated = await editPostCommentRemote(slug, commentId, encoded);
    setEngagementMap((prev) => ({ ...prev, [slug]: updated }));
    setEditingReplyId(null);
    setEditingReplyText('');
  };

  const handleDeleteReply = async (slug: string, commentId: string) => {
    const isOwn = myReplyIds.includes(commentId);
    const prevEng = engagementMap[slug] ?? { liked: false, likesCount: 0, comments: [] };
    // Optimistic immediate removal (0ms UI)
    setEngagementMap((prev) => ({
      ...prev,
      [slug]: {
        ...prevEng,
        comments: prevEng.comments.filter((c) => c.id !== commentId),
      },
    }));
    if (isOwn) {
      const nextIds = myReplyIds.filter((id) => id !== commentId);
      setMyReplyIds(nextIds);
      try {
        window.sessionStorage.setItem('codecap-my-writing-replies', JSON.stringify(nextIds));
      } catch {
        // ignore storage errors
      }
    }
    try {
      const updated = await deletePostCommentRemote(
        slug,
        commentId,
        isOwn ? undefined : adminToken || undefined,
      );
      setEngagementMap((prev) => ({ ...prev, [slug]: updated }));
    } catch {
      // Roll back if delete failed
      setEngagementMap((prev) => ({ ...prev, [slug]: prevEng }));
    }
  };

  // Special Reading Experience: Split-Zine Spread (Left Sticky Engagement Totem + Right Sculptural Reading Sheet)
  if (activePost) {
    const minutes = estimateReadMinutes(activePost.bodyMarkdown);
    const eng = engagementMap[activePost.slug] ?? {
      liked: false,
      likesCount: 0,
      comments: [],
    };

    return (
      <div className="relative z-20 mx-auto max-w-6xl px-0 sm:px-6 pt-2 sm:pt-6 pb-8 sm:pb-16 space-y-6 sm:space-y-8">
        <button
          type="button"
          onClick={() => setReadingSlug(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-[#2E3444] bg-[#121620] font-mono-data text-xs font-bold text-ink hover:border-neo-yellow hover:text-neo-yellow shadow-[3px_3px_0_#050608] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to stream
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Totem (Independent scroll on desktop; below post on mobile like LinkedIn) */}
          <aside
            id="writing-replies-panel"
            className="order-2 lg:order-1 lg:col-span-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2 space-y-5"
          >
            <div className="hidden lg:block rounded-tl-[36px] rounded-br-[36px] rounded-tr-[14px] rounded-bl-[14px] border-2 border-neo-cyan bg-[#101820] p-6 shadow-[5px_5px_0_#22D3EE] space-y-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl -rotate-6 bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] flex items-center justify-center font-mono-data text-xs font-black">
                  SP
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
                    <span>Satyam Pandey</span>
                    <Zap className="h-3.5 w-3.5 text-neo-yellow fill-neo-yellow" aria-hidden="true" />
                  </div>
                  <div className="font-mono-data text-[11px] text-slate-400">
                    @Satyam543p · {formatShortDate(activePost.publishedAt)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleToggleLike(activePost.slug)}
                  aria-pressed={eng.liked}
                  className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border-2 font-mono-data text-xs font-extrabold transition-all cursor-pointer ${
                    eng.liked
                      ? 'bg-neo-pink text-[#0B0D12] border-[#050608] shadow-[3px_3px_0_#050608]'
                      : 'bg-[#0B0E14] text-slate-200 border-[#2E3444] hover:border-neo-pink hover:text-neo-pink'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${eng.liked ? 'fill-[#0B0D12]' : ''}`} />
                  <span>{eng.likesCount} Likes</span>
                </button>

                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 border-[#2E3444] bg-[#0B0E14] font-mono-data text-xs text-neo-cyan">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{eng.comments.length}</span>
                </span>
              </div>
            </div>

            {/* Reply Composer */}
            <form
              onSubmit={(e) => handleAddComment(e, activePost.slug)}
              className="rounded-[28px] border-2 border-[#2E3444] bg-[#121620] p-5 shadow-[4px_4px_0_#050608] space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-[11px] font-bold text-neo-yellow">
                  ADD A REPLY
                </span>
                <span
                  className="font-mono-data text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-[#050608] text-[#050608]"
                  style={{ backgroundColor: MOOD_META[replyMood].bg }}
                >
                  {MOOD_META[replyMood].label}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select reply mood">
                {MOOD_KEYS.map((key) => {
                  const selected = replyMood === key;
                  const meta = MOOD_META[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      title={meta.label}
                      aria-label={`Reply mood: ${meta.label}`}
                      onClick={() => setReplyMood(key)}
                      style={{
                        backgroundColor: selected ? meta.bg : `${meta.bg}22`,
                        borderColor: selected ? '#050608' : `${meta.bg}66`,
                      }}
                      className={`h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? 'shadow-[2px_2px_0_#050608] -translate-y-0.5 scale-105'
                          : 'hover:scale-105'
                      }`}
                    >
                      <MoodSvg mood={key} size={18} />
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select reply shape">
                <button
                  type="button"
                  onClick={() => setReplyShape('random')}
                  aria-pressed={replyShape === 'random'}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border font-mono-data text-[10px] cursor-pointer transition-all ${
                    replyShape === 'random'
                      ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] font-bold'
                      : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-yellow'
                  }`}
                >
                  <Dices className="h-3 w-3" aria-hidden="true" />
                  Random
                </button>
                {SHAPE_KEYS.map((shapeKey) => {
                  const s = CHAT_SHAPES[shapeKey];
                  const active = replyShape === shapeKey;
                  return (
                    <button
                      key={shapeKey}
                      type="button"
                      onClick={() => setReplyShape(shapeKey)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1 px-2 py-1 border font-mono-data text-[10px] cursor-pointer transition-all ${s.previewClass} ${
                        active
                          ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] font-bold'
                          : 'bg-[#080B10] text-slate-300 border-[#2E3444] hover:border-neo-cyan'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${s.dotColor}`} aria-hidden="true" />
                      {s.label}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                required
                maxLength={60}
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Your name *"
                aria-label="Your name"
                className="w-full rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3 py-2 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-yellow focus:outline-none"
              />
              <textarea
                rows={2}
                required
                maxLength={280}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share a thought on this essay…"
                aria-label="Reply text"
                className="w-full rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3 py-2 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-yellow focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentAuthor.trim() || !commentText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[2px_2px_0_#050608] font-mono-data text-xs font-extrabold disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-3 w-3" />
                Reply
              </button>
            </form>

            {eng.comments.length > 0 && (
              <ul className="space-y-3">
                {eng.comments.map((c, cIdx) => {
                  const isOwn = myReplyIds.includes(c.id);
                  const canDelete = isOwn || Boolean(adminToken);
                  const isEditingThis = editingReplyId === c.id;
                  const { mood, shape, text } = extractMoodShapeAndText(c.text, cIdx);
                  const shapeStyle = CHAT_SHAPES[shape];
                  const moodMeta = MOOD_META[mood];
                  return (
                    <li
                      key={c.id}
                      className={`border-2 bg-[#0f131d] space-y-2 transition-transform ${shapeStyle.compactClass}`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-data text-[11px]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-7 w-7 shrink-0 rounded-full border-2 border-[#050608] flex items-center justify-center shadow-[1px_1px_0_#050608]"
                            style={{ backgroundColor: moodMeta.bg }}
                            title={moodMeta.label}
                          >
                            <MoodSvg mood={mood} size={17} />
                          </span>
                          <span className="font-bold text-neo-cyan truncate">{c.author}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isOwn && !isEditingThis && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReplyId(c.id);
                                setEditingReplyText(text);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neo-cyan/15 border border-neo-cyan/60 text-[10px] font-bold text-neo-cyan cursor-pointer"
                            >
                              <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
                              Edit
                            </button>
                          )}
                          {canDelete && !isEditingThis && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteReply(activePost.slug, c.id)}
                              aria-label="Delete reply"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neo-pink/15 border border-neo-pink/60 text-[10px] font-bold text-neo-pink hover:bg-neo-pink hover:text-[#0B0D12] transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                              Del
                            </button>
                          )}
                          <span className="text-slate-500">{c.createdAt.slice(0, 10)}</span>
                        </div>
                      </div>
                      {isEditingThis ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            maxLength={280}
                            value={editingReplyText}
                            onChange={(e) => setEditingReplyText(e.target.value)}
                            aria-label="Edit your reply"
                            className="flex-1 rounded-lg border border-neo-cyan bg-[#080B10] px-2.5 py-1 font-mono-data text-xs text-ink focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveReplyEdit(activePost.slug, c.id, c.text, cIdx)}
                            className="p-1.5 rounded-full bg-neo-lime text-[#0B0D12] cursor-pointer"
                            aria-label="Save reply"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingReplyId(null)}
                            className="p-1.5 rounded-full bg-[#141923] text-slate-300 cursor-pointer"
                            aria-label="Cancel edit"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs sm:text-sm text-slate-200">{text}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {/* Right Wide-Margin Sculptural Reading Zine (First on mobile like LinkedIn) */}
          <article className="order-1 lg:order-2 lg:col-span-8 rounded-[24px] sm:rounded-[36px] sm:rounded-tl-md border-2 border-neo-yellow bg-[#0f131d] p-4 sm:p-11 shadow-[-6px_-6px_16px_rgba(255,255,255,0.03),12px_12px_28px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] space-y-6 sm:space-y-8">
            <header className="space-y-3 sm:space-y-4 border-b-2 border-[#2E3444] pb-5 sm:pb-6">
              <div className="font-mono-data text-xs font-bold text-neo-yellow">
                ESSAY // {activePost.readTimeOverride || `${minutes} MIN READ`}
              </div>
              <h1 className="font-display text-2xl sm:text-4xl leading-tight sm:leading-[1.15] tracking-tight text-ink">
                {activePost.title}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-slate-300">
                {activePost.summary}
              </p>
              {activePost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {activePost.tags.map((t) => (
                    <span
                      key={t}
                      className={`px-3 py-0.5 rounded-full border font-mono-data text-[11px] font-medium ${getTagToneClass(t)}`}
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </header>

            {activePost.coverImage && (
              <div className="overflow-hidden rounded-2xl border-2 border-[#2E3444] bg-[#080B10]">
                <img
                  src={activePost.coverImage}
                  alt={activePost.title}
                  className="max-h-96 w-full object-cover"
                />
              </div>
            )}

            <MarkdownRenderer markdown={activePost.bodyMarkdown} />

            {/* Mobile LinkedIn-style Engagement Bar directly below post */}
            <div className="lg:hidden flex items-center justify-between gap-2 pt-4 border-t-2 border-[#2E3444]">
              <button
                type="button"
                onClick={() => void handleToggleLike(activePost.slug)}
                aria-pressed={eng.liked}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full border-2 font-mono-data text-xs font-extrabold transition-all cursor-pointer ${
                  eng.liked
                    ? 'bg-neo-pink text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                    : 'bg-[#121620] text-slate-200 border-[#2E3444]'
                }`}
              >
                <Heart className={`h-4 w-4 ${eng.liked ? 'fill-[#0B0D12]' : ''}`} />
                <span>Like ({eng.likesCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileRepliesOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-full border-2 border-[#2E3444] bg-[#121620] font-mono-data text-xs font-bold text-neo-cyan cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Comment ({eng.comments.length})</span>
              </button>
            </div>
          </article>
        </div>

        {/* Mobile Floating Mid-Read Pill (interact with likes & comments anytime while reading) */}
        <div className="lg:hidden fixed bottom-20 right-3 z-30 flex items-center gap-1.5 rounded-full border-2 border-neo-cyan bg-[#101820]/95 px-2.5 py-1.5 shadow-[4px_4px_0_#050608] backdrop-blur-md">
          <button
            type="button"
            onClick={() => void handleToggleLike(activePost.slug)}
            aria-label={`Like post (${eng.likesCount})`}
            aria-pressed={eng.liked}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-data text-[11px] font-extrabold transition-colors cursor-pointer ${
              eng.liked
                ? 'bg-neo-pink text-[#0B0D12]'
                : 'bg-[#161E29] text-slate-200'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${eng.liked ? 'fill-[#0B0D12]' : ''}`} />
            <span>{eng.likesCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileRepliesOpen(true)}
            aria-label={`Open comments (${eng.comments.length})`}
            className="inline-flex items-center gap-1 rounded-full bg-neo-yellow px-2.5 py-1 font-mono-data text-[11px] font-extrabold text-[#0B0D12] cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{eng.comments.length}</span>
          </button>
        </div>

        {/* Mobile Mid-Read Slide-Up Comments Drawer */}
        {mobileRepliesOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Post comments"
            className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileRepliesOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] w-full overflow-y-auto rounded-t-[28px] border-t-2 border-x-2 border-neo-cyan bg-[#0f131d] p-4 pb-8 space-y-4 shadow-[0_-8px_30px_rgba(0,0,0,0.8)]"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-neo-cyan" />
                  <span className="font-display text-base text-ink">
                    Replies ({eng.comments.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileRepliesOpen(false)}
                  aria-label="Close comments drawer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2E3444] bg-[#141923] text-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => void handleAddComment(e, activePost.slug)}
                className="space-y-2.5 rounded-2xl border border-[#2E3444] bg-[#121620] p-3.5"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="Your name *"
                    aria-label="Your name"
                    className="flex-1 rounded-xl border border-[#2E3444] bg-[#0B0E14] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-yellow focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!commentAuthor.trim() || !commentText.trim()}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-neo-yellow text-[#0B0D12] border border-[#050608] font-mono-data text-xs font-extrabold disabled:opacity-45 cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    Reply
                  </button>
                </div>
                <textarea
                  rows={2}
                  required
                  maxLength={280}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share a thought while reading…"
                  aria-label="Reply text"
                  className="w-full rounded-xl border border-[#2E3444] bg-[#0B0E14] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-yellow focus:outline-none"
                />
              </form>

              {eng.comments.length === 0 ? (
                <p className="py-4 text-center font-mono-data text-xs text-ink-soft">
                  No replies yet — start the conversation above.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {eng.comments.map((c, cIdx) => {
                    const isOwn = myReplyIds.includes(c.id);
                    const canDelete = isOwn || Boolean(adminToken);
                    const { mood, text } = extractMoodShapeAndText(c.text, cIdx);
                    const moodMeta = MOOD_META[mood];
                    return (
                      <li
                        key={c.id}
                        className="rounded-2xl border border-[#2E3444] bg-[#121620] p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono-data text-[11px]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-6 w-6 shrink-0 rounded-full border border-[#050608] flex items-center justify-center"
                              style={{ backgroundColor: moodMeta.bg }}
                            >
                              <MoodSvg mood={mood} size={14} />
                            </span>
                            <span className="font-bold text-neo-cyan truncate">{c.author}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteReply(activePost.slug, c.id)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-neo-pink/15 border border-neo-pink/60 text-[10px] font-bold text-neo-pink cursor-pointer"
                              >
                                <Trash2 className="h-2.5 w-2.5" />
                                Del
                              </button>
                            )}
                            <span className="text-slate-500">{c.createdAt.slice(0, 10)}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-200">{text}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Sculptural Staggered Stream Canvas
  return (
    <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-16 space-y-10">
      {/* Compact Asymmetric Stream Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#121620] border-2 border-neo-pink shadow-[4px_4px_0_#FF4D8D] -rotate-1">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neo-pink text-[#0B0D12] border border-[#050608]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="pr-1">
            <h1 className="font-display text-base sm:text-lg text-ink leading-none">
              Build Stream
            </h1>
            <p className="font-mono-data text-[10px] text-slate-400 mt-0.5">
              @Satyam543p · {posts.length} dispatch{posts.length === 1 ? '' : 'es'} ({syncing ? 'syncing…' : source})
            </p>
          </div>
        </div>

        {/* Unified Filter Bar: Category Pills + Compact Date Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {allTags.length > 1 && (
            <div
              role="group"
              aria-label="Filter stream by tag"
              className="flex flex-wrap items-center gap-1.5"
            >
              {allTags.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTag(tag)}
                    className={`px-3 py-1.5 rounded-full border-2 font-mono-data text-[11px] transition-all cursor-pointer ${
                      active
                        ? 'bg-neo-yellow text-[#0B0D12] border-[#050608] font-extrabold shadow-[3px_3px_0_#050608] -translate-y-0.5'
                        : 'bg-[#121620] text-slate-300 border-[#2E3444] font-medium hover:border-neo-cyan hover:text-ink'
                    }`}
                  >
                    {tag === 'All' ? `All (${posts.length})` : `#${tag}`}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Date / Specific Date Capsule */}
          <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2E3444] bg-[#121620] px-3 py-1">
            <select
              aria-label="Filter by timeframe"
              value={dateFilter}
              onChange={(e) => {
                const next = e.target.value as DateFilterKey;
                setDateFilter(next);
                if (next === 'exact' && !exactDate) {
                  setExactDate(new Date().toISOString().slice(0, 10));
                }
              }}
              className="bg-transparent font-mono-data text-[11px] font-bold text-neo-cyan focus:outline-none cursor-pointer"
            >
              {DATE_FILTERS.map((df) => (
                <option key={df.key} value={df.key} className="bg-[#0B0E14] text-ink">
                  {df.label}
                </option>
              ))}
            </select>
            {dateFilter === 'exact' && (
              <input
                type="date"
                aria-label="Pick a particular date"
                value={exactDate}
                onChange={(e) => setExactDate(e.target.value)}
                className="bg-[#0B0E14] border border-[#2E3444] rounded-full px-2 py-0.5 font-mono-data text-[10px] text-ink [color-scheme:dark] focus:border-neo-cyan focus:outline-none"
              />
            )}
          </div>
        </div>
      </header>

      {/* Staggered Sculptural Cutout Cards */}
      {syncing && posts.length === 0 ? (
        <div className="flex flex-col gap-8 pt-2" aria-busy="true" aria-label="Loading dispatches">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="w-full lg:w-[76%] rounded-[28px] border-2 border-[#2E3444] bg-[#0f131d] p-6 sm:p-8 space-y-4 animate-pulse"
            >
              <div className="h-4 w-32 rounded bg-white/10" />
              <div className="h-7 w-3/4 rounded bg-white/10" />
              <div className="h-32 w-full rounded-2xl bg-white/5" />
              <div className="h-4 w-2/3 rounded bg-white/10" />
            </div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="mx-auto max-w-md rounded-[32px] border-2 border-[#2E3444] bg-[#121620] p-8 text-center space-y-3 shadow-[5px_5px_0_#050608]">
          <p className="font-mono-data text-xs text-slate-300">
            No dispatches match{' '}
            <span className="text-neo-yellow">
              {activeTag === 'All' ? 'All' : `#${activeTag}`}
            </span>
            {dateFilter !== 'all' && (
              <>
                {' '}
                ·{' '}
                <span className="text-neo-cyan">
                  {dateFilter === 'exact' && exactDate
                    ? exactDate
                    : DATE_FILTERS.find((d) => d.key === dateFilter)?.label}
                </span>
              </>
            )}
            .
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTag('All');
              setDateFilter('all');
              setExactDate('');
            }}
            className="px-4 py-1.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] font-mono-data text-xs font-extrabold cursor-pointer"
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10 lg:gap-12 pt-2">
          {filteredPosts.map((post, idx) => {
            const shape = SCULPTURAL_SHAPES[idx % SCULPTURAL_SHAPES.length]!;
            const minutes = estimateReadMinutes(post.bodyMarkdown);
            const eng = engagementMap[post.slug] ?? {
              liked: false,
              likesCount: 0,
              comments: [],
            };
            const isReplyingInline = inlineReplySlug === post.slug;

            return (
              <div key={post.slug} className={`relative ${shape.wrapper}`}>
                {/* Detached Floating SP Stamp Peeking Out Top-Left */}
                <div
                  aria-hidden="true"
                  className={`flex absolute -top-3 -left-2 sm:-top-4 sm:-left-4 z-10 h-8 w-8 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl -rotate-6 border-2 border-[#050608] shadow-[2px_2px_0_#050608] sm:shadow-[3px_3px_0_#050608] items-center justify-center font-mono-data text-[10px] sm:text-xs font-black ${shape.badge}`}
                >
                  SP
                </div>

                {/* Tilted Floating Dispatch Tag Top-Right */}
                <div
                  aria-hidden="true"
                  className="inline-flex absolute -top-3 right-4 sm:-top-3.5 sm:right-8 z-10 px-2.5 sm:px-3 py-0.5 rounded-full bg-[#0B0E14] border-2 border-[#2E3444] rotate-2 font-mono-data text-[9px] sm:text-[10px] font-bold text-slate-300 shadow-[2px_2px_0_#050608]"
                >
                  DISPATCH #{String(idx + 1).padStart(2, '0')} · {minutes}M
                </div>

                <article
                  className={`p-3.5 pt-5 sm:p-6 space-y-2.5 sm:space-y-3.5 transition-transform duration-150 hover:-translate-y-1 ${shape.card}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px] text-slate-400">
                    <span className={`font-bold ${shape.accent}`}>
                      @Satyam543p · {formatShortDate(post.publishedAt)}
                    </span>
                    <span className="sm:hidden">{minutes}m read</span>
                  </div>

                  {/* Clickable Essay Headline + Highlighted Excerpt */}
                  <button
                    type="button"
                    onClick={() => setReadingSlug(post.slug)}
                    className="block w-full text-left space-y-2.5 group cursor-pointer"
                  >
                    <h2 className="font-display text-lg sm:text-2xl leading-tight text-ink group-hover:text-neo-yellow transition-colors">
                      {post.title}
                    </h2>
                    <WritingCoverVisual post={post} compact />
                    <p className="rounded-xl bg-[#0D1018] border border-black/40 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.85),inset_-3px_-3px_8px_rgba(255,255,255,0.04)] px-3.5 py-3 text-sm leading-[1.6] text-slate-200 line-clamp-3">
                      {post.summary}
                    </p>
                  </button>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {post.tags.map((t) => (
                        <span
                          key={t}
                          className={`px-3 py-0.5 rounded-full border font-mono-data text-[11px] font-medium ${getTagToneClass(t)}`}
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Engagement Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.slug)}
                        aria-pressed={eng.liked}
                        aria-label={`Like ${post.title}`}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 font-mono-data text-xs font-bold transition-all cursor-pointer ${
                          eng.liked
                            ? 'bg-neo-pink text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                            : 'bg-[#0B0E14] text-slate-300 border-[#2E3444] hover:border-neo-pink hover:text-neo-pink'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${eng.liked ? 'fill-[#0B0D12]' : ''}`} />
                        <span>{eng.likesCount}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setInlineReplySlug(isReplyingInline ? null : post.slug)
                        }
                        aria-expanded={isReplyingInline}
                        aria-label={`Reply to ${post.title}`}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 font-mono-data text-xs font-bold transition-all cursor-pointer ${
                          isReplyingInline
                            ? 'bg-neo-cyan text-[#0B0D12] border-[#050608] shadow-[2px_2px_0_#050608]'
                            : 'bg-[#0B0E14] text-slate-300 border-[#2E3444] hover:border-neo-cyan hover:text-neo-cyan'
                        }`}
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{eng.comments.length}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setReadingSlug(post.slug)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neo-yellow text-[#0B0D12] border-2 border-[#050608] shadow-[3px_3px_0_#050608] font-mono-data text-xs font-extrabold hover:-translate-y-0.5 transition-transform cursor-pointer"
                    >
                      Unfold essay
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Inline Quick Reply Drawer */}
                  {isReplyingInline && (
                    <div className="pt-3 border-t border-white/10 space-y-3">
                      <form
                        onSubmit={(e) => handleAddComment(e, post.slug)}
                        className="flex flex-col sm:flex-row gap-2"
                      >
                        <input
                          type="text"
                          required
                          maxLength={60}
                          value={commentAuthor}
                          onChange={(e) => setCommentAuthor(e.target.value)}
                          placeholder="Name *"
                          aria-label="Your name"
                          className="sm:w-32 rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-cyan focus:outline-none"
                        />
                        <input
                          type="text"
                          required
                          maxLength={280}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Write a quick reply…"
                          aria-label="Reply text"
                          className="flex-1 rounded-xl border-2 border-[#2E3444] bg-[#0B0E14] px-3 py-1.5 font-mono-data text-xs text-ink placeholder:text-slate-500 focus:border-neo-cyan focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={!commentAuthor.trim() || !commentText.trim()}
                          className="inline-flex items-center justify-center gap-1 px-3.5 py-1.5 rounded-xl bg-neo-cyan text-[#0B0D12] border-2 border-[#050608] font-mono-data text-xs font-extrabold disabled:opacity-45 cursor-pointer"
                        >
                          <Send className="h-3 w-3" />
                          Reply
                        </button>
                      </form>

                      {eng.comments.length > 0 && (
                        <ul className="space-y-2.5">
                          {eng.comments.slice(0, 3).map((c, cIdx) => {
                            const { mood, shape, text } = extractMoodShapeAndText(c.text, cIdx);
                            const shapeStyle = CHAT_SHAPES[shape];
                            const moodMeta = MOOD_META[mood];
                            return (
                              <li
                                key={c.id}
                                className={`border-2 bg-[#0f131d] text-xs flex items-start gap-2.5 ${shapeStyle.compactClass}`}
                              >
                                <span
                                  className="h-6 w-6 shrink-0 rounded-full border-2 border-[#050608] flex items-center justify-center mt-0.5"
                                  style={{ backgroundColor: moodMeta.bg }}
                                  title={moodMeta.label}
                                >
                                  <MoodSvg mood={mood} size={14} />
                                </span>
                                <div className="min-w-0">
                                  <span className="font-mono-data font-bold text-neo-cyan">
                                    {c.author}:{' '}
                                  </span>
                                  <span className="text-slate-200">{text}</span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
