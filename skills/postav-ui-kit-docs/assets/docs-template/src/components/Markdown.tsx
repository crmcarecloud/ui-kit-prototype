import type { ReactNode } from 'react';
import { CodeBlock } from './CodeBlock';

/** Bez raw HTML: malý renderer zobrazí nadpisy, seznamy, odstavce a code fences. */
export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="docs-div docs-markdown">
      {blocks.map((block, index) =>
        block.startsWith('```') ? (
          <CodeBlock key={index} value={stripFence(block)} />
        ) : (
          block
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((paragraph, part) => renderParagraph(paragraph, `${index}-${part}`))
        ),
      )}
    </div>
  );
}

const stripFence = (block: string) =>
  block
    .replace(/^```[^\n]*\n?/, '')
    .replace(/```$/, '')
    .trim();

function renderParagraph(paragraph: string, key: string): ReactNode {
  const heading = paragraph.match(/^(#{1,3})\s+(.+)$/);
  if (heading) {
    const id = `section-${key}`;
    return heading[1].length === 1 ? (
      <h2 key={key} id={id} className="docs-h2">
        {heading[2]}
      </h2>
    ) : (
      <h3 key={key} id={id} className="docs-h3">
        {heading[2]}
      </h3>
    );
  }

  const lines = paragraph.split('\n');
  if (lines.every((line) => line.startsWith('- '))) {
    return (
      <ul key={key} className="docs-ul">
        {lines.map((line, index) => (
          <li key={index} className="docs-li">
            {line.slice(2)}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p key={key} className="docs-p">
      {paragraph}
    </p>
  );
}
