---
name: publikuj-web
description: Vytvoř nebo uprav CareCloud projektový web s čitelnými HTML stránkami, společnými ESM komponentami a živou dokumentací. Podporuje jednorázové nastavení SFTP, stažení a publikování.
---

# Projektový web

Použij pro více HTML stránek, které tvoří jeden projekt a mají vlastní URL.
Každá stránka má čitelný inline React a importuje existující komponenty z
projektového `ui/`. Živé ukázky v `ui-kit-docs/` importují stejné soubory.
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

## SFTP a prohlížení

Příkaz `configure HOST USER /REMOTE/ROOT [PORT]` jednou uloží nesekretní
parametry. Uživatel nastaví ověřený klíč hostitele v SSH known_hosts.
Pro přihlášení jménem a heslem uživatel spustí `password` v terminálu na
macOS a zadá heslo přímo do skryté výzvy systémové klíčenky. Stejný příkaz
slouží ke změně uloženého hesla. Heslo si nevyžaduj v chatu ani jako
argument příkazu. Profil bez zadaného hesla používá SSH klíč. Veřejný web se čte přes HTTPS a přístupy ke změnám
řídí oprávnění SFTP účtu.

Při požadovaném nasazení spusť `publish SLOŽKA` a vrať adresy hlavní a
změněných stránek. Pokud přístup chybí, předej připravenou pracovní složku.
Při konfliktu stáhni aktuální revizi do nové složky a přenes požadované
změny do nové pracovní kopie. Deploy nikdy neřeš přepsáním lokální revize.
