# Společné podklady pluginu

Tuto složku sdílejí `ui-design-lead`, `prototypuj`, `postav-ui-kit`, `priprav-guidelines-styly`,
`postav-komponentu` a `postav-ui-kit-docs`. Cesty v tomto dokumentu jsou relativní k `guide/`;
cesty ve skillech se vyhodnocují vůči adresáři daného `SKILL.md`, nikoli
vůči pracovnímu adresáři zákaznického projektu.

## Výběr zdroje pravdy

1. Respektuj explicitní zadání a instrukce cílového projektu.
2. Vyhledej jeho brandbook, design guidelines, tokeny, komponenty a docs.
   Použij existující názvy a umístění; projektové podklady mají přednost.
3. Bez vlastních podkladů použij `carecloud/`. Při neúplném vlastním guide
   doplň chybějící pravidla podle projektu s uvedenými předpoklady,
   nepřidávej automaticky CareCloud brand hodnoty nebo komponentové API.

## Obsah

- `carecloud/00-system.md` až `06-design-zasady.md` — CareCloud guide:
  systém a tokeny, layout, formuláře, data, překryvky, pravidla
  s checklistem a design zásady. Jde o doslovnou kopii guide UI kitu;
  příklady popisují použití kitu v aplikaci.
- `carecloud/html-prototyp.md` — čím se guide liší v samostatném HTML
  prototypu nad `window.CCUI`. Při HTML prototypování ho čti vždy
  a při rozporu mu dej přednost.
- `templates/brandbook.md` — prázdná kostra k vyplnění, ne hotový brandbook.
- `templates/skin-template.css` — CareCloud tokenová struktura včetně
  povinného bloku vestavěných animací; pro jiný brand respektuj jeho
  tokeny a hodnoty.

Čti jen soubory relevantní pro konkrétní práci. Projektové guide vznikají
v projektu; tato složka je výchozí součást pluginu a při zákaznickém zadání
se nepřepisuje. Runtime a exporty CareCloud zůstávají v
`../skills/prototypuj/assets/`.

Při distribuci přibal celé `guide/` vedle `skills/`. Samotné zkopírování
jednoho skillu bez společných podkladů a potřebných sesterských skillů
není kompletní instalace tohoto pluginu.

## Údržba (pro správce pluginu)

Soubory `carecloud/0*.md` se v pluginu needitují. Zdrojem pravdy je guide
UI kitu (`ui-kit-docs/guide/` v monorepu). Po jeho změně spusť v kořeni
pluginu `npm run sync-guide` a výsledek commitni; `npm run validate-plugin`
shodu hlídá, kdykoli je zdroj dostupný. Plugin tak nese vlastní kopii
a funguje i samostatně. `carecloud/html-prototyp.md` a `templates/` patří
pluginu a udržují se ručně.
