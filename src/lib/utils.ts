import MarkdownIt from 'markdown-it';

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
}

const CATEGORY_FILTER_MAP: Record<string, string> = {
  'AI 理论': 'ai-theory',
  'Agent 实践与开发': 'agent-practice',
  'AI 探索': 'ai-exploration',
  设计: 'design-art',
  艺术: 'design-art',
  'AI Agents': 'ai-agents',
  NLP: 'nlp',
  'Creative Coding': 'creative-coding',
  Design: 'design-art',
  'Research Tools': 'research-tools',
};

export function getFilterSlugs(category: string, tags: string[] = []): string {
  const slugs = new Set<string>();

  const mapped = CATEGORY_FILTER_MAP[category];
  if (mapped) slugs.add(mapped);

  const full = slugify(category);
  if (full) slugs.add(full);

  category.split(/[\s&+,;]+/).forEach((token) => {
    const s = slugify(token);
    if (s) slugs.add(s);
  });

  tags.forEach((tag) => {
    const s = slugify(tag);
    if (s) slugs.add(s);
  });

  return Array.from(slugs).join(',');
}

// Keep the text inside block-level HTML available to the inline tokenizer.
const notes = new MarkdownIt({ html: true }).disable('html_block');
const graphemes = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' });

export function stripMarkdown(markdown: string | undefined, maxLength = 80): string {
  if (!markdown || maxLength <= 0) return '';

  const parts: string[] = [];
  for (const block of notes.parse(markdown, {})) {
    if (block.type !== 'inline') continue;
    for (const token of block.children ?? []) {
      if (token.type === 'text' || token.type === 'code_inline') {
        parts.push(token.content);
      } else if (token.type === 'hardbreak' || token.type === 'softbreak' ||
        (token.type === 'html_inline' && /^<\/?(?:br|p|div|li|hr)\b/i.test(token.content))) {
        parts.push(' ');
      }
    }
    parts.push(' ');
  }

  const text = parts.join('').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  let remaining = Math.floor(maxLength);
  for (const { index } of graphemes.segment(text)) {
    if (remaining-- === 0) return text.slice(0, index).trimEnd();
  }
  return text;
}
