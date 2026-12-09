# CareCloud guide v samostatném HTML prototypu

Soubory `00-system.md` až `06-design-zasady.md` jsou doslovná kopie guide
CareCloud UI kitu a popisují použití kitu v aplikaci (monorepo, importy,
build). Pravidla vzhledu a chování z nich platí beze změny. Tento soubor
říká, co se liší, když stavíš jeden HTML soubor nad přibaleným runtime.
Při rozporu má pro HTML prototyp přednost tento soubor.

## Runtime

- Začni kopií `../../skills/prototypuj/assets/prototyp.html`. Zdrojové
  monorepo ani npm nejsou potřeba.
- React a ReactDOM načítá existující import mapa; nepřidávej druhou instanci.
- Komponenty a utility ber z `window.CCUI`, například
  `const { Button, Dialog, cn } = window.CCUI`.
- Dostupné názvy ověř v `../../skills/prototypuj/assets/exports.json`.
- Zkompilované CSS kitu i téma jsou vložené v HTML. Hodnoty tokenů čti
  z tohoto vloženého tématu.
- Vložený runtime, CSS kitu a téma nepřepisuj. Obnovuje je správce pluginu
  podle README, ne agent při tvorbě prototypu.

## Co z guide v prototypu nahradit

| Guide říká | V HTML prototypu |
| --- | --- |
| `import { … } from 'ui'` | `const { … } = window.CCUI` |
| Napojení stylů (`@import`, `@source`, `resolve.dedupe`) | Neplatí — styly jsou vložené, nepřidávej CSS importy ani `@source` |
| Hledej v `ui`, potom ve `web/components/ui` | Hledej v `exports.json`; aplikační komponenty `web/` nejsou přibalené |
| `AppShell` z `web/components/campaigns` | Shell (sidebar, header, `<main>`) sestav v JSX z exportovaných komponent |
| Aplikační picker entity z API | `Dialog` s filtrovaným seznamem nad mock daty |
| Aplikační `date-time-picker`, `time-picker` | `Input` s odpovídajícím typem nebo složení z dostupných komponent |
| Lišta `cc-async-loader` | `Progress` nebo `Spinner` řízený simulovaným stavem |
| Kam co patří (`packages/ui/src`, `web/components`) | Nové komponenty do bloku `NOVÉ KOMPONENTY`, nové styly do bloku `NOVÉ STYLY PROTOTYPU` |
| Ověření přes `npm run typecheck`, lint a build | Otevři HTML přes `file://` s internetem — viz níže |

## Pohyb

Používej vestavěné animace runtime podle účelu. Vlastní keyframes přidávej
jen v bloku nových stylů a jen s jasným důvodem (orientace, zpětná vazba).

## Ověření

Otevři výsledné HTML přes `file://` s připojením k internetu. Zkontroluj
konzoli, navigaci, formuláře, dialogy, ovládání klávesnicí a mobilní šířku
kolem 375 px. Pokud nemáš prohlížeč k dispozici, uveď, že běh nebyl ověřen.
Kontroly npm z monorepa se na samostatný HTML soubor nevztahují.
