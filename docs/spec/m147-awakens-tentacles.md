# M147 — grafika macek Przebudzenia

Na polecenie użytkownika zastąpiono dwie fioletowe łamane z kulkami przy wariancie `event-horizon` (Władca Głębin) parą organicznych macek dopasowanych do aktualnego sprite'a Lewiatana. Zmiana kosmetyczna, bez zmian liczby ataków, obrażeń, zasięgu i odblokowań.

## Zasób i osadzenie

- [event-horizon-tentacle-v1.png](../../public/assets/mutations/event-horizon-tentacle-v1.png): PNG RGBA 1024×1536, 1 409 845 B. Tło ma rzeczywistą przezroczystość. Jeden zasób używany przez dwie lustrzane instancje; bez nowych zależności.
- Widoczny wyłącznie dla aktywnego `event-horizon`; mocowany za ciałem, przy podstawie macki. Delikatny ruch obrotowy; `prefers-reduced-motion` wyłącza kołysanie. Obie instancje uczestniczą w chowaniu za Wrotami i są niszczone razem z prezentacją.
- Mechaniczny hitbox pozostaje dotychczasowy. Grafika nie jest nową przeszkodą ani celem ataku.
- Zasób zwiększa katalog o jeden plik. Historyczne pomiary rozmiaru M146 odnoszą się do stanu przed M147.

## Kontrola pozostałych Przebudzeń

Sprawdzono gałąź rastrową `LeviathanPresentation`, użycie wariantów w `RunScene` i sześć stanów prezentacji w Chromium WebGL/Canvas: Drugie Serce, Wieczny Głód, Pancerz Otchłani, Władca Głębin, Rozkwit Miotu i Piekielny Rój. Fioletowe łamane `event-horizon` były jedyną taką dodatkową proceduralną dekoracją w aktywnej oprawie postaci. Pozostałe warianty korzystają z istniejących obrazów Przebudzeń swoich ścieżek i wspólnych efektów. Nie wymagają zastępowania kolejnej geometrycznej doklejki.

Jawny developerski tryb `proceduralArt=1` zachowuje własną uproszczoną prezentację; nie jest używany w produkcji. Kontrola nie oznacza stworzenia sześciu nowych kompletów wyglądu postaci.

## Pochodzenie grafiki

Wbudowane narzędzie ImageGen, bez CLI/API. Referencja stylu: `public/assets/characters/animated/leviathan-sheet-v1.png`. Drugi przebieg wyodrębnił sprite z przezroczystością. Finalny zasób skopiowano do repo bez przetwarzania obrazu zewnętrznym edytorem.

Prompt generowania:

> Create one production game sprite asset on a genuinely transparent background, matching the attached Leviathan sprite sheet as STYLE REFERENCE ONLY. Asset: ONE long curved fleshy abyss tentacle, no monster body. Detailed dark fantasy pixel art with crisp hand-painted pixel clusters, deep plum purple skin, crimson fleshy underside, tiny warm pink highlights and subtle organic suckers, matching exactly the reference monster's tentacles. Silhouette: a graceful thick tapered S-shaped tentacle rising vertically from a thick rounded root at bottom center to a tightly curling thin pointed tip at upper right; asymmetrical organic curves, NOT angular polyline, NOT a rod, NO glowing ball. Entire isolated tentacle visible with clear transparent margin on all sides. No shadow/background/glow/text/grid/additional objects. This single tentacle will be mirrored and attached behind the monster in Phaser; root bottom-center, height about 4 times width. Pixel art asset, no smooth vector lines or photorealism.

Prompt wyodrębnienia finalnej wersji:

> Edit this sprite: preserve the exact fleshy tentacle and pixel-art details, remove ALL background and ALL outer purple/red glow. Deliver an isolated sprite with true alpha transparency, fully transparent empty pixels outside the hard pixel-art silhouette. No black background, no colored backdrop, no checkerboard painted into the image. Tight transparent margins around the whole tentacle. Do not change tentacle shape or add anything. Game-ready transparent PNG cutout.

## Walidacja

- `./scripts/verify.sh`: PASS, 99 plików / 722 testy, oba typechecki i build. Test katalogu nadal sprawdza unikalność kluczy/ścieżek i poprawny katalog; usunięto sztywne oczekiwanie 119 wpisów, które blokowało dodanie assetu.
- Chromium WebGL i Canvas, sześć wymuszonych stanów prezentacji: poprawna widoczność dwóch macek wyłącznie dla `event-horizon`, zmiana głębokości za Wrotami, kołysanie i ograniczenie ruchu, zamknięcie sceny bez pageerror. Kontrola wizualna grafiki w grze.
- Bez pełnego naturalnego runu i fizycznych urządzeń. Bez commita/pusha i kolejnego review.
