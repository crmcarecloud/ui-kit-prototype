import { useState } from 'react';
import { componentProps } from '../lib/component-props';
import {
  demoCode,
  initialValues,
  renderDemo,
  type Entry,
} from '../lib/registry';
import { CodeBlock } from './CodeBlock';
import { Controls } from './Controls';
import { PropsTable } from './PropsTable';

const tabs = ['Náhled', 'Kód', 'Použití', 'Props'] as const;
type Tab = (typeof tabs)[number];

/** Detail komponenty: živý náhled s ovládáním props, kód, použití a props. */
export function DemoCard({
  entry,
  playground = false,
}: {
  entry: Entry;
  playground?: boolean;
}) {
  const [values, setValues] = useState(() => initialValues(entry));
  const [tab, setTab] = useState<Tab>('Náhled');

  return (
    <>
      <div className="docs-div docs-tabs" aria-label="Zobrazení komponenty">
        {tabs.map((name) => (
          <button
            key={name}
            data-testid={`tab-${name}`}
            className={`docs-button ${tab === name ? 'docs-active' : ''}`}
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {tab === 'Náhled' && (
        <>
          <Controls entry={entry} values={values} change={setValues} />
          <div className="docs-div docs-demo" data-testid="live-demo">
            {renderDemo(entry, values)}
          </div>
          <button
            className="docs-button docs-text-button"
            onClick={() => setValues(initialValues(entry))}
          >
            Obnovit props
          </button>
          {playground && <CodeBlock value={demoCode(entry, values)} />}
        </>
      )}

      {tab === 'Kód' && <CodeBlock value={demoCode(entry, values)} />}

      {tab === 'Použití' && (
        <>
          <p className="docs-p">{entry.usage}</p>
          <CodeBlock value={demoCode(entry, initialValues(entry))} />
        </>
      )}

      {tab === 'Props' && (
        <>
          <PropsTable rows={componentProps[entry.slug]} />
          <h3 className="docs-h3">Stavy</h3>
          <p className="docs-p">{entry.states.join(' · ')}</p>
          <h3 className="docs-h3">Události a nativní props</h3>
          <p className="docs-p">{entry.events}</p>
        </>
      )}
    </>
  );
}
