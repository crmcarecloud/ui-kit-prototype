import { useEffect } from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { usedBy } from '../lib/component-props';
import { sharedProps } from '../lib/props';

/**
 * Společné props a číselníky. Každá položka má trvalou kotvu
 * `#/props/<id>`, na kterou odkazují tabulky komponent.
 */
export function PropsPage({ focus }: { focus?: string }) {
  useEffect(() => {
    if (focus) document.getElementById(`prop-${focus}`)?.scrollIntoView();
  }, [focus]);

  return (
    <>
      <p className="docs-p docs-lead">
        Props, které se opakují napříč komponentami. Tabulky komponent sem
        odkazují; konkrétní hodnoty číselníků najdete u dané komponenty.
      </p>
      {sharedProps.map((prop) => {
        const components = usedBy(prop.id);
        return (
          <section
            className="docs-section docs-shared-prop"
            id={`prop-${prop.id}`}
            data-testid={`shared-prop-${prop.id}`}
            key={prop.id}
          >
            <h2 className="docs-h2">
              <a className="docs-a" href={`#/props/${prop.id}`}>
                <code className="docs-code">{prop.name}</code>
              </a>{' '}
              · {prop.title}
            </h2>
            <p className="docs-p">
              Typ: <code className="docs-code">{prop.type}</code>
            </p>
            <p className="docs-p">{prop.description}</p>
            {prop.example && <CodeBlock value={prop.example} />}
            {components.length > 0 && (
              <p className="docs-p docs-used-by">
                Používají:{' '}
                {components.map((entry, index) => (
                  <span className="docs-span" key={entry.slug}>
                    {index > 0 && ', '}
                    <a
                      className="docs-a docs-prop-link"
                      href={`#/komponenty/${entry.slug}`}
                    >
                      {entry.name}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}
