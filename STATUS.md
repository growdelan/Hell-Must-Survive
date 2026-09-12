# Aktualny stan projektu

## Wydanie v0.21.1 — Czyste animacje

- Zakres v0.21.1: oczyszczenie atlasów Lewiatana i przeciwników oraz usunięcie stałej szczęki Devouring Maw. Duża paszcza ataku i mechanika zachowane. Wersja aplikacji i lockfile: `0.21.1`.
- Tag: `v0.21.1`; [release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.21.1). Tag zachowuje commit wydania `99e3b9b`. Integracja wydania do `main`: [PR #29](https://github.com/growdelan/Hell-Must-Survive/pull/29); stan scalenia potwierdza GitHub. Branch źródłowy: `codex/fix-abyss-atlas-artifacts`.
- Walidacja końcowa v0.21.1: `./scripts/verify.sh` PASS — 830 testów / 117 plików, oba projekty TypeScript, build, harness i diff-check. Kontrola rozmiarów dokumentacji PASS.
- Fingerprint publikowanej treści poza STATUS: `4be5d8595453e8693fe95c63fd565ddbca80fcc026bbf1fb7fb32ada3b1d9ebd`; baza `bf742f31a4b62a39a3f10f474588e3e19ad3c867`, zakres zmienionych plików tego wydania. Synchronizacja po review: `docs-sync` i metadane wersji, bez zmian kodu gry lub atlasów.
- Review całego zakresu na zlecenie użytkownika: `No findings.`; samoocena w tym samym wątku. Po ocenie wyłącznie synchronizacja metadanych wydania i dokumentacji, bez zmian zachowania.

## Poprzednie wydanie v0.21.0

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

## Zamknięty zakres poprawek v0.21.1

- Naprawa czerwonych artefaktów Abyss zgłoszonych w nagraniu użytkownika. Branch `codex/fix-abyss-atlas-artifacts`, baza `bf742f31a4b62a39a3f10f474588e3e19ad3c867`; przed pracą worktree i indeks czyste. Bez nowego milestone’u.
- Oczyszczono odłączone fragmenty w `public/assets/characters/animated/anatomy/abyss-body-v1.png`: tylko 4032 zmiany alfy na 0. Wszystkie RGB, pozostała alfa, rozmiar 1024×1280, siatka 16 klatek i rejestr oka zachowane. Dotyczy Awakens oraz Ascendant. Wynik generatywnej próby odrzucono z powodu zmiany rysunku; produkcyjny atlas oczyszczono technicznie z zachowaniem oryginalnych pikseli.
- Walidacja: verify PASS (830 testów / 117 plików, TypeScript, build, harness), porównanie pikseli PASS. Smoke Chromium WebGL/Canvas: pięć kart Abyss w randze I, wszystkie 16 klatek obu form i przezroczystość w miejscu artefaktu PASS, bez błędów JS; kadr spoczynku sprawdzony wizualnie. Bez ciężkich E2E i testów sprzętowych. Samoocena zmiany alfy: zachowano główne sylwetki i ich krawędzie, brak zmian kodu.
- Ostateczne doprecyzowanie użytkownika: usunięto stały organ Devouring Maw ze środka ciała we wszystkich rangach. Istniejąca duża animowana paszcza ataku pozostaje bez zmian. Wycofano zarówno smugi, jak i dodatkową animację doklejonej szczęki. Mechanika, pozostałe organy oraz potwierdzona przez użytkownika poprawka Abyss zachowane.
- Walidacja usunięcia organu: verify PASS (830 testów / 117 plików, TypeScript, build, harness). Smoke Chromium WebGL/Canvas: brak organu Devouring Maw w rozwiniętym Gluttony i wywołanie oryginalnego VFX ataku bez błędów JS. Istniejący test mieszanego buildu chroni brak doklejonej szczęki; test rang uwzględnia uzgodniony wyjątek. Bez pełnego playtestu i testów sprzętowych.
- Audyt dalszych artefaktów: obejrzano 128 używanych klatek bazowego Lewiatana, sześciu form Awakens/Ascendant i dziewięciu przeciwników (w tym Gabriel). Usunięto potwierdzone odłączone fragmenty sąsiednich komórek z bazowego Lewiatana, Gluttony, Hellspawn oraz ośmiu atlasów przeciwników; egzorcysta bez zmian. Celowe odpryski trafienia i śmierci zachowane. Nowy zakres: 11172 piksele alfy na 0; razem z wcześniejszym Abyss 15204. Porównanie z bazą `bf742f3` potwierdza niezmienione RGB, pozostałą alfę i wymiary wszystkich 12 zmienionych atlasów.
- Walidacja atlasów: verify PASS (830 testów / 117 plików, TypeScript, build, harness); 128 klatek załadowanych i wyrenderowanych w Chromium WebGL/Canvas bez błędów JS, plansze klatek sprawdzone wizualnie. Samoocena zmian pikseli potwierdza ograniczenie do rozpoznanych przecieków. Nie obejmuje pełnych meczów, sprzętu ani osobnego audytu atlasów VFX i przywołań.
- Implementacja i zamówione review zakończone; brak otwartych uwag. Poprawki należą do v0.21.1; historyczny v0.21.0 ich nie zawiera. Kompakcja dokumentacji jest już w bazie tej pracy. Dalsze zmiany wymagają nowego zakresu.

## Historia odbiorów

- Zamknięty przebieg `leviathan-body-2026-09-12` miał bazę `8046d9a`, fazę `complete` i jedną rundę poprawek. Pełny checkpoint, własność plików, zakres review oraz fingerprinty zachowuje [STATUS w commicie wydania](https://github.com/growdelan/Hell-Must-Survive/blob/9c637cc8532d5c9a21efef993189a40eb5067bba/STATUS.md). Nie ma nieopublikowanego przebiegu do wznowienia; historyczna baza i licznik nie przechodzą na nową pracę.
- v0.18.0: M181 „Przed oblężeniem”, karty, wynik, muzyka i ustawienia; PR #25. [Milestone i walidacja](docs/archive/roadmap/v0.18.0-milestone-181.md).
- v0.19.0: pełne EN/PL i kompaktowe menu; PR #26. Szczegóły odbioru i rozwiązanej uwagi do rozciągania menu są w powyższej wersji STATUS w Git.

## Wydanie v0.20.0

- Opublikowane przez PR #27: malowane VFX przemian i poprawka fullscreen w Safari. Smoke rzeczywistego Safari na macOS potwierdził działanie menu przy wejściu/wyjściu z fullscreen; nie obejmował fizycznego iOS. Oprawa przemian została zastąpiona anatomią v0.21.0, a kontrakt recovery i poprawka Safari pozostają aktualne. [Release v0.20.0](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.20.0).
- Starsze zakończone plany i dowody są indeksowane w [ROADMAP](ROADMAP.md); nie otwieramy ich ponownie podczas kompakcji.
