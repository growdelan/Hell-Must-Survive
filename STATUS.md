# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` obejmuje ukończone PRD 000–005 i Milestone'y 0–86, w tym lokalną telemetrię oraz zaakceptowane strojenie M86 v4.
- Lokalny dev server automatycznie zapisuje interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a `npm run balance:analyze -- <katalog-runu>` waliduje pojedynczy artefakt bez uruchamiania gry.
- Milestone 86 jest `done`; obowiązują kontrakt pierwszego Gate Draftu i rewizja telemetrii `prd-005-m86-v4` opisane w dokumentach handoff.

## Wynik promocji v4

- Formalna macierz sześciu z siedmiu poprawnie zwalidowanych runów przeszła: Pulse i Furnace osiągnęły `9:00` w `2/2` prób, kontrola odrzucająca odpowiedź w `1/2`, a jeden run zakończył się zwycięstwem.
- Mediany kohorty wyniosły `467,66 HP` Wrót przy `6:00`, `1,525` DPS Inquisition i `10:05` czasu końca. Pełne wyniki pozostają w raporcie balansu.

## Ostatnia istotna walidacja

- 2026-08-30: po kompakcji `spec.md` pełne `./scripts/verify.sh` przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny; kontrola linków dokumentacji i `git diff --check` również przeszły.
- 2026-08-30: wcześniej celowane testy v4 przeszły `35/35`, review zakończyło się `APPROVED`, wszystkie siedem artefaktów przeszło walidację CLI, a formalna bramka sześciu runów została zaakceptowana.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera i brak zaplanowanego milestone'u.
- `Chains of Damnation` pozostaje kartą kontroli i legalnym wildcardem, ale nie jest traktowane jako samodzielna odpowiedź defensywna pierwszego draftu.
- Mała, niesparowana próbka miesza wpływ seedów, buildów i sposobu gry. Desktopowa bramka nie potwierdza profilu mobile ani pełnego balansu późnych faz.
- Pulse w obu próbach ostatecznie zakończył się zniszczeniem Wrót, a ofensywny wildcard przeszedł próg `9:00` z małym zapasem; dalszy tuning wymaga nowego zakresu i danych.

## Następny krok

Ustalić kolejny przyrost produktowy albo przygotować nowe PRD; nie ma bieżącej implementacji do kontynuowania.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wynik M86: [`docs/archive/roadmap/prd-005-milestone-86.md`](docs/archive/roadmap/prd-005-milestone-86.md).
- Kontrakt i raport balansu: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Kontrakt telemetrii: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
