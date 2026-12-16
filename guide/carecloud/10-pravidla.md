# Pravidla a checklist

Rychlá rozhodovací pravidla, typické chyby a kontrolní seznam pro novou obrazovku.

## Rozhodovací pravidla

- Akce → `Button` (jedna primární na kontext). Skupina voleb vzhledu → `ButtonGroup`. Navigace → `a`/sidebar, ne tlačítko.
- Položka se přidá rovnou do seznamu, bez dialogu (např. pravidlo v kampani) → `Button variant="dashed"` s `PlusIcon` a textem „Přidat …“, přes celou šířku (`w-full`) pod poslední položkou.
- Přepínání variant A/B (např. náhled obsahu kampaně) → `ButtonGroup variant="segmented"`; položka varianty B má `activeColor="violet"`, varianta A zůstává ve výchozí primární barvě.
- A/B testování má vyhrazenou fialovou barvu (`brand-violet`). Fialově označ vše, co patří k variantě B: tlačítka a akce (`variant="outline" className="text-brand-violet"`), badge, zvýraznění, rámečky i podklad (`bg-brand-violet/10`). Totéž platí pro každou zmínku o A/B testu, i když nejde o konkrétní variantu, např. badge „A/B test“ v seznamu kampaní, akce „Vytvořit A/B test“ nebo informační panel. V kampaních fialovou nepoužívej k ničemu jinému, aby tam zůstala jednoznačným signálem A/B testu; mimo kampaně je fialová běžná brand barva.
- Hodnota do formuláře → `Select`/`Combobox`/`RadioGroup`. Spuštění akce z menu → `DropdownMenu`.
- Krátká zpětná vazba po akci → `toast`. Informace, která má zůstat → `Alert`. Chyba pole → `FieldError`.
- Potvrzení destruktivní akce → `ConfirmDialog`. Soustředěný úkol → `Dialog`. Vedlejší panel → `Sheet`. Mobil → `Drawer`.
- Obsah se načítá → `Skeleton`. Operace běží → `Spinner` (neznámá délka) / `Progress` (měřitelný průběh). Kolekce je prázdná → `Empty`.
- Stránkování tabulky nebo seznamu → `PagePagination`, ne vlastní složení z částí `Pagination`. Patička je vždy, i při jedné stránce.
- Změna hodnoty z řádku tabulky (např. stavu) → akce v `DropdownMenu` řádku, ne `Switch` ve sloupci; sloupec stavu je jen `Badge`.
- Tabulka: obal s okrajem + patička, mezi sloupci min. 24 px, symetrická odsazení krajů; přepínač podsekcí/stavů nad ní → `ButtonGroup variant="segmented"`.
- Tabulka s akcemi řádku → sloupec akcí jako `stickyEnd` (vždy viditelný vpravo, i na mobilu), ostatní sloupce scrollují.
- Data ve sloupcích → `Table`. Klikací entity → `Card`. Souhrn hodnot → `Item`. Podsekce detailu → `Tabs`. Hierarchie → `Breadcrumb`.
- Ikona je povinná v tlačítkách, odkazech ve tvaru tlačítka, přepínačích a záložkách — odpovídá akci (stáhnout, otevřít, kopírovat, potvrdit), zpravidla 16–20 px s odstupem 8 px od textu. Výjimka: položky navigačního menu zůstávají textové. Běžný ovládací prvek nezůstává jen textový.
- Hero/úvodní kompozice → jeden dvoubarevný nadpis a jedno hlavní CTA; na jedné ploše jen jeden dominantní textový přechod.

## Tlačítka

Jedna obrazovka = nejvýše **jedno primární** tlačítko (`default`, gradient). Zbytek akcí hierarchizuj:

