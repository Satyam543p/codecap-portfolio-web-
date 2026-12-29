import { readStorage, writeStorage } from '../../lib/storage';

export interface PostComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface PostEngagement {
  liked: boolean;
  likesCount: number;
  comments: PostComment[];
}

const STORAGE_KEY = 'codecap-writing-engagement-v1';

type EngagementMap = Record<string, PostEngagement>;

function loadAll(): EngagementMap {
  const raw = readStorage(STORAGE_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as EngagementMap;
  } catch {
    return {};
  }
}

function saveAll(map: EngagementMap): void {
  writeStorage(STORAGE_KEY, JSON.stringify(map));
}

const DEFAULT_ENGAGEMENT: EngagementMap = {
  'building-gateconsole': {
    liked: false,
    likesCount: 14,
    comments: [
      {
        id: 'c-seed-1',
        author: 'Rohan Verma',
        text: '[bolt|dino] Keyboard-first drills saved me so much time during GATE prep!',
        createdAt: '2026-01-18T11:00:00Z',
      },
      {
        id: 'c-seed-2',
        author: 'Ananya Roy',
        text: '[bug|leaf] Love how clean the timer state stays without page reloads.',
        createdAt: '2026-01-21T16:30:00Z',
      },
    ],
  },
  'visualizing-langgraph-flows': {
    liked: false,
    likesCount: 19,
    comments: [
      {
        id: 'c-seed-3',
        author: 'Priya Sharma',
        text: '[alien|ticket] Typed state transitions + retry nodes make debugging agents 10x easier.',
        createdAt: '2026-02-03T09:15:00Z',
      },
    ],
  },
};

export function getPostEngagement(slug: string): PostEngagement {
  const all = loadAll();
  return (
    all[slug] ??
    DEFAULT_ENGAGEMENT[slug] ?? {
      liked: false,
      likesCount: 0,
      comments: [],
    }
  );
}

export function togglePostLike(slug: string): PostEngagement {
  const all = loadAll();
  const current =
    all[slug] ??
    DEFAULT_ENGAGEMENT[slug] ?? { liked: false, likesCount: 0, comments: [] };
  const nextLiked = !current.liked;
  const next: PostEngagement = {
    ...current,
    liked: nextLiked,
    likesCount: Math.max(0, current.likesCount + (nextLiked ? 1 : -1)),
  };
  all[slug] = next;
  saveAll(all);
  return next;
}

export function addPostComment(
  slug: string,
  author: string,
  text: string,
): PostEngagement {
  const all = loadAll();
  const current =
    all[slug] ??
    DEFAULT_ENGAGEMENT[slug] ?? { liked: false, likesCount: 0, comments: [] };
  const comment: PostComment = {
    id: `c-${Date.now()}`,
    author: author.trim(),
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  const next: PostEngagement = {
    ...current,
    comments: [comment, ...current.comments],
  };
  all[slug] = next;
  saveAll(all);
  return next;
}

export function editPostComment(
  slug: string,
  commentId: string,
  newText: string,
): PostEngagement {
  const all = loadAll();
  const current =
    all[slug] ??
    DEFAULT_ENGAGEMENT[slug] ?? { liked: false, likesCount: 0, comments: [] };
  const next: PostEngagement = {
    ...current,
    comments: current.comments.map((c) =>
      c.id === commentId ? { ...c, text: newText.trim() } : c,
    ),
  };
  all[slug] = next;
  saveAll(all);
  return next;
}
