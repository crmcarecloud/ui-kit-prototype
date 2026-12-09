# ui-kit-prototype

Plugin pro ChatGPT/Codex, Claude a Devin a nástroje pro generování
**jediného HTML souboru** – proklikávacího prototypu nad CareCloud nebo
vlastním projektovým UI kitem. Vedle prototypů umí postavit UI kit, design
guide a jeho dokumentaci. Prototyp se otevře dvojklikem
(`file://`), uvnitř běží React přes Babel standalone, skutečné komponenty
UI kitu a Tailwind Play CDN pro styly. Vyžaduje internet (CDN: esm.sh,
jsdelivr, unpkg); offline není cílem.

## Hlavní průvodce: UI Design Lead

Skill `ui-design-lead` (zobrazovaný název **UI Design Lead**) stručně vysvětlí
možnosti pluginu a zeptá se, co chceš vytvořit. Pokud už zadání má,
rovnou pokračuje. Podle cíle sekvenčně zadává práci skillům `prototypuj`,
`postav-ui-kit`, `priprav-guidelines-styly`, `postav-ui-kit-docs` nebo
`postav-komponentu`, čeká,
kontroluje skutečný výsledek a vrací případné chyby stejnému subagentovi.

Například: „/ui-design-lead vytvoř prototyp správy zákazníků podle guide
v projektu.“ Specializované skilly lze dál spouštět přímo. Orchestrátor
vyžaduje nástroje subagentů; jejich nedostupnost oznámí, nesimuluje je.
Vnitřní fáze řídí příslušný specialista, takže se práce nezadává dvakrát.

## Dva způsoby použití

- **CareCloud bez přípravy:** `/prototypuj` použije přibalenou HTML kostru,
  exporty a `guide/carecloud/`. Není potřeba zdrojové monorepo
  ani npm; příjemci stačí prohlížeč s internetem.
- **Vlastní projekt:** nejprve načte nalezený brandbook, design guidelines,
  tokeny a katalog skutečného UI kitu. Projektové guide mají přednost před
  výchozími CareCloud pravidly. `/postav-ui-kit` může chybějící podklady,
  komponenty a browserové artefakty vytvořit z materiálů. Docs se vytvářejí
  samostatně na vyžádání, případně kdykoli později.
  Příprava vlastního kitu vyžaduje jeho build nástroje; hotové HTML již ne.

Výstup `/prototypuj` je například `prototyp-uvodni-stranky.html`; jméno se
odvozuje od zadání, při úpravě se zachová jméno dodaného souboru. React JSX
zůstává čitelné přímo v HTML a Babel ho kompiluje až v prohlížeči.
`prototyp.html` je název distribuované kostry, nikoli povinný název výstupu.

## Komponenty a předání

Návrhy z obrázků se převádějí podle účelu: různé vzhledy záložek používají
jedny `Tabs`. Nejprve se použije existující API, potom se rozšíří varianta
(např. `Button size="sm"`), teprve poté vzniká nová komponenta. API se vždy
ověřuje v katalogu nebo zdrojích, nepředpokládá se podle tohoto příkladu.
Chybějící komponentu či variantu zadá orchestrátor subagentovi se skillem
`postav-komponentu`, počká, zkontroluje výsledek a teprve pak pokračuje.
Delegace je sekvenční; při nedostupnosti subagentů se uvede konkrétní omezení.

Nové lokální komponenty v prototypu nesou komentář přímo nad definicí:

```jsx
/* @prototype-component
 * Vytvořeno pro tento prototyp. Před produkčním použitím zkontrolovat
 * a případně převést do UI kitu.
 */
function CustomerSummaryCard({ children }) { /* implementace */ }
```

Značka nemá ID, stav ani datum. Existující komponenty kitu ji nedostávají;
při převzetí lokální komponenty do kitu se odstraní. Výstup uvádí nové
komponenty i rozšířené varianty a simulované chování bez produkčního API.

## Dokumentace vytvořeného UI kitu

