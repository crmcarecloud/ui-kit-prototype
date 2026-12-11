---
name: publikuj-web
description: Vytvoř nebo uprav CareCloud projektový web s čitelnými HTML stránkami, společnými ESM komponentami a živou dokumentací. Vyhledá existující weby a UI kity ve veřejném katalogu, spáruje je s místním projektem a podporuje publikování přes FTPS.
---

# Projektový web

Použij pro více HTML stránek, které tvoří jeden projekt a mají vlastní URL.
Každá stránka má čitelné inline React JSX a importuje existující komponenty
z projektového `ui/`. Drž pořadí import mapa, Babel Standalone, potom
aplikační skript s `type="text/babel"`, `data-type="module"` a `data-presets="react"`. Živé ukázky v `ui-kit-docs/` importují stejné soubory.
Pro stylování použij sdílené CSS a projektový guide. Úprava sdíleného modulu
nebo CSS se po publikování projeví ve všech konzumentech po obnovení stránky.

## Vyhledání existujících projektů

Když se uživatel ptá na existující projekty, weby nebo UI kity nebo chce
pokračovat na publikovaném projektu, nejdřív spusť `list [SLOŽKA]`.
Předej skutečnou pracovní složku uživatele, případně výslovně uvedený
adresář. Příkaz načte veřejný katalog z
`https://ui-kits.jakubpexa.cz/projects.json` bez FTPS hesla a zkontroluje
`project.json` v předané složce i jejích přímých podsložkách.

- Položky se párují podle slugu. Vrať odkazy na publikovaný web a dostupnou
  místní cestu. U dotazu na UI kit přidej odkaz na jeho živou dokumentaci.
- Pokud má projekt více místních kopií, ukaž jejich cesty a před úpravou
  urči správnou kopii podle zadání. Shoda slugu neověřuje aktuálnost obsahu.
- Při nedostupném katalogu uveď chybu a případně nalezené místní projekty.
  Prázdný výsledek po chybě katalogu není důkaz, že na webu žádné projekty nejsou.
- Samotné vyhledání pouze čte. Stažení a publikování použij až při práci,
  která je vyžaduje. Existující složku nepřepisuj.

## Lokální tvorba a úprava

1. Nový projekt založ příkazem `init SLOŽKA SLUG "NÁZEV"`. Přibalený
   CareCloud kit je výchozí. Pokud už projekt používá vlastní kit, navazuj
   na jeho browserový ESM vstup a styly a přizpůsob jim příklady a docs.
2. Před úpravou existujícího projektu spusť `sync SLOŽKA`. Pokud pracovní
   kopie chybí, použij `pull SLUG NOVÁ-SLOŽKA`. Oba příkazy stáhnou aktuální
   soubory přes FTPS a ověří je proti manifestu serveru. `sync` navíc
   porovná místní soubory a vypíše rozdíly v `ui/` jako `kitDifferences`.
   - `current`: pokračuj v původní složce včetně rozpracovaných změn.
   - `use-remote-copy`: pokračuj v nové složce z pole `directory`.
   - `merge-required`: zachovej obě kopie, projdi rozdíly a přenes jen
     zamýšlené úpravy do ověřené kopie. Při nejasném konfliktu si vyžádej
     rozhodnutí uživatele.
   API komponent ověř v aktuálním `ui/index.mjs`, exportech kitu a
   dokumentaci projektu. Přibalený kit použij jako základ nového projektu.
3. Pro novou stránku použij jako vzor `pages/ukazka.html`. Přidej vlastní
   HTML do `pages/` a použij krátký pomlčkový slug. Pro vlastní sdílenou
   komponentu přidej samostatný neminifikovaný `.mjs` soubor do `ui/`
   a exportuj jej z jeho vstupu. Přidej její ukázku do dokumentace.
4. Spusť `prepare SLOŽKA`. Přegeneruje seznam podstránek se stejnou URL
   napříč projektem a podle obsahu sjednotí `?v=` u CSS a JS v HTML,
   import mapách i závislostech. Stejnou přípravu provádí `publish`.
   Tokeny ručně nepřepisuj. Ověř relativní importy, odkazy, obsah a interakce.
   Respektuj případné omezení uživatele ohledně ověřování v prohlížeči.

Příkazy se volají jako `node project-web.mjs` s absolutní cestou ke skriptu
distribuovanému vedle tohoto skillu.

## FTPS a prohlížení

Jediný veřejný katalog je `https://ui-kits.jakubpexa.cz/`. Veřejné
vyhledání a prohlížení fungují bez FTPS profilu. Pokud první stažení
nebo publikování vyžaduje nastavení, nasměruj uživatele na `setup` v terminálu
na macOS. Průvodce uloží host, účet, port a webový kořen do místního
profilu. Heslo patří do skryté výzvy klíčenky nebo do příkazu `password`
při jeho změně. Neptej se na heslo v chatu.

Před požadovaným pushem do Gitu existujícího projektového webu zopakuj
`sync SLOŽKA` a vyřeš případné rozdíly v kitu. Pro FTPS nasazení spusť
`publish SLOŽKA`. Příkaz uvnitř zámku znovu zkontroluje revizi a stáhne
aktuální publikované soubory, aby před zápisem ověřil kontrolní součty.
Při úspěchu vrať adresy hlavní a
změněných stránek. Pokud přístup chybí, předej připravenou pracovní složku.
Při konfliktu stáhni aktuální revizi do nové složky a přenes požadované
změny do nové pracovní kopie. Deploy nikdy neřeš přepsáním lokální revize.


Po přerušení publikace s připraveným průběžným záznamem použij
`recover SLUG` v autorizovaném nasazení. Dokončí obsah i veřejný katalog.
Pak spusť `sync` pro další práci. Pokud zůstal zámek po pádu procesu,
ověř u správce, že žádná publikace neběží, než zámek odstraní.
