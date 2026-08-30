# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–89 są ukończone. M87–M89 dostarczyły wspólny runtime prezentacji oraz oprawę Lewiatana, Gluttony i Abyss.
- Rasterowy Lewiatan ma idle/move/attack/hit/death, priorytet stanów i bezpieczną pauzę; akcje Gluttony/Abyss używają limitowanych puli sprite VFX oraz limitowanych rodzin proceduralnego audio.
- Deweloperski `presentationShowcase` obejmuje pięć stanów aktora oraz rodziny `gluttony` i `abyss`; geometryczne efekty tych akcji pozostały wyłącznie w proceduralnym fallbacku.

## Ostatnia istotna walidacja

- 2026-08-30: po poprawkach z review M87–M89 i korekcie kadrowania Lewiatana pełne `./scripts/verify.sh` przeszło — 69 plików, 546 testów, oba typechecki i build produkcyjny; `git diff --check` również przeszedł.
- 2026-08-30: użytkownik zaakceptował ręczny smoke M87–M89 po korekcie kadrowania arkusza Lewiatana; milestone'y zostały zamknięte.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- Zaakceptowane usunięcie czytelnych telegraphów może podnieść trudność bez zmiany wartości mechanicznych; ewentualny rebalans pozostaje poza PRD 007.
- Pełny zakres obejmuje wiele rodzin assetów, więc kompletność musi być prowadzona przez macierz, a VFX, preload i polifonia audio kontrolowane pod profilem mobile.
- Obecne ryzyka balansu M86 pozostają aktualne, lecz PRD 007 nie zmienia liczb ani zasad Gate Draftu.

## Następny krok

Rozpocząć M90 — animację piechoty krucjaty — jako kolejny przyrost PRD 007.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
