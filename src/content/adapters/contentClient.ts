import { z } from 'zod';
import { profile as staticProfile } from '../profile';
import { projects as staticProjects } from '../index';
import { timeline as staticTimeline } from '../timeline';
import {
  GuestbookEntrySchema,
  PostSchema,
  ProfileSchema,
  ProjectSchema,
  TimelineEntrySchema,
  type GuestbookEntry,
  type Post,
  type Profile,
  type Project,
  type TimelineEntry,
} from '../schema';

export interface PortfolioContentBundle {
  profile: Profile;
  projects: Project[];
  timeline: TimelineEntry[];
  source: 'api' | 'static';
}

const STATIC_POSTS: Post[] = [
  PostSchema.parse({
    slug: 'building-gateconsole',
    title: 'Designing GateConsole for High-Speed Revision',
    summary: 'Why keyboard-first drills beat bloated LMS dashboards for GATE CSE prep.',
    publishedAt: '2026-01-15',
    tags: ['React', 'TypeScript', 'GATE CSE'],
    bodyMarkdown:
      '## Focus Without Friction\n\nWhen preparing for GATE CSE, every extra click breaks flow. GateConsole prioritizes fast keyboard-first drills and clean timer state.',
    published: true,
  }),
  PostSchema.parse({
    slug: 'visualizing-langgraph-flows',
    title: 'Visualizing Stateful AI Agent Flows with LangGraph',
    summary: 'How typed state transitions and inspectable tool traces eliminate runaway agent loops.',
    publishedAt: '2026-02-02',
    tags: ['AI', 'LangGraph', 'TypeScript'],
    bodyMarkdown:
      '![LangGraph deterministic state flow diagram](/writing/langgraph-flow.svg)\n\n## Why Graphs Beat Prompt Loops\n\nUnbounded prompt loops fail silently. By modeling every agent step as a typed node (`Input -> Router -> SSE Trace`), failures become visible and retryable.\n\n- **Deterministic routing:** Every tool call logs exact execution latency.\n- **Clean fallback:** When a node fails validation, it routes back with structured context.',
    published: true,
  }),
];

const STATIC_GUESTBOOK: GuestbookEntry[] = [
  GuestbookEntrySchema.parse({
    id: 'seed-1',
    author: 'Satyam Pandey',
    roleOrOrg: 'Creator // CodeCAP',
    message: '[wave|bubble] feat(guestbook): welcome — drop a note or pick your chat shape!',
    createdAt: '2026-01-15T00:00:00Z',
    approved: true,
  }),
  GuestbookEntrySchema.parse({
    id: 'seed-2',
    author: 'Aarav Mehta',
    roleOrOrg: '@aarav_dev · Full-Stack',
    message: '[rocket|leaf] The Patchbay contact layout and Code Blaster arcade are super creative!',
    createdAt: '2026-02-01T10:20:00Z',
    approved: true,
  }),
  GuestbookEntrySchema.parse({
    id: 'seed-3',
    author: 'Priya Sharma',
    roleOrOrg: 'ML Engineer · Bengaluru',
    message: '[alien|capsule] Loved the LangGraph flow breakdown and CodeCaptain local tool traces.',
    createdAt: '2026-02-04T14:15:00Z',
    approved: true,
  }),
  GuestbookEntrySchema.parse({
    id: 'seed-4',
    author: 'Rohan Verma',
    roleOrOrg: 'GCE Gaya · CSE 2027',
    message: '[chai|arch] Cleanest portfolio in college — CodeForGate notes helped a lot!',
    createdAt: '2026-02-08T18:45:00Z',
    approved: true,
  }),
  GuestbookEntrySchema.parse({
    id: 'seed-5',
    author: 'Neha Kulkarni',
    roleOrOrg: 'Product Designer',
    message: '[bug|ticket] Those sculptural shapes and the escaping 0xBUG_HERE mascot are pure art.',
    createdAt: '2026-02-12T09:10:00Z',
    approved: true,
  }),
];

export function getApiBaseUrl(): string {
  const raw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? ((import.meta.env.VITE_API_BASE_URL as string | undefined) ||
          (import.meta.env.VITE_API_URL as string | undefined))
      : undefined;
  const envUrl = (raw ?? '').trim().replace(/\/+$/, '');
  if (envUrl) return envUrl;

  if (typeof window !== 'undefined') {
    try {
      const sessionUrl = window.sessionStorage
        .getItem('codecap-admin-api-url')
        ?.trim()
        .replace(/\/+$/, '');
      if (sessionUrl) return sessionUrl;
    } catch {
      // ignore storage errors
    }
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:8000';
    }
  }
  return '';
}

const ContentBundleSchema = z.object({
  profile: ProfileSchema,
  projects: z.array(ProjectSchema),
  timeline: z.array(TimelineEntrySchema),
});

const CONTENT_CACHE_KEY = 'codecap-content-cache-v1';

