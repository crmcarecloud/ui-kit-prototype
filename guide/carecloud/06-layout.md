# Layout a stavba stránek

Jak je poskládaná obrazovka aplikace — od shellu po obsah stránky a její stavy. Kit je určený primárně pro **aplikační CRM** (seznamy entit, detaily, editory, nastavení, hustá data); pravidla pro prezentační weby jsou v samostatné sekci na konci souboru a v aplikaci neplatí.

## Aplikační shell

- Struktura: fixní levý sidebar + sticky header + `<main>` obsah. Referenční implementace je `AppShell` ve `web/components/campaigns/app-shell.tsx` (sidebar `w-60`, header `h-20`, pod `lg` se sidebar skrývá).
- Hlavní sidebar je brand plocha — tmavé `--cc-sidebar` pozadí, položky menu s ikonou a labelem, aktivní položka má `cc-gradient-action`. Menu je jednoúrovňové: moduly CRM (Kampaně, Publika, Zákazníci, Šablony) nahoře, Nastavení odděleně dole.
- Sidebar lze přepnout do režimu `custom` (portal `#cc-sidebar-slot`) pro kontextové panely — používá ho composer přípravy kampaně (navigace jeho sekcí nahradí hlavní menu).
- Header: vlevo malý popisek organizace/účtu a název modulu, vpravo globální akce (notifikace) a uživatel s rolí. Hlavička aplikace je vždy `AppHeader` (bílý poloprůhledný podklad `bg-card/70` s blur) — i vedle sidebaru a v `SidebarInset`; nikdy vlastní `<header>` s `bg-background`, který splývá s šedým plátnem.
- Alternativa pro jednodušší aplikace: kit komponenta `Sidebar` + `SidebarProvider` + `SidebarInset` (sbalitelná, s `SidebarTrigger`).

## Anatomie stránky

