---
name: publikuj-web
description: Vytvoř nebo uprav CareCloud projektový web s čitelnými HTML stránkami, společnými ESM komponentami a živou dokumentací. Podporuje jednorázové uložení FTPS hesla, stažení a publikování.
---

# Projektový web

Použij pro více HTML stránek, které tvoří jeden projekt a mají vlastní URL.
Každá stránka má čitelné inline React JSX a importuje existující komponenty
z projektového `ui/`. Drž pořadí import mapa, Babel Standalone, potom
aplikační skript s `type="text/babel"`, `data-type="module"` a `data-presets="react"`. Živé ukázky v `ui-kit-docs/` importují stejné soubory.
Pro stylování použij sdílené CSS a projektový guide. Úprava sdíleného modulu
nebo CSS se po publikování projeví ve všech konzumentech po obnovení stránky.

## Lokální tvorba a úprava

1. Nový projekt založ příkazem `init SLOŽKA SLUG "NÁZEV"`. Přibalený
   CareCloud kit je výchozí. Pokud už projekt používá vlastní kit, navazuj
   na jeho browserový ESM vstup a styly a přizpůsob jim příklady a docs.
2. Existující projekt upravuj ve stažené pracovní kopii. Příkaz
   `pull SLUG NOVÁ-SLOŽKA` zachytí revizi potřebnou pro pozdější publikování.
3. Pro novou stránku použij jako vzor `pages/ukazka.html`. Přidej vlastní
   HTML do `pages/` a použij krátký pomlčkový slug. Pro vlastní sdílenou
   komponentu přidej samostatný neminifikovaný `.mjs` soubor do `ui/`
   a exportuj jej z jeho vstupu. Přidej její ukázku do dokumentace.
4. Spusť `prepare SLOŽKA`. Přegeneruje seznam podstránek se stejnou URL
   napříč projektem. Ověř relativní importy, odkazy, obsah a interakce.
   Respektuj případné omezení uživatele ohledně ověřování v prohlížeči.

Příkazy se volají jako `node project-web.mjs` s absolutní cestou ke skriptu
distribuovanému vedle tohoto skillu.

## FTPS a prohlížení

Výchozí profil používá explicitní FTPS na `tla01.vas-server.cz:21` s účtem
`uikits` a publikuje na `https://ui-kits.jakubpexa.cz/`. Uživatel spustí
`password` v terminálu na macOS a zadá heslo do skryté výzvy klíčenky.
Heslo si nevyžaduj v chatu ani jako argument příkazu. Publikovaný web
se čte přes HTTPS a přístupy ke změnám řídí oprávnění FTPS účtu.
Pro jiný hosting lze vytvořit vlastní profil příkazem `configure`.

Při požadovaném nasazení spusť `publish SLOŽKA` a vrať adresy hlavní a
změněných stránek. Pokud přístup chybí, předej připravenou pracovní složku.
Při konfliktu stáhni aktuální revizi do nové složky a přenes požadované
změny do nové pracovní kopie. Deploy nikdy neřeš přepsáním lokální revize.
