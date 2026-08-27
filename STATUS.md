# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-005` zawiera plan przyrostu Game Balance na podstawie [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md).
- Build `v0.5.0`, PRD 000–004 i Milestone'y 0–60 pozostają ukończone.
- Milestone'y 61–67 są ukończone; Milestone'y 68–79 mają status `planned`.
- Wspólny resolver klasyfikuje role jako `regular/elite/boss`, dzięki czemu Templar pozostaje elitą, Gabriel bossem, a Devour, Endless Maw i Beneath All Things używają spójnych adapterów.
- Devouring Maw, Endless Maw i Feeding Tentacles rozliczają faktycznie pożarte ofiary jako jeden `DevourBatch` z typowanym źródłem; efekty per victim pozostają osobne, a Rupture i Corruption R3 uruchamiają się raz na batch.
- Feeding Tentacles wykonuje najwyżej jeden regularny execute na volley i używa wspólnego cooldownu `1250 ms`; pozostałe trafienia zachowują damage, pull i infection.
- Bottomless Stomach działa co 6 Devours, zachowuje proporcję HP oraz respektuje gain i cap rangi widoczne w HUD; Father of Vermin dodaje jeden natychmiastowy Hellspawn obok bazowych proców.
- Infernal Pulse wybiera cele według dystansu od obrysu Wrót `70/100/130`, z premią Ascended `+20`, bez zmian cooldownu, obrażeń i knockbacku.
- VFX Infernal Pulse animuje odpowiadający temu zasięgowi zaokrąglony obrys Wrót; raster pozostaje przygaszonym centralnym błyskiem.
- Remis prowadzących ścieżek preferuje ostatnio wybraną bazową ścieżkę; bez historii używa deterministycznego streamu `offers`, a hybryda nie zmienia historii.
- Zakres obejmuje konkretne korekty semantyki i wartości runtime, bez nowych testów opisanych w PRD, trace, telemetryki, eksportu danych i ręcznych bramek.

## Ostatnia istotna walidacja

- 2026-08-27: po poprawce VFX wynikającej z review Milestone'ów 66–67 `./scripts/verify.sh` przeszedł — OK, 63 pliki testowe, 526 testów, TypeScript i produkcyjny build Vite.
- Celowane testy geometrii Infernal Pulse oraz bramki prezentacji M59 przeszły — 2 pliki, 4 testy. Ciężkie testy E2E i ręczna bramka nie były uruchamiane zgodnie z decyzją użytkownika.

## Aktywne ryzyka i blokery

- Brak blokera rozpoczęcia Milestone 68.
- Rezygnacja z trace, telemetryki i ręcznych bramek oznacza, że zgodność parametrów z PRD będzie weryfikowalna technicznie, ale rzeczywisty pacing, TTK i względna siła buildów pozostaną niepotwierdzone.
- Warunkowe korekty wymagające danych nie należą do planu: Templar `0.70`, Infernal Imp `1.75`, targeting Artillery/Maw, VFX i dalsze zmiany limitów mobile.
- Główny chunk Vite około 1,46 MB pozostaje obserwowanym ryzykiem technicznym spoza bieżącego zakresu.

## Następny krok

Zaimplementować Milestone 68 — ekonomię Souls PRD 005 — osobnym, małym diffem zgodnie z `codex-flow-implement-milestone`.

## Handoff

- Szczegółowy kontrakt PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Aktywna kolejność i zależności: [`ROADMAP.md`](ROADMAP.md), Milestone'y 61–79.
- Każdy milestone używa istniejącego `./scripts/verify.sh`; nie dodaje nowych testów, telemetryki ani ręcznej bramki.
