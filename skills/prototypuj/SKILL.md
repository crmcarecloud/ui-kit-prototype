---
name: prototypuj
description: Vytvoř nebo uprav jeden proklikávací HTML prototyp s živým React JSX a mock daty bez API. Použij vlastní guide a UI kit nalezené v projektu, jinak přibalený CareCloud kit; chybějící komponenty deleguj sekvenčně.
---

# /prototypuj — funkční HTML prototyp

Pokud má být HTML stránka součástí společného webu se sdíleným `ui/` a
živými docs, pokračuj podle `../publikuj-web/SKILL.md`.

Výstupem je **jeden pojmenovaný HTML soubor**, například
`prototyp-prehledu-zakazniku.html`, pro klienta nebo jako zadání vývoje.
React JSX se kompiluje a vykresluje až v prohlížeči přes Babel standalone.
Soubor se otevře dvojklikem (`file://`); internet pro CDN je potřeba,
instalace npm ani API server u příjemce nikoli.

## Při delegaci od UI Design Leada

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `ui-design-lead` znovu nevolej. Pokud není dostupná vnořená
delegace, předej orchestrátorovi přesný brief chybějícího kroku a přeruš
úpravy jeho souborů. Předej bod obnovení a ukonči aktuální tah,
nečekej aktivně na dalšího pracovníka. Po kontrole dílčí práce tě
orchestrátor obnoví s výsledkem. Při samostatném spuštění platí běžný postup níže.

## Podklady a výběr guide

Společný rozcestník: `../../guide/README.md` (cesty relativní ke skillu).

Nejprve prohlédni cílový projekt: jeho instrukce, `guide/`, brandbook,
design guidelines, tokeny, komponenty a jejich katalog/dema. Respektuj
existující umístění a názvy; nehledej jen jeden pevný název souboru.

1. Výslovné zadání uživatele určuje cíl a případné výjimky.
2. Nalezené projektové guide, tokeny a vlastní UI kit mají přednost.
   API ověř ze zdrojů nebo katalogu a živých ukázek.
3. Bez vlastních podkladů použij přibalený CareCloud režim:
   `assets/prototyp.html`, `assets/exports.json` a `../../guide/carecloud/`.
   Vždy přečti `../../guide/carecloud/html-prototyp.md`: guide popisuje
   kit v aplikaci a tento soubor říká, co v HTML prototypu platí jinak.
   Zdrojové monorepo ani sync skript v tomto režimu nejsou potřeba.

Při částečných vlastních podkladech doplň chybějící pravidla v duchu
projektu a uveď předpoklady; nepřimíchávej automaticky CareCloud barvy,
písmo ani API. Ptej se jen na skutečně blokující rozpor. Na začátku
stručně uveď zvolený guide a kit, aby bylo rozhodnutí dohledatelné.

## Postup

1. **Scénáře a název.** Urči hlavní obrazovky a klikací cesty. Název
   odvoď z účelu prototypu, krátký a srozumitelný, např.
   `prototyp-uvodni-stranky.html`; zadaný název respektuj. Při úpravě
   zachovej název dodaného souboru, pokud uživatel nežádá změnu.
2. **Runtime a kostra.** V CareCloud režimu zkopíruj přibalené
   `assets/prototyp.html`. Ve vlastním projektu použij jeho připravenou
   browserovou kostru/artefakty (viz výstup `postav-ui-kit`), nikoli
   CareCloud bundle s cizím skinem. Není-li browserový artefakt hotový,
   připrav jej ze skutečných zdrojů kitu a podle jeho stacku, nebo
   použij `postav-ui-kit` v rozsahu chybějící integrace. TSX ani zdrojový
   Tailwind CSS nelze jen připojit do browseru. Zkompiluj kit a jeho
   CSS, runtime vlož do HTML a zachovej jedinou instanci Reactu přes
   import mapu. Vložený kit JS ani CSS neminifikuj: výstup má zůstat
   členěný do řádků, čitelný pro ruční ladění a má zachovat názvy
   komponent (`keepNames` nebo odpovídající nastavení bundleru).
   Aplikační JSX zůstává čitelný v `text/babel`; neřeš to
   exportem celé hotové aplikace bez JSX. Pokud prostředí build
   neumožňuje, uveď konkrétní blokaci a nevracej údajně funkční náhradu.
3. **Komponenty podle účelu.** Ze screenshotů nejprve určuj sémantiku
   a chování, teprve potom vzhled. Různě nakreslené taby používají
   stejnou `Tabs`. Postupuj **existující komponenta → rozšíření její
   varianty/velikosti → nová komponenta**, až když odlišný účel nebo
   chování nejde rozumně pokrýt. Malý button je například `Button`
   s `size="sm"`, nikoli nový `SmallButton`; skutečné jméno prop a
   hodnotu převezmi z API kitu. Nevymýšlej jeho API. Sjednocení
   prováděj podle zvoleného guide, ne pixelovým kopírováním každé předlohy.
