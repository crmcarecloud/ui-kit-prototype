import type { Entry, Prop, Value, Values } from '../lib/registry';

type ControlsProps = {
  entry: Entry;
  values: Values;
  change: (values: Values) => void;
};

/** Ovládací prvky props generované z katalogu. Nepředaná prop zůstává nepředaná. */
export function Controls({ entry, values, change }: ControlsProps) {
  return (
    <div className="docs-div docs-controls">
      {entry.props.map((prop) => (
        <PropControl key={prop.name} prop={prop} values={values} change={change} />
      ))}
    </div>
  );
}

function PropControl({
  prop,
  values,
  change,
}: {
  prop: Prop;
  values: Values;
  change: (values: Values) => void;
}) {
  const present = Object.hasOwn(values, prop.name);
  const optional = !prop.required;
  const testId = `prop-${prop.name}`;
  const set = (value: Value) => change({ ...values, [prop.name]: value });

  const toggle = (enabled: boolean) => {
    if (enabled) {
      const fallback = prop.type === 'boolean' ? false : '';
      set(prop.initial ?? prop.default ?? prop.options?.[0] ?? fallback);
      return;
    }
    const next = { ...values };
    delete next[prop.name];
    change(next);
  };

  return (
    <div className="docs-div docs-prop-control">
      {optional && (
        <label className="docs-label docs-optional-toggle">
          <input
            className="docs-input"
            type="checkbox"
            data-testid={`enable-${prop.name}`}
            checked={present}
            onChange={(event) => toggle(event.target.checked)}
          />
          Předat {prop.name}
        </label>
      )}
      <label
        className={`docs-label ${prop.type === 'boolean' ? 'docs-checkbox-label' : ''}`}
      >
        <span className="docs-span">{prop.name}</span>
        {prop.type === 'boolean' ? (
          <input
            className="docs-input"
            data-testid={testId}
            type="checkbox"
            disabled={!present}
            checked={Boolean(values[prop.name])}
            onChange={(event) => set(event.target.checked)}
          />
        ) : prop.options ? (
          <select
            className="docs-select"
            data-testid={testId}
            disabled={!present}
            value={String(values[prop.name] ?? '')}
            onChange={(event) => set(event.target.value)}
          >
            {!present && <option value="">Nepředáno</option>}
            {prop.options.map((value) => (
              <option className="docs-option" key={value}>
                {value}
              </option>
            ))}
          </select>
        ) : (
          <input
            className="docs-input"
            data-testid={testId}
            disabled={optional && !present}
            placeholder={!present ? 'Nepředáno' : undefined}
            value={String(values[prop.name] ?? '')}
            onChange={(event) => set(event.target.value)}
          />
        )}
      </label>
    </div>
  );
}
