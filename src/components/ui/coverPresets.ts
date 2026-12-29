import type { Project } from '../../content/schema';

export type CoverPresetId =
  | 'browser'
  | 'ai-graph'
  | 'terminal'
  | 'pipeline'
  | 'memory'
  | 'monolith';

export const COVER_PRESETS: {
  id: CoverPresetId;
  label: string;
  accent: string;
}[] = [
  { id: 'browser', label: 'App Window', accent: '#FFD43B' },
  { id: 'ai-graph', label: 'AI Flow', accent: '#22D3EE' },
  { id: 'terminal', label: 'CLI Console', accent: '#4ADE80' },
  { id: 'pipeline', label: 'API Stack', accent: '#FF4D8D' },
  { id: 'memory', label: 'Memory Map', accent: '#A855F7' },
  { id: 'monolith', label: 'Tech Monolith', accent: '#FB923C' },
];

export function parsePresetSrc(src: string | undefined): CoverPresetId | null {
  if (!src || !src.startsWith('preset:')) return null;
  const id = src.slice('preset:'.length) as CoverPresetId;
  return COVER_PRESETS.some((p) => p.id === id) ? id : null;
}

export function defaultPresetForProject(project: Project): CoverPresetId {
  if (project.layout === 'diagram') return 'ai-graph';
  if (project.layout === 'ledger') return 'memory';
  return 'browser';
}
