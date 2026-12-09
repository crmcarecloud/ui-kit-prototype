/**
 * Společné props a koncepty, které se opakují napříč komponentami.
 *
 * Každý záznam má trvalou kotvu `#/props/<id>`. Tabulky komponent na ni
 * odkazují z názvu prop, místo aby stejný popis opakovaly. Konkrétní hodnoty
 * číselníků (`variant`, `size`) zůstávají v tabulce dané komponenty.
 *
 * Při napojení skutečného kitu sem doplň jen to, co jeho API opravdu má —
 * typicky `render`, předávané props primitiv, `checked`/`open`/`pressed`,
 * `orientation` nebo positioning překryvek (`side`, `align`, offsety).
 */
export type SharedProp = {
  id: string;
  /** Název zobrazený v tabulce, např. `className` nebo `value / defaultValue`. */
  name: string;
  type: string;
  title: string;
  description: string;
  example?: string;
};

export const sharedProps: SharedProp[] = [
  {
    id: 'className',
    name: 'className',
    type: 'string',
    title: 'Vlastní třídy',
    description:
      'Přidá třídy na kořenový element komponenty. Slouží pro kompozici a jednorázové rozložení (šířka, okraje, umístění v gridu). Opakovaný vzhled řešte přes variant a size, ne přes className.',
    example: '<Button className="w-full">Uložit</Button>',
  },
  {
    id: 'children',
    name: 'children',
    type: 'ReactNode',
    title: 'Obsah komponenty',
    description:
      'Obsah vykreslený uvnitř komponenty. U akčních prvků je to srozumitelný název akce; samotná ikona vyžaduje přístupný název.',
  },
  {
    id: 'html-props',
    name: '...props',
    type: 'HTML atributy elementu',
    title: 'Předávané HTML props',
    description:
      'Ostatní props se předají na nativní element — například id, type, name, aria-* a data-* atributy nebo obsluhy událostí jako onClick a onChange. Tabulka komponenty je nerozepisuje jednotlivě.',
    example: '<Input id="email" name="email" aria-describedby="email-help" />',
  },
  {
    id: 'disabled',
    name: 'disabled',
    type: 'boolean',
    title: 'Nedostupný stav',
    description:
      'Zakáže interakci a změní vzhled. Používejte pro dočasně nedostupnou akci; důvod sdělte textem, samotný vzhled nestačí.',
  },
  {
    id: 'variant',
    name: 'variant',
    type: 'číselník komponenty',
    title: 'Varianta',
    description:
      'Vyjadřuje význam prvku, ne jen barvu. Povolené hodnoty se liší podle komponenty a jsou v její tabulce.',
  },
  {
    id: 'size',
    name: 'size',
    type: 'číselník komponenty',
    title: 'Velikost',
    description:
      'Velikost podle hustoty kontextu. Menší velikost je varianta téže komponenty, ne nová komponenta. Povolené hodnoty jsou v tabulce komponenty.',
  },
  {
    id: 'value',
    name: 'value / defaultValue',
    type: 'string',
    title: 'Kontrolovaná a nekontrolovaná hodnota',
    description:
      'Kontrolované použití: předejte value spolu s onChange a stav držte v rodiči. Nekontrolované použití: předejte jen defaultValue a hodnotu si drží element. Obojí najednou nekombinujte.',
    example:
      'const [name, setName] = useState("");\n<Input value={name} onChange={(event) => setName(event.target.value)} />',
  },
];

export const sharedPropById = (id: string) =>
  sharedProps.find((prop) => prop.id === id);
