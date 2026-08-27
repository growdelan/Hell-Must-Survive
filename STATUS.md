# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-005` zawiera plan przyrostu Game Balance na podstawie [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md).
- Build `v0.5.0`, PRD 000–004 i Milestone'y 0–60 pozostają ukończone.
- Milestone'y 61–79 są ukończone; Milestone 80 pozostaje `in_progress`, ponieważ jego technicznie zweryfikowana rewizja czeka na trzy nowe runy użytkownika.
- M80 zmniejsza openingi, grupy i częstotliwość spawnów dwóch pierwszych faz: First Crusade ma `4`, `2–3`, `3,5–4,2 s` na desktopie i `3`, `1–2`, `3,7–4,4 s` na mobile; Consecrated Host ma odpowiednio `5`, `2–3`, `2,8–3,4 s` oraz `4`, `2–3`, `3,2–3,8 s`.
- Rampa napastników Wrót pozostaje bezpiecznikiem `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`; od Inquisition profile spawnów i limity nie zmieniają się.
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
- Pipeline Brand stosuje boss source scalar po wzmocnieniu Brand i przed pozostałymi mnożnikami, używając jawnego mapowania wszystkich klas źródeł.
- Pierwszy Gate Draft gwarantuje kategorię `damage`, kategorię `control/sustain` i wildcard bez gwarancji Soul Furnace; kolejne drafty zachowują owned/new/wildcard.
- Holy War Machine, Last Crusade i trzy peak waves używają docelowych profili desktop/mobile PRD 005; M80 nie zmienia żadnej fazy od `6:00`.
- Gabriel ma `7500` HP, przechodzi do fazy drugiej przy `3750` HP, używa obrażeń `110/82/150/48`, a body-bound, spawned autonomous, Gate i Corruption environment stosują scalary `1.00/0.55/0.75/1.00`.
- Longbow, Priest, Exorcist, Paladin i Siege przeciw Lewiatanowi używają docelowych obrażeń `24/14/15/60/60` bez zmian telegraphów i pozostałych zachowań.
- Zakres PRD 005 nie dodaje trace, telemetryki ani eksportu danych; M80 dodaje wyłącznie ręczną bramkę użytkownika po technicznej walidacji.

## Ostatnia istotna walidacja

- 2026-08-27: celowane `CrusadeDirector.test.ts` i `CrusadeRoleLimits.test.ts` przeszły — 35/35 testów; `./scripts/verify.sh` przeszedł — 63 pliki, 530 testów, TypeScript i produkcyjny build Vite. Manualny run i ciężkie E2E pominięto zgodnie z planem.
- Niezależne review rewizji spawnów M80 zakończyło się decyzją `APPROVED` bez problemów blokujących; jedyną drobną uwagę dokumentacyjną usunięto.
- 2026-08-27: nagranie bazowe przed rewizją spawnów zakończyło się porażką w `2:20`: Wrota `0/650`, poziom 7, 224 zabójstwa i 1010 Souls mimo aktywnej obrony.
- 2026-08-27: trzy wcześniejsze runy po samej rampie napastników zakończyły się zniszczeniem Wrót, a najdłuższy trwał około `4:00`; sama rampa nie ograniczyła wizualnego i faktycznego zalewu mobów.
- 2026-08-27: po implementacji Milestone'ów 76–79 i poprawce atrybucji Brand `./scripts/verify.sh` przeszedł — OK, 63 pliki testowe, 530 testów, TypeScript i produkcyjny build Vite.
- Celowane testy Gate Draft, katalogu Gate, Crusade Director, Gabriela, Brand of Ruin i zdolności przeciwników przeszły — 6 plików, 72 testy. Ciężkie testy E2E i ręczna bramka nie były uruchamiane zgodnie z decyzją użytkownika.
- Ponowne niezależne review diffu M76–M79 po poprawce atrybucji Brand zakończyło się decyzją `APPROVED` bez problemów blokujących.

## Aktywne ryzyka i blokery

- Brak blokera technicznego domknięcia PRD 005.
- Rzeczywisty pacing M80 pozostaje niepotwierdzony: redukcja spawnów ma dać okresy oczyszczenia ekranu, ale nie może usunąć presji na Wrota ani potrzeby ruchu.
- Pierwotny zakres M61–M79 rezygnuje z trace, telemetryki i własnych ręcznych bramek; M80 ma osobną bramkę trzech runów, lecz pozostały rzeczywisty TTK i względna siła buildów nadal nie są potwierdzone.
- Warunkowe korekty wymagające danych nie należą do planu: Templar `0.70`, Infernal Imp `1.75`, targeting Artillery/Maw, VFX i dalsze zmiany limitów mobile.
- Główny chunk Vite około 1,46 MB pozostaje obserwowanym ryzykiem technicznym spoza bieżącego zakresu.

## Następny krok

Użytkownik wykonuje trzy manualne runy desktop na rewizji M80. Bramka przechodzi, gdy co najmniej dwa docierają do `6:00`, pierwszy upgrade pojawia się w `0:25–0:45`, około `3:00` build ma 2–4 inwestycje, grupy są wizualnie rozdzielone i ekran okresowo daje się oczyścić, a Wrota nadal wymagają aktywnej obrony.

## Handoff

- Szczegółowy kontrakt PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Status zakresu i kryteria: [`ROADMAP.md`](ROADMAP.md), Milestone 80.
- M80 rozszerza istniejące testy profili dyrektora i granic resolvera; ciężkie E2E i manualny playtest pozostają po stronie użytkownika.
