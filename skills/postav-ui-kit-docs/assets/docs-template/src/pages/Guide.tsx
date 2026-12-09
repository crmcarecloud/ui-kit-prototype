import { Markdown } from '../components/Markdown';

// Guide se načítá při buildu z Markdown souborů projektu.
const guides = import.meta.glob('../../guide/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const guideEntries = Object.entries(guides).map(([path, text]) => ({
  slug: path.split('/').pop()!.replace(/\.md$/, ''),
  title: text.match(/^#\s+(.+)/m)?.[1] ?? path,
  text,
}));

export function GuidePage({ text }: { text: string }) {
  return <Markdown text={text} />;
}
