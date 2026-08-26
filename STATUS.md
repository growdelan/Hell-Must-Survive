# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-005` zawiera plan przyrostu Game Balance na podstawie [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md).
- Build `v0.5.0`, PRD 000–004 i Milestone'y 0–60 pozostają ukończone.
- Milestone'y 61–79 mają status `planned`; kod aplikacji PRD 005 nie został jeszcze zmieniony.
- Zakres obejmuje konkretne korekty semantyki i wartości runtime, bez nowych testów opisanych w PRD, trace, telemetryki, eksportu danych i ręcznych bramek.

## Ostatnia istotna walidacja

- 2026-08-26: po zaplanowaniu PRD 005 `./scripts/verify.sh` przeszedł — OK, 62 pliki testowe, 521 testów, TypeScript i produkcyjny build Vite.
- `git diff --check`, kompletność wymaganych pól milestone'ów oraz limity kontekstu również przeszły; lokalne linki planu sprawdzono osobno.

## Aktywne ryzyka i blokery

- Brak blokera rozpoczęcia Milestone 61.
- Rezygnacja z trace, telemetryki i ręcznych bramek oznacza, że zgodność parametrów z PRD będzie weryfikowalna technicznie, ale rzeczywisty pacing, TTK i względna siła buildów pozostaną niepotwierdzone.
- Warunkowe korekty wymagające danych nie należą do planu: Templar `0.70`, Infernal Imp `1.75`, targeting Artillery/Maw, VFX i dalsze zmiany limitów mobile.
- Główny chunk Vite około 1,46 MB pozostaje obserwowanym ryzykiem technicznym spoza bieżącego zakresu.

## Następny krok

Zaimplementować Milestone 61 — wspólną klasyfikację `regular/elite/boss` — osobnym, małym diffem zgodnie z `codex-flow-implement-milestone`.

## Handoff

- Szczegółowy kontrakt PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Aktywna kolejność i zależności: [`ROADMAP.md`](ROADMAP.md), Milestone'y 61–79.
- Każdy milestone używa istniejącego `./scripts/verify.sh`; nie dodaje nowych testów, telemetryki ani ręcznej bramki.