export function getInitialPortfolioContent(): PortfolioContentBundle {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(CONTENT_CACHE_KEY);
      if (raw) {
        const parsed = ContentBundleSchema.safeParse(JSON.parse(raw));
        if (parsed.success) return { ...parsed.data, source: 'api' };
      }
    } catch {
      // ignore storage errors
    }
  }
  return {
    profile: staticProfile,
    projects: staticProjects,
    timeline: staticTimeline,
    source: 'static',
  };
}

export async function fetchPortfolioContent(): Promise<PortfolioContentBundle> {
  const base = getApiBaseUrl();
  if (!base) {
    return getInitialPortfolioContent();
  }

  try {
    const res = await fetch(`${base}/api/v1/content`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = ContentBundleSchema.parse(await res.json());
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(parsed));
      } catch {
        // ignore storage errors
      }
    }
    return { ...parsed, source: 'api' };
  } catch {
    return getInitialPortfolioContent();
  }
}

const POSTS_CACHE_KEY = 'codecap-posts-cache-v1';
let cachedPosts: { posts: Post[]; source: 'api' | 'static' } | null = null;

function readCachedPosts(): { posts: Post[]; source: 'api' | 'static' } | null {
  if (cachedPosts) return cachedPosts;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(POSTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = z.array(PostSchema).safeParse(JSON.parse(raw));
    if (parsed.success && parsed.data.length > 0) {
      cachedPosts = { posts: parsed.data, source: 'api' };
      return cachedPosts;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function getInitialPosts(): {
  posts: Post[];
  source: 'api' | 'static';
} {
  const cached = readCachedPosts();
  if (cached) return cached;
  if (getApiBaseUrl()) return { posts: [], source: 'api' };
  return { posts: STATIC_POSTS, source: 'static' };
}

export function invalidatePostsCache(): void {
  cachedPosts = null;
}

export async function fetchPublishedPosts(): Promise<{
  posts: Post[];
  source: 'api' | 'static';
}> {
  const base = getApiBaseUrl();
  if (!base) return { posts: STATIC_POSTS, source: 'static' };

  try {
    const res = await fetch(`${base}/api/v1/posts`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const posts = z.array(PostSchema).parse(await res.json());
    cachedPosts = { posts, source: 'api' };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(POSTS_CACHE_KEY, JSON.stringify(posts));
      } catch {
        // ignore storage errors
      }
    }
    return cachedPosts;
  } catch {
    return readCachedPosts() ?? { posts: [], source: 'api' };
  }
}

const GUESTBOOK_CACHE_KEY = 'codecap-guestbook-cache-v1';
let cachedGuestbook: { entries: GuestbookEntry[]; source: 'api' | 'static' } | null = null;

export function getInitialGuestbook(): {
  entries: GuestbookEntry[];
  source: 'api' | 'static';
} | null {
  if (cachedGuestbook) return cachedGuestbook;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(GUESTBOOK_CACHE_KEY);
      if (raw) {
        const parsed = z.array(GuestbookEntrySchema).safeParse(JSON.parse(raw));
        if (parsed.success) {
          cachedGuestbook = { entries: parsed.data, source: 'api' };
          return cachedGuestbook;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return null;
}

export async function fetchGuestbook(): Promise<{
  entries: GuestbookEntry[];
  source: 'api' | 'static';
}> {
  if (cachedGuestbook) return cachedGuestbook;
  const base = getApiBaseUrl();
  if (!base) return { entries: STATIC_GUESTBOOK, source: 'static' };

  try {
    const res = await fetch(`${base}/api/v1/guestbook`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const entries = z.array(GuestbookEntrySchema).parse(await res.json());
    cachedGuestbook = { entries, source: 'api' };
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(GUESTBOOK_CACHE_KEY, JSON.stringify(entries));
      } catch {
        // ignore storage errors
      }
    }
    return cachedGuestbook;
  } catch {
    return getInitialGuestbook() ?? { entries: [], source: 'api' };
  }
}

export async function submitGuestbookEntry(input: {
  author: string;
  roleOrOrg?: string;
  message: string;
}): Promise<{ entry: GuestbookEntry; persisted: boolean }> {
  const base = getApiBaseUrl();
  if (!base) {
    return {
      entry: GuestbookEntrySchema.parse({
        id: `local-${Date.now()}`,
        author: input.author.trim(),
        roleOrOrg: input.roleOrOrg?.trim() || undefined,
        message: input.message.trim(),
        createdAt: new Date().toISOString(),
        approved: false,
      }),
      persisted: false,
    };
  }

  const res = await fetch(`${base}/api/v1/guestbook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      author: input.author.trim(),
      roleOrOrg: input.roleOrOrg?.trim() || undefined,
      message: input.message.trim(),
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to submit guestbook entry (HTTP ${res.status})`);
  }
  const entry = GuestbookEntrySchema.parse(await res.json());
  cachedGuestbook = null;
  return { entry, persisted: true };
}
