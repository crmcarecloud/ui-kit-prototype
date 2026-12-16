---
name: postav-ui-kit-docs
description: Vytvoř nebo aktualizuj procházetelnou dokumentaci UI kitu s živými React ukázkami, kódem, popisem API, katalogem komponent, tokeny, guide a playgroundem. Zachovej technologii a podobu existujících docs; spouští se samostatně na vyžádání, není součástí pipeline postav-ui-kit.
---

# /postav-ui-kit-docs — živá dokumentace UI kitu

Pro publikovaný statický projekt se společným `ui/` přizpůsob jeho živé
HTML docs podle `../publikuj-web/SKILL.md` a zachovej přímé importy ze
stejných modulů, které používají stránky projektu.

Vytváříš spustitelnou dokumentační aplikaci nad skutečným UI kitem.
Uživatel v ní prochází komponenty, zkouší jejich chování a získá přesný
popis i použitelný kód. Nejde o statické obrázky ani o nové implementace
zdokumentovaných komponent. Výstup HTML prototypů stále řeší
`../prototypuj/SKILL.md`; docs jeho živé JSX v HTML nenahrazují.

## Při delegaci od UI Design Leada

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `ui-design-lead` znovu nevolej. Pokud není dostupná vnořená
delegace, předej orchestrátorovi přesný brief chybějícího kroku a přeruš
úpravy jeho souborů. Předej bod obnovení a ukonči aktuální tah,
nečekej aktivně na dalšího pracovníka. Po kontrole dílčí práce tě
orchestrátor obnoví s výsledkem. Při samostatném spuštění platí běžný postup níže.

## Vstupy, guide a technologie

Prohlédni projektové instrukce, existující docs, zdrojový kit/exporty,
téma/tokeny, katalog API, guide a konfiguraci závislostí. Pro výběr guide
přečti `../../guide/README.md`: projektové podklady mají přednost;
CareCloud pravidla jsou společně v `../../guide/carecloud/`. U vlastního
brandu nepřebírej CareCloud barvy, texty ani komponentové API.

Zachovej **použitou technologii a strukturu existujících docs** — routing,
registry, build, styly i zavedené komponenty dokumentačního rozhraní.
Nevytvářej druhou dokumentaci vedle funkční stávající a nepřeváděj ji
automaticky na Storybook, jiný framework nebo generátor dokumentace.

Pokud je dostupné referenční `ui-kit-docs` (typicky sourozenec pluginu
v monorepu), přečti `package.json`, Vite/TS konfiguraci, `src/App.tsx`,
`src/lib/registry.tsx`, `src/components/DemoCard.tsx`, `src/demos/` a
stránky Components, Tokens, Guide, Skinning a Playground. Převezmi
uspořádání a vhodné části, importy a obsah přizpůsob cílovému kitu.
Odkaz na tento checkout nesmí být runtime závislostí výstupu.

Pro nové docs bez existujícího stacku použij stejný technologický základ
jako reference: **React + TypeScript + Vite + Tailwind CSS 4**, React a
Tailwind integrace pro Vite. Použij kompatibilní verze z projektu a jeho
package manager; nové verze ověř společně, nekopíruj naslepo celý seznam
závislostí reference. UI stav na props a v demech zůstává v Reactu.
Pokud existující kit potřebuje jiný stylový systém, zachovej jeho
kontrakt a připojení CSS; docs nemají vyvolat migraci samotného kitu.

## Spustitelná kostra pro nové docs

`assets/docs-template/` obsahuje funkční React + TypeScript + Vite +
Tailwind 4 aplikaci. Pokud cílový projekt docs ještě nemá, zkopíruj tuto
kostru do zvoleného adresáře a postupuj podle jejího `README.md`.
Obsahuje navigaci, hledání, detail s náhledem/kódem/použitím/props,
stránku společných props s trvalými kotvami, playground, computed tokeny,
skiny a guide načtené při buildu. Zdrojové soubory kostry jsou členěné
a čitelné (`src/lib/`, `src/components/`, `src/pages/`, `src/styles/`);
tento styl zachovej i v kódu, který do docs přidáš.

Ukázkový `sample-kit.tsx` a jeho téma slouží pouze k ověření kostry.
Před předáním napoj `kit-adapter.ts`, registry a katalog na skutečný kit,
odstraň sample implementace a označení přepni až po integraci. Katalog
má jediný zdroj metadat; renderery nejsou druhou evidencí API. Kostra
nenahrazuje chybějící skutečné komponenty. Existující docs touto kostrou
nepřepisuj a zachovej jejich stack. Spusť `npm run typecheck`,
`npm run build` a proveď browserové kontroly uvedené v README.

## Samostatné spuštění a delegace

- Samostatně vytvoř nebo aktualizuj docs nad dostupným kitem; stavbu
  celého kitu nevyvolávej jen proto, že chybí dokumentace.
- Při delegaci od orchestrátora převezmi dokončené komponenty, guide,
  katalogové záznamy a vlastnictví docs souborů. Orchestrátor čeká na
  výsledek; neprobíhá souběžná úprava registru a katalogu.