Kit se vytváří **bez dokumentace**. Pokud uživatel požaduje také docs,
UI Design Lead po dokončení kitu samostatně deleguje `postav-ui-kit-docs`.
Tento skill lze spustit i později: „Vytvoř dokumentaci existujícího kitu“
nebo „Doplň ukázky nových variant a zachovej stávající stack docs“.

Pro nové docs je přibalená spustitelná kostra
`skills/postav-ui-kit-docs/assets/docs-template/`: React + TypeScript +
Vite + Tailwind 4, navigace, hledání, detail s živým demem, kódem, použitím
a tabulkou props, stránka společných props s trvalými odkazy, tokeny,
guide, skinování a playground. Ukázkový adaptér se při
napojení nahradí importy skutečného kitu. Metadata katalogu jsou společná
pro API a navigaci. Existující docs se kvůli kostře nepřepisují.

## Závazná pravidla a API

Guide vzniká před implementací a určuje pravidla pro aplikaci: layout,
hierarchii, role tokenů, komponenty, stavy a přístupnost. U nového kitu
rozlišuje plánované API od existujících exportů. Po implementaci se guide
sladí se skutečnými názvy a příklady; chybná implementace se opraví podle
pravidel, pravidla se jí zpětně nepřizpůsobují.

Opakované vlastnosti patří do běžných props: `variant`, `size`, `disabled`,
případně `required`, `readOnly`, `value`/`defaultValue` nebo `checked`.
Používá se skutečné API stacku. `className` zůstává pro kompozici a
jednorázové rozložení. Grafové palety se mohou mezi skiny měnit i na
neutrálnější odstíny při zachování významu dat a kontrastu. Pohyb má účel;
nové skiny nevynucují vstupní animaci každého prvku stránky.

## Společný guide

Výchozí podklady patří do kořenového `guide/`, vedle `skills/`:
`guide/carecloud/` obsahuje pravidla a `guide/templates/` kostru brandbooku
s tokenovou šablonou. Všech šest skillů používá `guide/README.md`.
CareCloud guide je doslovná kopie guide UI kitu (zdroj pravdy je
`ui-kit-docs/guide/` v monorepu) a commituje se, takže plugin funguje
i samostatně. Odlišnosti pro HTML prototyp drží jediný soubor pluginu,
`guide/carecloud/html-prototyp.md`.
Projektový guide zůstává v projektu a má přednost; nepřesouvá se do pluginu.
HTML runtime a exporty zůstávají u `prototypuj`, protože jsou specifické
pro jeho výstup. Distribuce musí zahrnout i kořenové `guide/`.

## Instalace do ChatGPT workspace

Správce otevře **Admin → Plugins → Add → Import marketplace**.
Source: `https://github.com/crmcarecloud/ui-kit-prototype`, Path: prázdné,
Branch: `main`. Po importu zkontroluje výsledek a dostupnost pluginu;
uživatel jej nainstaluje z katalogu workspace a případně vybere přes @.
V monorepu použij URL příslušného repozitáře a Path `ui-kit-prototype`.
Změny musí být nejdříve publikované na zvolené větvi GitHubu.

Manifest `.agents/plugins/marketplace.json` odkazuje na plugin v kořeni.
Jde o skill bez MCP serveru a bez připojení k API. Instalace sama
nezaručuje spuštění HTML uvnitř chatu: výsledkem je soubor ke stažení.

Ukázka zadání: „Vytvoř správu zákazníků s vyhledáváním, filtrem segmentu,
dialogem přidání zákazníka a českými mock daty. Vrať prototyp-spravy-zakazniku.html.“
Otevři stažený soubor v prohlížeči s internetem. Ověř formulář,
záložky, dialogy, konzoli a mobilní šířku. Data se po obnovení zahodí.

## Příkazy

