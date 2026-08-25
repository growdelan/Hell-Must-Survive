# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` realizuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build `v0.4.0` i Milestone'y 0–58 są ukończone. Aktywny plan obejmuje M59–60 ze statusem `planned`.
- M44–47 dostarczyły model, niezależny RNG, integrację czterech Gate Draftów przed opening waves oraz pełnoekranowy DOM overlay `100dvh` obsługujący pointer, klawiaturę i gamepad także w `360 × 640` portrait.
- M48–56 dostarczyły wspólny pipeline Gate damage i komplet dziewięciu runtime'ów: Hellfire Moat, Infernal Artillery, Chains of Damnation, Soul Furnace, Flames of Retaliation, Infernal Pulse, Demonic Battlements, Maw Beneath the Gate oraz Brand of Ruin.
- M57 uruchamia `Hell Reigns Supreme` jednokrotnie przy pierwszym `maximumCoverage >= 0,90`, zapisuje aktywny czas, zachowuje Ascension po purge i Exorcism oraz obejmuje późniejsze rangi bez Rank IV i bonusu Lewiatana.
- M58 dodaje nietrwały, niemutowalny `GateRunSummary`: rangi, damage per upgrade, healing, absorpcję, pull/knockback/devour, czas Ascension i HP Wrót przy wejściu Gabriela. Wynik używa dwóch kolumn, a starszy payload bez Gate danych zachowuje dotychczasowy renderer.

## Ostatnia istotna walidacja

- 2026-08-25: M58 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 61 plików testowych, 518 testów, TypeScript i produkcyjny build Vite.
- Testy M58 obejmują agregację i deduplikację faktycznego damage, marginalną atrybucję Brand także przy lethal overkillu, niemutowalność, normalizację metryk, starszy payload, finalny payload wszystkich trzech zakończeń, świeży pipeline i HP Gabriela kolejnego runu oraz osobne budżety wysokości obu kolumn.
- Ciężkie i długie E2E zostały pominięte zgodnie z decyzją użytkownika; manualne sprawdzenie kompletnego ekranu wyniku pozostaje po jego stronie.

## Aktywne ryzyka i blokery

- Brak blokera i otwartych decyzji dla M59.
- Manualny smoke na rzeczywistym urządzeniu mobilnym pozostaje po stronie użytkownika; automatyczna walidacja używała kontrolowanych viewportów.
- PRD 004 nie zbiera telemetrii; `GateRunSummary` istnieje tylko przez czas bieżącego runu.
- Główny chunk Vite ma około 1,46 MB; końcowy pomiar i ewentualna korekta należą do M59.

## Następny krok

Rozpocząć M59: wykonać przekrojową kontrolę assetów, prezentacji, preloadu, desktop/mobile, końcówki runu i wydajności oraz ograniczyć korekty do warstwy prezentacyjnej i limitów technicznych.

## Handoff

- Kryteria M57–60 i zależności są w [`ROADMAP.md`](ROADMAP.md); ukończone M44–56 w [`docs/archive/roadmap/prd-004-milestones-44-56.md`](docs/archive/roadmap/prd-004-milestones-44-56.md).
- Kanoniczne liczby i zachowanie produktu są w PRD 004, a kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M59: katalog assetów i preload w `BootScene`, prezentacja dziewięciu runtime'ów w `RunScene`, Gate Draft i Ascension w `HudScene`, dwukolumnowy wynik w `ResultScene` oraz profile wydajnościowe i smoke w `src/playtest/`.
- Ascension jest flagą trwałą w obrębie runu, a `ascendedAtMs` jest już dostępne w snapshotcie jako źródło czasu dla `GateRunSummary`; ręczne `ascendGateFortifications()` pozostaje wyłącznie fundamentem testów i starszych smoke M52–56.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana; progi Corruption 5/20/40/70 nie zmieniają się, a Exorcism nie wyłącza fortyfikacji ani Ascension.