- Chybějící komponentu či variantu kitu nepřepisuj falešným demem.
  V delegovaném režimu vrať přesný požadavek orchestrátorovi. Při
  samostatném zadání, které zahrnuje její doplnění, použij sekvenčně
  `../postav-komponentu/SKILL.md`, počkej, zkontroluj a teprve potom
  napoj demo. Bez potřebné delegace nebo zdrojů uveď konkrétní blokaci.
- Tokeny, guide a API kitu neměň kvůli vzhledu docs. Obsah doplňuj
  podle zdrojů; rozpor v API nahlas, nevymýšlej nepodporované props.

## Podoba dokumentace

Zachovej následující funkce reference; při aktualizaci je napoj do
existujícího rozhraní místo vytváření paralelního systému.

1. **Navigace a katalog:** boční navigace po účelových kategoriích
   (např. Základy, Formuláře, Překryvky, Navigace, Data a layout), index
   komponent s krátkým popisem, vyhledávání podle názvu/účelu a klávesové
   ovládání. Každá komponenta má stabilní adresu; fungují přímé odkazy,
   historie a obnova stránky. Pro novou samostatnou docs aplikaci stačí
   hash routing jako v referenci. Na mobilu je navigace dostupná z menu.
2. **Detail komponenty:** název a účel, kdy ji použít, přepnutí živého
   náhledu a kódu, kopírovatelný import a příklad použití. Každá stránka
   komponenty má povinně tabulku props zahrnující hlavní nastavitelné props
   rootu i významných podčástí. U každé prop uveď název, dotčenou komponentu,
   TypeScript typ, hodnoty číselníku, výchozí hodnotu, povinnost, stručný
   český popis a relevantní události. Rozliš kontrolované a nekontrolované
   použití, pokud API obojí nabízí. Nepiš neexistující props; hodnoty ověř
   proti typům a implementaci kitu. Děděné HTML/Base UI props nemusíš
   rozepisovat jednu po jedné, pokud na ně tabulka přesně odkazuje podle
   dalšího bodu.
3. **Společné props a číselníky:** opakované základní props a koncepty
   sjednoť na samostatné prolinkované stránce (například `#/props`). Musí
   mít trvalé kotvy pro deep linky a pokrývat vše z následujícího, co API
   kitu skutečně má: `className`, `children`, `render`, předávané HTML
   props, předávané props primitiv (např. Base UI),
   kontrolované/nekontrolované dvojice (`value`, `checked`, `open`,
   `pressed`), `disabled`, `variant`, `size`, `orientation` a positioning
   překryvek (`side`, `align`, offsety). Co kit nemá, nedoplňuj. Tabulky jednotlivých komponent na
   tyto kotvy odkazují přímo z názvu prop; stejný popis nekopíruj do každé
   komponenty. Konkrétní povolené hodnoty `variant`, `size` a dalších
   číselníků zůstávají v tabulce příslušné komponenty, protože se liší.
4. **Živé ukázky:** importují skutečné exporty cílového kitu. Zahrnují
   běžné použití, varianty a relevantní stavy (disabled, invalid, loading,
   prázdná data, otevřený overlay). Interakce fungují s lokálními mock
   daty a bez produkčního API. Ukázka kódu odpovídá vykreslenému demu;
   zdroj sdílej například přes Vite `?raw` nebo jiný zavedený mechanismus.
   Ukazuj jen reálné použití komponenty a její chování udělej viditelné
   (scroll, přepínání, sbalení). Místo skutečných značek a osob použij
   neutrální placeholdery. Ukázka, jejímž smyslem je konkrétní barva, tón
   nebo pozadí, má pevné plochy a v tmavém režimu se nemění; chování
   motivu ukaž dvěma pevnými ukázkami vedle sebe. Párové varianty mají
   stejné ohraničení a mřížky ukázek zarovnávej nahoru (`items-start`).
5. **Tokeny:** zobraz názvy, skutečné hodnoty a vzorky barev, typografie,
   spacingu, radiusů, stínů a pohybu podle tématu. Hodnoty čti ze stejného
   zdroje jako kit, při přepnutí skinu přepočítej náhled. Neudržuj ruční
   druhou paletu vydávanou za skutečné tokeny.
6. **Guide:** zobraz zvolený brandbook, design guidelines i tematické
   soubory guide (systém, layout, formuláře, data a stavy, překryvky,
   pohyb, pravidla) včetně navigace na jednotlivá pravidla. Načítej
   projektové zdrojové soubory při buildu; nekopíruj jejich text do
   komponent. U CareCloud fallbacku
   přenes potřebné společné guide do cílového projektu s uvedením zdroje,
   aby docs fungovaly bez instalovaného pluginu. Udržuj jedinou projektovou
   kopii používanou docs i dalšími skilly.
7. **Skinování a playground:** vysvětli napojení tématu a nabídni změnu
   dostupných skinů. Playground mění props/stav vybraných komponent a
   současně aktualizuje kopírovatelný kód. Přepínač dark režimu musí
   ovlivnit i portálované overlaye; RTL náhled přidej, podporuje-li jej kit.
   Vlastní experimentální skin v playgroundu označ a umožni reset, neměň
   jím trvale zdrojové tokeny.

