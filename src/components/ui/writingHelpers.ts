export type WritingCategoryKey =
  | 'ai'
  | 'tech'
  | 'gate'
  | 'achievement'
  | 'fun'
  | 'build'
  | 'idea';

export function extractLeadImage(markdown: string): { src: string; alt: string } | null {
  const match = markdown.match(/!\[([^\]]*)\]\(([^)\s]+)\)/);
  if (!match || !match[2]) return null;
  return { alt: match[1] ?? '', src: match[2] };
}

export function resolveWritingCategory(
  tags: string[],
  explicitCategory?: string | null,
): WritingCategoryKey {
  if (
    explicitCategory &&
    explicitCategory !== 'auto' &&
    ['ai', 'tech', 'gate', 'achievement', 'fun', 'build'].includes(explicitCategory)
  ) {
    return explicitCategory as WritingCategoryKey;
  }
  const joined = tags.join(' ').toLowerCase();
  if (/(^|\W)(ai|ml|llm|langgraph|langchain|agent|gpt|model|neural)(\W|$)/.test(joined)) {
    return 'ai';
  }
  if (/(^|\W)(gate|exam|cse|revision|dsa|algorithm|study)(\W|$)/.test(joined)) {
    return 'gate';
  }
  if (/(^|\W)(achievement|award|gold|nptel|medal|win|milestone|rank)(\W|$)/.test(joined)) {
    return 'achievement';
  }
  if (/(^|\W)(fun|game|arcade|experiment|meme|play|creative)(\W|$)/.test(joined)) {
    return 'fun';
  }
  if (/(^|\W)(build|log|ship|shipping|architecture|deploy|devops)(\W|$)/.test(joined)) {
    return 'build';
  }
  if (
    /(^|\W)(tech|react|typescript|javascript|python|software|engineering|code|web|node|fastapi)(\W|$)/.test(
      joined,
    )
  ) {
    return 'tech';
  }
  return 'idea';
}
