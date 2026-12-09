import { useEffect, useState } from 'react';
import { catalog } from '../lib/registry';

type Token = (typeof catalog.tokens)[number];

/** Hodnoty se čtou z aktivního CSS tématu; `revision` se mění s přepnutím skinu. */
export function TokensPage({ revision }: { revision: string }) {
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const computed = getComputedStyle(document.documentElement);
    setValues(
      Object.fromEntries(
        catalog.tokens.map((token) => [
          token.name,
          computed.getPropertyValue(token.name).trim(),
        ]),
      ),
    );
  }, [revision]);

  return (
    <>
      <p className="docs-p">
        Hodnoty pocházejí z aktivního CSS tématu, nikoli z kopie palety
        v dokumentaci.
      </p>
      <div className="docs-div docs-token-grid">
        {catalog.tokens.map((token) => (
          <div className="docs-div docs-token" key={token.name}>
            <TokenPreview token={token} />
            <strong className="docs-strong">{token.label}</strong>
            <code className="docs-code">{token.name}</code>
            <small
              data-testid={`token-${token.name.slice(2)}`}
              className="docs-small"
            >
              {values[token.name]}
            </small>
          </div>
        ))}
      </div>
    </>
  );
}

function TokenPreview({ token }: { token: Token }) {
  const value = `var(${token.name})`;
  if (token.type === 'color') {
    return <div className="docs-div docs-swatch" style={{ background: value }} />;
  }
  return (
    <div
      className="docs-div docs-token-preview"
      style={{
        borderRadius: token.type === 'radius' ? value : undefined,
        boxShadow: token.type === 'shadow' ? value : undefined,
        fontFamily: token.type === 'font' ? value : undefined,
      }}
    >
      {token.type === 'font' ? 'Aa · Abeceda' : token.label}
    </div>
  );
}