Texty používej v jazyce projektu (CareCloud výchozí česky). Rozhraní docs
stav na existujících komponentách kitu, přístupných popiscích a jeho
sémantických tokenech; neklonuj stejné prvky do soukromé knihovny docs.

## Registry a katalog jako společný zdroj

Navazuj na existující registry. Pro nové docs může `src/lib/registry.tsx`
seskupovat záznamy s `slug`, `title`, `description`, `usage`, `demo` a
zdrojem ukázky; doplň metadata API a vazby na export a zdrojový soubor.
Z jednoho registru odvozuj navigaci, index, hledání a předchozí/další
komponentu. Nevytvářej zvlášť ručně synchronizované seznamy pro každou stránku.
Metadata props udržuj jako strojově čitelný zdroj (typicky
`src/lib/component-props.ts` plus sdílené definice v `src/lib/props.ts`) a
napoj je do záznamu komponenty v registry. Pokud už props nese katalog,
řádky tabulek z něj odvozuj, jako to dělá přibalená kostra; nezakládej
druhou ručně udržovanou evidenci. Zajisti, aby každý katalogový
`slug` měl props metadata; nová komponenta bez nich není hotová.

Strojově čitelný `component-catalog.json` používaný skillem `prototypuj`
obsahuje exporty, props, varianty, stavy, příklady a cesty ke zdrojům/demům.
Navazuj na existující katalog; serializovatelná metadata buď importuj do
registry, nebo je z něj deterministicky exportuj. Renderovací funkce do
JSON nepatří. Uveď příkaz pro aktualizaci a zkontroluj soulad katalogu se
skutečnými exporty. Exporty podčástí mohou patřit do společné rodiny
komponenty; nevytvářej jednu stránku pro každou grafickou variantu.

## Soubory a spuštění

Respektuj existující umístění; nové docs mohou být `ui-kit-docs/` vedle
kitu nebo `ui-kit/docs/`. Minimální konkrétní implementace zahrnuje:

```text
package.json                 # nebo scripts v existujícím package kitu
index.html
vite.config.ts
tsconfig.json
src/main.tsx
src/App.tsx
src/lib/registry.tsx
src/components/DemoCard.tsx
src/components/PropsTable.tsx
src/lib/props.ts
src/lib/component-props.ts
src/demos/*.tsx
src/pages/{Components,Tokens,Guide,Skinning,Playground,Props}.tsx
src/styles/globals.css       # + téma kitu
README.md                    # instalace, spuštění, kontroly, přidání komponenty
```

Dodej funkční skripty `dev`, `build`, `typecheck`, `preview` a zavedený
lint; při integraci do kořenového balíčku použij například `dev:docs` a
`build:docs`. README uvádí přesné příkazy a pracovní adresář. Dokumentace
se spouští přes HTTP nebo HTTPS, například vývojovým serverem nebo
jako sestavená aplikace.

Kit připoj přes skutečný workspace/package import nebo zdrojový alias,
nikoli přes absolutní cestu autora pluginu. Vite nakonfiguruj podle
umístění vstupního HTML. Sdílej jedinou instanci Reactu a podle potřeby
peer knihoven (`resolve.dedupe` u lokálně linkovaného kitu). Typecheck
musí zahrnout zdroje docs i používané API kitu. Tailwind 4 připoj přes
Vite plugin, importuj skutečné téma a zahrň zdroje kitu i dem do skenování
(`@source` pro externí zdrojový balíček). Nekopíruj CSS kitu do docs.

## Ověření a předání

Spusť dostupný typecheck, lint a build docs. Otevři aplikaci a ověř
katalog → detail → náhled/kód/použití/props, hledání, přímý odkaz a historii,
deep link ze záznamu `className` nebo jiné sdílené prop na stránku společných
props, změnu props v playgroundu, formulář nebo overlay klávesnicí, dostupné
skiny a mobilní navigaci. Změněné ukázky zkontroluj na šířce 375 px
a ve světlém i tmavém režimu. Zkontroluj, že props tabulka existuje u všech
komponent v katalogu, povinnost a číselníky odpovídají implementaci a zobrazené
API i kód souhlasí s reálnými exporty; konzole nesmí skrývat chybějící importy
či duplicitní React.

Při aktualizaci ověř změněná dema a společnou navigaci. Nové nebo
upravené generátory katalogu spusť a zkontroluj jejich výstup. Pokud
prostředí neumožní instalaci, build či spuštění prohlížeče, odděl provedené
kontroly od neprovedených a uveď konkrétní důvod; neoznačuj docs za ověřené.

Předej cestu k dokumentaci, příkazy, zvolený stack a guide, pokrytí
komponent, aktualizovaný katalog a výsledky kontrol. Do README popiš,
jak přidat demo a záznam tak, aby se promítly do navigace i katalogu.
Publikování či nasazení není automatickou součástí vytvoření docs.
