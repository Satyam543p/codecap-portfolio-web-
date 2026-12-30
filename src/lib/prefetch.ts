import {
  fetchGuestbook,
  fetchPortfolioContent,
  fetchPublishedPosts,
} from '../content/adapters/contentClient';
import { fetchAllPostEngagements } from '../content/adapters/postEngagement';

const PREFETCH_COOLDOWN_MS = 30_000;
const lastPrefetchedAt = new Map<string, number>();

/** Lightweight hover/intent prefetch with a 30s per-route cooldown. */
export function prefetchRoute(path: string): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  const prev = lastPrefetchedAt.get(path) ?? 0;
  if (now - prev < PREFETCH_COOLDOWN_MS) return;
  lastPrefetchedAt.set(path, now);

  switch (path) {
    case '/writing': {
      void fetchPublishedPosts().then((res) =>
        fetchAllPostEngagements(res.posts.map((p) => p.slug)),
      );
      break;
    }
    case '/contact': {
      void fetchGuestbook();
      break;
    }
    case '/arcade': {
      void import('../features/code-blaster/CodeBlasterGame');
      break;
    }
    case '/':
    case '/work':
    case '/journey': {
      void fetchPortfolioContent();
      break;
    }
    default:
      break;
  }
}