```bash
npm install        # jednorázově
npm run sync-ui    # přegeneruje browserový kit po změnách packages/ui
npm run sync-guide # převezme CareCloud guide ze zdroje pravdy
npm run check-guide      # jen porovná guide se zdrojem, nic nemění
npm run verify     # distribuovaná HTML kostra + runtime kopie, pokud existuje
npm run validate-plugin  # manifesty, ikony, odkazy, runtime a docs kostra
npm run test:package     # testy vadného balíčku a bezpečného balení
npm run test:project-web # distribuovaný projektový web, bez prohlížeče
npm run verify:docs -- http://localhost:5173  # test spuštěné docs kostry
```

Příkazy výše jsou pro zdrojový repozitář správce, ne pro čistou
distribuci pluginu. Docs kostra má vlastní package.json a README.

`verify` používá puppeteer-core + lokální Google Chrome
(přepis přes `CHROME_PATH`).

`sync-ui` čte zdrojový kit z `../packages/ui` (layout monorepa) nebo
z `UI_KIT_DIR` — např. `UI_KIT_DIR=/cesta/k/packages/ui npm run sync-ui`.
`sync-guide` čte guide z `../ui-kit-docs/guide` nebo z `GUIDE_SRC_DIR`.
Bez dostupného zdroje se guide nemění a `validate-plugin` kontrolu shody
přeskočí — distribuovaný plugin si vystačí s commitnutou kopií.
Balíček nemá `file:` závislost, takže jde klonovat i jako samostatný
repozitář; `npm install` projde všude.

## Struktura

```
plugin.json                  – kořenový manifest (Agent Plugins schema, ChatGPT/Codex)
.agents/plugins/marketplace.json – katalog pro import do ChatGPT workspace
.claude-plugin/              – manifest a katalog pro Claude
.devin-plugin/plugin.json    – manifest pro Devin
assets/icon.png              – ikona pluginu
skills/ui-design-lead/SKILL.md  – stručný průvodce a hlavní orchestrátor
skills/prototypuj/SKILL.md   – tvorba HTML prototypu
skills/prototypuj/assets/    – generovaná HTML kostra a exporty
skills/postav-ui-kit/SKILL.md – orchestrátor: guide + tokeny + komponenty
                                + browserové podklady
skills/priprav-guidelines-styly/SKILL.md – tvorba detailního guide (brandbook, design
                                zásady, tematické soubory); delegace z postav-ui-kit
guide/carecloud/            – CareCloud guide (kopie zdroje pravdy) + html-prototyp.md
guide/templates/            – kostra brandbooku a tokenová šablona
skills/postav-ui-kit-docs/SKILL.md – samostatná tvorba a aktualizace
                                dokumentace na vyžádání
skills/postav-komponentu/SKILL.md – jedna doména React komponent pro kit
                                (sekvenční delegace z postav-ui-kit i prototypuj)
skills/postav-ui-kit-docs/assets/docs-template/ – spustitelná kostra docs

Jen ve zdrojovém repozitáři (nedistribuuje se):
scripts/templates/prototyp.html – šablona výstupního HTML
scripts/sync-ui.mjs          – generátor browserových artefaktů
scripts/sync-guide.mjs       – přenos guide ze zdroje pravdy
scripts/verify.mjs           – ověření HTML kostry (file:// + interakce)
scripts/verify-docs.mjs      – ověření spuštěné docs kostry
scripts/validate-plugin.mjs  – kontrola manifestů, odkazů a podkladů
scripts/package-plugin.mjs   – sestavení distribuční složky
scripts/shims/               – ESM shimy (use-sync-external-store)
docs/ROADMAP.md              – interní plán a historie rozhodnutí
runtime/                     – vygenerované artefakty (gitignorované)
```

## Jak to funguje

`sync-ui` z `packages/ui` vyrobí:

- `runtime/ui.mjs` — čitelný, neminifikovaný ESM bundle všech exportů kitu.
  `react`, `react-dom` a `react/jsx-runtime` zůstávají externí a řeší je
  import mapa prototypu → jediná instance Reactu. Modul vystavuje
  `globalThis.CCUI`; esbuild běží s `keepNames`, takže runtime názvy
  komponent (`Button`, `Card`, …) zůstávají čitelné i po bundlování.
