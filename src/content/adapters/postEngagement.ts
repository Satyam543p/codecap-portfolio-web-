import { readStorage, writeStorage } from '../../lib/storage';
import { getApiBaseUrl } from './contentClient';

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

export async function fetchPostEngagement(slug: string): Promise<PostEngagement> {
  const local = getPostEngagement(slug);
  const base = getApiBaseUrl();
  if (!base) return local;

  try {
    const res = await fetch(`${base}/api/v1/posts/${encodeURIComponent(slug)}/engagement`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { likesCount: number; comments: PostComment[] };

    // Silently migrate any pre-DB localStorage comments (non-seed) once when visitor returns
    const existingKeys = new Set(
      data.comments.map((c) => `${c.author.trim().toLowerCase()}::${c.text.trim()}`),
    );
    const pendingLocal = local.comments.filter(
      (c) =>
        !c.id.startsWith('c-seed-') &&
        c.id.startsWith('c-') &&
        !existingKeys.has(`${c.author.trim().toLowerCase()}::${c.text.trim()}`),
    );
    let mergedComments = data.comments;
    if (pendingLocal.length > 0) {
      const migrated: PostComment[] = [];
      for (const item of [...pendingLocal].reverse()) {
        try {
          const postRes = await fetch(
            `${base}/api/v1/posts/${encodeURIComponent(slug)}/comments`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ author: item.author.trim(), text: item.text.trim() }),
            },
          );
          if (postRes.ok) {
            migrated.unshift((await postRes.json()) as PostComment);
          }
        } catch {
          // Ignore migration errors for individual items
        }
      }
      if (migrated.length > 0) {
        mergedComments = [...migrated, ...data.comments];
      }
    }

    const next: PostEngagement = {
      liked: local.liked,
      likesCount: data.likesCount,
      comments: mergedComments,
    };
    const all = loadAll();
    all[slug] = next;
    saveAll(all);
    return next;
  } catch {
    return local;
  }
}

export async function fetchAllPostEngagements(
  slugs: string[],
): Promise<Record<string, PostEngagement>> {
  const base = getApiBaseUrl();
  const fallback: Record<string, PostEngagement> = {};
  for (const slug of slugs) {
    fallback[slug] = getPostEngagement(slug);
  }
  if (!base) return fallback;

  try {
    const res = await fetch(`${base}/api/v1/posts/engagements`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bulk = (await res.json()) as Record<
      string,
      { likesCount: number; comments: PostComment[] }
    >;
    const allLocal = loadAll();
    const result: Record<string, PostEngagement> = {};
    const allSlugs = new Set([...slugs, ...Object.keys(bulk)]);
    for (const slug of allSlugs) {
      const local = fallback[slug] ?? getPostEngagement(slug);
      const remote = bulk[slug];
      if (remote) {
        const merged: PostEngagement = {
          liked: local.liked,
          likesCount: remote.likesCount,
          comments: remote.comments,
        };
        allLocal[slug] = merged;
        result[slug] = merged;
      } else {
        result[slug] = { liked: local.liked, likesCount: 0, comments: [] };
      }
    }
    saveAll(allLocal);
    return result;
  } catch {
    return fallback;
  }
}

export async function togglePostLikeRemote(slug: string): Promise<PostEngagement> {
  const optimistic = togglePostLike(slug);
  const base = getApiBaseUrl();
  if (!base) return optimistic;

  try {
    const res = await fetch(`${base}/api/v1/posts/${encodeURIComponent(slug)}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ delta: optimistic.liked ? 1 : -1 }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { likesCount: number };
    const synced: PostEngagement = { ...optimistic, likesCount: data.likesCount };
    const all = loadAll();
    all[slug] = synced;
    saveAll(all);
    return synced;
  } catch {
    return optimistic;
  }
}

export async function addPostCommentRemote(
  slug: string,
  author: string,
  text: string,
): Promise<PostEngagement> {
  const base = getApiBaseUrl();
  if (!base) return addPostComment(slug, author, text);

  const res = await fetch(`${base}/api/v1/posts/${encodeURIComponent(slug)}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ author: author.trim(), text: text.trim() }),
  });
  if (!res.ok) {
    throw new Error(`Failed to post comment (HTTP ${res.status})`);
  }
  const created = (await res.json()) as PostComment;
  const all = loadAll();
  const current = getPostEngagement(slug);
  const synced: PostEngagement = {
    ...current,
    comments: [created, ...current.comments],
  };
  all[slug] = synced;
  saveAll(all);
  return synced;
}

export function deletePostComment(slug: string, commentId: string): PostEngagement {
  const all = loadAll();
  const current =
    all[slug] ??
    DEFAULT_ENGAGEMENT[slug] ?? { liked: false, likesCount: 0, comments: [] };
  const next: PostEngagement = {
    ...current,
    comments: current.comments.filter((c) => c.id !== commentId),
  };
  all[slug] = next;
  saveAll(all);
  return next;
}

export async function deletePostCommentRemote(
  slug: string,
  commentId: string,
  adminToken?: string,
): Promise<PostEngagement> {
  const base = getApiBaseUrl();
  if (!base) return deletePostComment(slug, commentId);

  const path = adminToken
    ? `/api/v1/admin/posts/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}`
    : `/api/v1/posts/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }

  const res = await fetch(`${base}${path}`, { method: 'DELETE', headers });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Failed to delete comment (HTTP ${res.status})`);
  }
  return deletePostComment(slug, commentId);
}

export async function editPostCommentRemote(
  slug: string,
  commentId: string,
  newText: string,
): Promise<PostEngagement> {
  const base = getApiBaseUrl();
  if (!base) return editPostComment(slug, commentId, newText);

  try {
    const res = await fetch(
      `${base}/api/v1/posts/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ text: newText.trim() }),
      },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const updatedComment = (await res.json()) as PostComment;
    const all = loadAll();
    const current = getPostEngagement(slug);
    const synced: PostEngagement = {
      ...current,
      comments: current.comments.map((c) => (c.id === commentId ? updatedComment : c)),
    };
    all[slug] = synced;
    saveAll(all);
    return synced;
  } catch {
    return editPostComment(slug, commentId, newText);
  }
}
