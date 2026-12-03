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

- `carecloud/design-zasady.md` — výchozí pravidla vzhledu a chování.
- `carecloud/06-design-zasady.md` — adaptace design zásad pro přibalený
  browserový runtime; při HTML prototypování čti tuto verzi. Při změně
  společných design pravidel zkontroluj soulad s `design-zasady.md`.
- `carecloud/00-system.md` až `05-pravidla.md` — použití browserového kitu,
  layout, formuláře, data, překryvky a kontrola HTML prototypu. Browserové
  příklady platí pro `window.CCUI`; docs aplikace importuje skutečný kit
  podle jeho package exportů, nikoli tento globální objekt.
- `templates/brandbook.md` — prázdná kostra k vyplnění, ne hotový brandbook.
- `templates/skin-template.css` — CareCloud tokenová struktura včetně
  povinného bloku vestavěných animací; pro jiný brand respektuj jeho
  tokeny a hodnoty.

Čti jen soubory relevantní pro konkrétní práci. Projektové guide vznikají
v projektu; tato složka je výchozí součást pluginu a při zákaznickém zadání
se nepřepisuje. Runtime a exporty CareCloud zůstávají v
`../skills/prototypuj/assets/`. `sync-ui` guide negeneruje ani nepřepisuje.

Při distribuci přibal celé `guide/` vedle `skills/`. Samotné zkopírování
jednoho skillu bez společných podkladů a potřebných sesterských skillů
není kompletní instalace tohoto pluginu.