- `runtime/kit.css` — čitelné, neminifikované zkompilované Tailwind CSS tříd
  uvnitř kitu a šablony.
- `runtime/theme.runtime.css` — téma bez `@import` řádků **a bez
  komentářů**. Komentáře musí pryč: browser build Play CDN skenuje
  `@import` i uvnitř `/* */` a jinak si rozbije registraci utility.
- `runtime/exports.json` — katalog exportů `window.CCUI` pro agenta.
- `runtime/prototyp.html` — šablona s vloženými artefakty; v této podobě
  jde i do `skills/prototypuj/assets/` jako kostra pro ChatGPT. Vložené CSS
  i JS zůstávají záměrně členěné do řádků, aby šel výstup číst a ladit.
- `runtime/manifest.json` — verze a zdroje generování.

V běžném prototypování se připravený runtime nepřepisuje. Pro vlastní kit
se nejprve připraví odpovídající browserový modul, CSS, téma a katalog;
CareCloud bundle se nepoužije jako náhrada jiného brandu.
Výsledné HTML upravuje jen označené bloky: `MOCK DATA`, JSX aplikace
v `text/babel` a `== NOVÉ STYLY PROTOTYPU ==` v `text/tailwindcss`.

## Aktualizace po změně `packages/ui`

```bash
npm run sync-ui && npm run verify
```

Nové exporty, tokeny i styly se dostanou do `runtime/` a do assets
skillu automaticky. Externí URL v šabloně (verze Reactu, Babelu,
Tailwind Play CDN, fontu) se mění v `scripts/templates/prototyp.html`.

## Plugin

Kořen obsahuje `plugin.json` (Agent Plugins schema) a šest skillů ve
`skills/`. Podklady skillu `prototypuj` (kostra HTML, katalog
exportů) generuje `sync-ui` do
`skills/prototypuj/assets/` a **commitují se** — distribuce jde přes
GitHub repozitář, takže plugin musí fungovat rovnou po checkoutu bez
spuštění `sync-ui`. Po změně `packages/ui` tedy:

```bash
npm run sync-ui && npm run verify
git add skills/prototypuj/assets/  # runtime je gitignorovaný
```

Po změně guide UI kitu spusť `npm run sync-guide` a commitni
`guide/carecloud/`. Liší-li se použití v HTML prototypu, uprav
`guide/carecloud/html-prototyp.md`. Distribuční složku nesestavuj ručně:
`npm run package-plugin` (viz Vydání níže) přenese manifesty, `assets/`,
`guide/`, `skills/` a README. Generátory, `docs/` a node_modules nejsou
pro používání potřeba.

## Claude Desktop: Cowork a Claude Code

Stejný balíček podporuje Cowork i Claude Code. Skilly a UI kit jsou sdílené
s verzí pro ChatGPT/Codex; Claude metadata jsou v `.claude-plugin/plugin.json`.
`.claude-plugin/marketplace.json` slouží jako katalog pro instalaci z Gitu.

### Instalace v desktopové aplikaci

V Claude otevři **Customize → Plugins** a možnost nahrání vlastního pluginu.
Nahraj ZIP obsahující `.claude-plugin/`, `skills/`, `guide/` a `assets/` přímo v kořeni.
V Cowork nejprve vyber záložku Cowork. Dostupnost může omezit správce účtu.
Vyber skill v nabídce `/` nebo `+` a zadej například:
„Vytvoř celou stránku s přehledem zákazníků podle CareCloud UI kitu.“

### Instalace přes Git v Claude Code

Až budou soubory `.claude-plugin/` publikované na GitHubu, spusť v relaci:

```text
/plugin marketplace add crmcarecloud/ui-kit-prototype
/plugin install ui-kit-prototype@carecloud-plugins
```

Skill vyvolej jako `/ui-kit-prototype:prototypuj` a připoj zadání.
Pro lokální ověření balíčku v terminálu s nainstalovaným Claude Code:

```bash
claude plugin validate /cesta/k/ui-kit-prototype
claude --plugin-dir /cesta/k/ui-kit-prototype
```

