# Design zásady

Brandbook CareCloud UI kitu pro prototypy — jak mají obrazovky vypadat a chovat se. Hodnoty tokenů jsou vložené v tématu kostry `prototyp.html`; zde je jejich význam a použití. Nové komponenty mimo `window.CCUI` drž v těchto zásadách.

## Barvy

- **Brand paleta**: brand modrá (primární), fialová (druhý konec gradientu, akcent v sidebaru), cyan a zelená (doplňkové, grafy, stavy).
- **Primární přechod**: modrá → fialová. Jen pro výrazné prvky — hlavní CTA, brand plochy. Ne na pozadí stránek ani dlouhých textů.
- **Plátno a povrchy**: stránka světlé plátno, karty/panely bílé s jemným stínem.
- **Text**: hlavní text tmavý navy, sekundární/popisky muted. Neutrální text nikdy v brand barvě.
- **Sémantika před barvou**: piš role (`bg-primary`, `bg-card`, `text-muted-foreground`, `border-border`), ne konkrétní barvu — jinak skin a tmavý režim nefungují.
- **Tmavý skin**: mění jen plátno, povrchy, texty a bordery. Výrazné barvy (primary, gradient) zůstávají stejné. Grafové palety se smějí mezi skiny měnit, včetně neutrálních odstínů; zachovej význam a rozlišitelnost řad.

## Typografie

- Sans rodina pro UI i nadpisy, monospace pro kód a tabulková čísla.
- Stupnice: `text-xs` popisky a metadata, `text-sm` výchozí text UI a ovládací prvky, `text-base` důležitější obsah, `text-lg`+ jen nadpisy.
- Hierarchie: stránka má jeden `text-2xl` nadpis, sekce `text-lg`/`text-xl`, popisky `text-muted-foreground`. Ne více než 3 velikosti v jedné kartě.
- Tloušťka: `font-medium` pro ovládací prvky a zvýraznění, `font-semibold`/`font-bold` jen pro nadpisy.

## Tlačítka

Jedna obrazovka = nejvýše **jedno primární** tlačítko. Zbytek akcí hierarchizuj:

| Varianta | Kdy |
| --- | --- |
| `default` | hlavní akce obrazovky/dialogu (Uložit, Vytvořit, Odeslat) |
| `secondary` | druhá nejdůležitější akce vedle primární |
| `outline` | neutrální akce, alternativy, „Zpět" |
| `ghost` | terciérní akce, toolbar ikony, akce v řádku tabulky |
| `destructive` | nevratné/ničivé akce (Smazat, Odebrat) — vždy s potvrzením |
| `link` | navigace místo akce, vedlejší odkazy v textu |

- Velikosti: `default` je standard (44 px). `sm`/`xs` jen v hustém UI (tabulky, toolbary). `lg` pro hero CTA. Icon varianty pro čtvercová tlačítka.
- Ikony: jedna vlevo před labelem; icon-only tlačítko vždy s přístupným názvem.

## Překryvky a zpětná vazba

- **Dialog** — soustředěná akce vyžadující rozhodnutí. Ne pro navigaci ani dlouhý obsah.
- **Sheet** — vedlejší panel z boku: detail entity, filtry, nastavení.
- **Popover/Menu** — volba z malého seznamu, kontextové akce.
- **Tooltip** — krátké vysvětlení na hover/focus, nikdy povinná informace.
- **Toast** — potvrzení a zpětná vazba po akci (`toast.add` + `<Toaster />`). Ne pro trvalé stavy — ty patří inline (Banner/prázdný stav).

## Pohyb

- Délky: ~210 ms hover/focus a drobné změny, ~360 ms otevírání panelů, karet, dialogů; delší jen výjimečně.
- Animuj `opacity` a `transform` (scale, translateY), ne layout properties. Vstup: fade + malý scale/posun ze směru původu prvku.
- Cokoliv delší než ~400 ms na opakované akci působí pomalu.
- Respektuj `prefers-reduced-motion`.

## Layout

- Základní vzor: tmavý sidebar vlevo + světlé plátno obsahu. Na mobilu sidebar do `Sheet` (hamburger).
- Šířka obsahu: čtecí obsah `max-w-3xl`, datové stránky `max-w-5xl`, vždy `mx-auto`.
- Rytmus sekcí konzistentní: `space-y-*` stupnice, ne arbitrární marginy.
- Karty: jemné zaoblení a klidový stín, výraznější stín na hoveru u interaktivních karet.
- Hustota: výchozí vzdušný (44 px ovládací prvky, `gap-4`/`gap-6`). Hustší jen v datových plochách, konzistentně.
- Mobil: ovládací prvky min. 44 px, formuláře pod sebe, tabulky na karty nebo horizontální scroll.

## Zásady „co ne"

- Ne více než jeden primární prvek v zorném poli.
- Ne gradient na pozadí stránek, textů ani drobných prvků.
- Ne hex/literálové barvy — vždy sémantické tokeny.
- Ne nové komponenty pro existující vzor — nejdřív hledej v `window.CCUI`/`exports.json`; nové piš do bloku `NOVÉ KOMPONENTY`.
- Ne animace „protože se to hejbe" — každý pohyb má účel.
- Ne skrývat povinnou informaci do tooltipu nebo toasty, které zmizí.