| Varianta | Kdy |
| --- | --- |
| `default` | hlavní akce obrazovky/dialogu (Uložit, Vytvořit, Odeslat) |
| `secondary` | druhá nejdůležitější akce vedle primární |
| `outline` | neutrální akce, alternativy, „Zpět" |
| `dashed` | přidání dalšího prvku, volitelná akce s nízkou vahou („Přidat pravidlo") |
| `ghost` | terciérní akce, toolbar ikony, akce v řádku tabulky |
| `destructive` | nevratné/ničivé akce (Smazat, Odebrat) — vždy s potvrzením |
| `link` | navigace místo akce, vedlejší odkazy v textu |

- Velikosti: `default` (44 px) je standard. V aplikaci a hustém UI (tabulky, toolbary, panely) jsou povolené menší: `compact` (38 px), `sm` (32 px), `xs` (24 px). `lg` pro hero CTA. Icon varianty (`icon`, `icon-compact`, `icon-sm`, `icon-xs`, `icon-lg`) pro čtvercová tlačítka s ikonou. Na mobilu a dotykových zařízeních drž 44 px (viz `06-layout.md`).
- Ikony: jedna vlevo před labelem; icon-only tlačítko vždy s přístupným názvem (`aria-label`/`Tooltip`).
- Nepiš vlastní barevné varianty přes `bg-*` ani nepřidávej další základní barvy mimo schválenou sadu tokenů — nová barva znamená novou roli, ne novou třídu (viz varianta × barva v `02-barvy.md`).

- Komponenta použitá uvnitř jiné komponenty nebo layoutu (např. `Logo` v `Sidebar`, `Badge` v `Table`) dál podléhá **svým vlastním pravidlům z guide**. Pravidla obou platí současně, rodič je nepřebíjí. Před vložením si pravidla vkládané komponenty přečti a ověř je v konkrétním kontextu: pozadí a kontrast v obou motivech, velikost a minimální rozměry, varianty.

- Každý klikací prvek má kurzor `pointer` (tlačítka, odkazy, položky menu a výběru, taby, přepínače). Komponenty kitu a base vrstva `theme.css` to zajišťují; vlastní klikací prvek dostane `cursor-pointer`, nikdy `cursor-default`. Neaktivní prvek má `cursor-not-allowed` nebo žádnou interakci.

- Vnořený zaoblený tvar → radius = vnější radius − odsazení, zaokrouhlený na token; nikdy stejný ani větší než rám (viz design zásady).

## Do / Don't

- **Do**: sémantické tokeny (`bg-card`, `text-muted-foreground`), `cn()` pro skládání tříd, `data-icon` u ikon v tlačítkách.
- **Don't**: hardcoded barvy a hex kódy mimo `--cc-*`/tokeny — rozbíjí skin a dark režim.
- **Do**: pole formuláře (`Input`, `Textarea`, `Select`, `Combobox`, `InputGroup`, `Search`) na šedé nebo jiné nebílé ploše mají bílý podklad `bg-card` (`--card` ← `--cc-surface`), aby se od plochy odlišila: plátno stránky (`bg-background`), šedá plocha (`bg-muted`, `RepeaterItem`, šedý blok se shrnutím), barevná či poloprůhledná hlavička (např. hlavička kampaní v CRC). Kit to nastavuje sám, v tmavém režimu pole používají vlastní tmavý podklad. **Don't**: na takové ploše podklad pole nepřepisuj na `bg-transparent` ani na barvu plochy pod ním.
- **Do**: `aria-label` u icon-only tlačítek, `FieldLabel` u každého pole, `DialogDescription` v dialogu.
- **Don't**: placeholder jako label, tooltip pro povinnou informaci, toast pro chybu validace.
- **Do**: české texty včetně `aria-label` a popisů; popisky tlačítek jako slovesa („Uložit koncept").
- **Don't**: více primárních akcí v jednom kontextu, `Dialog` na potvrzení mazání, vlastní paralelní komponenty místo kitu.
- **Do**: import z `ui`; aplikační prvky z `web/components/ui`; utility `cn`/`uuid` z kitu.
- **Don't**: import `tw-animate-css`/`shadcn/tailwind.css` v konzumentovi (je v `theme.css`), chybějící `@source` na `packages/ui/src`.
- **Don't**: gradient a textový přechod mimo výrazné akcenty — pravidla v `02-barvy.md` a `03-typografie.md`.
- **Don't**: animace „protože se to hejbe" — pravidla pohybu v `05-pohyb-a-grafy.md`.
- **Don't**: skrývat povinnou informaci do tooltipu nebo toastu, který zmizí — trvalé stavy patří inline do stránky.
- **Don't**: linkové/border odstíny (`--cc-border`, `--input`) jako barva textu, brand modrá pro malý text na bílém — naměřené kontrasty v `02-barvy.md`.

## Ikony a typografie

- Ikony výhradně Lucide (`lucide-react` nebo `Icon` z kitu); velikosti, barvy a přístupnost viz `04-vizualni-jazyk.md`. V `Button` bez textu `size="icon"` + `aria-label`.
- Ikona + text v tlačítku: `<Icon data-icon="inline-start" />` (příp. `inline-end`) — řeší mezery samo.
- Nadpisy: stránka `h1` + popis, sekce `h2`; `font-heading` pro brand nadpisy; muted text přes `text-muted-foreground`.

## Motion

- Jen tokeny `--cc-motion-*` a `--cc-ease`, vestavěné animace kitu, žádné vlastní keyframes. Tabulka délek, vestavěné animace a `prefers-reduced-motion` jsou v `05-pohyb-a-grafy.md` (jediný zdroj).

## Přístupnost

- Každá interakce je ovladatelná klávesnicí — Base UI primitiva to řeší, neobcházej je nativními div onClick hacky.
- Icon-only prvky: `aria-label` + `Tooltip`. Disabled prvky vysvětli (description/tooltip), ne jen zhasni.
- Stavy nechte na `data-*` atributech (`data-open`, `data-disabled`) — styly i testy se na ně spoléhají.

## Checklist pro novou obrazovku

1. Shell: je součást `AppShell`/sidebar navigace? Primární akce stránky definovaná?
2. Obsah: karty/sekce se sémantickými tokeny, žádné hardcoded barvy.
3. Stavy: skeleton pro načítání, `Empty` pro prázdnou kolekci, `Alert` pro chybu.
4. Formuláře: `Field` anatomie, `FieldError` validace, správný vstup dle tabulky.
5. Akce: destruktivní přes `ConfirmDialog`, výsledek přes `toast`, primární akce jedna.
6. Texty česky, ikony lucide, `aria-label` u icon-only; ikona v každém tlačítku a přepínači.
7. Brand: hero plocha má dvoubarevný nadpis s jedním dominantním přechodem; kontrasty ověřené proti tabulce v `02-barvy.md`; řady grafů z `--chart-*` (pastelové); logo ve správné variantě a ochranné zóně.
8. Ověření: `npm run typecheck` v `packages/ui`, `npx tsc --noEmit` + `npx oxlint` + `npm run build` v konzumentovi.
