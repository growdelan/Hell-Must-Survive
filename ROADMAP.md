# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Wydanie `v0.7.0` zamyka PRD 007, M106–M108 oraz niezależny przyrost PRD 008 w M109. Kolejny plan realizuje [`PRD 009`](prd/009-plansza-startowa.md) w dwóch zależnych milestone'ach.

### Milestone 110 — Świadomy start runu i uproszczenie HUD-u

**Status:** `done`

**Cel:** Dostarczyć kompletny, wielowejściowy przepływ `BootScene → StartScene → RunScene + HudScene`, w którym pierwszy run powstaje dopiero po świadomym `START`.

**Kryteria akceptacji:**

- Po preloadzie aplikacja pokazuje planszę z tytułem, pełną instrukcją, `START` i `TWÓRCY`; przed startem nie działa `RunSession`, timer ani recorder telemetrii.
- Pointer, Enter/Spacja i A gamepada aktywują wybraną akcję, a klawiatura i gamepad pozwalają wybrać `START` albo `TWÓRCY` bez wielokrotnych akcji po przytrzymaniu.
- Credits zawierają ustaloną treść, blokują start i zamykają się przez `POWRÓT`, Esc lub B; kliknięcie tła jest bez efektu.
- Rozpoznany mobile portrait blokuje `START` komunikatem obrotu, nie zapamiętuje zamiaru i po landscape wymaga ponownej akcji.
- Prawidłowy start tworzy dokładnie jeden świeży run, a `Nowy run` i `Powtórz ten seed` z `ResultScene` nadal omijają planszę startową.
- HUD nie tworzy stałej instrukcji ruchu ani etykiety aktywnego wejścia, zachowując paski HP, joystick, pauzę i faktyczne przełączanie urządzeń.

**Zakres:**

- Nowa `StartScene`, responsywny komponent DOM planszy oraz czysta polityka stanów `main`, `credits` i `exiting`.
- Rejestracja sceny, zmiana wyjścia `BootScene`, deterministyczne czyszczenie warstwy i listenerów przy shutdown.
- Obsługa pointera, klawiatury, gamepada i istniejącej polityki rozpoznawania mobile portrait.
- Usunięcie dwóch nadmiarowych tekstów i niepotrzebnego listenera prezentacyjnego z `HudScene`.

**Poza zakresem:**

- Finalne strojenie kompozycji, animacji i breakpointów.
- Zmiana mechaniki, seeda, telemetrii, panelu audio, wyniku, restartu albo replay.
- Nowe ustawienia, tutorial, postać, muzyka, SFX, zależność runtime lub raster.

**Walidacja:**

- Minimalne testy jednostkowe polityki planszy: nawigacja, credits, blokady, portrait bez oczekującego startu i idempotentne wyjście.
- Regresja istniejącej polityki `fresh`/`replay` z wyniku.
- Smoke `1280×720` dla pointera i klawiatury oraz `360×640` dla blokady portrait i ponownego startu po obrocie.
- `./scripts/verify.sh` i kontrola błędów konsoli.

**Ryzyka i zależności:**

- Zależy od ukończonego M109 i obecnego kontraktu `BootScene`, `ResultScene`, `MobileOrientation` oraz globalnego audio.
- Największe ryzyka to podwójny start, pozostawione DOM/listenery i konflikt wejścia credits z wejściem startu.

### Milestone 111 — Finalna oprawa i responsywność planszy startowej

**Status:** `planned`

**Cel:** Nadać funkcjonalnej planszy M110 finalny, klimatyczny wygląd Wrót i potwierdzić czytelność, audio oraz wydajność we wszystkich docelowych profilach.

**Kryteria akceptacji:**

- Plansza ponownie używa `gate_draft_background.webp` jako monumentalnego motywu Wrót, bez zmiany współdzielonego assetu i bez nowego rastra.
- Przyciemnienie, światło, żar, dym oraz przejścia menu są subtelne, spójne z grą i nie utrudniają odczytania tytułu, sterowania ani akcji.
- Układ mieści kluczową treść i respektuje safe area w `1280×720`, mobile landscape `844×390` i mobile portrait `360×640`, bez kolizji z globalnym panelem audio.
- Credits mają finalną kompozycję i pozostają w pełni obsługiwalne pointerem, klawiaturą oraz gamepadem.
- Pierwszy gest może uruchomić muzykę, przejście do runu jej nie restartuje, a ustawienia muzyki i SFX pozostają dostępne oraz trwałe.
- Animacja planszy utrzymuje 60 FPS na desktopie i minimum 30 FPS w profilu mobile; finalny smoke nie wykazuje błędów ani ostrzeżeń konsoli.

**Zakres:**

- Finalne style DOM, warstwy wizualne, mikroanimacje, stany focus/hover/selected i przejścia planszy oraz credits.
- Breakpointy desktop, mobile landscape i mobile portrait wraz z safe area.
- Końcowa macierz smoke wejścia, layoutu, audio i przejścia do runu.

**Poza zakresem:**

- Zmiana funkcjonalnej polityki M110, gameplayu, HUD-u albo ekranów po rozpoczęciu runu.
- Nowy asset, system cząsteczek, utwór, SFX, panel ustawień lub zależność runtime.

**Walidacja:**

- Przegląd zrzutów `1280×720`, `844×390` i `360×640`, w tym główna plansza, credits i komunikat obrotu.
- Smoke myszy, dotyku, klawiatury i gamepada oraz ciągłości muzyki i ustawień audio.
- Pomiar płynności animacji dla celu 60/30 FPS, kontrola konsoli, `git diff --check` i `./scripts/verify.sh`.

**Ryzyka i zależności:**

- Zależy od zaakceptowanego M110.
- Współdzielone tło nie może zmienić Gate Draft; animacje CSS i warstwa `100dvh` nie mogą zasłaniać globalnego panelu audio ani wyjść poza budżet wydajności.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
