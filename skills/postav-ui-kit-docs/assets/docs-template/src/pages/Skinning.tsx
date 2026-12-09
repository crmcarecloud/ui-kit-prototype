import { CodeBlock } from '../components/CodeBlock';
import { catalog, initialValues, renderDemo } from '../lib/registry';

const themeExample = [
  '/* src/styles/theme.css — jeden zdroj tématu */',
  ':root { --primary: #315fe9; }',
  ':root[data-theme="dark"] { --background: #141821; }',
].join('\n');

type SkinningProps = {
  accent: string;
  onAccentChange: (accent: string) => void;
  onReset: () => void;
};

export function SkinningPage({ accent, onAccentChange, onReset }: SkinningProps) {
  const sample = catalog.components[0];

  return (
    <>
      <p className="docs-p docs-lead">
        Vzhled mění tokeny. API komponent zůstává stejné.
      </p>
      <label className="docs-label docs-skin-control">
        Experimentální akcent
        <select
          data-testid="accent-select"
          value={accent}
          onChange={(event) => onAccentChange(event.target.value)}
          className="docs-select"
        >
          <option value="blue" className="docs-option">
            Modrá
          </option>
          <option value="green" className="docs-option">
            Zelená
          </option>
          <option value="purple" className="docs-option">
            Fialová
          </option>
        </select>
      </label>
      <button onClick={onReset} className="docs-button">
        Obnovit vzhled
      </button>
      <div className="docs-div docs-demo">
        {renderDemo(sample, initialValues(sample))}
      </div>
      <p className="docs-p">
        Změna je dočasná a nepřepisuje soubor tématu. Skutečný projekt zde
        nabídne své podporované skiny. Přepínač světlého a tmavého vzhledu je
        globální, zahrnuje i portály.
      </p>
      <CodeBlock value={themeExample} />
    </>
  );
}
