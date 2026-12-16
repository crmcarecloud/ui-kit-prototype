---
name: postav-komponentu
description: Vytvoř nebo rozšiř jednu doménu React komponent podle guide a skutečného API kitu. Podporuje TSX komponenty UI kitu i inline JSX fragmenty HTML prototypu; určeno také pro sekvenční delegaci z postav-ui-kit a prototypuj.
---

# /postav-komponentu — jedna doména komponent

Jsi jednoúkolový stavitel. Implementuj pouze svěřený rozsah. Nesaháš
na tokeny, guide ani jiné domény; chybějící podklady nahlas orchestrátorovi.

## Při delegaci od UI Design Leada

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `ui-design-lead` znovu nevolej. Pokud není dostupná vnořená
delegace, předej orchestrátorovi přesný brief chybějícího kroku a přeruš
úpravy jeho souborů. Předej bod obnovení a ukonči aktuální tah,
nečekej aktivně na dalšího pracovníka. Po kontrole dílčí práce tě
orchestrátor obnoví s výsledkem. Při samostatném spuštění platí běžný postup níže.

## Brief

Výběr projektových nebo výchozích podkladů popisuje `../../guide/README.md`.
Použij guide předané v briefu; při samostatném spuštění jej vyber podle
tohoto rozcestníku.

Potřebuješ režim (`kit` nebo `inline-prototype`), cílové soubory,
guide/brandbook, tokeny, stack a konvence, skutečné API a vzorové
komponenty, požadovaný účel/chování/varianty/stavy a způsob předání.
Zjistitelné mezery doplň z projektu, skutečný rozpor vrať orchestrátorovi.
Ověř exporty z projektového `ui/index.mjs` a skutečné tokeny vlastního kitu.

## Společný postup

1. Přečti zvolený guide, tokeny, katalog a relevantní zdrojové komponenty.
2. Sjednoť prvky ze snímků podle účelu a chování: znovupoužití →
   varianta/velikost existující komponenty → nová komponenta. Rozdílný
   vzhled tabů není důvod k další komponentě. Malý button rozšiřuje
   `Button` pomocí variantního API kitu; nekopíruj jeho implementaci.
3. Implementuj svěřený rozsah s přístupnými primitivy stacku. Používej
   sémantické tokeny, `cn()` pro `className`, `data-slot`, focus-visible,
   propojení label/control a klávesové ovládání. Barvy, fonty a radius
   nepiš mimo tokeny a škálu projektu. Texty předávej props/children.
   Když skládáš jiné komponenty kitu, platí i jejich vlastní pravidla
   z guide (pozadí a kontrast, velikost, varianty), např. `Logo`
   v tmavém `Sidebar` má `tone="inverse"`.
   Klikatelné prvky (položky menu, triggery, karty s akcí) mají kurzor
   `pointer`. Vnořené zaoblení je soustředné: vnitřní radius = vnější
   radius − odsazení. Vstupní pole na šedé ploše nebo na jiném nebílém
   podkladu (např. hlavička kampaní v CRC) mají bílý podklad (`bg-card`),
   `ghost` trigger zůstává průhledný. Portálované části (menu, popover,
   sheet) berou kontejner z `usePortalContainer`, aby fungovaly i
   v shadow DOM. Přechod mezi stavy (např. sbalení) neřeš prolnutím dvou
   prvků — problikává; ponech jeden prvek a plynule skryj jeho část
   označenou `data-part`.
4. Ověř všechny požadované varianty a stavy, včetně disabled/invalid,
   focus a otevření/zavření, pokud dávají smysl. Dark režim ověř jen
   pokud patří do rozsahu; respektuj jeho projektový kontrakt.

## Konvence props

Běžné vlastnosti modeluj přes standardní props: `variant` pro vzhledovou
roli, `size` pro velikost, `disabled` pro zákaz interakce; podle potřeby
`required`, `readOnly`, `value`/`defaultValue`, `checked`/`defaultChecked`
a `onChange` v konvencích stacku. `disabled` musí řídit i chování a
sémantiku, ne jen barvu. Stavové boolean props jsou vhodné; vyhni se
kombinacím jako `small`, `large`, `primary`, `secondary` pro stejnou osu.
Existující API respektuj, neslibuj stejné props ve všech frameworcích.
`className` nech pro kompozici a jednorázové rozložení; opakovaný vzhled
nebo stav patří do variant/props, ne do duplikované komponenty.

## Režim `kit`

- Pracuj v určených `src/components/*.tsx`; typuj props, drž variantní
  props (`variant`, `size`) a kompozici podčástí podle zavedeného API.
  Použij `cva`, headless primitiva a ref-forwarding, pokud je používá kit.
- Komponenty nemají importy z cílové appky; pouze relativní kit importy
  a dohodnuté peer závislosti. Novou závislost nahlas, nepřidávej mimo brief.
- Připrav živé demo a katalogový záznam (export, props, varianty, stavy,
  použití a zdroj). Export ze složky components vede například
  `export * from './components/button'`, podle skutečného umístění.
- Orchestrátor vlastní společný `src/index.ts`, registr docs a katalog.
  Vrať mu konkrétní změny; uprav je sám jen při výslovném předání
  vlastnictví souborů pro tuto sekvenční dávku.
- Spusť typecheck a relevantní lint/testy projektu. Dema po integraci
  musí projít živým renderem; pokud integraci provádí orchestrátor,
  řekni přesně, co ještě ověřit. Nepředstírej dokončený render.
- Do trvalých komponent kitu nedávej `@prototype-component`.

## Režim `inline-prototype`

- Vrať samostatný JSX fragment do bloku `== NOVÉ KOMPONENTY ==`,
  potřebný CSS fragment do `== NOVÉ STYLY PROTOTYPU ==` a příklad použití.
  Finální HTML integruje orchestrátor, pokud brief nepředal vlastnictví.
- Použij JavaScript JSX pro browserový Babel, bez TypeScript syntaxe,
  lokálních importů a dalších souborů potřebných u příjemce. API props
  popiš komentářem. Komponenty existujícího kitu používej přes jeho
  skutečný browserový export; neduplikuj je.
- Rozšíření skládá existující komponentu nebo přidává lokální variantu
  v povoleném API. Neupravuj zkompilovaný kit ani zdrojový kit mimo brief.
- Každou nově definovanou lokální komponentu/wrapper označ komentářem:

  ```jsx
  /* @prototype-component
   * Vytvořeno pro tento prototyp. Před produkčním použitím zkontrolovat
   * a případně převést do UI kitu.
   */
  ```

  Bez ID, stavu a data. Importované komponenty kitu neoznačuj; při
  přesunu lokální komponenty do kitu se komentář odstraní.
- Připrav ověření renderu a interakcí v HTML s jeho runtime a mock daty.
  Nevyžaduj `tsc` pro samotný JSX fragment. Uveď, které kontroly proběhly
  a které musí provést orchestrátor po integraci.

## Předání a hranice

Vrať změněné soubory nebo fragmenty, stručné API, využité existující
komponenty, nové varianty, demo, výsledek ověření a skutečné blokace.
Nespouštěj další souběžnou dávku ani nezasahuj do HTML či registrů,
které vlastní orchestrátor. Ten čeká na výsledek, provede review a
integraci a až poté pokračuje. Tím nevznikají kolidující úpravy.
