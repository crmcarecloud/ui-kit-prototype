---
name: prototypuj
description: Vytvoř nebo uprav proklikávací React JSX stránku v online projektu. Sdílí jeho UI kit, styly, navigaci a publikuje se na projektové HTTPS adrese.
---

# Prototyp v projektovém webu

Prototyp je pojmenovaná HTML stránka v `pages/` vybraného projektu.
Použij workflow v `../publikuj-web/SKILL.md`, i když uživatel požaduje
jedinou obrazovku. Vyhledej projekt příkazem `list` a použij odpovídající
pracovní kopii. Před úpravami spusť `sync` nebo stáhni aktuální projekt
podle workflow. Nový projekt založ přes `init`, pokud ho zadání vyžaduje.

1. Přečti místní guide, existující stránky a skutečné exporty z `ui/`.
   Pro CareCloud použij `../../guide/carecloud/html-prototyp.md`. Platné
   názvy ikon pro `Icon`/`iconMap` ověř v `ui/icons.json` (generováno ze
   zdroje, vždy aktuální) místo dohledávání v minifikovaném `ui/*.mjs`.
2. Přidej nebo uprav stránku podle `pages/ukazka.html`. Zachovej relativní
   importy, projektovou navigaci, inline JSX s Babel Standalone a sdílené CSS.
   Projektový UI kit a pravidla mají přednost před výchozím CareCloud kitem.
3. Použij existující komponenty a varianty. Chybějící trvalou komponentu
   řeš podle `../postav-komponentu/SKILL.md`. Lokální JSX komponentu označ
   komentářem `@prototype-component` bez ID, stavu a data. Každá použitá
   komponenta si nese vlastní pravidla z guide i uvnitř jiné komponenty
   nebo layoutu (např. `Logo` v `Sidebar`) — před vložením je ověř
   v konkrétním kontextu. Hlavička stránky je vždy `AppHeader`, nikdy
   vlastní `<header>`.
4. Připrav a ověř scénáře, relativní importy i návaznost na rozcestník,
   včetně zobrazení na šířce 375 px.
   Použij mock data pro chování, které vyžaduje API.
5. Jakmile je pro zvolený projekt autorizované publikování, použij
   `publish` a předej HTTPS adresu stránky. Pokud je přístup blokovaný,
   ponech připravenou pracovní kopii a uveď důvod. Výstup má vždy patřit
   do konkrétního projektového webu.
