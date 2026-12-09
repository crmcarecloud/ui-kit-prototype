import type { PropRow } from '../lib/component-props';

/**
 * Tabulka props komponenty. Název společné prop odkazuje na její trvalou
 * kotvu na stránce Společné props; povinné props nesou hvězdičku.
 */
export function PropsTable({ rows }: { rows: PropRow[] }) {
  const showComponent = new Set(rows.map((row) => row.component)).size > 1;

  return (
    <>
      <div className="docs-div docs-table-scroll">
        <table className="docs-table" data-testid="props-table">
          <thead className="docs-thead">
            <tr className="docs-tr">
              <th className="docs-th">Prop</th>
              {showComponent && <th className="docs-th">Komponenta</th>}
              <th className="docs-th">Typ / hodnoty</th>
              <th className="docs-th">Výchozí</th>
              <th className="docs-th">Popis</th>
            </tr>
          </thead>
          <tbody className="docs-tbody">
            {rows.map((row) => (
              <tr key={`${row.component}-${row.name}`} className="docs-tr">
                <td className="docs-td">
                  <PropName row={row} />
                </td>
                {showComponent && (
                  <td className="docs-td">
                    <code className="docs-code">{row.component}</code>
                  </td>
                )}
                <td className="docs-td">
                  <PropType row={row} />
                </td>
                <td className="docs-td">
                  <code className="docs-code">
                    {row.default === null ? '—' : String(row.default)}
                  </code>
                </td>
                <td className="docs-td">{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="docs-p docs-table-note">
        <span className="docs-span docs-required">*</span> povinná prop ·
        podtržený název vede na společný popis
      </p>
    </>
  );
}

function PropName({ row }: { row: PropRow }) {
  const name = <code className="docs-code">{row.name}</code>;
  return (
    <>
      {row.shared ? (
        <a
          className="docs-a docs-prop-link"
          href={`#/props/${row.shared}`}
          data-testid={`shared-link-${row.shared}`}
        >
          {name}
        </a>
      ) : (
        name
      )}
      {row.required && (
        <span className="docs-span docs-required" title="Povinná prop">
          *
        </span>
      )}
    </>
  );
}

function PropType({ row }: { row: PropRow }) {
  if (!row.options) return <code className="docs-code">{row.type}</code>;
  return (
    <span className="docs-span docs-badges">
      {row.options.map((option) => (
        <span className="docs-span docs-badge" key={option}>
          {option}
        </span>
      ))}
    </span>
  );
}
