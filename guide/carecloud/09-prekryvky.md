# Překryvné prvky a zpětná vazba

Dialogy, menu, nápovědy a oznámení — co kdy použít a čemu se vyhnout.

## Modální vrstvy

| Situace | Prvek |
| --- | --- |
| Úkol v modálním okně (formulář, výběr) | `Dialog` |
| Potvrzení nevratné/destruktivní akce | `ConfirmDialog` |
| Výsledek akce uvnitř dialogu | `DialogStatus` |
| Detail nebo panel z boku, delší obsah | `Sheet` |
| Bottom sheet (primárně mobil) | `Drawer` |

- `Dialog`: nadpis a popis předej přes `DialogContent title=… description=…`; `DialogHeader` (`DialogTitle`, `DialogDescription`) jen pro vlastní hlavičku. Akce patří do `DialogFooter`. Popis nevynechej — nese kontext pro screen reader.
- Mazání a nevratné akce potvrzuj `ConfirmDialog` (`variant="destructive"`): `title` popisuje důsledek, `confirmLabel` je sloveso s předmětem („Smazat kampaň“). `AlertDialog` z částí jen pro vlastní obsah. Nikdy nepoužívej obyčejný `Dialog` na potvrzení.
- `DialogStatus` místo formuláře v `DialogContent`, když má uživatel výsledek přečíst (komu se e-mail odeslal, co selhalo) nebo je účelem dialogu samotná akce; s tlačítkem „Zavřít“ v `action`. Jinak dialog zavři a potvrď toastem.
- `Sheet` vs `Dialog`: sheet pro obsah, který souvisí se stránkou pod ním (detail entity, filtry); dialog pro soustředěný úkol, který stránku přerušuje.
- Composer/editor jako celá stránka ≠ překryvka — to je route/view, ne dialog.

## Kontextové plochy

| Situace | Prvek |
| --- | --- |
| Malý obsah navázaný na prvek (filtr, výběr barvy) | `Popover` |
| Krátký popis ikony/ovladače při hoveru | `Tooltip` |
| Bohatý náhled entity při hoveru (karta kontaktu) | `HoverCard` |

- `Tooltip` jen pro krátký text doplněk — nikdy pro povinnou informaci nebo interaktivní obsah. Icon-only `Button` má vždy `aria-label` + `Tooltip`.
- `Popover` vs `Tooltip`: popover nese interaktivní obsah a otevírá se klikem; tooltip je jen label.
- `HoverCard` je desktop vylepšení — obsah musí být dostupný i jinak (detail po kliku).

## Menu

| Situace | Prvek |
| --- | --- |
| Akce u řádku/karty („⋯") | `DropdownMenu` |
| Pravý klik na položku | `ContextMenu` |
| Aplikační lišta (desktop) | `Menubar` |
| Paleta příkazů ⌘K / vyhledávání akcí | `Command` |

- `DropdownMenu` seskupuj přes `DropdownMenuGroup`/`DropdownMenuLabel`, destruktivní položky odděl `DropdownMenuSeparator` a označ destruktivní variantou.
- Položky `DropdownMenu` mají výšku a odsazení jako položky `Select` (`min-h-9`, `px-3`), oddělovač je odsazený od okrajů menu (nevede přes celou šířku). Destruktivní akce patří na konec za oddělovač. Výchozí vzhled položek nepřepisuj.
- Pravidla `DropdownMenu` platí všude, kde je použité: menu uživatele v `AppHeader`, akce řádku tabulky, akce karty. Ikony použij u všech položek menu, nebo u žádné.
- `ContextMenu` vypadá a řídí se stejnými pravidly jako `DropdownMenu`: stejná výška a odsazení položek, odsazený oddělovač, destruktivní akce na konci, ikony u všech položek nebo u žádné, kurzor pointer.
- `ContextMenu` je doplněk — stejné akce musí být dostupné i z viditelného menu.
- `Command` používej pro globální hledání/paletu, typicky v `Dialog` (command palette vzor).

## Oznámení a zpětná vazba

| Situace | Prvek |
| --- | --- |
| Potvrzení dokončené akce („Uloženo") | `toast` + `<Toaster />` v rootu |
| Trvalá informace/varování uvnitř obsahu | `Alert` |
| Chyba u konkrétního pole formuláře | `FieldError` |
| Potvrzení před nevratnou akcí | `ConfirmDialog` |

- Toast voláš přes `toast.add({ title, description })`; vyžaduje `<Toaster />` v rootu aplikace.
- Toast je pomíjivý — nepiš do něj nic, co uživatel musí vidět (chyby, podmínky). To patří do `Alert` nebo `AlertDialog`.
- Vstup překryvek animuje kit tokenem `--cc-motion-base` s malým posunem ze směru původu — vlastní delší animace nepřidávej (viz `05-pohyb-a-grafy.md`).
- Stavové barvy toastů a alertů řídí tabulka v `02-barvy.md`; stav vždy doplňuj slovem nebo ikonou.
- Úspěch po `ConfirmDialog`/`Dialog` akci potvrď toastem (výjimka: `DialogStatus`, viz výše); chybu akce ukaž `Alert` v místě nebo novým `AlertDialog` podle závažnosti.
- Varianta `Alert` podle významu: `info` doplňující informace, `success` dokončená akce, `warning` co chybí nebo hrozí, `destructive` chyba.
- `destructive`: něco selhalo nebo nepůjde provést a bez zásahu uživatele nelze pokračovat — nenačtená data sekce (s akcí „Zkusit znovu" v `AlertAction`), neúspěšné uložení či odeslání v místě akce, stav blokující odeslání. Chybějící údaj, který jde doplnit, je `warning`; chyba jednoho pole je `FieldError` u pole.
- Výčet toho, co je potřeba doplnit: `Alert variant="warning"` se seznamem `Button variant="link"` se šipkou, každá položka vede na místo opravy.