4. **Chybějící komponenta nebo varianta — sekvenční delegace.**
   Předej subagentovi skill `../postav-komponentu/SKILL.md`, režim
   `inline-prototype`, zvolený guide/tokeny, skutečné API a ukázky kitu,
   požadované chování, varianty/stavy a přesné hranice zásahu.
   Preferuj vrácení samostatného JSX/CSS fragmentu a příkladu použití;
   finální HTML integruješ ty. Spusť jen jednu dávku, **počkej na její
   dokončení**, zkontroluj API, přístupnost a soulad s guide, integruj
   a ověř render. Teprve potom pokračuj dalším krokem či delegací.
   Během čekání neupravuj stejné HTML nebo sdílené exporty. Změny
   zdrojového kitu dělej jen v rozsahu zadání; pro pouhý prototyp
   patří rozšíření do lokální kompozice, která využije existující kit,
   ne do ručně přepsaného bundlu. Při samostatném spuštění bez dostupného nástroje delegace
   oznám omezení a požádej o prostředí s delegací nebo výslovně
   schválenou změnu postupu; subagenta nepředstírej. V delegovaném
   režimu vrať dílčí brief a bod obnovení orchestrátorovi podle úvodní sekce.
5. **Implementace v HTML.** Zachovej import mapu před moduly, `#root`
   a `<script type="text/babel" data-type="module">`. Upravuj:
   - `/* == MOCK DATA == */`: realistická data oddělená od UI, bez API;
   - aplikační JSX: obrazovky, navigace a React state;
   - `/* == NOVÉ KOMPONENTY == */`: nové lokální komponenty a rozšíření;
   - `/* == NOVÉ STYLY PROTOTYPU == */`: nové utility/komponentové styly.
   Sdílený generovaný runtime, kit CSS a téma ručně nepřepisuj.
   Komentáře v Tailwind Play CDN bloku nesmějí obsahovat direktivu
   importu CSS: skener ji může vyhodnotit i uvnitř komentáře.
6. **Funkčnost.** Navigace přepíná, filtry filtrují, formuláře validují
   a zapisují do mock dat, dialogy fungují myší i klávesnicí a tlačítka
   mají akce. Přidej relevantní prázdné a chybové stavy. Texty a přístupné
   názvy drž v jazyce projektu, výchozí CareCloud česky.
7. **Odevzdání.** Vrať pojmenované HTML a stručný seznam simulovaných
   chování, použitý guide/kit a nové komponenty či varianty k převzetí.
   Uveď skutečně provedené ověření i případná omezení; netvrď produkční API.

## Označování nových komponent

Každou novou lokální komponentu včetně lokálního wrapperu/rozšíření
označ přímo u definice stálým komentářem:

```jsx
/* @prototype-component
 * Vytvořeno pro tento prototyp. Před produkčním použitím zkontrolovat
 * a případně převést do UI kitu.
 */
function CustomerSummaryCard({ children }) {
  // Implementace podle zvoleného kitu.
}
```

Opakované vlastnosti používej přes ověřené `variant`, `size`, `disabled`
a další běžné props kitu. `className` slouží pro rozložení, ne jako
náhrada opakované varianty nebo funkčního disabled stavu.

Nepřidávej ID, stav ani datum. Existující importované komponenty kitu
neoznačuj a nekopíruj jejich implementace. Při převzetí do UI kitu
komentář odstraň spolu s přesunem kódu; nezaváděj evidenci měnících se stavů.
Používej sémantické tokeny, `cn`, `data-slot` a přístupnost podle kitu.
Browserový JSX neobsahuje TypeScript syntaxi; props lze popsat komentářem.

## Úprava existujícího prototypu

Uprav dodané HTML a zachovej funkční scénáře, strukturu a označené bloky.
Název nemusí být `prototyp.html`. Znovu ověř zvolený guide a dostupné
komponenty; nepřegenerovávej sdílený runtime kvůli běžné úpravě obrazovky.

## Kontrola před odevzdáním

- [ ] Jeden kompletní pojmenovaný HTML soubor bez vedlejších lokálních souborů.
- [ ] Živé JSX a jediná instance Reactu; ověřené otevření přes `file://`.
- [ ] Vložený kit runtime a CSS nejsou minifikované; řádky, modulové
  komentáře a názvy komponent zůstávají čitelné.
- [ ] Použitý guide, tokeny a kit patří ke stejnému projektu/brandu.
- [ ] Existující komponenty a jejich varianty mají přednost před novými.
- [ ] Delegace doběhla, její výsledek prošel kontrolou a renderem.
- [ ] Nové lokální komponenty mají `@prototype-component` bez ID, stavu a data.
- [ ] Všechny interakce fungují, včetně Escape/Tab/Enter a formulářů.
- [ ] Relevantní prázdný/chybový stav, mobilní šířka okolo 375 px, konzole bez chyb.
- [ ] Mock data jsou oddělená, bez API; nové styly v označeném bloku.
- [ ] Pohyb má účel, používá tokeny a respektuje reduced motion; vstup
  obsahu/karet se zapíná jen tam, kde pomáhá, ne plošně.

Internet pro CDN je požadován. Mock změny se po obnovení zahodí,
pokud zadání výslovně nepožaduje jiné chování.
