# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–86 są ukończone. Implementacja M87–M89 dostarczyła wspólny runtime prezentacji oraz oprawę Lewiatana, Gluttony i Abyss, ale oczekuje na ręczny smoke desktop/mobile.
- Rasterowy Lewiatan ma idle/move/attack/hit/death, priorytet stanów i bezpieczną pauzę; akcje Gluttony/Abyss używają limitowanych puli sprite VFX oraz limitowanych rodzin proceduralnego audio.
- Deweloperski `presentationShowcase` obejmuje pięć stanów aktora oraz rodziny `gluttony` i `abyss`; geometryczne efekty tych akcji pozostały wyłącznie w proceduralnym fallbacku.

## Ostatnia istotna walidacja

- 2026-08-30: po poprawkach z review M87–M89 pełne `./scripts/verify.sh` przeszło — 69 plików, 546 testów, oba typechecki i build produkcyjny; `git diff --check` również przeszedł.
- Ciężkie/długie E2E oraz ręczny smoke desktop/mobile zostały pominięte zgodnie z poleceniem użytkownika i pozostają do jego manualnej weryfikacji.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- Ręczny smoke powinien potwierdzić kadrowanie arkuszy 4×4, czytelność nakładających się macek i miks cue na desktopie oraz mobile.
- Zaakceptowane usunięcie czytelnych telegraphów może podnieść trudność bez zmiany wartości mechanicznych; ewentualny rebalans pozostaje poza PRD 007.
- Pełny zakres obejmuje wiele rodzin assetów, więc kompletność musi być prowadzona przez macierz, a VFX, preload i polifonia audio kontrolowane pod profilem mobile.
- Obecne ryzyka balansu M86 pozostają aktualne, lecz PRD 007 nie zmienia liczb ani zasad Gate Draftu.

## Następny krok

Wykonać ręczny smoke M87–M89 dla rang I–III, hybrydy Feeding Tentacles, pauzy, restartu i kadrowania desktop/mobile; po pozytywnym wyniku oznaczyć milestone'y jako `done`.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
