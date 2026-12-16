# Roadmap: plugin pro HTML prototypy nad CareCloud UI kitem

> Historie původního režimu. Aktuální implementace tvoří podstránky
> online projektových webů. Viz kořenový `docs/ROADMAP-PROJEKTOVY-WEB.md`.


Interní dokument správce pluginu; nedistribuuje se. Původně šlo o plugin
jen pro ChatGPT, dnes stejný balíček slouží i Claude a Devinu.

## Aktuální kontrakt 0.2.4

- Kit vzniká bez docs; dokumentaci lze vyžádat spolu s kitem jako další
  fázi UI Design Leada nebo kdykoli později.
- Guide před implementací určuje závazná pravidla; po implementaci se
  ověří názvy tokenů/API a příklady, nelegalizují se odchylky od pravidel.
- Opakované vlastnosti řeší standardní props/varianty; palety grafů se
  smějí lišit podle skinu. Vstupní animace jsou účelové a volitelné.
- Nové docs vycházejí ze spustitelné přibalené kostry, existující docs
  zachovávají svou technologii a rozhraní.
- Distribuce musí projít validací včetně root manifestu a ikon; instalace
  se ověřuje proti konkrétnímu vydání, ne pouze proti pracovnímu stromu.

### Kontroly vydání

- [x] Sjednotit skilly, guide a README podle kontraktu výše.
- [x] Přidat validátor, úplné balení a testy chybějících podkladů.
- [x] Ověřit typecheck/build a interakce přibalené docs kostry.
  (Čistá instalace mimo monorepo, `npm test`, build a `verify:docs`.)
- [x] Ověřit distribuovanou HTML kostru v prohlížeči (`npm run verify`).
- [x] Určit zdroj pravdy CareCloud guide (`ui-kit-docs/guide/`), přenášet
  ho `sync-guide` a shodu hlídat ve `validate-plugin`.
- [x] Negenerovat minifikovaný runtime; HTML kostra i docs kostra jsou čitelné.
- [ ] Publikovat úplný balík a ověřit ikonu i šest skillů v nové instalaci.

Historické fáze níže zachovávají kontext původního HTML runtime; netvrdí,
že aktuální plugin prošel instalací nebo že docs vznikají automaticky.
Uvádějí i tehdejší cesty: šablona HTML je dnes ve `scripts/templates/`
a guide v `guide/carecloud/` je kopie `ui-kit-docs/guide/`.

## Cíl a hranice

Primárním produktem je **instalovatelný ChatGPT plugin** v samostatném
`ui-kit-prototype/`. Jeho hlavní uživatelský workflow se má jmenovat
`/prototypuj`: na zadání vytvoří a vrátí **jeden upravitelný
`prototyp-<nazev>.html`**. React se v něm spustí v prohlížeči,
obrazovky používají skutečné komponenty `packages/ui` a interakce pracují
s mock daty bez API. Pro běžné vytváření a prohlížení prototypu se nemá
sestavovat React aplikace. Po změně knihovny UI lze připravený browserový kit
aktualizovat samostatným skriptem.

Potvrzené zadáním: ChatGPT plugin jako hlavní cíl, pojmenování workflow
`/prototypuj`, umístění v `ui-kit-prototype/`, výstup jako HTML, JSX
kompilované za běhu v prohlížeči (Babel standalone), mock data nezávislá
na API a obnovitelnost z `packages/ui`. Výsledkem je vždy **jeden soubor
`*.html`**, který lze otevřít přímo z disku; všechny nově vytvořené
obrazovky, mock data, logika i styly jsou uvnitř. Společné již existující
knihovny, skripty a styly se smějí načítat z externích CDN včetně
`cdn.carecloud.cz`; offline provoz tedy není součástí tohoto cíle.
Nové styly mají být Tailwind utility nebo Tailwind komponentové styly
v HTML, viditelně označené komentářem jako nové pro daný prototyp.
Codex a Claude nejsou podmínkou dokončení první verze pluginu.

