import { DemoCard } from '../components/DemoCard';
import type { Entry } from '../lib/registry';

export function ComponentDetailPage({ entry }: { entry: Entry }) {
  return (
    <>
      <p className="docs-p docs-lead">{entry.description}</p>
      <DemoCard key={entry.slug} entry={entry} />
      <p className="docs-p docs-source">
        Zdroj: <code className="docs-code">{entry.source}</code>
      </p>
    </>
  );
}
