# Aktualny stan projektu

## Aktualny zakres

- Branch `main` zawiera wydany i oznaczony tagiem build `v0.5.0`; repo jest zsynchronizowane z `origin/main`.
- Milestone'y 0–60 oraz PRD 000–004 są ukończone. Ostatni przyrost, Gate Fortifications z PRD 004, dostarczył cztery Gate Drafty, dziewięć fortyfikacji do Rank III, trwałe Ascension przy 90% Corruption oraz lokalne podsumowanie wyniku.
- Brak aktywnego milestone'u. Następny przyrost nie został jeszcze zdefiniowany.

## Ostatnia istotna walidacja

- 2026-08-26: po kompakcji kontekstu `./scripts/verify.sh` przeszedł — OK, 62 pliki testowe, 521 testów, TypeScript i produkcyjny build Vite; lokalne linki Markdown również sprawdzono.
- Użytkownik potwierdził ukończenie ręcznych bramek M59–60: smoke desktop/mobile, profil wydajności 60/30 FPS i pełną macierz balansu. Profil startowy zaakceptowano bez korekt gameplayowych.

## Aktywne ryzyka i blokery

- Brak blokera i otwartych decyzji dla wydanego zakresu.
- Główny chunk Vite ma około 1,46 MB; nie zablokował bramki M59, ale pozostaje obserwowanym ryzykiem technicznym.
- Projekt nie zbiera telemetrii; `GateRunSummary` istnieje tylko przez czas bieżącego runu.

## Następny krok

Utworzyć nowy lub przyrostowy PRD dla kolejnego zakresu produktu, a następnie zaplanować go w `spec.md` i `ROADMAP.md`.

## Handoff

- Aktualna prawda produktu i architektury znajduje się w [`spec.md`](spec.md), a kontrakty Gate Fortifications w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Indeks ukończonych prac i linki do archiwów milestone'ów znajdują się w [`ROADMAP.md`](ROADMAP.md).
- Parametr DEV `?measureGatePerformance=1` uruchamia 30-sekundowy profil reprezentatywnej końcówki i raportuje wynik jako `[M59_PERF]`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana; Exorcism nie wyłącza fortyfikacji ani Ascension.