### Aktualizace a ověření

Verze a obsah distribuce se řídí sekcí Vydání níže. Ručně nahraný ZIP se
nesynchronizuje s Git repozitářem.
Nastavení aktualizací Git marketplace zkontroluj ve správě pluginů daného klienta.

V obou režimech ověř v nové relaci vytvoření pojmenovaného `prototyp-<nazev>.html`, otevření souboru
v prohlížeči, hledání, filtry, formulář a ovládání dialogů klávesnicí.
Claude musí mít dostupné nástroje pro práci se soubory; v Cowork vyber výstupní
složku, v Code použij pracovní projekt. Náhled uvnitř chatu není zaručen.
Výsledné HTML vyžaduje internet pro CDN, ale nepotřebuje npm ani API server.

Dokumentace:
- https://support.claude.com/en/articles/13837440-use-plugins-in-claude
- https://code.claude.com/docs/en/plugins/manifest-reference
- https://code.claude.com/docs/en/plugins/create-marketplace

## Devin CLI a Devin Desktop

Devin manifest je `.devin-plugin/plugin.json` (má přednost před
`.claude-plugin/` a kořenovým `plugin.json`). Skilly se objeví jako
`/ui-kit-prototype:<skill>`, např. `/ui-kit-prototype:postav-ui-kit`.

### Instalace

```bash
# Lokálně z tohoto checkoutu — živé editace, jen tento stroj
devin plugins install --local ./ui-kit-prototype

# Z GitHubu po publikování na main
devin plugins install crmcarecloud/ui-kit-prototype

# Plugin ve složce monorepa
devin plugins install crmcarecloud/<repo>#ui-kit-prototype
```

Ověření a správa:

```bash
devin plugins list                    # nainstalované pluginy
devin plugins info ui-kit-prototype   # skilly, pravidla, závislosti
devin plugins update ui-kit-prototype # načte novou verzi z Gitu
```

Instalace bez `--local` se zapisuje do osobního manifestu a načte se
i v cloudových Devin sessions. Lokální instalace zůstává na stroji
a nemusí se při změnách aktualizovat — editace se projeví v další relaci.
Plugin musí fungovat rovnou po checkoutu (commitnuté `skills/`, `guide/`
a generované podklady skillů), stejně jako u Claude instalace přes Git.

## Vydání a kontrola instalace (0.2.0)

Při vydání změň verzi na všech čtyřech místech: `plugin.json`,
`.claude-plugin/plugin.json`, `.devin-plugin/plugin.json` a `package.json`.
`validate-plugin` neshodu odmítne.

Ve zdrojovém repozitáři po kontrolách vytvoř kompletní distribuční složku:

```bash
npm run sync-guide && npm run sync-ui
npm run verify
npm run validate-plugin
npm run test:package
npm run package-plugin -- --output /cesta/mimo-repozitar/ui-kit-prototype-0.2.0
```

Výstupní adresář nesmí existovat. Balík zahrnuje kořenový `plugin.json`,
marketplace a klientské manifesty, `assets/`, `guide/`, všechny skilly
včetně docs kostry a README. Vynechá `.git`, `.idea`, `node_modules`,
`dist` i generované `runtime`. Validátor kontroluje výstup znovu.
Kořenový `plugin.json` se nesmí při přenosu do distribučního Git repozitáře
vynechat: právě on nese OpenAI logo a composerIcon. Samotný obrázek nestačí.

Publikuj obsah této složky do kořene distribučního repozitáře podle
zvoleného procesu. Pro ZIP instalaci zabal obsah včetně skrytých manifestů.
Verze musí odpovídat ve všech klientských manifestech. Následně obnov
instalaci ze správného zdroje a v novém chatu ověř všech šest skillů,
společný guide a ikonu. Nainstalovaná kopie musí obsahovat kořenový manifest,
logo a `priprav-guidelines-styly`; cache ručně neupravuj. Zvýšení verze
samo nenahrazuje publikování a obnovení instalace.