**Jak používat checklisty:** `[ ]` znamená nesplněný úkol. Na `[x]`
jej změň až po ověření podle kritérií přijetí dané fáze. Ověřená
východiska níže nejsou hotové úkoly nového balíčku.

ChatGPT má vlastní způsob výběru pluginů/skillů; zápis `/prototypuj`
označuje požadované uživatelské jméno workflow, **nikoli zatím ověřený
slash příkaz v rozhraní ChatGPT**. Před vydáním ověřit, jak lze skill
v cílovém ChatGPT prostředí přímo spustit, a uživateli poskytnout přesný
postup (případně použít text `/prototypuj` jako srozumitelný spouštěcí
požadavek).

### Ověřená východiska (nikoli hotové části nového balíčku)

- `../../packages/ui/package.json` exportuje `./src/index.ts` a `./theme.css`.
  Knihovna je source-only TSX, nikoli přímo načitatelný browserový ESM.
  Exporty komponent jsou v `../../packages/ui/src/index.ts`.
- `../../packages/ui/theme.css` používá Tailwind CSS 4, importy dalších CSS
  balíčků, `@theme` a utility generované v konzumentovi. Připojit tento
  zdrojový soubor přímo jako `<style>` nestačí.
- `../../ui-kit-docs/guide/` obsahuje pravidla použití; `../../ui-kit-docs/src/demos/`
  obsahuje živé příklady. Docs používají `@source` pro zdroje kitu a
  `resolve.dedupe` pro společnou instanci Reactu.
- Balíček obsahuje runtime generátor, HTML kostru a šest skillů. Historická
  ověření níže se vztahují k CareCloud režimu; nový projektový režim má
  vlastní neuzavřená kritéria přijetí.

## Rozšíření workflow — CareCloud i vlastní projekt

Instrukce rozšiřují původní HTML kontrakt; nejde o změnu na povinnou
Vite aplikaci pro každého příjemce prototypu. Docs kitu mohou používat
Vite, ale prototyp zachovává React JSX vykreslované přímo v HTML.

- [x] Upravit tři skilly: názvy HTML podle zadání, výběr projektových guide
  s CareCloud fallbackem a sjednocování prvků podle účelu.
- [x] Definovat pořadí reuse → rozšíření variant → nová komponenta;
  sekvenční delegaci s čekáním a kontrolou před pokračováním.
- [x] Definovat komentář `@prototype-component` bez ID, stavu a data
  pro nové lokální komponenty a jeho odstranění při převzetí do kitu.
- [x] Definovat výstup kitu: guide, katalog API, variant a stavů, tokeny
  a browserové podklady. Docs jsou samostatný výstup na vyžádání.
- [x] Sjednotit README a popisy manifestů bez změny identity pluginu.
- [ ] Ověřit výchozí CareCloud prototyp pojmenovaný podle zadání, včetně
  distribuované kopie kostry (ne pouze runtime/prototyp.html).
- [ ] End-to-end vytvořit vlastní kit z brandbooku a dvou různých snímků
  záložek: jedny Tabs, rozšíření malé varianty Button, žádné grafické duplikáty.
- [ ] Spustit docs nového kitu, typecheck a build; zkontrolovat katalog,
  živé ukázky a tokeny proti skutečným exportům a theme.css.
- [ ] Z vlastního kitu vytvořit HTML a otevřít přes file:// bez lokálního
  serveru; ověřit jedinou instanci Reactu a správný brand bez CareCloud CSS.
- [ ] Ověřit chybějící komponentu: subagent dokončí svou dávku, orchestrátor
  provede kontrolu a teprve pak pokračuje; marker neobsahuje metadata.
- [ ] Ověřit úpravu existujícího libovolně pojmenovaného HTML bez ztráty
  interakcí; otestovat i hlášení nedostupné delegace.

Hotové body výše označují změnu instrukcí, nikoli provedené end-to-end
ověření v instalovaném pluginu. Verzi zvýšit při skutečném vydání.

## Samostatný docs skill a společné guide

