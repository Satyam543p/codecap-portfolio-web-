import { TimelineEntrySchema, type TimelineEntry } from './schema';

const rawTimeline: TimelineEntry[] = [
  {
    id: 'ai-agents-fullstack',
    title: 'AI Agents & Full-Stack Systems',
    period: '2026',
    whatChanged:
      'Shifted to deterministic tool-calling agent architectures, typed event streams, and strict client/server boundaries.',
  },
  {
    id: 'iit-ropar-internship',
    title: 'IIT Ropar MERN Internship',
    period: '2025–2026',
    whatChanged:
      'Contributed open-source chat search and automated summarization UI for Vi Sakha in a production MERN codebase.',
  },
  {
    id: 'web-dev-nptel-gold',
    title: 'Web Dev & NPTEL Gold (90%)',
    period: '2025',
    whatChanged:
      'Earned NPTEL Gold (90%) while shipping full-stack React, Appwrite, and Tailwind applications with structured state.',
  },
  {
    id: 'python-and-data',
    title: 'Python & Data',
    period: '2024–2025',
    whatChanged:
      'Built Python scripting, data parsing, and backend API foundations alongside college coursework at GCE Gaya.',
  },
  {
    id: 'c-foundations',
    title: 'C & Algorithms',
    period: '2024',
    whatChanged:
      'Started with C pointers, memory layouts, stacks, and core data structures — forming the base of my engineering notes.',
  },
];

export const timeline: TimelineEntry[] = rawTimeline.map((entry) =>
  TimelineEntrySchema.parse(entry)
);
