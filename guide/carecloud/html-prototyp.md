# CareCloud HTML stránky v projektovém webu

Pravidla designu, formulářů, rozvržení a interakcí platí i pro prototypy.
Výstupem je HTML podstránka projektového webu načítaná přes HTTP nebo HTTPS.

- Použij pracovní kopii projektu a jako vzor jeho `pages/ukazka.html`.
- Komponenty a utility importuj z projektového `ui/index.mjs`, například
  `import { Button, Dialog, cn } from '../ui/index.mjs'`.
- Dostupné exporty výchozího kitu jsou v
  `../../skills/publikuj-web/assets/carecloud-ui/exports.json`.
- Zachovej import mapu, jednu instanci Reactu a Babel Standalone před
  inline skriptem s `type="text/babel"` a `data-type="module"`.
- Použij sdílené `ui/theme.css` a ověř skutečné API komponent. Rozšíření
  společných stylů patří do projektového CSS.
- Zachovej navigaci, fokus, stavy a interakce se zřetelnými mock daty.
  Přípravu rozcestníku a verzování importů obstará `prepare` nebo `publish`.

Publikování a ověření řídí `../../skills/publikuj-web/SKILL.md`.