- [x] Oddělit tvorbu/údržbu docs do `skills/postav-ui-kit-docs/SKILL.md`;
  UI Design Lead jej deleguje samostatně pouze při požadavku na docs.
- [x] Popsat katalog a detail s živou ukázkou, kódem, použitím a API podle
  reference `ui-kit-docs`; zachovat technologii cílového projektu.
- [x] Přesunout společné podklady do kořenového `guide/carecloud/` a
  `guide/templates/`; upravit odkazy, generátor a balení pluginu.
- [ ] Ověřit docs skill na existujícím kitu i na novém projektu bez
  lokální referenční složky; typecheck, build, navigace, demo/kód/API, tokeny.
- [ ] Ověřit instalaci distribuce se sdíleným guide mimo složku skillu
  v cílových klientech. Přibalit celé `guide/` i `skills/`.

Hotové body označují implementaci instrukcí a struktury balíčku;
nevydávají se za end-to-end test v instalovaném pluginu.

## Hlavní orchestrátor UI Design Lead

- [x] Přidat `ui-design-lead`: stručný úvod, otázka pouze bez zadání, směrování
  na specialisty a sekvenční čekání, kontrola a vracení oprav.
- [x] Vymezit vlastnictví celku a vnitřních fází bez duplicitní delegace;
  popsat předání dílčího briefu při nedostupné vnořené delegaci.
- [x] Doplnit zobrazovaný název, README, společný guide a výchozí prompt.
- [ ] Ověřit v nainstalovaném klientu úvod bez zadání, přímé zadání,
  kombinovaný kit + prototyp a opravné kolo se skutečnými soubory.
- [ ] Ověřit chování při omezeném zanoření a chybějících subagentech.

## Referenční základ HTML

Výchozí podoba souboru je uživatelem dodaný příklad Reactu přímo v HTML.
Zachovat pořadí: import mapa před modulem, Babel standalone, `#root`
a aplikační JSX v `script type="text/babel" data-type="module"`.
Ukázka níže **zatím nepoužívá UI kit** a není hotovou šablonou pluginu:

```html
<!doctype html>
<html lang="cs">
  <head>
    <meta charset="UTF-8" />
    <title>React přímo v HTML</title>

    <script type="importmap">
      {
        "imports": {
          "react": "https://esm.sh/react@19.2.0",
          "react-dom/client": "https://esm.sh/react-dom@19.2.0/client?external=react"
        }
      }
    </script>

    <script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>
  </head>

  <body>
    <div id="root"></div>

    <script type="text/babel" data-type="module" data-presets="react">
      import React, { useState } from "react";
      import { createRoot } from "react-dom/client";

      function Counter() {
        const [count, setCount] = useState(0);
        return (
          <button onClick={() => setCount(count + 1)}>
            Kliknuto {count}×
          </button>
        );
      }

      function App() {
        return (
          <main>
            <h1>React bez buildu</h1>
            <Counter />
          </main>
        );
      }

      createRoot(document.getElementById("root")).render(<App />);
    </script>
  </body>
</html>
```

V balíčku se k tomuto základu doplní import skutečného browserového
`ui` modulu, společné CSS kitu, Tailwind Play CDN, komentářem označený
blok **nových stylů v HTML** a blok mock dat s prototypovými komponentami.
Sdílené URL a verze Reactu/Babelu se při tvorbě šablony připnou ke
konkrétním ověřeným verzím, konzistentním s browserovým UI modulem.
Ani tyto doplňky nesmějí vyžadovat další lokální soubor vedle HTML.

## Fáze 1 — Technický průchod jednoho HTML

**Výsledek a hodnota:** ověřit, že jediný HTML soubor skutečně použije
komponenty knihovny, jejich styly a živé React interakce, než se navrhne
distribuce nebo velký katalog.

