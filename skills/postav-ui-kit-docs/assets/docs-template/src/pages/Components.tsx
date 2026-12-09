import { catalog, type Entry } from '../lib/registry';

/** Index komponent po kategoriích; `entries` už jsou filtrované hledáním. */
export function ComponentsPage({ entries }: { entries: Entry[] }) {
  const categories = Array.from(new Set(entries.map((entry) => entry.category)));

  return (
    <>
      <p className="docs-p docs-lead">
        {catalog.components.length} komponent · živé ukázky a dokumentace
      </p>
      {categories.map((category) => (
        <section key={category} className="docs-section">
          <h2 className="docs-h2">{category}</h2>
          <div className="docs-div docs-component-grid">
            {entries
              .filter((entry) => entry.category === category)
              .map((entry) => (
                <a
                  className="docs-a docs-card"
                  href={`#/komponenty/${entry.slug}`}
                  key={entry.slug}
                >
                  <strong className="docs-strong">{entry.name} →</strong>
                  <p className="docs-p">{entry.description}</p>
                </a>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
