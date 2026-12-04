---
name: priprav-guidelines-styly
description: Vytvoř nebo aktualizuj detailní design guide UI kitu — brandbook, design zásady a tematické soubory (systém a tokeny, layout, formuláře, data a stavy, překryvky, pohyb, pravidla s checklistem). Použij samostatně pro doplnění či rozšíření guide, nebo jako delegovanou dávku z postav-ui-kit.
---

# /priprav-guidelines-styly — brandbook, design zásady a tematické soubory

Jsi jednoúkolový stavitel guide. Výsledkem je detailní, použitelný
design guide kitu v `guide/` — ne tokeny, komponenty ani docs.
Nesaháš na `theme.css`, komponenty, katalog ani docs aplikaci;
chybějící podklady nebo rozpory nahlas orchestrátorovi.

## Při delegaci od UI Design Leada

Řiď svěřenou fázi podle tohoto skillu a vrať výsledek nadřazenému
orchestrátorovi; `ui-design-lead` znovu nevolej. Pokud není dostupná vnořená
delegace, předej orchestrátorovi přesný brief chybějícího kroku a přeruš
úpravy jeho souborů. Předej bod obnovení a ukonči aktuální tah,
nečekej aktivně na dalšího pracovníka. Po kontrole dílčí práce tě
orchestrátor obnoví s výsledkem. Při samostatném spuštění platí běžný postup níže.

## Brief a vstupy

Výběr projektových nebo výchozích podkladů popisuje `../../guide/README.md`.
Použij guide předané v briefu; při samostatném spuštění jej vyber podle
tohoto rozcestníku.

Potřebuješ cílový adresář `guide/`, dostupné podklady (brandbook, design
guidelines, naměřené hodnoty ze zdrojů, snímky, stažené CSS/JS assety,
existující tokeny a `theme.css`), inventář komponent a rozhodnutí
z předchozích fází a způsob předání. Skutečné hodnoty z kódu a manuálu
mají přednost před odhadem ze snímku. Rozpor, který rozhodnutí blokuje,
vrať orchestrátorovi; zjistitelné údaje nejdřív dohledávej.

## Dva režimy stejného guide

- **Návrh před implementací:** nejprve stanov závazná pravidla pro stavbu
  aplikace podle projektových podkladů a společné struktury guide. Popiš
  hierarchii, layout, účel komponent, běžné props, role tokenů, formuláře,
  stavy, přístupnost a pohyb. Existující názvy převezmi; pokud kit zatím
  neexistuje, navrhni názvy tokenů/API jako plánovaný kontrakt a označ je
  jako návrh. Nevydávej plán za již implementované exporty. Chybějící
  theme.css nebo katalog v tomto režimu není důvod k zastavení práce.
- **Sladění po implementaci:** porovnej guide s theme.css, exporty a
  katalogem. Doplň ověřené názvy, props a příklady a odstraň překonané
  poznámky návrhu. Pravidla zůstávají závazná: pokud jim implementace
  odporuje, vrať konkrétní vadu orchestrátorovi, nepřepisuj pravidla jen
  proto, aby odpovídala chybné implementaci. Výjimku musí odůvodňovat
  zadání nebo odsouhlasené rozhodnutí, ne náhodný výsledek generování.

Při samostatné aktualizaci existujícího kitu použij režim sladění.

## Struktura výstupu

Guide je sada tematických souborů v `guide/`. Strukturu a pokrytí témat
přebírej z `../../guide/carecloud/`; kostru brandbooku z
`../../guide/templates/brandbook.md`. Minimálně:

- `brandbook.md` — značka: barvy, typografie, tón, ikonografie, doložená
  pravidla loga, sekce rozhodnutí a rozporů.
- `design-zasady.md` — vzhled a chování: barvy a role, typografie,
  komponenty a varianty, překryvky, layout, hustota, pohyb.
- Tematické soubory podle potřeby projektu — systém a tokeny, layout
  a stavba stránek, formuláře a vstupy, data/seznamy/stavy, překryvky
  a zpětná vazba, pohyb, pravidla a checklist pro novou obrazovku.
  Pořadí čísluj jako vzor (`00-…`), tam kde dává smysl.

Každá oblast musí být pokrytá; u velmi malého kitu lze tematické soubory
sloučit do sekcí `design-zasady.md`, pokrytí ale zůstává.

## Pravidla obsahu

- Hodnoty v guide jsou ukázka — pravdivé hodnoty drží `theme.css`;
  napiš to explicitně, jak to dělá vzor. Používej ověřené názvy tokenů
  a API kitu; před jejich vytvořením jasně odliš plánovaný kontrakt.
- Sémantika před barvou: pravidla piš přes role (primary, muted,
  destructive, tint…), ne konkrétní odstíny; dark režim popiš podle
  projektového kontraktu.
- Pohyb dostává vlastní pasáž/soubor: tokeny délek a křivek, vestavěné
  animace kitu, kdy (ne)přidávat vlastní keyframes a pravidlo
  `prefers-reduced-motion`.
- Rozhodovací pravidla piš akčně („akce → Button", „data ve sloupcích →
  Table"), typické chyby jako Do/Don't; checklist drž krátký a ověřitelný.
- Odhady označ (`odhad`), zdroje a rozhodnutí zaznamenej. Nevymýšlej
  logo ani pravidla značky, které podklady nedokládají.
- Nepřepisuj hotový guide odhadovanou verzí; existující obsah doplňuj
  a sjednocuj, ne nahrazuj. U vlastního brandu nemíchej CareCloud
  hodnoty, typografii ani komponentové API — z podkladů ber nanejvýš formát.
- Uživatelské texty a příklady drž v jazyce projektu.

## Ověření a předání

Před předáním zkontroluj: pokrytí všech oblastí, soulad názvů tokenů
a API s `theme.css`/katalogem v režimu sladění; v návrhu ověř
konzistenci plánovaného kontraktu. Dále zkontroluj označené odhady, zdokumentované zdroje
a rozhodnutí, odkazy mezi soubory. Vrať orchestrátorovi seznam
vytvořených/změněných souborů, použitý vzor, rozpory a meze podkladů.
Uprav soubory mimo `guide/` jen při výslovném předání vlastnictví pro
tuto dávku.

## Checklist

- [ ] Brandbook, design zásady i tematické soubory pokrývají všechny
  oblasti; struktura odpovídá vzoru, hodnoty projektu.
- [ ] Návrh rozlišuje plánované tokeny/API; sladění má ověřené názvy
  z implementace. Odhady jsou označené, pravidla se neohýbají podle chyb.
- [ ] Pohyb má vlastní pasáž s vestavěnými animacemi a pravidlem
  `prefers-reduced-motion`.
- [ ] Zdroje, rozpory a rozhodnutí zdokumentované.
- [ ] Hotový guide nebyl přepsán horší verzí; zásah mimo `guide/` jen
  s předaným vlastnictvím.
