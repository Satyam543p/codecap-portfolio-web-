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
  publicRepos: number;
  days: ContributionDay[];
  live: boolean;
}

const GitHubUserSchema = z.object({
  public_repos: z.number().optional(),
});

export async function fetchGitHubActivity(
  username: string,
  signal?: AbortSignal
): Promise<GitHubActivity> {
  const [contribRes, userRes] = await Promise.all([
    fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { signal }
    ),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      signal,
    }).catch(() => null),
  ]);

  if (!contribRes.ok) {
    throw new Error(`GitHub contributions HTTP ${contribRes.status}`);
  }
  const raw: unknown = await contribRes.json();
  const parsed = ContributionsResponseSchema.parse(raw);

  let publicRepos = 28;
  if (userRes && userRes.ok) {
    try {
      const userJson: unknown = await userRes.json();
      const parsedUser = GitHubUserSchema.safeParse(userJson);
      if (parsedUser.success && typeof parsedUser.data.public_repos === 'number') {
        publicRepos = parsedUser.data.public_repos;
      }
    } catch {
      // Keep fallback count
    }
  }

  return {
    totalLastYear: parsed.total.lastYear ?? 112,
    publicRepos,
    days: parsed.contributions,
    live: true,
  };
}
