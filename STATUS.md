# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–79.
- Milestone 80 pozostaje `in_progress`: jego implementacja i walidacja techniczna są zakończone, a ukończenie wymaga trzech nowych runów użytkownika.
- M80 rozdziela wczesne grupy: First Crusade ma opening `4/3`, grupy `2–3/1–2` i interwały `3,5–4,2/3,7–4,4 s`; Consecrated Host ma opening `5/4`, grupy `2–3` i interwały `2,8–3,4/3,2–3,8 s` na desktop/mobile.
- Rampa napastników Wrót pozostaje bezpiecznikiem `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`; od Inquisition profile są niezmienione.
- Szczegóły ukończonego balansu PRD 005 znajdują się w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md), a roadmapa M61–M79 w [`docs/archive/roadmap/prd-005-milestones-61-79.md`](docs/archive/roadmap/prd-005-milestones-61-79.md).

## Ostatnia istotna walidacja

- 2026-08-29: po kompakcji kontekstu `./scripts/verify.sh` przeszedł — 63 pliki, 530 testów, TypeScript i produkcyjny build Vite; linki nowych dokumentów sprawdzono lokalnie.
- 2026-08-27: celowane `CrusadeDirector.test.ts` i `CrusadeRoleLimits.test.ts` przeszły — 35/35 testów.
- `./scripts/verify.sh` przeszedł — 63 pliki, 530 testów, TypeScript i produkcyjny build Vite.
- Niezależne review rewizji M80 zakończyło się decyzją `APPROVED` bez problemów blokujących.
- Bazowy run przed rewizją zakończył się porażką w `2:20`; trzy runy po samej rampie napastników również nie dotarły do `6:00`, co uzasadniło zmianę profili spawnów.

## Aktywne ryzyka i blokery

- Brak blokera technicznego.
- Rzeczywisty pacing M80 pozostaje niepotwierdzony: ekran ma dawać się okresowo oczyścić, ale Wrota nadal muszą wymagać aktywnej obrony.
- Rzeczywisty TTK i względna siła buildów pozostają niepotwierdzone, ponieważ zakres PRD 005 nie dodaje telemetryki ani trace.
- Warunkowe korekty wymagające danych oraz główny chunk Vite około 1,46 MB pozostają poza bieżącym zakresem.

## Następny krok

Użytkownik wykonuje trzy manualne runy desktop na rewizji M80. Bramka przechodzi, gdy co najmniej dwa docierają do `6:00`, pierwszy upgrade pojawia się w `0:25–0:45`, około `3:00` build ma 2–4 inwestycje, grupy są wizualnie rozdzielone i ekran okresowo daje się oczyścić, a Wrota nadal wymagają aktywnej obrony.

## Handoff

- Kryteria i status: [`ROADMAP.md`](ROADMAP.md), Milestone 80.
- Kontrakt balansu: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- M80 rozszerza istniejące testy dyrektora i resolvera limitów; manualny playtest pozostaje po stronie użytkownika.
