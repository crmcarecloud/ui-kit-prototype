/**
 * Řádky props tabulky pro každou komponentu katalogu.
 *
 * Odvozují se deterministicky z `component-catalog.json`, takže katalog
 * zůstává jediným zdrojem metadat: vlastní props komponenty + odkazy na
 * společné props z `props.ts`. Prop, jejíž název odpovídá společné prop
 * (`variant`, `size`, `disabled`, `children`), dostane odkaz automaticky.
 */
import { catalog, type Entry } from './registry';
import { sharedPropById } from './props';

export type PropRow = {
  name: string;
  /** Komponenta nebo podčást, které se prop týká (např. `DialogContent`). */
  component: string;
  type: string;
  /** Povolené hodnoty číselníku. */
  options?: string[];
  default: string | boolean | null;
  required: boolean;
  description: string;
  /** ID společné prop — název v tabulce pak odkazuje na `#/props/<id>`. */
  shared?: string;
};

export function propsFor(entry: Entry): PropRow[] {
  const own: PropRow[] = entry.props.map((prop) => ({
    name: prop.name,
    component: entry.name,
    type: prop.type,
    options: prop.options,
    default: prop.default,
    required: prop.required,
    description: prop.description,
    shared: sharedPropById(prop.name)?.id,
  }));

  const inherited: PropRow[] = entry.sharedProps.map((id) => {
    const shared = sharedPropById(id);
    if (!shared) {
      throw new Error(`${entry.name}: neznámá společná prop "${id}" (viz src/lib/props.ts)`);
    }
    return {
      name: shared.name,
      component: entry.name,
      type: shared.type,
      default: null,
      required: false,
      description: shared.title,
      shared: shared.id,
    };
  });

  return [...own, ...inherited];
}

export const componentProps: Record<string, PropRow[]> = Object.fromEntries(
  catalog.components.map((entry) => [entry.slug, propsFor(entry)]),
);

/** Komponenty, které danou společnou prop používají. */
export const usedBy = (sharedId: string) =>
  catalog.components.filter((entry) =>
    componentProps[entry.slug].some((row) => row.shared === sharedId),
  );
