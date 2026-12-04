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

## Napojení skutečného kitu

1. `src/sample-kit.tsx` je výslovně ukázkový Button/Input, nikoli CareCloud kit. V `src/kit-adapter.ts` nahraďte exporty importy skutečného balíčku a přidejte jeho skutečnou závislost/alias. Sample soubor a označené sample CSS poté odstraňte. Nepřenášejte ukázkové komponenty do produkčního kitu.
2. Nahraďte `src/theme.css` importem tématu kitu. Mapujte dokumentační sémantické proměnné na skutečné tokeny, nevytvářejte druhou paletu. Tailwind musí skenovat i zdroje kitu (`@source` pokud jsou mimo kořen docs). Lokální kit musí sdílet React přes `resolve.dedupe`.
3. `component-catalog.json` je jediný zdroj metadat pro navigaci, API tabulky, ovládací prvky, výchozí hodnoty a seznam tokenů. Napojte kanonický katalog cílového kitu; nekopírujte jej do další ručně udržované evidence. `default: null` znamená bez výchozí hodnoty, `initial` je pouze demo hodnota. Nastavte `sample: false` až po skutečné integraci a `importPath` na platný import cílového kitu.
4. Registry v `src/registry.tsx` obsahuje pouze renderery mapované přes `demo` a generování odpovídajícího kódu. Rozšiřte je podle API kitu, nevymýšlejte props. Pro složené prvky použijte vlastní demo a zdroj přes `?raw`. Přidání katalogového záznamu automaticky přidá navigaci, hledání a API; přidání rendereru dokončí živé demo.
5. `guide/*.md` nahraďte skutečnými projektovými guide nebo upravte glob na jejich kanonické umístění. Vite načítá Markdown při buildu; HTML se nevyhodnocuje. Základní renderer podporuje nadpisy, seznamy, odstavce a code fences. Pro existující bohatší guide ponechte projektový Markdown renderer.
6. Přizpůsobte přepínání skinů selektorům a tématům kitu. Sample barvy na stránce Skinování jsou pouze dočasný experiment, nikoli změna zdrojových tokenů.

## Kontrola

Otevřete katalog a Button. Změňte variant, size a disabled; v záložce Kód musí být stejné hodnoty jako v náhledu. Ověřte Input a jeho invalid popis, hledání, přímý hash odkaz a historii, mobilní menu, světlý/tmavý režim a Tokeny. Hřiště ukazuje stejný renderer i kód. API se čte ze stejného JSON jako controls. Kopírování oznámí i nedostupnou schránku.

Stable smoke selectors: `data-testid="search"`, `theme-toggle`, `live-demo`, `prop-variant`, `prop-size`, `prop-disabled`, `prop-children`, `accent-select`, `token-primary`, `tab-Kód`, `tab-API`. Na Hřišti existuje více dem; selektory omezte na příslušnou sekci. Trasy: `#/komponenty`, `#/komponenty/button`, `#/komponenty/input`, `#/tokeny`, `#/skinovani`, `#/hriste`.

## Izolace dokumentace a nepředané props

Styly chrome používají explicitní `docs-*` třídy přímo na ovládacích prvcích.
Nevkládejte globální elementové selektory ani Tailwind preflight; zasáhly by
ukázky a portály cílového kitu. Demo wrapper styluje pouze rámeček, ne jeho
potomky. Globální body řeší jen plátno a zděděnou typografii.

`default: null` bez `initial` znamená nepředanou prop. Controls ji zobrazí
jako nepředanou; zapnutí „Předat …“ vytvoří explicitní hodnotu a vypnutí
ji odebere z náhledu i kódu. Prázdný řetězec a `false` jsou platné explicitní
hodnoty. `npm test` ověřuje rozdíl na skutečném SSR náhledu, kódu a controls,
a kontroluje hranici scoped CSS včetně vyloučení preflightu.
