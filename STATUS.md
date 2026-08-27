# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-005` zawiera plan przyrostu Game Balance na podstawie [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md).
- Build `v0.5.0`, PRD 000–004 i Milestone'y 0–60 pozostają ukończone.
- Milestone'y 61–75 są ukończone; Milestone'y 76–79 mają status `planned`.
- Wspólny resolver klasyfikuje role jako `regular/elite/boss`, dzięki czemu Templar pozostaje elitą, Gabriel bossem, a Devour, Endless Maw i Beneath All Things używają spójnych adapterów.
- Devouring Maw, Endless Maw i Feeding Tentacles rozliczają faktycznie pożarte ofiary jako jeden `DevourBatch` z typowanym źródłem; efekty per victim pozostają osobne, a Rupture i Corruption R3 uruchamiają się raz na batch.
- Feeding Tentacles wykonuje najwyżej jeden regularny execute na volley i używa wspólnego cooldownu `1250 ms`; pozostałe trafienia zachowują damage, pull i infection.
- Bottomless Stomach działa co 6 Devours, zachowuje proporcję HP oraz respektuje gain i cap rangi widoczne w HUD; Father of Vermin dodaje jeden natychmiastowy Hellspawn obok bazowych proców.
- Infernal Pulse wybiera cele według dystansu od obrysu Wrót `70/100/130`, z premią Ascended `+20`, bez zmian cooldownu, obrażeń i knockbacku.
- VFX Infernal Pulse animuje odpowiadający temu zasięgowi zaokrąglony obrys Wrót; raster pozostaje przygaszonym centralnym błyskiem.
- Remis prowadzących ścieżek preferuje ostatnio wybraną bazową ścieżkę; bez historii używa deterministycznego streamu `offers`, a hybryda nie zmienia historii.
- Ekonomia Souls używa mnożnika nagród `0.20` oraz kosztu poziomu `65 + 28 × (currentLevel - 1)`, bez zmian ledgera i koalescencji orbów.
- Gluttony używa docelowych wartości Feast, Second Mouth, Endless Maw i Brood Feast; Rupture pozostaje na krzywej M62.
- Abyss używa docelowej krzywej Grasp i Eyes, ogranicza kolejne ramiona przeciw bossowi do `40%` oraz aktualizuje Beneath All Things.
- Hellspawn używa docelowych wartości Infernal Spines, Brood Within i ataku jednostki `16 / 800 ms`; lifetime, speed i capy pozostają bez zmian.
- Crimson Dominion używa docelowego regen, death heal, cooldownu, redukcji obrażeń i powierzchni plam, a globalne Abyssal Dominion spowalnia regularnych i elity do `0.80/0.90`.
- Soul Furnace używa leczenia `.25%/.35%/.50%`, throttle `800/700/600 ms`, Ward capów `6%/10%`, decay `1.5%/s` i opóźnienia Ascended `5 s`.
- Demonic Battlements ma profile R2 `22 / 1200 ms / 55% pierce` i R3 `2 × 22 / 1250 ms`; Brand of Ruin używa mnożników `1.07/1.10/1.13`.
- Pipeline Brand udostępnia jawny etap boss source scalar po wzmocnieniu Brand i przed pozostałymi mnożnikami; właściwe klasy i wartości źródeł należą do Milestone 78.
- Zakres obejmuje konkretne korekty semantyki i wartości runtime, bez nowych testów opisanych w PRD, trace, telemetryki, eksportu danych i ręcznych bramek.

## Ostatnia istotna walidacja

- 2026-08-27: po implementacji Milestone'ów 72–75 `./scripts/verify.sh` przeszedł — OK, 63 pliki testowe, 527 testów, TypeScript i produkcyjny build Vite.
- Celowane testy Corruption, Soul Furnace, Demonic Battlements, Brand of Ruin, katalogu Gate i RunSession przeszły — 6 plików, 91 testów. Ciężkie testy E2E i ręczna bramka nie były uruchamiane zgodnie z decyzją użytkownika.

## Aktywne ryzyka i blokery

- Brak blokera rozpoczęcia Milestone 76.
- Rezygnacja z trace, telemetryki i ręcznych bramek oznacza, że zgodność parametrów z PRD będzie weryfikowalna technicznie, ale rzeczywisty pacing, TTK i względna siła buildów pozostaną niepotwierdzone.
- Warunkowe korekty wymagające danych nie należą do planu: Templar `0.70`, Infernal Imp `1.75`, targeting Artillery/Maw, VFX i dalsze zmiany limitów mobile.
- Główny chunk Vite około 1,46 MB pozostaje obserwowanym ryzykiem technicznym spoza bieżącego zakresu.

## Następny krok

Zaimplementować Milestone 76 — kategorie pierwszego Gate Draftu — osobnym, małym diffem zgodnie z `codex-flow-implement-milestone`.

## Handoff

- Szczegółowy kontrakt PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Aktywna kolejność i zależności: [`ROADMAP.md`](ROADMAP.md), Milestone'y 76–79.
- Każdy milestone używa istniejącego `./scripts/verify.sh`; nie dodaje nowych testów, telemetryki ani ręcznej bramki.
