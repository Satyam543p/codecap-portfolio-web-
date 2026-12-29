import { getApiBaseUrl } from '../../content/adapters/contentClient';
import type {
  GuestbookEntry,
  Post,
  Profile,
  Project,
  TimelineEntry,
} from '../../content/schema';

export class AdminAuthError extends Error {
  constructor(message = 'Unauthorized — please re-enter your ADMIN_TOKEN.') {
    super(message);
    this.name = 'AdminAuthError';
  }
}

export interface AdminContentBundle {
  profile: Profile;
  projects: Project[];
  timeline: TimelineEntry[];
}

function resolveBaseUrl(overrideUrl?: string): string {
  const custom = (overrideUrl ?? '').trim().replace(/\/+$/, '');
  if (custom) return custom;
  const envUrl = getApiBaseUrl();
  if (envUrl) return envUrl;
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    return 'http://127.0.0.1:8000';
  }
  throw new Error('Backend API URL is not configured (set VITE_API_BASE_URL).');
}

async function adminFetch<T>(
  path: string,
  token: string,
  init: RequestInit = {},
  baseUrlOverride?: string,
): Promise<T> {
  const base = resolveBaseUrl(baseUrlOverride);
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new AdminAuthError();
  }
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) detail = data.detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(detail);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function fetchAdminSnapshot(
  token: string,
  baseUrlOverride?: string,
): Promise<{
  content: AdminContentBundle;
  posts: Post[];
  guestbook: GuestbookEntry[];
}> {
  const base = resolveBaseUrl(baseUrlOverride);
  const [contentRes, posts, guestbook] = await Promise.all([
    fetch(`${base}/api/v1/content`, { headers: { Accept: 'application/json' } }),
    adminFetch<Post[]>('/api/v1/admin/posts', token, {}, baseUrlOverride),
    adminFetch<GuestbookEntry[]>(
      '/api/v1/admin/guestbook',
      token,
      {},
      baseUrlOverride,
    ),
  ]);

  if (!contentRes.ok) {
    throw new Error(`Failed to load /api/v1/content (HTTP ${contentRes.status})`);
  }
  const content = (await contentRes.json()) as AdminContentBundle;
  return { content, posts, guestbook };
}

export function saveAdminProfile(
  token: string,
  profile: Profile,
  baseUrlOverride?: string,
): Promise<Profile> {
  return adminFetch<Profile>(
    '/api/v1/admin/profile',
    token,
    { method: 'PUT', body: JSON.stringify(profile) },
    baseUrlOverride,
  );
}

export function createAdminProject(
  token: string,
  project: Project & { sortOrder?: number },
  baseUrlOverride?: string,
): Promise<Project> {
  return adminFetch<Project>(
    '/api/v1/admin/projects',
    token,
    { method: 'POST', body: JSON.stringify(project) },
    baseUrlOverride,
  );
}

export function updateAdminProject(
  token: string,
  slug: string,
  project: Project & { sortOrder?: number },
  baseUrlOverride?: string,
): Promise<Project> {
  return adminFetch<Project>(
    `/api/v1/admin/projects/${encodeURIComponent(slug)}`,
    token,
    { method: 'PUT', body: JSON.stringify(project) },
    baseUrlOverride,
  );
}

export function deleteAdminProject(
  token: string,
  slug: string,
  baseUrlOverride?: string,
): Promise<void> {
  return adminFetch<void>(
    `/api/v1/admin/projects/${encodeURIComponent(slug)}`,
    token,
    { method: 'DELETE' },
    baseUrlOverride,
  );
}

export function createAdminTimeline(
  token: string,
  entry: TimelineEntry & { sortOrder?: number },
  baseUrlOverride?: string,
): Promise<TimelineEntry> {
  return adminFetch<TimelineEntry>(
    '/api/v1/admin/timeline',
    token,
    { method: 'POST', body: JSON.stringify(entry) },
    baseUrlOverride,
  );
}

