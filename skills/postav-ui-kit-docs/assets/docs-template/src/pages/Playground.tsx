import { DemoCard } from '../components/DemoCard';
import { catalog } from '../lib/registry';

export function PlaygroundPage() {
  return (
    <>
      <p className="docs-p docs-lead">
        Změňte props. Ukázka i kód vycházejí ze stejných hodnot.
      </p>
      {catalog.components.map((entry) => (
        <section className="docs-section docs-playground-section" key={entry.slug}>
          <h2 className="docs-h2">{entry.name}</h2>
          <DemoCard entry={entry} playground />
        </section>
      ))}
    </>
  );
}
