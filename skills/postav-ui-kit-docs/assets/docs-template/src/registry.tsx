import type { ReactNode } from 'react';
import rawCatalog from '../component-catalog.json';
import { Button, Input } from './kit-adapter';
export type Value = string | boolean;
export type Values = Record<string, Value>;
export type Prop = { name: string; type: string; options?: string[]; default: string | boolean | null; initial?: string; required: boolean; description: string };
export type Entry = { name: string; slug: string; category: string; description: string; source: string; demo: string; usage: string; props: Prop[]; states: string[]; events: string };
export const catalog: Omit<typeof rawCatalog, 'components'> & { components: Entry[] } = rawCatalog;
export const initialValues = (entry: Entry): Values => Object.fromEntries(entry.props.flatMap(p => { const value = p.initial ?? p.default; return value === null ? [] : [[p.name, value]]; }));
// Metadata props/variant/stavů žijí jen v JSON; zde jsou pouze skutečné renderery.
const demos: Record<string, (props: Values) => ReactNode> = {
  Button: props => <Button {...props} />,
  Input: props => <div className="input-demo"><label htmlFor="demo-name">Jméno</label><Input id="demo-name" {...props} aria-describedby={props['aria-invalid'] ? 'demo-error' : undefined} />{props['aria-invalid'] && <small id="demo-error" role="alert">Zkontrolujte zadané jméno.</small>}</div>,
};
export function renderDemo(entry: Entry, props: Values) {
  const demo = demos[entry.demo];
  return demo ? demo(props) : <p role="alert">Chybí demo pro {entry.name}. Napojte skutečný export kitu.</p>;
}
export function demoCode(entry: Entry, props: Values) {
  const attrs = Object.entries(props).filter(([name]) => name !== 'children').map(([name, value]) => typeof value === 'boolean' ? `${name}={${value}}` : `${name}={${JSON.stringify(value)}}`).join(' ');
  const imported = `import { ${entry.name} } from ${JSON.stringify(catalog.importPath)};\n\n`;
  if (entry.name === 'Input') return imported + `<div className="input-demo">\n  <label htmlFor="demo-name">Jméno</label>\n  <Input id="demo-name" ${attrs}${props['aria-invalid'] ? ' aria-describedby="demo-error"' : ''} />${props['aria-invalid'] ? '\n  <small id="demo-error" role="alert">Zkontrolujte zadané jméno.</small>' : ''}\n</div>`;
  return imported + (Object.hasOwn(props, 'children') ? `<${entry.name}${attrs ? ' ' + attrs : ''}>{${JSON.stringify(props.children)}}</${entry.name}>` : `<${entry.name}${attrs ? ' ' + attrs : ''} />`);
}
