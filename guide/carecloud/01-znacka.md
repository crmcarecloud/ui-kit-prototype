# Značka a logo

Základní příslib značky CareCloud, její hlas a pravidla používání loga.
Pravidla vycházejí z brand manuálu; produktový skin (barvy rozhraní,
fonty) drží `theme.css` — viz `02-barvy.md` a `03-typografie.md`.

## Značka a hlas

**Rozumíme datům. Mluvíme lidsky.** Pomáháme proměnit zákaznická data
v relevantní péči o zákazníky. To je základní příslib CareCloud — pro týmy,
které chtějí propojit znalost zákazníka s komunikací a dlouhodobými vztahy.

Tři vlastnosti značky a co znamenají pro texty v UI:

- **Spolehlivá** — klidný, přesný výraz. Konkrétní informace a srozumitelná
  struktura; žádné nadsázky ani vágní sliby.
- **Chytrá** — ukazujeme souvislosti a praktické využití. Každý prvek má
  svůj účel, nic není dekorace bez významu.
- **Lidská** — o technologiích mluvíme jazykem lidí, kteří s nimi budou
  pracovat.

### Tón: přínos před funkcí

Piš krátkými větami, aktivními slovesy a konkrétními příklady. Sliby opírej
o to, co lze doložit. Přepis technického popisu do hlasu značky:

- Technicky: „Omnichannel personalizace zákaznické komunikace."
- Hlasem značky: „Oslovte zákazníky podle toho, co je zajímá."

Uživatelské texty aplikace jsou česky — včetně `aria-label`, placeholderů
a popisů. Popisky tlačítek jsou slovesa („Uložit koncept"), ne „OK".

## Logo

Hlavní logo je **S18**: purpurový symbol s mrakem a název CareCloud v řezu
odvozeném z Plus Jakarta Sans Semibold 600. Název v logu je vždy jednobarevný
— textový přechod do loga nepatří.

| Varianta | Symbol | Název | Použití |
| --- | --- | --- | --- |
| S18 · základní | `#A1168A` | `#252535` | světlý podklad |
| IM14 · inverzní | `#D28CCD` | `#F5F4F8` | inkoustový/tmavý podklad |
| Celá bílá | `#FFFFFF` | `#FFFFFF` | jen v obraze kompozic O3/O5 — viz `04-vizualni-jazyk.md` |

### Velikostní pravidla

Rozhoduje skutečně vykreslená šířka v CSS px — vyšší rozlišení souboru
pro Retina displej variantu samo nemění:

- **Nad 180 px** — běžná verze loga s výřezem mraku.
- **Do 180 px včetně** — malá verze: čisté CC bez výřezu.
- **Samostatný symbol do 36 px včetně** — čisté CC na samostatném čistém
  podkladě. Při běžném zobrazení v aplikaci větším než 36 px použij symbol
  s mrakem.
- **Favicon 16/32 px** — čisté CC bez výřezu; ve tmavé záložce prohlížeče
  se SVG přepne do IM14. **Ikona aplikace 192/512 px** — samostatný symbol
  s mrakem na bílém čtverci, znak má vyhrazeno 80 % šířky.

### Ochranná zóna a zákazy

- Ochranná zóna je alespoň **polovina výšky názvu** na každé straně.
  Proporce loga se nemění.
- Vedle partnerského loga vyrovnej optickou výšku názvů; mezi značkami
  je nejméně dvojnásobek ochranné zóny, volitelně neutrální linka 1 px.
- Logo uvnitř grafického prvku leží na vlastní klidné ploše — rámeček,
  fotografie ani dekorace znak neprotínají, maska neschovává jeho část.
- Text názvu je hotová vektorová kresba: prostrkání ani řez ručně neměň.
  Iniciály CC vycházejí z přesných křivek loga — volně překreslené dvojice
  C se nepoužívají.

### Použití komponenty `Logo`

- Logo vkládej vždy komponentou `Logo`, nikdy vlastním SVG, obrázkem ani
  textem „CareCloud“. Na jedné obrazovce je nanejvýš jedno celé logo.
- **Celé logo** (`variant="full"`) tam, kde je místo: hlavička sidebaru,
  přihlášení, prázdné úvodní stavy. **Symbol** (`variant="symbol"`) tam,
  kde místo není: sbalený sidebar, malé ikony aplikace.
- **Tón podle skutečné barvy pozadí pod logem, ne podle motivu.** Světlá
  plocha → `primary` (jednobarevně `ink`). Tmavá plocha → `inverse`.
  Fotka nebo plná purpurová plocha → `white`. Jiné barvy ani efekty
  (gradient, stín, průhlednost) nepoužívej.
- **Plocha motivu** (`bg-background`, `bg-card`, `AppHeader`) mění barvu
  se světlým a tmavým režimem: tón nezadávej, komponenta použije
  `primary` a v tmavém režimu `inverse`. **Pevná plocha** (tmavý
  `Sidebar` — `--sidebar` je tmavý v obou motivech, ink plocha, fotka,
  brand dlaždice) barvu nemění: tón zadej vždy výslovně. Logo v sidebaru
  je proto vždy `tone="inverse"`.
- Po vložení ověř kontrast loga na skutečném pozadí ve světlém i tmavém
  režimu. Logo, které splývá s pozadím, je chyba.
- Velikost nastav přes `size` (výška v px), ne přes šířku a výšku třídami.
  Kresbu pro malé velikosti (bez výřezu mráčku) volí komponenta sama
  podle šířky — `simplified` přepisuj jen výjimečně.
- V sidebaru: v rozbaleném celé logo, ve sbaleném symbol, oboje
  `tone="inverse"`. Sbalitelný sidebar má jedno celé logo (`size={36}`):
  při sbalení název (`[data-part=wordmark]`) plynule zmizí a symbol se
  posune doprostřed úzkého pruhu — dvě loga, která se prolínají, problikávají.
- Barvy loga (`--cc-logo-*`) nejsou UI barvy: akce, odkazy a stavy
  zůstávají na `primary` a sémantických tokenech.