**Nejmenší rozsah:** připravit jednorázový browserový ESM build vybraných
exportů UI a zpracované CSS; HTML wrapper s import mapou, Babel
`type="text/babel"` / `data-type="module"`, inline JSX a mock daty. Použít
`Button`, `Input`, `Dialog` a jeden složený prvek se stavem. Babel kompiluje
jen JavaScriptové JSX prototypu, **ne** TSX ze zdrojů kitu. Nové styly
psát přímo v HTML jako Tailwind utility a komentářem vyznačené
komponentové styly (např. blok pro Tailwind Play CDN), nikoli do
`packages/ui/theme.css`. Zajistit jedinou instanci
Reactu v knihovně i prototypu (případně mapovat `react/jsx-runtime` na
stejnou verzi).

**Úkoly:**

- [x] Připravit testovací browserový ESM modul z vybraných exportů
  `packages/ui` a zpracované CSS s tokeny a styly kitu.
  (`scripts/sync-ui.mjs` -> `runtime/ui.mjs` + `runtime/kit.css`.)
- [x] Vytvořit podle referenčního základu jediný testovací HTML wrapper
  s import mapou, Babel JSX,
  inline mock daty a funkčními `Button`, `Input`, `Dialog` a dalším
  složeným prvkem. (`templates/prototyp.html`, demo: tabs, tabulka,
  formulář v dialogu, toast.)
- [x] Ověřit jedinou instanci Reactu v knihovně i HTML, včetně potřebných
  importů jako `react/jsx-runtime`. (V bundle zůstávají externí jen
  `react`, `react-dom`, `react/jsx-runtime`; import mapa připíná jednu
  verzi z esm.sh; ověřovač projde bez chyb Reactu.)
- [x] Vyzkoušet Tailwind Play CDN pro nové JSX utility i komentářem
  označené komponentové styly přímo v HTML; porovnat vzhled s docs.
  (`.proto-panel` s `@apply` se zkompiluje; POZOR: komentáře v text/
  tailwindcss bloku nesmí obsahovat text `@import` — browser build je
  skenuje textově a rozbije utility.)
- [x] Ověřit otevření hotového HTML dvojklikem (`file://`) bez lokálního
  serveru, interakce myší/klávesnicí a konzoli v cílových prohlížečích.
  Ověřeno headless Chrome přes file:// (`npm run verify`: render, dialog,
  formulář, záložky, toast, Escape, konzole čistá) i skutečným dvojklikem
  uživatele.

**Závislosti a rizika:** React a Babel z CDN vyžadují internet; knihovna
má peer závislosti a část komponent další balíčky. Import mapy s moduly,
jejich CORS a režim `file://` je nutné prověřit v cílových prohlížečích;
u vlastního CDN ověřit CORS včetně originu `null`, správný JS/CSS MIME
a stabilitu verzovaných URL. Tailwind Play CDN může generovat nové styly
za běhu, ale je určené pro prototypy; ověřit kompilaci označeného
komponentového bloku, tříd z JSX i soulad s předzpracovaným `theme.css`.

**Přijetí / ověření:** jediný HTML soubor se po otevření dvojklikem
(`file://`, s dostupným internetem) spustí bez lokálního serveru v
podporovaných prohlížečích; dialog, pole a změna stavu fungují klávesnicí
i myší. Nové JSX a komentářem označené Tailwind styly se vykreslí bez
dalších lokálních souborů; nejsou chybějící styly, duplicity Reactu ani
chyby v konzoli. Pokud `file://` nefunguje, fáze není splněná: upravit
způsob načtení knihovny nebo předložit změnu zadání, ne pouze obejít
problém dokumentací. Porovnat vzhled a chování s `ui-kit-docs`.

