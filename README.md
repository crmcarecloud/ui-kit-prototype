# ui-kit-prototype

Plugin pro ChatGPT/Codex, Claude a Devin tvoří proklikávací prototypy jako
HTML podstránky online projektů. Stránky používají React JSX přes Babel
Standalone, sdílený ESM kit a CSS z projektového `ui/`. Plugin také umí
vytvořit UI kit, design guide a jeho dokumentaci.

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

## Prototypování v projektu

`/prototypuj` nejdřív najde cílový projekt a jeho pracovní kopii. Výstup
přidá nebo upraví v projektovém `pages/` a po publikaci předá HTTPS adresu.
Projektové guide a skutečné komponenty mají přednost. Nový CareCloud
projekt může použít přibalený kit, jehož moduly a CSS přenese `init` do `ui/`.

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
s tokenovou šablonou. Všech sedm skillů používá `guide/README.md`.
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
npm run validate-plugin  # manifesty, ikony, odkazy, runtime a docs kostra
npm run test:package     # testy vadného balíčku a bezpečného balení
npm run test:project-web # distribuovaný projektový web, bez prohlížeče
npm run verify:docs -- http://localhost:5173  # test spuštěné docs kostry
```

Příkazy výše jsou pro zdrojový repozitář správce, ne pro čistou
distribuci pluginu. Docs kostra má vlastní package.json a README.

`verify:docs` používá puppeteer-core + lokální Google Chrome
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
skills/prototypuj/SKILL.md   – tvorba HTML podstránek projektu
skills/publikuj-web/assets/site/ – šablony online projektu
skills/publikuj-web/assets/carecloud-ui/ – přibalený ESM kit, CSS a exporty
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
scripts/sync-ui.mjs          – generátor browserových artefaktů
scripts/sync-guide.mjs       – přenos guide ze zdroje pravdy
scripts/verify-docs.mjs      – ověření spuštěné docs kostry
scripts/validate-plugin.mjs  – kontrola manifestů, odkazů a podkladů
scripts/package-plugin.mjs   – sestavení distribuční složky
scripts/shims/               – ESM shimy (use-sync-external-store)
docs/ROADMAP.md              – interní plán a historie rozhodnutí
runtime/                     – vygenerované artefakty (gitignorované)
```

## Jak to funguje

`sync-ui` z `packages/ui` sestaví čitelný browserový ESM, Tailwind CSS a
katalog exportů do `runtime/`. Zkopíruje je do
`skills/publikuj-web/assets/carecloud-ui/` pro distribuci. Nový projekt je
při `init` dostane do svého `ui/`. React a React DOM dodává import mapa
projektových HTML stránek. Vlastní kit lze připojit stejným způsobem přes
jeho browserový ESM a CSS.

## Aktualizace po změně `packages/ui`

```bash
npm run sync-ui
npm run test:project-web
```

Změněné soubory v `skills/publikuj-web/assets/carecloud-ui/` patří do
distribuce pluginu. Obsah `runtime/` je ignorovaný Gitem. Aktualizaci
kitu v existujícím webu řeš v jeho pracovní kopii projektu.

## Plugin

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

## Vydání a kontrola instalace (0.2.1)

Při vydání změň verzi na všech čtyřech místech: `plugin.json`,
`.claude-plugin/plugin.json`, `.devin-plugin/plugin.json` a `package.json`.
`validate-plugin` neshodu odmítne.

Pro vydání opakuj validaci a balení v čistém checkoutu vydávané revize.
Ve zdrojovém repozitáři po kontrolách vytvoř kompletní distribuční složku:

