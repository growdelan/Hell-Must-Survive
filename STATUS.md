# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` realizuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build `v0.5.0` i Milestone'y 0–60 są ukończone; PRD 004 Gate Fortifications jest zamknięte i stanowi zakres wydania `v0.5.0`.
- M44–47 dostarczyły model, niezależny RNG, integrację czterech Gate Draftów przed opening waves oraz pełnoekranowy DOM overlay `100dvh` obsługujący pointer, klawiaturę i gamepad także w `360 × 640` portrait.
- M48–56 dostarczyły wspólny pipeline Gate damage i komplet dziewięciu runtime'ów: Hellfire Moat, Infernal Artillery, Chains of Damnation, Soul Furnace, Flames of Retaliation, Infernal Pulse, Demonic Battlements, Maw Beneath the Gate oraz Brand of Ruin.
- M57 uruchamia `Hell Reigns Supreme` jednokrotnie przy pierwszym `maximumCoverage >= 0,90`, zapisuje aktywny czas, zachowuje Ascension po purge i Exorcism oraz obejmuje późniejsze rangi bez Rank IV i bonusu Lewiatana.
- M58 dodaje nietrwały, niemutowalny `GateRunSummary`: rangi, damage per upgrade, healing, absorpcję, pull/knockback/devour, czas Ascension i HP Wrót przy wejściu Gabriela. Wynik używa dwóch kolumn, a starszy payload bez Gate danych zachowuje dotychczasowy renderer.
- Automatyczna część M59 kataloguje i sprawdza fizyczną obecność wszystkich 28 assetów PRD 004, preloaduje dedykowany overlay `Hell Reigns Supreme`, używa go w Ascension oraz dodaje osobny proceduralny cue Gate Draftu.
- Tryb DEV `measureGatePerformance=1` przygotowuje reprezentatywną końcówkę z Gabrielem, 90% Corruption, Ascension i czterema Rank I oraz raportuje 30-sekundowe okno jako `M59_PERF` dla profilu 60/30 FPS.
- Użytkownik potwierdził przejście manualnego smoke desktop/mobile i bramki wydajności M59 oraz zatwierdził milestone.
- Użytkownik potwierdził wykonanie pełnej macierzy ręcznych runów M60, zwycięstwa i pozytywną ocenę balansu. Profil startowy został zaakceptowany bez korekt liczb gameplayowych.

## Ostatnia istotna walidacja

- 2026-08-26: zamknięcie M60 przeszło `./scripts/verify.sh` — OK, 62 pliki testowe, 521 testów, TypeScript i produkcyjny build Vite; ostrzeżenie o głównym chunku około 1,46 MB pozostaje znanym ryzykiem.
- 2026-08-25: automatyczna część M59 przeszła `./scripts/verify.sh` — OK, 62 pliki testowe, 521 testów, TypeScript i produkcyjny build Vite.
- Lekka bramka M59 sprawdza dokładnie 28 unikalnych i istniejących assetów, ikonę oraz VFX każdego Rank I, dedykowane cue draftu i Ascension, a także osobny kontrakt pomiaru `M59_PERF`.
- Review M59 zakończyło się bez problemów blokujących; oba drobne findings naprawiono przez dokumentację parametru w README i kontrolę faktycznego użycia wszystkich VFX w `RunScene`.
- 2026-08-25: użytkownik potwierdził przejście ręcznych testów M59 i zatwierdził publikację zmiany.
- 2026-08-26: użytkownik potwierdził ukończenie wszystkich wymaganych runów M60 i zaakceptował bieżący balans bez tuningu.

## Aktywne ryzyka i blokery

- Brak blokera i otwartych decyzji dla PRD 004.
- PRD 004 nie zbiera telemetrii; `GateRunSummary` istnieje tylko przez czas bieżącego runu.
- Główny chunk Vite ma około 1,46 MB; zatwierdzona bramka M59 nie wykazała problemu blokującego, ale rozmiar pozostaje obserwowanym ryzykiem technicznym.

## Następny krok

Po publikacji `v0.5.0` zaplanować kolejny przyrost produktu na podstawie nowego lub aktualizowanego PRD.

## Handoff

- Kryteria M57–60 i zależności są w [`ROADMAP.md`](ROADMAP.md); ukończone M44–56 w [`docs/archive/roadmap/prd-004-milestones-44-56.md`](docs/archive/roadmap/prd-004-milestones-44-56.md).
- Kanoniczne liczby i zachowanie produktu są w PRD 004, a kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M59: katalog assetów i preload w `BootScene`, prezentacja dziewięciu runtime'ów w `RunScene`, Gate Draft i Ascension w `HudScene`, dwukolumnowy wynik w `ResultScene` oraz profile wydajnościowe i smoke w `src/playtest/`.
- Pomiar M59 uruchamia parametr DEV `?measureGatePerformance=1`; wynik jest wypisywany w konsoli z tagiem `[M59_PERF]` po zebraniu 30 sekund reprezentatywnego stanu.
- Ascension jest flagą trwałą w obrębie runu, a `ascendedAtMs` jest już dostępne w snapshotcie jako źródło czasu dla `GateRunSummary`; ręczne `ascendGateFortifications()` pozostaje wyłącznie fundamentem testów i starszych smoke M52–56.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana; progi Corruption 5/20/40/70 nie zmieniają się, a Exorcism nie wyłącza fortyfikacji ani Ascension.
