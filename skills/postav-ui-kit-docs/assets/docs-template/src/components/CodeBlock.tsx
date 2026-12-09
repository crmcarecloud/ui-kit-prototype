import { useState } from 'react';

/** Kopírovatelný blok kódu; oznámí i nedostupnou schránku. */
export function CodeBlock({ value }: { value: string }) {
  const [notice, setNotice] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('Zkopírováno');
    } catch {
      setNotice('Kopírování není dostupné. Označte kód a zkopírujte jej ručně.');
    }
  }

  return (
    <div className="docs-div docs-code-panel">
      <button onClick={copy} className="docs-button">
        Kopírovat
      </button>
      <pre className="docs-pre">
        <code className="docs-code">{value}</code>
      </pre>
      <span role="status" className="docs-span">
        {notice}
      </span>
    </div>
  );
}