export function updateAdminTimeline(
  token: string,
  id: string,
  entry: TimelineEntry & { sortOrder?: number },
  baseUrlOverride?: string,
): Promise<TimelineEntry> {
  return adminFetch<TimelineEntry>(
    `/api/v1/admin/timeline/${encodeURIComponent(id)}`,
    token,
    { method: 'PUT', body: JSON.stringify(entry) },
    baseUrlOverride,
  );
}

export function deleteAdminTimeline(
  token: string,
  id: string,
  baseUrlOverride?: string,
): Promise<void> {
  return adminFetch<void>(
    `/api/v1/admin/timeline/${encodeURIComponent(id)}`,
    token,
    { method: 'DELETE' },
    baseUrlOverride,
  );
}

export function createAdminPost(
  token: string,
  post: Post,
  baseUrlOverride?: string,
): Promise<Post> {
  return adminFetch<Post>(
    '/api/v1/admin/posts',
    token,
    { method: 'POST', body: JSON.stringify(post) },
    baseUrlOverride,
  );
}

export function updateAdminPost(
  token: string,
  slug: string,
  post: Post,
  baseUrlOverride?: string,
): Promise<Post> {
  return adminFetch<Post>(
    `/api/v1/admin/posts/${encodeURIComponent(slug)}`,
    token,
    { method: 'PUT', body: JSON.stringify(post) },
    baseUrlOverride,
  );
}

export function deleteAdminPost(
  token: string,
  slug: string,
  baseUrlOverride?: string,
): Promise<void> {
  return adminFetch<void>(
    `/api/v1/admin/posts/${encodeURIComponent(slug)}`,
    token,
    { method: 'DELETE' },
    baseUrlOverride,
  );
}

export function approveAdminGuestbook(
  token: string,
  id: string,
  approved: boolean,
  baseUrlOverride?: string,
): Promise<GuestbookEntry> {
  return adminFetch<GuestbookEntry>(
    `/api/v1/admin/guestbook/${encodeURIComponent(id)}/approve?approved=${approved}`,
    token,
    { method: 'PATCH' },
    baseUrlOverride,
  );
}

export function deleteAdminGuestbook(
  token: string,
  id: string,
  baseUrlOverride?: string,
): Promise<void> {
  return adminFetch<void>(
    `/api/v1/admin/guestbook/${encodeURIComponent(id)}`,
    token,
    { method: 'DELETE' },
    baseUrlOverride,
  );
}

export function updateAdminGuestbook(
  token: string,
  id: string,
  payload: {
    author: string;
    roleOrOrg?: string;
    message: string;
    approved: boolean;
    pinned: boolean;
  },
  baseUrlOverride?: string,
): Promise<GuestbookEntry> {
  return adminFetch<GuestbookEntry>(
    `/api/v1/admin/guestbook/${encodeURIComponent(id)}`,
    token,
    { method: 'PUT', body: JSON.stringify(payload) },
    baseUrlOverride,
  );
}

export function pinAdminGuestbook(
  token: string,
  id: string,
  pinned: boolean,
  baseUrlOverride?: string,
): Promise<GuestbookEntry> {
  return adminFetch<GuestbookEntry>(
    `/api/v1/admin/guestbook/${encodeURIComponent(id)}/pin?pinned=${pinned}`,
    token,
    { method: 'PATCH' },
    baseUrlOverride,
  );
}

export async function uploadAdminImage(
  token: string,
  file: File,
  baseUrlOverride?: string,
): Promise<{ url: string; filename: string }> {
  const base = resolveBaseUrl(baseUrlOverride);
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${base}/api/v1/admin/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (res.status === 401) {
    throw new AdminAuthError();
  }
  if (!res.ok) {
    let detail = `Upload failed (HTTP ${res.status})`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) detail = data.detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(detail);
  }
  return (await res.json()) as { url: string; filename: string };
}