```bash
npm run sync-guide && npm run sync-ui
npm run test:project-web
npm run validate-plugin
npm run test:package
npm run package-plugin -- --output /cesta/mimo-repozitar/ui-kit-prototype-0.2.1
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
instalaci ze správného zdroje a v novém chatu ověř všech sedm skillů,
společný guide a ikonu. Nainstalovaná kopie musí obsahovat kořenový manifest,
logo a `priprav-guidelines-styly`; cache ručně neupravuj. Zvýšení verze
samo nenahrazuje publikování a obnovení instalace.

`test:project-web` ověřuje připravenou distribuci a projektové workflow.
`verify:docs` kontroluje spuštěnou docs kostru.

## Projektový web se sdílenými komponentami

Skill [publikuj-web](skills/publikuj-web/SKILL.md) přidává režim projektového
webu. Hlavní stránka, podstránky a živé ukázky jsou čitelná HTML s inline
React JSX, které překládá Babel Standalone přímo v prohlížeči.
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

Nové stránky založ podle `pages/ukazka.html`. Příkazy `prepare` a `publish` automaticky přepočítají společný
`?v=` podle obsahu místních CSS a JS souborů a aktualizují HTML, import mapy,
importy modulů a CSS odkazy. Opakování bez změny obsahu zachová stejný token.
Podstránky se zařadí do
projektového seznamu při `prepare` nebo `publish`. Prohlížeč načítá React
a Babel Standalone z CDN. Hosting musí servírovat `.mjs`
jako JavaScript. Pro editované HTML, CSS a moduly nastav `Cache-Control: no-cache`,
aby prohlížeč při obnovení načetl aktuální verzi.

### Vyhledání projektů

`node skills/publikuj-web/project-web.mjs list /cesta/k/pracovni-slozce`
načte veřejný katalog a připojí místní cesty podle shody slugu v
`project.json`. Kontroluje uvedenou složku a její přímé podsložky.
Vyhledání je dostupné bez FTPS hesla a nemění žádné soubory.

### Synchronizace před úpravou

`node skills/publikuj-web/project-web.mjs sync ./main-ui` stáhne projekt
z FTPS a ověří všechny soubory proti kontrolním součtům publikované revize.
Výstup uvádí rozdíly v projektu i v `ui/`, včetně katalogu exportů.
Aktuální pracovní kopii ponechá. Jestliže se publikovaná revize posunula,
uloží ověřený stav vedle původní složky. Při rozpracovaných změnách je
potřeba je přenést do ověřené kopie. Příkaz `publish` ověří vzdálenou
revizi a skutečný obsah souborů znovu pod publikačním zámkem.

### Publikování na ui-kits.jakubpexa.cz

Veřejným katalogem je `https://ui-kits.jakubpexa.cz/`. Při první práci,
která vyžaduje FTPS, spusť v terminálu na macOS:

```bash
node skills/publikuj-web/project-web.mjs setup
```

Průvodce se zeptá na FTPS host, uživatele, port a kořen subdomény.
Profil ukládá do `~/.config/carecloud-project-web/config.json` s právy
pro vlastníka. Heslo zadáš do skryté výzvy klíčenky macOS. Katalog můžeš
číst i bez profilu. Pro změnu hesla použij `password`, pro změnu nastavení
znovu `setup`. Při publikaci nástroj ověří spojení FTPS kořene s veřejným webem.

```bash
node skills/publikuj-web/project-web.mjs publish ./main-ui
node skills/publikuj-web/project-web.mjs pull main-ui ./main-ui-upravy
node skills/publikuj-web/project-web.mjs recover main-ui
```

Příkaz `recover` naváže na připravenou publikaci složenou ze souborů
v dočasném adresáři serveru. Dokončí zbývající soubory a znovu ověří jejich
kontrolní součty. Potom aktualizuje veřejný katalog. Před další prací
spusť `sync`. Zůstane-li po pádu procesu publikační zámek, správce ho
odstraní až po ověření, že žádná publikace neběží.

Hosting musí blokovat přes HTTPS soubory a složky začínající tečkou.
Aktualizace nejprve nahraje celý obsah do dočasného adresáře a pak vymění
jednotlivé soubory. Úpravy prováděj přes plugin, protože přímé změny přes FTP
klienta neaktualizují kontrolní součty. Mazání lokálních stránek je vyřadí
z rozcestníku. Staré soubory na hostingu odstraňuje správce. Při přerušeném
spojení může zůstat prázdný adresář `.carecloud-publish-lock`, který
správce odstraní po ověření, že publikování už neběží.
