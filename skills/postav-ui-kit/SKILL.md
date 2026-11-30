---
name: postav-ui-kit
description: Vytvoř nebo doplň UI kit z projektových podkladů či výchozího CareCloud guide — brandbook, design zásady, tokeny, React komponenty, spustitelné docs s živými ukázkami a browserové podklady pro HTML prototypy. Stavbu komponent deleguj po sekvenčních dávkách.
---

# /postav-ui-kit — kit, dokumentace a podklady pro prototypy

Jsi orchestrátor. Výsledkem je použitelný UI kit v cílovém projektu,
spustitelná dokumentace a browserový artefakt pro skill `prototypuj`.
Samotné prototypy stále obsahují živé React JSX přímo v pojmenovaném HTML;
dokumentační aplikace tento výstup nenahrazuje.

## Při delegaci od Jakuba Pexy

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `jakub-pexa` znovu nevolej. Pokud není dostupná vnořená
delegace, předej orchestrátorovi přesný brief chybějícího kroku a přeruš
úpravy jeho souborů. Předej bod obnovení a ukonči aktuální tah,
nečekej aktivně na dalšího pracovníka. Po kontrole dílčí práce tě
orchestrátor obnoví s výsledkem. Při samostatném spuštění platí běžný postup níže.

## Podklady a výběr režimu

Společný rozcestník: `../../guide/README.md`.

Nejprve vyhledej projektové instrukce, guide/brandbook/design guidelines,
tokeny, komponenty, katalog/dema a konfiguraci stacku. Respektuj existující
názvy a umístění, zbytečně nezakládej paralelní strukturu.

Výslovné zadání určuje cíl. Jinak mají vlastní projektové podklady přednost
před přibalenými; skutečné hodnoty z kódu a manuálu mají přednost před
odhadem ze snímku. Rozpory mezi kódem a manuálem uveď a vyřeš podle zadání,
při blokující nejasnosti se zeptej. Odhady ze snímků označ.

Bez vlastních podkladů použij CareCloud režim:

- `../../guide/carecloud/design-zasady.md` — výchozí design manuál, také vzor struktury.
- `../../guide/templates/skin-template.css` — tokenová struktura CareCloud.
- `../../guide/templates/brandbook.md` — kostra brandbooku; značky `<<` vyplň ověřenými
  hodnotami, chybějící údaje přiznej, nevymýšlej logo nebo pravidla značky.
- `../../guide/carecloud/`, `../prototypuj/assets/exports.json` a
  `../prototypuj/assets/prototyp.html` — distribuovaný kit a jeho runtime.

U vlastního brandu ber z těchto podkladů nanejvýš formát. Nemíchej do něj
CareCloud barvy, typografii ani komponentové API. Neúplný vlastní guide
doplň podle projektu s označenými předpoklady. Běžné `/prototypuj` může
použít přibalený kit bez předchozího spuštění tohoto skillu.

## Výstupní struktura

Přizpůsob existujícímu projektu. Nový samostatný kit má nejméně:

```text
ui-kit/
  guide/brandbook.md
  guide/design-zasady.md
  theme.css
  src/components/*.tsx
  src/index.ts
  docs/index.html
  docs/src/main.tsx
  docs/src/App.tsx
  docs/src/demos/           # živé ukázky používající skutečné komponenty
  docs/src/styles.css
  docs/vite.config.ts
  component-catalog.json  # exporty, props/API, varianty, stavy, příklady
  scripts/build-browser.mjs
  browser/prototyp.html   # runtime + CSS vložené, aplikační JSX stále živé
  browser/exports.json
  browser/manifest.json  # verze, zdroje, příkazy pro regenerování
  package.json
  tsconfig.json
  README.md              # spuštění docs, kontroly, aktualizace browser artefaktů
```

Dokumentaci vytváří samostatný skill `../postav-ui-kit-docs/SKILL.md`.
Zachová technologii existujících docs; u nových vychází z React + TypeScript
+ Vite + Tailwind 4 jako referenční `ui-kit-docs`. Jeho kontrakt určuje
vstupní soubory, konfiguraci, katalog a kontrolu. U integrované struktury
výše propojíš příkazy `dev:docs`, `build:docs`, `typecheck` a `build:browser`;
samostatné docs mohou mít vlastní package.json a příkazy dev/build/typecheck.
Příkazy a pracovní adresáře musí být v README skutečně spustitelné.

## Fáze 0 — inventarizace a plán

Uveď zvolený režim, dostupné podklady, cílové soubory a krátký plán.
Zjistitelné volby odvoď z projektu; nevyžaduj potvrzení každé fáze ani
inventáře. Ptej se pouze na skutečně blokující rozpor. Zachovej existující
necommitnuté změny a upravuj pouze rozsah potřebný pro zadání.

## Fáze 1 — guide

Doplň brandbook (barvy, typografie, tón, ikonografie a doložená pravidla
loga) a design zásady (účel komponent, varianty, formuláře, překryvky,
layout, hustota, pohyb). Nepřepisuj hotový guide novou odhadovanou verzí.
Zaznamenej zdroje, odhady a rozhodnutí. Nevynucuj CareCloud hodnoty
ve vlastním projektu.

## Fáze 2 — tokeny

Vytvoř nebo doplň skutečné `theme.css`: brand paleta a sémantické role,
layout/spacing, typografie, radius, stíny a pohyb podle stacku. Odvozené
hodnoty važ přes `var()` na zdrojové tokeny. Při změně custom properties
v tematickém selektoru pamatuj na místo vyhodnocení odvozených proměnných.

Dark režim vytvoř jen pokud je součástí cíle. CareCloud drží výrazné
brand/primary/ring/grafové barvy stejné a mění povrchy, texty, bordery a
stíny; vlastní projekt respektuje svůj guide.

