# Design zásady

Brandbook CareCloud UI kitu pro web — jak mají produkty na kitu vypadat a chovat se. Popisuje barvy, typografii, kdy který komponent použít, pohyb a layout. Hodnoty jsou vždy jen ukázka tokenů; pravdivé hodnoty drží `theme.css` a stránka Tokeny.

## Barvy

- **Brand paleta**: `--cc-brand-blue` (primární), `--cc-brand-violet` (druhý konec gradientu, akcent v sidebaru), `--cc-brand-cyan` a `--cc-brand-green` (doplňkové, grafy, stavy).
- **Primární přechod** `var(--cc-gradient)`: modrá → fialová. Jen pro výrazné prvky — hlavní CTA, brand plochy. Ne na pozadí stránek ani dlouhých textů.
- **Plátno a povrchy**: stránka `--cc-canvas`, karty/panely `--cc-surface`. Karty se od pozadí liší barvou i jemným stínem `--cc-shadow-card`.
- **Text**: hlavní `--cc-text`, sekundární/popisky `--cc-text-muted`. Neutrální text nikdy v brand barvě.
- **Sémantika před barvou**: v UI piš role (`primary`, `secondary`, `accent`, `muted`, `destructive`), ne konkrétní barvu — jinak reskin a tmavý režim nefungují.
- **Tmavý skin**: mění jen plátno, povrchy, texty a bordery. Výrazné barvy (primary, gradient, ring) zůstávají stejné — netmavit je v darku. Grafová paleta (`--chart-*`) se mezi skiny měnit smí; zachovej význam a rozlišitelnost řad.

## Typografie

- Rodina `--font-sans` (Geist Sans), nadpisy `--font-heading` (výchozí = sans). Kód a tabulková čísla `--font-mono`.
- Stupnice: `text-xs` popisky a metadata, `text-sm` výchozí text UI a ovládací prvky, `text-base` důležitější obsah a `lg` tlačítka, `text-lg`+ jen nadpisy.
- Hierarchie: stránka má jeden `text-2xl` nadpis, sekce `text-lg`/`text-xl`, popisky `text-muted-foreground`. Ne více než 3 velikosti v jedné kartě.
- Tloušťka: `font-medium` pro ovládací prvky a zvýraznění, `font-semibold`/`font-bold` jen pro nadpisy — ne pro celé odstavce.

## Tlačítka

Jedna obrazovka = nejvýše **jedno primární** tlačítko (`default`, gradient). Zbytek akcí hierarchizuj:

| Varianta | Kdy |
| --- | --- |
| `default` | hlavní akce obrazovky/dialogu (Uložit, Vytvořit, Odeslat) |
| `secondary` | druhá nejdůležitější akce vedle primární |
| `outline` | neutrální akce, alternativy, „Zpět" |
| `ghost` | terciérní akce, toolbar ikony, akce v řádku tabulky |
| `destructive` | nevratné/ničivé akce (Smazat, Odebrat) — vždy s potvrzením |
| `link` | navigace místo akce, vedlejší odkazy v textu |

- Velikosti: `default` (44 px) je standard. `sm`/`xs` jen v hustém UI (tabulky, toolbary). `lg` pro hero CTA. Icon varianty pro čtvercová tlačítka s ikonou.
- Ikony: jedna vlevo před labelem; icon-only tlačítko vždy s přístupným názvem (`aria-label`/`Tooltip`).
- Nepiš vlastní barevné varianty přes `bg-*` — nová barva znamená novou roli, ne novou třídu.

## Překryvky a zpětná vazba

- **Dialog** — soustředěná akce vyžadující rozhodnutí (potvrzení, krátký formulář). Nepoužívat pro navigaci ani dlouhý obsah.
- **Sheet** — vedlejší panel z boku: detail entity, filtry, nastavení. Obsah může být delší a scrollovat.
- **Popover/Menu** — volba z malého seznamu, kontextové akce. Nepoužívat pro informace — na to je Tooltip.
- **Tooltip** — krátké vysvětlení na hover/focus, nikdy povinná informace (na dotyku neviditelný).
- **Toast** — potvrzení a zpětná vazba po akci (uloženo, smazáno, selhalo). Ne pro trvalé stavy — ty patří inline do stránky (Banner/prázdný stav).

## Pohyb

- Tokeny: `--cc-motion-fast` (210 ms) hover/focus a drobné změny, `--cc-motion-base` (360 ms) otevírání panelů, karet, dialogů, `--cc-motion-slow` (620 ms) jen hero/výjimečné momenty. Easing `--cc-ease` (spring-like ease-out).
- Animuj `opacity` a `transform` (scale, translateY), ne layout properties. Vstup: fade + malý scale/posun ze směru původu prvku.
- Mikrointerakce: tlačítka `active:scale-[0.97]` (press), karty hover stín/posun, focus ring `--ring`.
- Cokoliv delší než ~400 ms na opakované akci působí pomalu — `slow` jen při mountu stránky, ne na každé kartě.
- Cti `prefers-reduced-motion` — kit ho respektuje, vlastní animace také.

## Layout

- Základní vzor: tmavý `--cc-sidebar` vlevo + světlé plátno obsahu. Na mobilu sidebar do `Sheet` (hamburger).
- Šířka obsahu: čtecí obsah `max-w-3xl`, datové stránky `max-w-5xl`, vždy `mx-auto` — neroztahovat na celou šířku.
- Stránkový okraj `--cc-space-page` (clamp, roste se šířkou). Rytmus sekcí konzistentní: `space-y-*` stupnice, ne arbitrární marginy.
- Karty: `--cc-radius-card` zaoblení, `--cc-shadow-card` klidový stín, `--cc-shadow-hover` na hoveru u interaktivních karet.
- Hustota: výchozí je vzdušný (44 px ovládací prvky, `gap-4`/`gap-6`). Hustší jen v datových plochách — a pak konzistentně v celé tabulce/seznamu.
- Mobil: ovládací prvky min. 44 px, formuláře pod sebe, tabulky se přepínají na karty nebo horizontální scroll s indikací.

## Zásady „co ne"

- Ne více než jeden primární prvek v zorném poli.
- Ne gradient na pozadí stránek, textů ani drobných prvků.
- Ne hex/literálové barvy v komponentách — vždy sémantické tokeny.
- Ne nové komponenty pro existující vzor — nejdřív hledej v kitu, opakované varianty a stavy řeš props (`variant`, `size`, `disabled`); `className` je pro rozložení.
- Ne animace „protože se to hejbe" — každý pohyb má účel (zpětná vazba, orientace, kontinuita).
- Ne skrývat povinnou informaci do tooltipu nebo toasty, které zmizí.
