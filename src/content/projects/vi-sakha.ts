import { ProjectSchema, type Project } from '../schema';

export const viSakha: Project = ProjectSchema.parse({
  slug: 'vi-sakha',
  title: 'Vi Sakha (IIT Ropar)',
  oneLiner:
    'Open-source chat search and automated summarization UI contribution (sakha-client) during my IIT Ropar MERN internship.',
  role: 'MERN Intern Contributor',
  period: '2025–2026',
  status: 'live',
  stack: ['MongoDB', 'Express', 'React', 'Node.js'],
  problem:
    'Long classroom/project chat threads were hard to scan quickly; users needed instant search filtering and concise automated summaries.',
  decisions: [
    {
      choice: 'Debounced query + highlighted match snippets in React',
      rejected: 'Full page reload per search query',
      why: 'Keeps chat context visible while narrowing results interactively.',
    },
    {
      choice: 'Dedicated summarization trigger panel separated from message composer',
      rejected: 'Inline slash-only command with no visible affordance',
      why: 'Makes automated thread summaries discoverable for non-technical users.',
    },
    {
      choice: 'Typed API adapter boundaries between React UI and MERN endpoints',
      rejected: 'Untyped inline fetch calls in components',
      why: 'Simplifies error/loading states and keeps UI components testable.',
    },
  ],
  hardPart:
    'Handling asynchronous summarization states cleanly alongside real-time chat search without layout jumps.',
  links: {
    repo: 'https://github.com/Satyam543p/sakha-client',
  },
  media: [],
  layout: 'diagram',
  askPrompts: [
    'What was hardest here?',
    'Why this stack?',
    'What did you own?',
  ],
});
