# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–86, w tym lokalną telemetrię oraz zaakceptowane strojenie M86 v4.
- Lokalny dev server automatycznie zapisuje interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a `npm run balance:analyze -- <katalog-runu>` waliduje pojedynczy artefakt bez uruchamiania gry.
- Milestone 86 jest `done`. V1 ograniczył desktopowy `gateAttackers` do `5`, v2 zmniejszył `incomingGateDamageMultiplier 0.22 → 0.18`, v3 ograniczył `longbowman.gateDamage 13 → 10`, a zaakceptowane v4 zmieniło wyłącznie strukturę pierwszego Gate Draftu.
- Pierwszy Gate Draft zawiera damage, dokładnie jedną seedowaną odpowiedź `Soul Furnace`/`Infernal Pulse` i wildcard bez drugiej odpowiedzi; późniejsze drafty pozostają bez zmian, a rewizja telemetrii to `prd-005-m86-v4`.

## Wynik promocji v4

- Siedem ukończonych runów v4 ma fingerprint `880d4c9eafb1d40d`, rewizję `prd-005-m86-v4`, profil desktop, pełne uzgodnienie i zero `unknown`. Formalna macierz używa sześciu prób; drugi run `Pulse → damage` pozostaje dodatkowym wynikiem potwierdzającym i nie zmienia decyzji.
- Obie gałęzie Pulse i Furnace dotarły do `9:00` w `2/2` prób, a kontrola odrzucająca odpowiedź w `1/2`; żaden formalny run nie skończył się przed `6:00`, a maksimum `assignedToGate` w `[360, 540 s)` wyniosło `5`.
- Formalna mediana HP Wrót przy `6:00` wyniosła `467,66`, mediana DPS Inquisition `1,525`, mediana końca `10:05`, `5/6` runów dotarło do `9:00` z żywymi Wrotami, a jeden zakończył się zwycięstwem.
- Furnace pozostaje najbezpieczniejszym sustainem, Pulse skutecznie ogranicza wczesne obrażenia, a ofensywny wildcard dotarł do `9:00` z `63,74 HP`, po czym Wrota padły przy `9:26`. Inne wybory są wykonalne, lecz mają mniejszy margines błędu.

## Ostatnia istotna walidacja

- 2026-08-30: końcowe `./scripts/verify.sh` przed publikacją przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny; wcześniej celowane testy v4 przeszły `35/35`.
- 2026-08-30: review v4 zakończyło się `APPROVED` bez problemów blokujących; jedyna drobna niespójność ogólnego opisu pierwszego Gate Draftu została poprawiona.
- 2026-08-30: wszystkie siedem ukończonych artefaktów v4 przeszło walidację CLI; formalna bramka sześciu runów przeszła i użytkownik zaakceptował promocję kandydata.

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
