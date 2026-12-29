import { z } from 'zod';

/** Client-side environment config. Never store secrets or API keys here. */
const EnvSchema = z.object({
  MODE: z.string(),
  BASE_URL: z.string(),
  VITE_API_BASE_URL: z.string().url().optional(),
});

export const env = EnvSchema.parse({
  MODE: import.meta.env.MODE,
  BASE_URL: import.meta.env.BASE_URL,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL || undefined,
});
