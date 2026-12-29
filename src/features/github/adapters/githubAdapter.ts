import { z } from 'zod';

const ContributionDaySchema = z.object({
  date: z.string(),
  count: z.number(),
  level: z.number(),
});

const ContributionsResponseSchema = z.object({
  total: z.object({
    lastYear: z.number().optional(),
  }),
  contributions: z.array(ContributionDaySchema),
});

export type ContributionDay = z.infer<typeof ContributionDaySchema>;

export interface GitHubActivity {
  totalLastYear: number;
  days: ContributionDay[];
  live: boolean;
}

export async function fetchGitHubActivity(
  username: string,
  signal?: AbortSignal
): Promise<GitHubActivity> {
  const res = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    { signal }
  );
  if (!res.ok) {
    throw new Error(`GitHub contributions HTTP ${res.status}`);
  }
  const raw: unknown = await res.json();
  const parsed = ContributionsResponseSchema.parse(raw);

  return {
    totalLastYear: parsed.total.lastYear ?? 112,
    days: parsed.contributions,
    live: true,
  };
}
