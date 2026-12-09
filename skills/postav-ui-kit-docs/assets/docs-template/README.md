# Spustitelná kostra UI kit docs

React + TypeScript + Vite + Tailwind CSS 4. Pro nové docs; existující dokumentaci rozšiřujte v jejím stacku a nepřepisujte touto kostrou. Vyžaduje Node.js 22.12+.

```bash
npm install
npm run test
npm run typecheck
npm run build
npm run dev
# náhled sestavené verze:
npm run preview
```

Jde o dokumentační aplikaci se serverem; jednosouborové HTML prototypy vytváří samostatný skill. Kostra nevyžaduje přístup k původnímu monorepu ani jiné lokální cestě. Závislosti jsou připnuté; po první instalaci zachovejte lockfile cílového projektu.

## Struktura

```text
component-catalog.json        jediný zdroj metadat komponent a tokenů
guide/*.md                    guide načítaný při buildu (zde jen ukázkový)
src/App.tsx                   shell, navigace, hledání a hash routing
src/kit-adapter.ts            jediné místo napojení cílového kitu
src/sample-kit.tsx            ukázkový Button/Input — při integraci odstranit
src/lib/registry.tsx          typy katalogu, renderery dem a generování kódu
src/lib/props.ts              společné props s trvalými kotvami
src/lib/component-props.ts    řádky props tabulek odvozené z katalogu
src/components/               DemoCard, Controls, PropsTable, CodeBlock, Markdown
src/pages/                    Home, Components, ComponentDetail, Props, Tokens,
                              Guide, Skinning, Playground
src/styles/globals.css        styly rozhraní docs (třídy docs-*)
src/styles/theme.css          ukázkové téma — nahradit tématem kitu
scripts/check-contracts.mjs   npm test
```

## Napojení skutečného kitu

1. `src/sample-kit.tsx` je výslovně ukázkový Button/Input, nikoli CareCloud kit. V `src/kit-adapter.ts` nahraďte exporty importy skutečného balíčku a přidejte jeho skutečnou závislost/alias. Sample soubor a označené sample CSS poté odstraňte. Nepřenášejte ukázkové komponenty do produkčního kitu.
2. Nahraďte `src/styles/theme.css` importem tématu kitu. Mapujte dokumentační sémantické proměnné na skutečné tokeny, nevytvářejte druhou paletu. Tailwind musí skenovat i zdroje kitu (`@source` pokud jsou mimo kořen docs). Lokální kit musí sdílet React přes `resolve.dedupe`.
3. `component-catalog.json` je jediný zdroj metadat pro navigaci, props tabulky, ovládací prvky, výchozí hodnoty a seznam tokenů. Napojte kanonický katalog cílového kitu; nekopírujte jej do další ručně udržované evidence. `default: null` znamená bez výchozí hodnoty, `initial` je pouze demo hodnota. Nastavte `sample: false` až po skutečné integraci a `importPath` na platný import cílového kitu.
4. Registry v `src/lib/registry.tsx` obsahuje pouze renderery mapované přes `demo` a generování odpovídajícího kódu. Rozšiřte je podle API kitu, nevymýšlejte props. Pro složené prvky použijte vlastní demo a zdroj přes `?raw`. Přidání katalogového záznamu automaticky přidá navigaci, hledání a props tabulku; přidání rendereru dokončí živé demo.
5. `guide/ukazkovy-guide.md` nahraďte skutečnými projektovými guide nebo upravte glob v `src/pages/Guide.tsx` na jejich kanonické umístění. Vite načítá Markdown při buildu; HTML se nevyhodnocuje. Základní renderer podporuje nadpisy, seznamy, odstavce a code fences. Pro existující bohatší guide ponechte projektový Markdown renderer.
6. Přizpůsobte přepínání skinů selektorům a tématům kitu. Sample barvy na stránce Skinování jsou pouze dočasný experiment, nikoli změna zdrojových tokenů.

## Props tabulky a společné props

Každá komponenta má na záložce **Props** tabulku: název, typ nebo hodnoty číselníku, výchozí hodnotu, povinnost (`*`) a popis.

- Vlastní props komponenty jsou v `component-catalog.json` v poli `props`.
- Props sdílené napříč komponentami (`className`, předávané HTML props, kontrolovaná hodnota…) jsou popsané jednou v `src/lib/props.ts`. Komponenta je přebírá přes pole `sharedProps` v katalogu, kde uvede jejich `id`.
- Vlastní prop se stejným názvem jako společná (`variant`, `size`, `disabled`, `children`) dostane odkaz automaticky. Konkrétní hodnoty číselníku zůstávají v tabulce komponenty.
- Název společné prop odkazuje na trvalou kotvu `#/props/<id>` na stránce Společné props. Ta u každé položky uvádí i komponenty, které ji používají.
- `src/lib/component-props.ts` řádky jen odvozuje; ručně se needituje. Pro podčásti složených komponent vyplňte u řádku `component` — tabulka pak zobrazí sloupec Komponenta.

Při napojení kitu doplňte do `props.ts` jen to, co jeho API skutečně má, například `render`, předávané props primitiv, `checked`/`open`/`pressed`, `orientation` nebo positioning překryvek (`side`, `align`, offsety). `npm test` hlídá, že každá komponenta má tabulku a každý odkaz míří na existující společnou prop.

## Kontrola

Otevřete katalog a Button. Změňte variant, size a disabled; v záložce Kód musí být stejné hodnoty jako v náhledu. V záložce Props klikněte na `className` — otevře se stránka Společné props na příslušné kotvě. Ověřte Input a jeho invalid popis, hledání, přímý hash odkaz a historii, mobilní menu, světlý/tmavý režim a Tokeny. Hřiště ukazuje stejný renderer i kód. Props tabulka se čte ze stejného JSON jako controls. Kopírování oznámí i nedostupnou schránku.

Stable smoke selectors: `data-testid="search"`, `search-results`, `theme-toggle`, `live-demo`, `prop-variant`, `prop-size`, `prop-disabled`, `prop-children`, `accent-select`, `token-primary`, `tab-Kód`, `tab-Props`, `props-table`, `shared-link-className`, `shared-prop-className`. Na Hřišti existuje více dem; selektory omezte na příslušnou sekci. Trasy: `#/komponenty`, `#/komponenty/button`, `#/komponenty/input`, `#/props`, `#/props/className`, `#/tokeny`, `#/skinovani`, `#/hriste`.

## Izolace dokumentace a nepředané props

Styly chrome používají explicitní `docs-*` třídy přímo na ovládacích prvcích.
Nevkládejte globální elementové selektory ani Tailwind preflight; zasáhly by
ukázky a portály cílového kitu. Demo wrapper styluje pouze rámeček, ne jeho
potomky. Globální body řeší jen plátno a zděděnou typografii.

`default: null` bez `initial` znamená nepředanou prop. Controls ji zobrazí
jako nepředanou; zapnutí „Předat …“ vytvoří explicitní hodnotu a vypnutí
ji odebere z náhledu i kódu. Prázdný řetězec a `false` jsou platné explicitní
hodnoty. `npm test` ověřuje rozdíl na skutečném SSR náhledu, kódu a controls,
kontroluje hranici scoped CSS včetně vyloučení preflightu a úplnost props tabulek.
