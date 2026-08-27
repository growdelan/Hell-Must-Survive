# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-005` zawiera plan przyrostu Game Balance na podstawie [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md).
- Build `v0.5.0`, PRD 000–004 i Milestone'y 0–60 pozostają ukończone.
- Milestone'y 61–65 są ukończone; Milestone'y 66–79 mają status `planned`.
- Wspólny resolver klasyfikuje role jako `regular/elite/boss`, dzięki czemu Templar pozostaje elitą, Gabriel bossem, a Devour, Endless Maw i Beneath All Things używają spójnych adapterów.
- Devouring Maw, Endless Maw i Feeding Tentacles rozliczają faktycznie pożarte ofiary jako jeden `DevourBatch` z typowanym źródłem; efekty per victim pozostają osobne, a Rupture i Corruption R3 uruchamiają się raz na batch.
- Feeding Tentacles wykonuje najwyżej jeden regularny execute na volley i używa wspólnego cooldownu `1250 ms`; pozostałe trafienia zachowują damage, pull i infection.
- Bottomless Stomach działa co 6 Devours, zachowuje proporcję HP oraz respektuje gain i cap rangi widoczne w HUD; Father of Vermin dodaje jeden natychmiastowy Hellspawn obok bazowych proców.
- Zakres obejmuje konkretne korekty semantyki i wartości runtime, bez nowych testów opisanych w PRD, trace, telemetryki, eksportu danych i ręcznych bramek.

## Ostatnia istotna walidacja

- 2026-08-27: po implementacji Milestone'ów 63–65 `./scripts/verify.sh` przeszedł — OK, 62 pliki testowe, 522 testy, TypeScript i produkcyjny build Vite.
- Celowane testy Feeding, Bottomless, Gluttony i Father of Vermin przeszły — 4 pliki, 74 testy; dodatkowa walidacja Father of Vermin — 1 plik, 18 testów; `git diff --check` również przeszedł.

## Aktywne ryzyka i blokery

- Brak blokera rozpoczęcia Milestone 66.
- Rezygnacja z trace, telemetryki i ręcznych bramek oznacza, że zgodność parametrów z PRD będzie weryfikowalna technicznie, ale rzeczywisty pacing, TTK i względna siła buildów pozostaną niepotwierdzone.
- Warunkowe korekty wymagające danych nie należą do planu: Templar `0.70`, Infernal Imp `1.75`, targeting Artillery/Maw, VFX i dalsze zmiany limitów mobile.
- Główny chunk Vite około 1,46 MB pozostaje obserwowanym ryzykiem technicznym spoza bieżącego zakresu.

## Następny krok

Zaimplementować Milestone 66 — geometrię Infernal Pulse — osobnym, małym diffem zgodnie z `codex-flow-implement-milestone`.

## Handoff

- Szczegółowy kontrakt PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Aktywna kolejność i zależności: [`ROADMAP.md`](ROADMAP.md), Milestone'y 61–79.
- Każdy milestone używa istniejącego `./scripts/verify.sh`; nie dodaje nowych testów, telemetryki ani ręcznej bramki.
