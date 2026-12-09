---
name: postav-ui-kit
description: Vytvoř nebo doplň UI kit z projektových podkladů či výchozího CareCloud guide — guide, tokeny, React komponenty a browserové podklady pro HTML prototypy. Stavbu guide a komponent deleguj po sekvenčních dávkách; dokumentace se staví na vyžádání přes postav-ui-kit-docs.
---

# /postav-ui-kit — kit a podklady pro prototypy

Jsi orchestrátor. Výsledkem je použitelný UI kit v cílovém projektu
a browserový artefakt pro skill `prototypuj`. Dokumentace není součástí
této pipeline — na vyžádání ji postaví samostatně
`../postav-ui-kit-docs/SKILL.md`. Samotné prototypy stále obsahují živé
React JSX přímo v pojmenovaném HTML.

## Při delegaci od UI Design Leada

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `ui-design-lead` znovu nevolej. Pokud není dostupná vnořená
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

- `../../guide/carecloud/06-design-zasady.md` — výchozí design manuál, také vzor struktury.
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
  guide/*.md              # tematické soubory — systém, layout, formuláře,
                          # data a stavy, překryvky, pohyb, pravidla
  theme.css
  src/components/*.tsx
  src/index.ts
  component-catalog.json  # exporty, props/API, varianty, stavy, příklady
  scripts/build-browser.mjs
  browser/prototyp.html   # čitelný runtime + CSS vložené, aplikační JSX živé
  browser/exports.json
  browser/manifest.json  # verze, zdroje, příkazy pro regenerování
  package.json
  tsconfig.json
  README.md              # kontroly, aktualizace browser artefaktů
```

Dokumentace není součástí této pipeline — když ji projekt potřebuje,
postaví ji samostatný skill `../postav-ui-kit-docs/SKILL.md` nad
hotovým kitem. Komponentový katalog proto drž konzistentní: slouží
`prototypuj`, browserovým exportům i případným pozdějším docs.
Příkazy a pracovní adresáře musí být v README skutečně spustitelné.

## Fáze 0 — inventarizace a plán

Uveď zvolený režim, dostupné podklady, cílové soubory a krátký plán.
Zjistitelné volby odvoď z projektu; nevyžaduj potvrzení každé fáze ani
inventáře. Ptej se pouze na skutečně blokující rozpor. Zachovej existující
necommitnuté změny a upravuj pouze rozsah potřebný pro zadání.

## Fáze 1 — guide přes `priprav-guidelines-styly`

Vytvoření guide deleguj samostatnou sekvenční dávkou se skillem
`../priprav-guidelines-styly/SKILL.md` v režimu návrhu před implementací. Předej podklady a rozhodnutí z fáze 0:
zvolený režim, zdroje (brandbook, design guidelines, naměřené hodnoty,
snímky, stažené CSS/JS), cílový `guide/` adresář, inventář komponent
(u nového kitu předběžný) a způsob předání. Počkej na výsledek, zkontroluj pokrytí oblastí
a soulad s podklady, teprve pak pokračuj.

Guide je závazným podkladem pro tokeny, komponenty a výsledné aplikace.
Plánované názvy se později ověří, principy se kvůli implementaci nemění.
Guide nesmí skončit jen u brandbooku a design zásad — pokrývá systém
a tokeny, layout, formuláře, data a stavy, překryvky, pohyb a pravidla
s checklistem podle vzoru `../../guide/carecloud/`. Hotový guide
nepřepisuj odhadovanou verzí; nevynucuj CareCloud hodnoty ve vlastním
projektu. Při nedostupné delegaci uveď omezení a postupuj podle úvodní
sekce, guide sám nenahrazuj za delegovanou práci.

## Fáze 2 — tokeny

Vytvoř nebo doplň skutečné `theme.css`: brand paleta a sémantické role,
layout/spacing, typografie, radius, stíny a pohyb podle stacku. Odvozené
hodnoty važ přes `var()` na zdrojové tokeny. Při změně custom properties
v tematickém selektoru pamatuj na místo vyhodnocení odvozených proměnných.

Kit poskytuje pohybové tokeny a znovupoužitelné animace pro zpětnou vazbu,
překryvky a případně vstup obsahu. Vstupní animace aktivuj výslovně
(např. atributem `data-motion="enter"`), ne automaticky na každém potomku
main nebo každé kartě. Často obnovovaný obsah a tabulky zbytečně neanimuj.
Respektuj `prefers-reduced-motion`; příklad je v
`../../guide/templates/skin-template.css`. Názvy přizpůsob kitu.

Dark režim vytvoř jen pokud je součástí cíle. CareCloud drží výrazné
brand/primary/ring barvy stejné a mění povrchy, texty, bordery a
stíny. Grafové palety se mezi skiny mohou lišit, včetně neutrálnějších
odstínů; zachovej význam datových řad, jejich rozlišitelnost a kontrast.
Vlastní projekt respektuje svůj guide.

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
Orchestrátor vlastní společné exporty a katalog. Subagent
vrací konkrétní změny pro jejich integraci, ledaže mu je pro tuto dávku
výslovně předáš. Výsledek zkontroluj před navazující prací.

Při samostatném spuštění bez nástroje pro delegaci uveď konkrétní omezení a požádej o prostředí
s delegací nebo výslovné povolení změnit postup. V delegovaném režimu
vrať dílčí brief a bod obnovení orchestrátorovi podle úvodní sekce. Nesmíš vydávat vlastní
práci za výsledek subagenta. Do trvalých komponent kitu nepatří značka
`@prototype-component`; ta označuje lokální komponenty HTML prototypů.

## Fáze 5 — sladění guide s implementací

Znovu sekvenčně deleguj `../priprav-guidelines-styly/SKILL.md`, tentokrát
v režimu sladění. Předej původní závazná pravidla, theme.css, skutečné
exporty, katalog a rozhodnutí. Počkej a zkontroluj výsledek: opravují se
názvy a příklady; odchylky implementace od pravidel se vracejí k opravě.
Nezakládej druhý guide. Dokumentaci aplikace tato fáze nevytváří.

## Fáze 6 — browserový kontrakt a ověření

Vytvoř opakovatelný `build:browser` pro skutečný stack kitu. Připrav
browserový ESM, zkompilované CSS a téma včetně pohybových tokenů,
vestavěných animací a `prefers-reduced-motion`; React/React DOM ponech
externí na jedné kompatibilní verzi v import mapě. Browserový JS ani CSS
neminifikuj — jsou součástí čitelného prototypovacího výstupu. Bundler
nakonfiguruj pro zachování názvů komponent (např. `keepNames`) a modulových
komentářů, aby šlo implementaci v HTML dohledat. Vlož artefakty do HTML kostry,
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

Spusť typecheck a browser build. Otevři browser HTML přes `file://`
a ověř render, interakce, konzoli a mobilní šířku. Chybějící nástroj
nebo selhání spuštění popiš jako neprovedené ověření, nikoli úspěch.

## Předání

Předej cesty ke kitu, přesné příkazy, katalog/API pro `prototypuj`,
zvolený guide, zdroje/odhady a výsledky skutečných kontrol. Kit dodává
komponenty, nikoli stránky s produkčním API; dokumentaci případně
postaví `../postav-ui-kit-docs/SKILL.md`, proklikávací stránky
skládá `../prototypuj/SKILL.md`.

## Kontrolní checklist

- [ ] Guide a tokeny odpovídají zvolenému projektu; odhady jsou přiznané.
- [ ] Guide pokrývá systém a tokeny, layout, formuláře, data a stavy,
  překryvky, pohyb a pravidla/checklist — ne jen brandbook a design zásady.
- [ ] Pohyb je součástí kitu i browserového CSS: tokeny délek a křivek,
  pohybové utility použité podle účelu a `prefers-reduced-motion`.
- [ ] Varianty rozšiřují stejné komponenty, nevznikají grafické duplicity.
- [ ] Sekvenční dávky doběhly a prošly review a integrací.
- [ ] Katalog má ověřené exporty, props, varianty, stavy a příklady.
- [ ] Browser kostra používá skutečný kit, jednu instanci Reactu a živé JSX.
- [ ] Browserový JS/CSS není minifikovaný a zachovává čitelné názvy komponent.
- [ ] HTML se otevírá přes `file://` bez dalších lokálních souborů.
- [ ] README rozlišuje provedené kontroly od omezení prostředí.