1. Hlavička stránky: `h1` název + krátký popis v `text-muted-foreground`, primární akce vpravo (např. „Nová kampaň").
2. Případně druhá řada: vyhledávání (`InputGroup` s ikonou), filtry, přehledové `Badge`/`Tabs`.
3. Obsah: karty nebo sekce. Sekci odděluj nadpisem `h2`, ne prázdným místem.
4. Potvrzovací akce (uložit/zrušit) drž v `CardFooter` nebo sticky liště dole — ne uprostřed obsahu.

- Odsazení stránky používá token `--cc-space-page` (clamp podle viewportu).
- Primární akce stránky je vždy jen jedna a používá výraznou variantu (`Button` default nebo `cc-gradient-action`); vedlejší akce jsou `outline`/`ghost`.

## Typy obrazovek v CRM

Většina aplikace jsou čtyři opakující se kostry. Nový modul (zákazníci, publika, šablony, objednávky …) stavěj z nich, ne z vlastního rozvržení — uživatel se pak v každém modulu orientuje stejně.

| Typ | Kdy | Kostra | Referenční implementace |
| --- | --- | --- | --- |
| Seznam entit | přehled kolekce, hledání, filtrování | hlavička → (souhrn) → `Card` s filtry, toolbarem a tabulkou/řádky → stránkování | `campaign-list.tsx`, `customer-list.tsx` |
| Detail entity | jedna kampaň / zákazník / publikum | zpět → hlavička se stavem a akcemi → obsah + postranní souhrn | `campaign-detail.tsx` |
| Nastavení | konfigurace modulu nebo účtu | hlavička → menu sekcí vlevo + obsah vpravo | `settings-page.tsx` |
| Editor / průvodce | vytváření a úprava s více kroky nebo sekcemi | celostránkový režim s vlastní navigací a stavem ukládání | `campaign-card-composer.tsx`, `campaign-wizard.tsx` |

Tok mezi nimi je **seznam → detail → editor** a zpět; návrat vždy vede tam, odkud uživatel přišel („Zpět na kampaně"), s popisem cíle v textu odkazu.

### Seznam entit

Pořadí shora dolů:

1. **Hlavička** — nadpis, jednovětý popis a jediná primární akce vpravo („Nová kampaň").
2. **Souhrn** (volitelný) — nejvýše 3–4 `Card` s ikonou, číslem a popiskem (rozpracované / naplánované / odeslané). Slouží k rychlému přehledu, ne k hlubší analýze; víc než jedna řada patří na samostatný dashboard.
3. **Karta se seznamem** — uvnitř jedné `Card`:
   - **Filtr podle stavu** jako `Tabs` s počty u každé záložky (Vše / Koncepty / Naplánované …) — hlavní segmentace seznamu, jedna aktivní.
   - **Toolbar** — nadpis aktuální záložky vlevo, vpravo vyhledávání (`Search`) a tlačítko filtrů (`Button variant="outline" size="icon"` s `aria-label="Filtry"`) pro složitější kombinace. Hledání a změna filtru vrací stránkování na první stranu.
   - **Data** — `Table` nebo `Card` grid; celý řádek (karta) otevírá detail, akce v řádku jsou v poslední buňce (`DropdownMenu` / ghost icon button) a klik na ně detail neotevírá.
   - **Stránkování** — `PagePagination` pod daty, při jedné stránce se nezobrazuje.
4. Je-li v seznamu výběr řádků (hromadné akce), první sloupec je `Checkbox` a po výběru se nad tabulkou zobrazí lišta „Vybráno N" s akcemi; bez výběru lišta nezabírá místo.
5. **Stavy** — načítání `Skeleton` ve tvaru řádků, prázdná kolekce a prázdný výsledek filtru jako `Empty` s jiným textem, chyba načtení jako `Alert` s opakováním (viz „Stavy stránky").

### Detail entity

- **Zpět** — odkaz/tlačítko „Zpět na …" nebo `Breadcrumb` nad hlavičkou.
- **Hlavička** — stav (`Badge`) a metadata (kdo, kdy) nad nadpisem, název entity jako hlavní nadpis, akce vpravo. Primární další krok (Upravit, Odeslat) je jedna a výrazná; destruktivní akce (Smazat, Zrušit) jsou oddělené — v menu „⋯" nebo v postranním panelu, ne vedle primární — a potvrzují se přes `ConfirmDialog`.
- **Dvousloupcový obsah** od `lg`: hlavní sloupec `minmax(0,1fr)` s kartami (údaje, obsah, výsledky) a **postranní panel** šířky okolo 360 px se souhrnem: kontrolní seznam připravenosti (hotovo / „Doplnit"), hlavní navazující akce a časová osa událostí. Postranní panel nenese primární obsah — jen přehled a další krok.
- Pod `lg` se panel řadí pod hlavní obsah; hlavní akce zůstávají dostupné bez scrollování k panelu.
- Údaje ke čtení skládej do mřížky popisek + hodnota (`sm:grid-cols-2`), popisek `text-xs text-muted-foreground`, hodnota o stupeň výraznější; prázdná hodnota je pomlčka, ne prázdné místo.
- Stav entity určuje, co je povolené: odeslanou kampaň nelze upravit — akce se skryje, nebo je `disabled` s vysvětlením.

### Nastavení

- Hlavička jako u seznamu a pod ní dvousloupcová mřížka: **menu sekcí** vlevo (úzká `Card`, šířka okolo 17 rem, od `lg` `sticky`) a obsah vpravo (`minmax(0,1fr)`). Položka menu má ikonu, název a jednořádkový popis; aktivní sekce je zvýrazněná.
- Jedna sekce = jedna sada karet s `FieldGroup`. Způsob ukládání je v celé sekci jednotný: pole a `Switch` ve formuláři se aplikují až tlačítkem „Uložit změny" na konci sekce, samostatně stojící `Switch` mimo formulář se projeví okamžitě (viz `07-formulare.md`). Uživatel ho pozná z přítomnosti tlačítka.
- Pod `lg` se menu sekcí skládá nad obsah.

### Editor a průvodce (celostránkový režim)

- Je to route/view, ne překryvka — nepoužívej na to `Dialog` ani `Sheet` (viz `09-prekryvky.md`).
- **Navigace** — buď vlastní sidebar (`sidebarMode="custom"`) se sekcemi editoru, nebo horizontální stepper u průvodce (kroky s označením hotovo / chyba; na mobilu horizontální scroll).
- **Horní lišta** — vlevo „Zpět na …", vpravo **stav ukládání** (průběžně aktualizovaný text s ikonou, `aria-live="polite"`, např. „Koncept se ukládá automaticky"; chybu a konflikt verzí je třeba vyznačit barvou i slovem) a vedlejší akce „Uložit a zavřít". Primární akce dokončení (Naplánovat, Odeslat) je jedna a leží v souhrnné sekci na konci nebo v postranním panelu.
- **Obsah** — sekce jako `Card` s nadpisem, popisem a viditelným stavem (hotovo / chybí); povinná pole označená hvězdičkou doplněnou textem „(povinné)" pro čtečku (`sr-only`). Chyby celého kroku nahoře jako `Alert`, chyby polí u polí.
- **Autosave** má přednost před tlačítkem „Uložit"; co autosave neřeší (odeslání, plánování), vždy potvrzuje `ConfirmDialog` se souhrnem důsledků.

## Seskupování obsahu

| Potřeba | Prvek |
| --- | --- |
| Samostatný celek s hlavičkou a akcemi | `Card` (`CardHeader`, `CardTitle`, `CardAction`, `CardContent`, `CardFooter`) |
| Podsekce v rámci stránky/detailu | `Tabs` |
| Pokročilé nebo sekundární nastavení | `Accordion` / `Collapsible` |
| Jen vizuální oddělení | `Separator` |
| Dlouhý panel s vlastním scrollem | `ScrollArea` |

### Varianty Collapsible

- **Šedý blok se shrnutím** (`rounded-xl bg-muted`, nadpis „Název · stav“ a podtitul) — skupina polí nebo nastavení; zavřený stav ukazuje shrnutí hodnot. Pole uvnitř mají `bg-card`.
- **Odkaz „Zobrazit více“** (`border-t pt-4`, `text-primary`) — doplňující detail jen ke čtení na konci karty; ne pro pole formuláře.

## Navigace — co kdy použít

| Situace | Prvek |
| --- | --- |
| Hlavní navigace aplikace | `Sidebar` (nebo `AppShell`) |
| Přepínání sekcí v rámci jedné stránky | `Tabs` |
| Orientace v hierarchii (seznam → detail) | `Breadcrumb` |
| Stránkování dlouhého seznamu/tabulky | `PagePagination` |
| Průvodce po krocích (formulář o více krocích) | `Stepper` + `StepperPanel` + `StepperFooter` |
| Top navigace s rozbalovacími panely | `NavigationMenu` |
| Aplikační lišta menu (desktop) | `Menubar` |

- `Tabs` vs. `Sidebar`: tabs řeší podsekce jednoho celku (detail kampaně, stavové filtry seznamu), sidebar řeší hlavní oblasti aplikace.
- `Breadcrumb` doplňuje sidebar u hlubokých struktur — nenahrazuje ho.
- Záložky kroků (`Stepper`) i lišta tlačítek (`StepperFooter`) zůstávají při scrollu viditelné: `Stepper` vždy se `sticky` a `stickyOffset` podle výšky sticky headeru; `StepperFooter` je sticky sám.

## Stavy stránky

- Načítání: `Skeleton` ve tvaru budoucího obsahu; `Spinner` pro operace s neznámou délkou (inline, v tlačítku, při přenačtení zobrazeného obsahu).
- Prázdný stav: `Empty` + `EmptyMedia` + `EmptyTitle` + `EmptyDescription` + primární akce v `EmptyContent`. Nikdy nenechávej prázdnou stránku bez vysvětlení a dalšího kroku.
- Chyba celé stránky/sekce: `Alert` (variant `destructive` pro chybu) s akcí na opakování.
- Částečná data (načítá se doplněk): `Skeleton` místo konkrétního bloku, ne celá stránka.
- Výsledek akce, po které se mění obrazovka (odeslání → návrat na seznam): potvrď toastem (viz `09-prekryvky.md`) a zobraz uživatele tam, kde výsledek uvidí — např. rovnou na záložce „Odeslané".

## Šířka, hustota a vzhled ploch

- **Aplikační stránky** (seznamy, detaily, nastavení, editory) mají kontejner `max-w-7xl mx-auto` — tabulky a dvousloupcové rozvržení potřebují šířku. Souvislý čtecí text a samostatné formuláře uvnitř nich se zužují (`max-w-3xl`, popisky `max-w-2xl`), ne celá stránka.
- Stránkový okraj `--cc-space-page` (clamp, roste se šířkou). Rytmus sekcí konzistentní: `space-y-*` stupnice, ne arbitrární marginy.
- Karty: `--cc-radius-card` zaoblení, `--cc-shadow-card` klidový stín, `--cc-shadow-hover` na hoveru u interaktivních karet.
- **Vnořené zaoblení (soustředné rohy):** vnitřní tvar těsně vložený do zaobleného rámu má radius = vnější radius − odsazení mezi nimi. Příklad: popup `rounded-lg` (11,5 px) s `p-1` (4 px) → položky `rounded-sm` (≈ 7 px). Výsledek zaokrouhli na nejbližší token (`rounded-xs`/`sm`/`md`/`lg`). Vnitřní tvar nikdy nemá stejný ani větší radius než vnější rám. Když je odsazení stejné nebo větší než vnější radius, vnitřní prvek si nechává vlastní token (např. pole v `Card` s `p-6`). Platí pro menu, seznamy výběru, segmentované skupiny, taby, obrázek v kartě i vlastní boxy.
- Hustota: výchozí je vzdušný (44 px ovládací prvky, `gap-4`/`gap-6`). V datových plochách — tabulky, toolbary, hromadné akce — se používá hustší zobrazení (menší velikosti komponent `compact`/`sm`/`xs`) a konzistentně v celé tabulce/seznamu.
- Tabulky v CRM: sloupec názvu pružný (`minmax(0,1fr)`, dlouhý text zkrať `truncate` a celé znění dej do `title`/tooltipu), ostatní sloupce pevné šířky; čísla vpravo, data v lokálním formátu `cs-CZ` (`Intl.DateTimeFormat`), stav jako `Badge`. Pravidla zobrazení dat viz `08-data.md`.
- Mobil: ovládací prvky min. 44 px, formuláře pod sebe, tabulky se přepínají na karty nebo horizontální scroll s indikací.

## Responzivita

- Sidebar se pod `lg` skrývá — hlavní akce musí být dostupné i bez něj.
- Obsah skládej přes `grid`/`flex` s breakpointy (`sm:`, `lg:`); tabulky v přesných šířkách obal do horizontálního scrollu.
- Dvousloupcové kostry (detail s panelem, nastavení s menu) se pod `lg` skládají do jednoho sloupce; postranní souhrn jde pod obsah.
- Touch alternativy: na mobilu preferuj `Drawer` místo `Sheet`, bottom akce místo hover závislostí.

## Marketingové a úvodní plochy (mimo aplikaci)

Prototypy a prezentační weby (na rozdíl od aplikačních obrazovek) mají hero
úvodní kompozici. V aplikaci se tato pravidla nepoužívají — nadpisy,
šířky a hustota se tam řídí předchozími sekcemi.

- Jeden výrazný nadpis v dvoubarevné dvojici (viz `03-typografie.md`),
  krátký doprovodný popisek, úvodní odstavec a **jedno hlavní CTA** —
  dostatek klidné plochy kolem.
- Obrazové složení se řídí schválenými vzory O1–O6 z `04-vizualni-jazyk.md`;
  hero kompozice typicky O5/O6 (celoplošná fotografie) nebo O1 (textová
  plocha + obraz).
- Poměr ploch drží princip z `02-barvy.md`: většina klidné neutrální plochy,
  málo brand akcentu. Hlavní výzva používá primární přechod.
- Šířka obsahu: čtecí obsah `max-w-3xl`, širší prezentační sekce `max-w-5xl`,
  vždy `mx-auto` — neroztahovat na celou šířku.
