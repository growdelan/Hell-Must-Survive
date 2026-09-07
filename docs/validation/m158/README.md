# M158 — odbiór integracji i wydajności

Stan końcowy: milestone done; końcowe potwierdzenie docelowych testów użytkownika i samoocena APPROVED, 1 runda poprawek. [Raport zbiorczy](../roadmap-review/review-final.md). Poniższe wyniki i starsze wzmianki o blokadach/review dokumentują wcześniejsze etapy.


## Zakres dowodów

Odbiór wyglądu i funkcjonalności desktop/Android/iOS/gamepad: potwierdzenie użytkownika z 2026-09-07, pięciu graczy, bez zapisanych modeli urządzeń i surowych pomiarów. Szczegóły w ../m157/user-acceptance.md. Nie powtarzamy zaakceptowanej oceny estetycznej.

- `smoke.cjs`: aktualizacja harnessu M152 do obecnego ChainsPresentation. Trzy kolejne wyzwolenia każdej synergii, pauza przygotowania, restart, WebGL/Canvas, desktop/mobile viewport, reduced motion i mute. Sterowane zdarzenia służą integracji, nie kwalifikacji balansu. Wynik: smoke.json, nagrania videos/ i klatki.
- `performance.cjs`: nasycenie 16 podpaleń, 12 śladów i 8 kokonów; kontrola reprezentacji aktywnych pól oraz warstw przed/za nieprzezroczystymi Wrotami. WebGL/Canvas × 1280×720/844×390 × pełny/reduced motion. Trzy serie, każda 60 klatek rozgrzewki i 120 pomiaru. Zapis kosztu game.step z gl.finish oraz odstępu klatek, mediany/p95 i surowych próbek.
- Scena w pomiarze jest zapauzowana, co utrzymuje identyczne nasycenie; mierzymy koszt rysowania. To nie jest koszt pełnej symulacji końcówki. Wariant mobile oznacza viewport/dotyk w Chromium na Macu, nie fizyczny telefon. Reduced motion pozostawia wszystkie istotne sygnały mechaniki; nie wyłącza całej oprawy.
- `host.json`: lokalne środowisko; performance.json zapisuje faktyczny renderer GPU i user agent. `asset-budget.json`: bieżące PNG/OGG i RGBA wyliczone z nagłówków PNG; wszystkie trzy budżety spełnione.

Uruchomienie: ustawić GAME_URL na tymczasowy Vite oraz PLAYWRIGHT_MODULE na dostępny moduł Playwright, następnie `node docs/validation/m158/smoke.cjs` i osobno `node docs/validation/m158/performance.cjs`. Profilowanie wykonywać po zakończeniu pozostałych obciążających kontroli.

## Wynik

Smoke 5/5 PASS, nasycenie i warstwy 8/8 PASS, po 3 serie pomiarów w każdej konfiguracji, błędy stron 0. Obejrzano klatki impulsu, kokonów i nasycenia desktop/mobile. [Pomiary i ograniczenia](performance-report.md). Renderer WebGL to SwiftShader; Canvas i WebGL mają odmienne narzuty środowiska. Wszystkie assety mieszczą się w kontrakcie.

## Otwarte kryterium

Powyższy pomiar rysowania nie zamyka kontraktu pełnej końcówki z <=10% regresji oraz 60 FPS desktop / 30 FPS fizyczny mobile. Brakuje surowego benchmarku pełnej symulacji i porównywalnej bazy z docelowych urządzeń. Potwierdzenie użytkownika zamyka odbiór funkcjonalny sprzętu, ale nie dostarcza tych wartości. Pozostawić jawny blocker M158; nie ogłaszać zakończenia całej roadmapy ani zbiorczego review. Niezależne review przed publikacją pozostaje osobnym wymaganiem.

## Końcowa walidacja i handoff

`./scripts/verify.sh` PASS: 102 pliki / 744 testy, TypeScript i build Vite; log verify.log. Znane ostrzeżenie chunka >500 kB. `git diff --check` PASS. Serwer 5190 zamknięty po pomiarach.

Baza całego przebiegu: `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`, HEAD bez zmian, brak początkowych zmian użytkownika. M155–M157 implemented_pending_review, M158 blocked. Review całości niewykonane, rundy 0. Worktree zawiera kod M155/M156 i zaakceptowane poprawki VFX/fullscreen/kolekcji oraz raporty M157/M158; pełny zakres wskazuje STATUS.md i git status, w tym nowe pliki. Bez stagingu, commita i pusha.

Zgodnie z codex-flow-run-roadmap faza 1 punkt 5 zatrzymujemy przebieg przed review całości przy pozostałym blockerze. Do wznowienia: ilościowe pomiary pełnej końcówki względem porównywalnej bazy na docelowym sprzęcie; potem zbiorcza walidacja/review od tej samej bazy. Nie trzeba ponawiać pilotażu ani oceny estetycznej.

## Końcowe potwierdzenie użytkownika

2026-09-07 użytkownik, odpowiadając na wskazane brakujące docelowe testy, potwierdził: „wykonałem docelowe testy możesz lecieć dalej”. Przyjmujemy to jako końcowy odbiór i zgodę na przejście do review. Poprzednia blokada jest zamknięta na podstawie tego potwierdzenia. Surowych pomiarów, modeli urządzeń ani konkretnych wartości FPS nie przekazano; lokalny pomiar SwiftShader zachowuje swoje ograniczenia. Nie przedstawiamy relacji użytkownika jako niezależnie zweryfikowanej analizy liczbowej.
