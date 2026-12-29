import { ProjectSchema, type Project } from '../schema';

export const codeforgate: Project = ProjectSchema.parse({
  slug: 'codeforgate',
  title: 'CodeForGate Reference Portal',
  oneLiner:
    'Structured C programming and engineering study notes hub organized for fast exam and interview revision.',
  role: 'Creator & Author',
  period: '2024–2025',
  status: 'live',
  stack: ['React', 'Tailwind CSS', 'C', 'Data Structures'],
  problem:
    'GATE and B.Tech CSE notes on C pointers, memory layout, and algorithms were scattered across PDFs without a quick indexed reference.',
  decisions: [
    {
      choice: 'Dense indexed topic ledger with scannable concept rows',
      rejected: 'Long unstructured blog posts',
      why: 'Lets students jump straight to pointers, recursion, or complexity summaries in seconds.',
    },
    {
      choice: 'Topic-first taxonomy (C basics → Pointers → Stacks/Queues → Trees)',
      rejected: 'Chronological upload order',
      why: 'Matches how CSE coursework and GATE syllabi build concepts progressively.',
    },
    {
      choice: 'Lightweight static client rendering',
      rejected: 'Heavy CMS database for static notes',
      why: 'Instant page loads on low-bandwidth mobile connections.',
    },
  ],
  hardPart:
    'Structuring dense C memory and pointer examples so they remain readable on both 390px mobile screens and desktop ledgers.',
  links: {
    live: 'https://codeforgate.netlify.app',
    repo: 'https://github.com/Satyam543p/codeforgate-site',
  },
  media: [],
  layout: 'ledger',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