`verify` je funkční test zákaznického dema v HTML kostře, nikoli univerzální
test libovolného prototypu. U jiného výstupu se ověřují jeho vlastní scénáře.
`verify:docs` kontroluje distribuci docs kostry; při přizpůsobení kitu doplň
kontroly jeho komponent. Selhání spuštění prohlížeče není úspěšný test UI.

## Projektový web se sdílenými komponentami

Skill [publikuj-web](skills/publikuj-web/SKILL.md) přidává režim projektového
webu. Hlavní stránka a podstránky jsou čitelná HTML s inline Reactem.
Stránky i živé ukázky lze upravovat ve stejné pracovní kopii a používají
společné moduly a CSS v projektové složce `ui/`. Přibalený CareCloud kit
se při založení vybalí jako sdílený neminifikovaný ESM modul a CSS. Další
projektové komponenty mohou být samostatné moduly bez kompilace.

```bash
node skills/publikuj-web/project-web.mjs init ./main-ui main-ui "Main UI"
node skills/publikuj-web/project-web.mjs prepare ./main-ui
```

Pro lokální náhled servíruj nadřazený adresář přes HTTP, například
pomocí `python3 -m http.server 8000`. Stránky projektu otevírej pod jeho
URL, například `/main-ui/index.html`.

Nové stránky založ podle `pages/ukazka.html`. Podstránky se zařadí do
projektového seznamu při `prepare` nebo `publish`. Prohlížeč načítá React
ze stejného CDN jako samostatný prototyp. Hosting musí servírovat `.mjs`
jako JavaScript. Pro editované HTML, CSS a moduly nastav `Cache-Control: no-cache`,
aby prohlížeč při obnovení načetl aktuální verzi.

Pro nasazení připrav vyhrazený statický HTTPS webroot a SFTP účet s právy
k tomuto prostoru. Potvrď identitu SSH hostitele a přidej jeho ověřený klíč
do known_hosts. Pro přihlášení jménem a heslem spusť na macOS po uložení
profilu příkaz `password`. Klíčenka se zeptá na heslo přímo v terminálu.
Profil bez tohoto kroku používá SSH klíč.

```bash
node skills/publikuj-web/project-web.mjs configure sftp.example.test editor /www/projects
node skills/publikuj-web/project-web.mjs password
node skills/publikuj-web/project-web.mjs publish ./main-ui
node skills/publikuj-web/project-web.mjs pull main-ui ./main-ui-upravy
```

Konfigurace se ukládá do `~/.config/carecloud-project-web/config.json`,
alternativně na cestu z `CARECLOUD_WEB_CONFIG`. Obsahuje host, účet, port, vzdálenou cestu a způsob přihlášení.
Při změně hesla spusť příkaz `password` znovu. Pro změnu uprav nesekretní profil nebo zvol jiný
soubor. Zámek chrání společný katalog během publikace. Publikované stránky
lze otevřít přes HTTPS bez SFTP přístupu. Sdílený kořen webu obsahuje
generovaný `index.html` a `projects.json` a musí být vyhrazený těmto projektům.

SFTP server musí podporovat atomické přejmenování OpenSSH. HTTPS hosting
má blokovat soubory a složky začínající tečkou. Aktualizace nejprve nahraje
celý obsah do dočasného adresáře a pak vymění jednotlivé soubory.
Úpravy vzdálených souborů prováděj přes tento postup, protože přímá změna
přes SFTP klienta neaktualizuje kontrolní součty.
Mazání lokálních stránek je vyřadí z rozcestníku, odpovídající staré URL
na serveru však musí odstranit správce. Při přerušeném spojení může zůstat
prázdný adresář `.carecloud-publish-lock`. Správce ho může odstranit po
ověření, že publikování už neběží.

Pro první publikaci na `https://ui-kits.jakubpexa.cz/` stačí existující
webový kořen s právem zápisu pro SFTP účet. První publikace sama vytvoří
katalog a adresář projektu. Pro ověření mapování může správce dočasně
nahrát samostatný soubor `hosting-test.txt` a otevřít odpovídající HTTPS URL.
