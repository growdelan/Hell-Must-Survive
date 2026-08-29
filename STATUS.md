# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80; M81–M85 dostarczyły oraz zaakceptowały lokalną telemetrię balansu.
- Lokalny dev server automatycznie zapisuje interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a `npm run balance:analyze -- <katalog-runu>` waliduje pojedynczy artefakt bez uruchamiania gry.
- Milestone 86 pozostaje `in_progress`. V1 ograniczył desktopowy `gateAttackers` do `5`, v2 zmniejszył wspólny `incomingGateDamageMultiplier 0.22 → 0.18`, a v3 ogranicza `longbowman.gateDamage 13 → 10` przy niezmienionych obrażeniach przeciw Lewiatanowi.
- Użytkownik zrezygnował z powtarzania wskazanych seedów. Ręczne bramki kolejnych kandydatów używają czterech nowych, wewnętrznie zgodnych runów desktop bez wymogu konkretnych lub unikalnych seedów.

## Wynik kohorty v2

- Cztery ukończone runy v2 mają fingerprint `cdd676df973b654b`, rewizję `prd-005-m86-v2`, profil desktop i seed `1739911113`; wszystkie przechodzą walidację bez błędów, luk, obcięcia i `unknown`.
- V2 poprawił medianę HP Wrót przy `6:00` z `246,74` do `307,74` (`+24,7%`), medianę końca z `7:10,8` do `7:43,9` i dał pierwsze zwycięstwo.
- Mediana DPS Wrót w Inquisition nie spadła: `3,428 → 3,439 HP/s`; tylko `1/4` runów dotarł do `9:00`, a pozostałe trzy zakończyły się zniszczeniem Wrót.
- Limit pięciu napastników działa. Longbowmani odpowiadają za około `66%` obrażeń Wrót w Inquisition, dlatego v3 zmienia tę rolę zamiast ponownie osłabiać wszystkie źródła obrażeń.
- Statyczne przeliczenie hitów v2 dla `longbowman.gateDamage: 10` daje medianę HP przy `6:00` około `332,04` i medianę DPS Inquisition około `2,915`, czyli `15,2%` poniżej v2. Projekcja nie zastępuje realnych runów.

## Ostatnia istotna walidacja

- 2026-08-29: po implementacji M86 v2 celowane testy `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector` przeszły `38/38`; pełne `./scripts/verify.sh` przeszło — 66 plików, 536 testów, oba typechecki i build produkcyjny.
- 2026-08-29: niezależne review M86 v2 po poprawkach zakończyło się `APPROVED`, bez findings krytycznych, ważnych ani drobnych.
- 2026-08-29: ponowna walidacja CLI wszystkich czterech artefaktów v2 przeszła z pełnym uzgodnieniem HP, Souls i Gate oraz zerem `unknown`.
- 2026-08-29: celowane testy v3 `Combat`, `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector` przeszły `55/55`; pełne `./scripts/verify.sh` przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny.
- 2026-08-29: niezależne review całego diffu v3 zakończyło się `APPROVED`, bez findings krytycznych, ważnych ani drobnych.

## Aktywne ryzyka i blokery

- Brak blokera technicznego. M86 wymaga jeszcze ręcznej bramki czterech nowych runów.
- Wszystkie runy v2 mają jeden seed i różne decyzje progresji, więc pokazują wrażliwość na build i sposób gry, a nie rozrzut trudności seedów.
- Dwa runy bez Soul Furnace weszły w Inquisition tylko z `170,30` i `203,06 HP`; v3 może nie usunąć zależności od przepustowości buildu lub sustainu Wrót.
- Korekta Longbowmana działa także po `9:00` i na mobile. Desktopowa bramka nie potwierdzi pełnego balansu późnych faz ani profilu mobile.

## Następny krok

Rozegrać cztery nowe zwykłe runy desktop bez przyspieszenia i bez wymogu konkretnych seedów, a następnie porównać je z kohortą v2 według bramki M86.

## Handoff

- Aktywny plan i kryteria M86: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt balansu i raport v1/v2: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Kontrakt telemetrii: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
