import { z } from 'zod';

/**
 * Typed TODO marker for missing factual content.
 * Production builds should fail while any TODO remains in content files.
 */
export type TodoString = `TODO: ${string}`;

export const NonEmptyString = z.string().min(1);
const opt = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === null ? undefined : v), schema.optional());

export const ProjectDecisionSchema = z.object({
  choice: NonEmptyString,
  rejected: NonEmptyString,
  why: NonEmptyString,
});

export const ProjectMediaSchema = z.object({
  src: NonEmptyString,
  alt: NonEmptyString,
});

export const ProjectSchema = z.object({
  slug: NonEmptyString,
  title: NonEmptyString,
  oneLiner: NonEmptyString,
  description: opt(z.string()),
  role: NonEmptyString,
  period: NonEmptyString,
  status: z.enum(['live', 'in-progress', 'archived']),
  stack: z.array(NonEmptyString).min(1),
  problem: NonEmptyString,
  decisions: z.array(ProjectDecisionSchema).min(1),
  hardPart: NonEmptyString,
  outcome: opt(NonEmptyString),
  links: z.object({
    live: opt(z.string().url().or(z.string().startsWith('TODO:'))),
    repo: opt(z.string().url().or(z.string().startsWith('TODO:'))),
  }),
  media: z.array(ProjectMediaSchema),
  layout: z.enum(['spread', 'ledger', 'diagram']),
  askPrompts: z.array(NonEmptyString).min(1),
  featuredOnHome: opt(z.boolean()),
  sortOrder: opt(z.number().int()),
  eyebrow: opt(z.string()),
  category: opt(z.enum(['ai', 'full-stack', 'frontend', 'backend'])),
  cardShape: opt(
    z.enum([
      'default',
      'special',
      'capsule',
      'leaf',
      'arch',
      'ticket',
      'bubble',
      'star',
      'dino',
      'stamp',
    ]),
  ),
});

export type Project = z.infer<typeof ProjectSchema>;

export const TimelineEntrySchema = z.object({
  id: NonEmptyString,
  title: NonEmptyString,
  period: NonEmptyString,
  whatChanged: NonEmptyString,
  artifactUrl: opt(z.string().url().or(z.string().startsWith('TODO:'))),
  artifactLabel: opt(NonEmptyString),
  sortOrder: opt(z.number().int()),
  shortLabel: opt(z.string()),
  showOnHome: opt(z.boolean()),
});

export type TimelineEntry = z.infer<typeof TimelineEntrySchema>;

export const ProfileSchema = z.object({
  name: NonEmptyString,
  roleLine: NonEmptyString,
  oneLiner: NonEmptyString,
  availability: NonEmptyString,
  gradYear: NonEmptyString,
  currentFocus: NonEmptyString,
  email: NonEmptyString,
  githubUrl: NonEmptyString,
  linkedinUrl: NonEmptyString,
  twitterUrl: opt(NonEmptyString),
  instagramUrl: opt(NonEmptyString),
  resumeUrl: NonEmptyString,
  avatarUrl: opt(z.string()),
  portraitBadge: opt(z.string()),
  dailyMood: opt(z.string()),
  location: opt(z.string()),
  aboutBio: opt(z.string()),
  highlights: opt(z.array(NonEmptyString)),
  heroHeadline: opt(z.string()),
  footerTagline: opt(z.string()),
  footerAvailability: opt(z.string()),
});

export type Profile = z.infer<typeof ProfileSchema>;

/* ============================================================================
 * Reserved Post-V1 Schemas (Option B — /writing & Visitor Guestbook)
 * ========================================================================== */

export const PostSchema = z.object({
  slug: NonEmptyString,
  title: NonEmptyString,
  summary: NonEmptyString,
  publishedAt: NonEmptyString,
  tags: z.array(NonEmptyString),
  bodyMarkdown: NonEmptyString,
  published: z.boolean(),
  coverImage: opt(z.string()),
  accentColor: opt(z.enum(['yellow', 'cyan', 'pink'])),
  readTimeOverride: opt(z.string()),
  category: opt(z.enum(['auto', 'ai', 'tech', 'gate', 'achievement', 'fun', 'build'])),
});

export type Post = z.infer<typeof PostSchema>;

export const GuestbookEntrySchema = z.object({
  id: NonEmptyString,
  author: NonEmptyString,
  roleOrOrg: opt(NonEmptyString),
  message: NonEmptyString.max(400),
  createdAt: NonEmptyString,
  approved: z.boolean(),
  pinned: opt(z.boolean()),
});

export type GuestbookEntry = z.infer<typeof GuestbookEntrySchema>;

/** Helper to detect unresolved TODO markers in content objects */
export function findContentTodos(value: unknown, path = 'content'): string[] {
  if (typeof value === 'string') {
    return value.startsWith('TODO:') ? [`${path}: ${value}`] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => findContentTodos(item, `${path}[${idx}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => findContentTodos(v, `${path}.${k}`));
  }
  return [];
}