**Stav:** ověřeno (headless Chrome + skutečný dvojklik uživatele,
file://).

## Fáze 2 — Aktualizovatelný balíček

**Výsledek a hodnota:** nové nebo změněné komponenty z `packages/ui`
se dostanou do prototypovacího kitu jedním opakovatelným krokem, bez ručního
kopírování TSX a bez sestavování při každém prototypování.

**Nejmenší rozsah:** `ui-kit-prototype/scripts/sync-ui` pro přípravu
browserového modulu, CSS a manifestu verzí/zdrojů; `templates/` pro HTML
wrapper; `runtime/` pro vygenerované podklady (nikoli další soubory
vedle odevzdaného prototypu). Skript musí brát aktuální
exporty z `packages/ui/src/index.ts`, zpracovat `theme.css` a připravit
dostupné importy pro agenta. HTML guide v assets udržovat podle skutečného API; při změnách
je porovnat s `ui-kit-docs/guide/` a `src/demos/`, jsou-li dostupné.
Distribuce musí obsahovat vlastní podklady pro samostatné použití. Ve výsledném HTML zůstane přehledný blok mock dat,
aplikačního JSX a označených nových stylů; sdílený runtime může být
vložen nebo načten z verzovaného CDN.

**Úkoly:**

- [x] Založit v balíčku `templates/` pro HTML wrapper a `runtime/` pro
  připravené browserové podklady; nevyžadovat je vedle výstupního HTML.
- [x] Vytvořit `scripts/sync-ui`, který z aktuálních exportů a tématu
  `packages/ui` připraví browserový ESM, CSS a manifest verzí/zdrojů.
  (`npm run sync-ui`; navíc `exports.json` a podklady skillu.)
- [x] Rozhodnout podle PoC o vložení runtime do HTML nebo o verzovaném
  URL na `cdn.carecloud.cz`; u CDN ověřit `file://`, CORS a MIME.
  Rozhodnutí pro v1: runtime vložený do HTML (ověřeno funkční); CDN
  zůstává možnost pro menší soubory později.
- [x] Zajistit, že wrapper přebírá platné importy a odkazuje na aktuální
  guide a příklady dostupné v distribuci. (HTML guide v assets se
  udržují ručně; současný `sync-ui` je
  nepřepisuje. Manifest drží zdroje browserových artefaktů.)
- [x] Ověřit opakovatelný sync po změně exportu i tokenu; spustit
  typecheck kitu a typecheck, lint a build dokumentace. (Opakovaný
  sync = bitově stejné artefakty; `packages/ui` typecheck i
  `ui-kit-docs` typecheck/lint/build prošly.)

**Závislosti a rizika:** aktualizace kitu vyžaduje Node/npm a balíčky UI;
prohlížeč příjemce je nepotřebuje. Ověřit rozlišení peer závislostí
a dynamicky načítaných prostředků (fonty, ikony, obrázky). Hostovaný
modul znamená předem zkompilovaný společný `ui` ESM na
`cdn.carecloud.cz`, nikoli hostování prototypu: HTML ho importuje a
obsahuje všechny nově vytvořené části samo. Pro veřejné sdílení
nepoužívat neveřejné mock soubory ani tajné údaje; externí CDN URL
připnout na konkrétní verzi, aby se staré prototypy samovolně nezměnily.

**Přijetí / ověření:** přidání testovacího exportu nebo změna tokenu
v `packages/ui` -> spuštění sync skriptu -> nový wrapper změnu obsahuje,
bez ruční úpravy artefaktů. Opakovaný sync bez změn má stejný výsledek.
Ověřit `npm run typecheck` v `packages/ui` a `npm run typecheck`,
`npm run lint`, `npm run build` v `ui-kit-docs`; znovu spustit průchod
z fáze 1.

**Stav:** hotovo (funkční ověření viz fáze 1); publikování na
`cdn.carecloud.cz` zůstává otevřenou otázkou níže.

## Fáze 3 — Skill `/prototypuj` a kontrola prototypu

**Výsledek a hodnota:** uživatel v ChatGPT spustí hlavní prototypovací
workflow a dostane proklikávací HTML, které respektuje UI guide a lze
znovu upravovat regenerací, bez backendu.

**Nejmenší rozsah:** hlavní skill s pracovním názvem `/prototypuj`
(plánované `skills/prototypuj/SKILL.md`) pro vytvoření i úpravu
prototypu; interní kontrolní checklist, samostatný review skill pouze
pokud přinese hodnotu. Instrukce:
nejprve scénáře a obrazovky, pak volba komponent podle guide, mock data
a lokální React stav, nakonec funkční navigace, formuláře, překryvky
a prázdné/chybové stavy. Udržet uživatelské texty a přístupné názvy
česky. Agent má vycházet ze skutečných exportů a demonstrací, ne
odhadovat API komponent. Výstupem je stažitelný `prototyp-<nazev>.html` a krátký
seznam simulovaných chování; nesmí tvrdit, že používá produkční API.
Při požadavku na změnu má upravit dodaný prototyp, ne začít od nuly.

**Úkoly:**

- [x] Napsat hlavní skill `/prototypuj` pro nové zadání i úpravu
  existujícího HTML; používat aktuální guide a příklady API kitu.
  (`skills/prototypuj/SKILL.md`.)
- [x] Stanovit v instrukcích výstupní kontrakt: jeden stažitelný HTML
  soubor, české texty, mock data bez API, živé akce a označené nové styly.
- [x] Připravit interní kontrolní checklist pro chybějící interakce,
  prázdné/chybové stavy, přístupnost, mobilní layout a pravidla UI kitu.
  (Sekce v `SKILL.md`.)
- [ ] Na testovací instalaci ChatGPT ověřit vytvoření dvou různých
  prototypů včetně jejich klikacích cest a stažení HTML.
- [ ] Upravit jeden již vytvořený prototyp podle dalšího zadání a
  ověřit, že se zachovaly dosavadní funkční scénáře.

**Závislosti a rizika:** samotný výsledný HTML soubor je editovatelný
v části s JSX, mock daty a novými styly, ale případný vložený
sdílený runtime nepatří k ruční editaci. Pro pozdější převzetí do
produkce lze volitelně zachovat pracovní JSX zdroj; není to podmínka
předání prototypu. Vizuálně správný výsledek bez funkčních tlačítek
nevyhovuje. Ověřit, že ChatGPT skill skutečně umí pracovat s přibaleným
wrapperem a vrátit HTML jako soubor v cílovém prostředí; pokud ne,
navrhnout podpůrný nástroj místo předstírání splněného výstupu.

**Přijetí / ověření:** při testovací instalaci skillu v ChatGPT nejméně
dva odlišné prototypové scénáře vytvoří stažitelný soubor a projdou
klikacími cestami (navigace, editace, potvrzení, reset), na mobilní šířce
i s klávesnicí; kontrolní checklist najde nefunkční akce, chybějící stavy
a odchylky od guide. Nové CSS je v HTML označeno komentářem a nové
komponenty/styly nepřepisují sdílený UI kit. Po úpravě zadání lze
vygenerovat novou verzi HTML bez ručního zásahu do runtime.

**Stav:** rozpracováno — skill a checklist hotové; čeká na testovací
instalaci v ChatGPT (zbylé úkoly).

## Fáze 4 — Instalovatelný ChatGPT plugin

**Výsledek a hodnota:** uživatel si nainstaluje ChatGPT plugin, spustí
`/prototypuj` (nebo potvrzený ekvivalent v rozhraní), popíše zadání
a obdrží funkční HTML ke stažení bez přístupu k tomuto repozitáři.

**Nejmenší rozsah:** připravit balíček v `ui-kit-prototype/` s manifestem
`plugin.json`, hlavním `skills/prototypuj/SKILL.md` a nezbytným
wrapperem, referencemi a verzí připraveného UI runtime. Nejprve ověřit
skills-only variantu; MCP či externí službu přidat jen tehdy, pokud
ChatGPT nedokáže spolehlivě vytvořit a vrátit HTML soubor z podkladů
pluginu. Sync UI kitu a případné publikování CDN artefaktů probíhá při
aktualizaci balíčku, nikoli u uživatele během prototypování. Plugin
nesmí nahrazovat skutečné komponenty jen podobně vypadajícím HTML.

**Úkoly:**

- [x] Připravit `plugin.json`, přibalit `skills/prototypuj/SKILL.md`,
  wrapper, potřebné reference a verzi UI runtime. (`plugin.json` dle
  Agent Plugins schema; assets generuje `sync-ui`.)
- [ ] Ověřit, že ChatGPT umí z přibalených podkladů vytvořit a vrátit
  stažitelný HTML soubor; podpůrný nástroj řešit jen při prokázané potřebě.
- [ ] Nainstalovat testovací plugin v cílovém ChatGPT účtu/workspace
  a zjistit skutečný způsob vyvolání workflow `/prototypuj`. Rozhodnuto:
  distribuce přes GitHub repozitář (bez marketplace); proto musí být
  `skills/prototypuj/assets/` commitnuté — `sync-ui` je generuje.
- [ ] V novém chatu bez přístupu k repozitáři vytvořit i upravit
  prototyp, stáhnout HTML a otevřít jej dvojklikem.
- [ ] Zdokumentovat instalaci, spuštění, síťové předpoklady, verzi kitu
  a postup aktualizace pluginu po změně `packages/ui`.

**Závislosti a rizika:** ChatGPT nemusí mít přístup k lokálním souborům
ani Node; ověřit limity přibalených assets, možnost generovat/vrátit
soubor a dostupnost instalace pluginů v cílovém účtu/workspace.
Zamýšlený název `/prototypuj` a způsob explicitní invokace otestovat
na skutečně nainstalovaném pluginu, nikoli předpokládat podporu slash
příkazů. Verze knihovny a CDN odkazy musí být součástí vydání pluginu.

**Přijetí / ověření:** nainstalovat plugin do ChatGPT, spustit hlavní
workflow, vytvořit nový i upravený prototyp, stáhnout jeden `*.html`
a otevřít jej dvojklikem. Zopakovat test v novém chatu bez přístupu
k repozitáři; dokumentace uvádí přesný způsob spuštění, předpoklady
(internet, dostupnost CDN), verzi kitu a postup aktualizace pluginu.

**Stav:** rozpracováno — manifest a obsah hotové; instalace a ověření
v ChatGPT čeká na cílový účet/workspace.

## Pozdější rozšíření (mimo první vydání)

Metadata pro Codex a Claude jsou již připravená a sdílejí stejné skilly.
Ověření instalace v jednotlivých klientech zůstává samostatným krokem;
nevytvářet paralelní implementace workflow.

## Otevřené technické a produktové otázky

1. Umí PoC bezpečně provozovat importovaný UI ESM přímo z
   `cdn.carecloud.cz` při otevření HTML přes `file://`, nebo je potřeba
   runtime vložit do HTML? Obojí zachovává jeden výstupní soubor.
2. Mají se změny mock dat při obnovení stránky zahodit, nebo uložit
   lokálně s možností resetu?
3. Má být mimo HTML volitelně předán i čitelný JSX zdroj pro pozdější
   převzetí do reálné aplikace?
4. Který konkrétní ChatGPT účet/workspace a způsob instalace pluginu
   se použije při ověření? Podporuje v něm přímé vyvolání jménem
   `/prototypuj`, nebo je potřeba ekvivalent přes výběr skillu/pluginu?

## Zdroje

- `../../AGENTS.md` — hranice projektů a ověřovací příkazy.
- `../../packages/ui/package.json`, `../../packages/ui/src/index.ts`,
  `../../packages/ui/theme.css`, `../../packages/ui/README.md` — aktuální
  kontrakt knihovny.
- `../../ui-kit-docs/guide/`, `../../ui-kit-docs/src/demos/`,
  `../../ui-kit-docs/vite.config.ts` — pravidla, příklady a referenční
  konzument.
- `../../technical-specification/UI-KIT-ROADMAP.md` — plán vývoje samotné
  knihovny; tento dokument plánuje jen prototypovací vrstvu.
- [OpenAI: balení pluginu](https://developers.openai.com/plugins/build/plugins),
  [skills](https://developers.openai.com/plugins/build/skills) a
  [test v ChatGPT](https://developers.openai.com/plugins/deploy/connect-chatgpt)
  — ověřit konkrétní instalační formát a způsob vyvolání skillu.
