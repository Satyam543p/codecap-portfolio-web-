import { profile } from './profile';
import { codecaptainStudio } from './projects/codecaptain-studio';
import { codeforgate } from './projects/codeforgate';
import { gateconsole } from './projects/gateconsole';
import { langchainLab } from './projects/langchain-lab';
import { megablog } from './projects/megablog';
import { viSakha } from './projects/vi-sakha';
import { findContentTodos, type Project } from './schema';
import { timeline } from './timeline';

export const projects: Project[] = [
  gateconsole,
  langchainLab,
  viSakha,
  megablog,
  codeforgate,
  codecaptainStudio,
];

export function getAllContentTodos(): string[] {
  return [
    ...findContentTodos(profile, 'profile'),
    ...findContentTodos(projects, 'projects'),
    ...findContentTodos(timeline, 'timeline'),
  ];
}

export { profile, timeline };
export * from './schema';
