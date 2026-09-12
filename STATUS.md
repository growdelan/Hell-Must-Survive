# Aktualny stan projektu

## Wydanie v0.21.0

- Opublikowano [v0.21.0 — Ciało zbudowane z wyborów](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.21.0). [PR #28](https://github.com/growdelan/Hell-Must-Survive/pull/28) scalony, commit implementacji `6000f9d`, merge `71d3e9d`. Tag obejmuje synchronizację dokumentacji `9c637cc`; branch roboczy usunięty lokalnie i zdalnie.
- M182–M185 `done`: 15 kart w trzech rangach, trzy hybrydy, sześć animowanych form Awakens/Ascendant oraz przemiany na ciele. Mechanika, hitbox, RNG i recovery zachowane. [Aktualny kontrakt](docs/spec/leviathan-body-redesign.md), [archiwum milestone’ów](docs/archive/roadmap/v0.21.0-milestones-182-185.md).
- Odbiór wizualny potwierdzony przez użytkownika po meczu każdym buildem. Samoocena APPROVED po jednej rundzie: P3 braku impulsu leczenia Feast of Flesh naprawiona; kolejne review bez uwag do anatomii.
- Wydanie obejmuje również uzgodnione usunięcie lokalnego skilla codex-flow-review i odwołań do niego. Samoocena pozostaje wymagana przez kontrakt workflow; walidator nie wymaga usuniętego skilla.

## Walidacja i ograniczenia

- Ostatnia pełna walidacja produktu v0.21.0: `./scripts/verify.sh` PASS — 830 testów / 117 plików, oba projekty TypeScript, build, harness i diff-check.
- Smoke Chromium WebGL/Canvas: ruch, pauza, klatki idle/move/attack/hit/death, przejście do wyniku, Korona Zdobywcy, Wrota i reduced motion PASS. Sprawdzono 48 wariantów, mieszane buildy, desktop 1280×720 i emulację 844×390, warianty recovery, drugi Awakens, pełne HP, batch progów oraz EN/PL. Trzy restarty: 958/958/958 obiektów; brak błędów JS.
- Poprawka Feast of Flesh: impuls 67 → 71.02 → 67 px; reduced motion bez impulsu. Ciężkich E2E, pełnej macierzy urządzeń, fizycznego dotyku/gamepada, iOS i p50/p95 nie wykonywano w tym przebiegu. Mecze użytkownika nie zastępują tych pomiarów.
- Przed publicznym demem nadal trzeba ustalić minimalną macierz fizycznych telefonów, przeglądarek i systemów oraz wykonać sprzętowy smoke, w tym iOS/fullscreen. Emulacja nie jest odbiorem fizycznego urządzenia. Ostrzeżenie dużego chunka Vite pozostaje.
- Historyczne kwalifikacje balansu M130, doktryn i synergii dotyczą swoich kohort i zakresów; nie potwierdzają globalnego balansu. Dalsze strojenie wymaga danych z playtestów.

## Bieżąca praca i następny krok

- Kompakcja dokumentacji na prośbę użytkownika, baza `9c637cc8532d5c9a21efef993189a40eb5067bba`, na `main`. Przed zmianą worktree i indeks były czyste, `main`, `origin/main` i tag v0.21.0 zgodne. Zakres: STATUS, ROADMAP i archiwum M182–M185; spec.md pozostaje bez zmian, ponieważ zachowuje potrzebne aktualne kontrakty i mieści się w progu.
- Brak aktywnych milestone’ów i blokerów implementacji. Kompakcja nie zmienia kodu, wymagań ani historycznych wyników. Zmiany dokumentacji pozostają niecommitowane; publikacja wymaga osobnego polecenia. Następny zakres gry należy uzgodnić osobno.
- Walidacja kompakcji: `./scripts/verify.sh` PASS (830 testów / 117 plików, oba typechecki, build i harness); linki także nowego archiwum oraz diff-check PASS. Wszystkie trzy główne pliki mieszczą się w progach. Nie uruchamiamy gry ani E2E dla zmian wyłącznie dokumentacyjnych.

## Historia odbiorów

- Zamknięty przebieg `leviathan-body-2026-09-12` miał bazę `8046d9a`, fazę `complete` i jedną rundę poprawek. Pełny checkpoint, własność plików, zakres review oraz fingerprinty zachowuje [STATUS w commicie wydania](https://github.com/growdelan/Hell-Must-Survive/blob/9c637cc8532d5c9a21efef993189a40eb5067bba/STATUS.md). Nie ma nieopublikowanego przebiegu do wznowienia; historyczna baza i licznik nie przechodzą na nową pracę.
- v0.18.0: M181 „Przed oblężeniem”, karty, wynik, muzyka i ustawienia; PR #25. [Milestone i walidacja](docs/archive/roadmap/v0.18.0-milestone-181.md).
- v0.19.0: pełne EN/PL i kompaktowe menu; PR #26. Szczegóły odbioru i rozwiązanej uwagi do rozciągania menu są w powyższej wersji STATUS w Git.

## Wydanie v0.20.0

- Opublikowane przez PR #27: malowane VFX przemian i poprawka fullscreen w Safari. Smoke rzeczywistego Safari na macOS potwierdził działanie menu przy wejściu/wyjściu z fullscreen; nie obejmował fizycznego iOS. Oprawa przemian została zastąpiona anatomią v0.21.0, a kontrakt recovery i poprawka Safari pozostają aktualne. [Release v0.20.0](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.20.0).
- Starsze zakończone plany i dowody są indeksowane w [ROADMAP](ROADMAP.md); nie otwieramy ich ponownie podczas kompakcji.