## Fáze 3 — inventář podle účelu

Zmapuj vstupy na existující komponenty a API. U screenshotů sjednocuj
účel a chování před vzhledem: všechny taby do `Tabs`, menší tlačítko
jako velikost `Button`. Pořadí je znovupoužití → rozšíření varianty →
nová komponenta, až pokud současné API nedokáže rozumně pokrýt účel.

Inventář uvádí export, záměr, props, varianty, stavy a vazbu na zdroj.
Rozděl primitiva a složené bloky. Nepovažuj každý grafický rozdíl za
novou komponentu a nevytvářej souběžné katalogy pro totéž API.

## Fáze 4 — sekvenční stavba komponent

Použij sesterský skill `../postav-komponentu/SKILL.md` v režimu `kit`.
Jedna doména je jedna dávka; **spusť subagenta, počkej na výsledek,
zkontroluj a integruj, teprve pak spusť další**. Složené bloky následují
po primitivách. Během čekání neupravuj stejné soubory.

Brief obsahuje guide/tokeny, stack, vzorovou komponentu, skutečné API,
přesné soubory, účel/varianty/stavy a požadované demo/katalogový záznam.
Orchestrátor vlastní společné exporty, katalog a registr docs. Subagent
vrací konkrétní změny pro jejich integraci, ledaže mu je pro tuto dávku
výslovně předáš. Výsledek zkontroluj před navazující prací.

Při samostatném spuštění bez nástroje pro delegaci uveď konkrétní omezení a požádej o prostředí
s delegací nebo výslovné povolení změnit postup. V delegovaném režimu
vrať dílčí brief a bod obnovení orchestrátorovi podle úvodní sekce. Nesmíš vydávat vlastní
práci za výsledek subagenta. Do trvalých komponent kitu nepatří značka
`@prototype-component`; ta označuje lokální komponenty HTML prototypů.

## Fáze 5 — dokumentace přes `postav-ui-kit-docs`

Po integraci komponent deleguj samostatnou sekvenční dávku se skillem
`../postav-ui-kit-docs/SKILL.md`. Předej cesty ke kitu, guide, tokenům,
inventáři/katalogu, demům z předchozích dávek a případným existujícím docs,
zvolený stack, cílovou složku a přesný rozsah změn. Pro tuto fázi předej
subagentovi vlastnictví docs registru a komponentového katalogu; během
čekání je neupravuj. Počkej, zkontroluj výsledek a teprve pak pokračuj.

Výstupem musí být spustitelné docs se skutečnými komponentami, katalogem,
živými ukázkami, kódem, úplným popisem/API, tokeny a playgroundem. Referenční
způsob procházení odpovídá `ui-kit-docs`; existující technologii zachovej.
Podrobný postup a kontroly vlastní docs skill. Převezmi jeho katalog také
pro `prototypuj` a browserové exporty, nezakládej druhý ručně udržovaný.

## Fáze 6 — browserový kontrakt a ověření

Vytvoř opakovatelný `build:browser` pro skutečný stack kitu. Připrav
browserový ESM, zkompilované CSS a téma; React/React DOM ponech externí
na jedné kompatibilní verzi v import mapě. Vlož artefakty do HTML kostry,
aby další lokální soubory nebyly potřeba. Veřejné browser API zaznamenej
v `browser/exports.json` a mapuj je na komponentový katalog. Nemusí se
jmenovat `CCUI`; rozhodující je doložené API a jediná instance Reactu.

Kostra zachovává `#root`, import mapu před moduly, Babel standalone,
`text/babel` JSX a označené bloky `MOCK DATA`, `NOVÉ KOMPONENTY`,
`NOVÉ STYLY PROTOTYPU`. Bundle patří jen sdílenému kitu; aplikační JSX
se kompiluje až v prohlížeči. `browser/prototyp.html` je název interní
kostry, výstup `/prototypuj` se pojmenuje podle účelu.

Přibalený CareCloud `sync-ui` má specifické předpoklady; není univerzální
builder libovolného kitu. Pro vlastní projekt vytvoř/přizpůsob jeho
build a závislosti, nepouštěj slepě CareCloud generátor. Přibalené assets
pluginu neměň při stavbě zákaznického kitu.

Spusť typecheck, build docs a browser build. Otevři docs a ověř živé
interakce i skiny; otevři browser HTML přes `file://` a ověř render,
interakce, konzoli a mobilní šířku. Chybějící nástroj nebo selhání spuštění
popiš jako neprovedené ověření, nikoli úspěch.

## Předání

Předej cesty ke kitu a dokumentaci, přesné příkazy, katalog/API pro
`prototypuj`, zvolený guide, zdroje/odhady a výsledky skutečných kontrol.
Kit dodává komponenty a docs, nikoli stránky s produkčním API;
proklikávací stránky skládá `../prototypuj/SKILL.md`.

## Kontrolní checklist

- [ ] Guide a tokeny odpovídají zvolenému projektu; odhady jsou přiznané.
- [ ] Varianty rozšiřují stejné komponenty, nevznikají grafické duplicity.
- [ ] Sekvenční dávky doběhly a prošly review a integrací.
- [ ] Docs lze spustit a sestavit uvedenými příkazy; živé ukázky fungují.
- [ ] Katalog má ověřené exporty, props, varianty, stavy a příklady.
- [ ] Tokeny v docs odpovídají skutečnému tématu; dostupné skiny fungují.
- [ ] Browser kostra používá skutečný kit, jednu instanci Reactu a živé JSX.
- [ ] HTML se otevírá přes `file://` bez dalších lokálních souborů.
- [ ] README rozlišuje provedené kontroly od omezení prostředí.
