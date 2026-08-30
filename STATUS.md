# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80; M81–M85 dostarczyły oraz zaakceptowały lokalną telemetrię balansu.
- Lokalny dev server automatycznie zapisuje interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a `npm run balance:analyze -- <katalog-runu>` waliduje pojedynczy artefakt bez uruchamiania gry.
- Milestone 86 pozostaje `in_progress`. V1 ograniczył desktopowy `gateAttackers` do `5`, v2 zmniejszył `incomingGateDamageMultiplier 0.22 → 0.18`, a v3 ograniczył `longbowman.gateDamage 13 → 10` i przeszedł kierunkową bramkę czterech runów.
- M86 v4 jest zaimplementowane i zwalidowane technicznie. Pierwszy Gate Draft zawiera damage, dokładnie jedną seedowaną odpowiedź `Soul Furnace`/`Infernal Pulse` i wildcard bez drugiej odpowiedzi; późniejsze drafty pozostają bez zmian, a rewizja telemetrii to `prd-005-m86-v4`.
- Bramka v4 obejmuje sześć runów: po dwa z wybranym Furnace i Pulse oraz dwa kontrolne odrzucające odpowiedź na rzecz damage i wildcardu. Dzięki temu oferta nie zostanie uznana za rozwiązanie, jeżeli odpowiedź okaże się obowiązkowym podatkiem za przeżycie.

## Wynik v3 i podstawa v4

- Pięć ukończonych runów v3 ma fingerprint `8e8307167ff6305b`, rewizję `prd-005-m86-v3` i profil desktop; wszystkie przechodzą walidację bez błędów, luk, obcięcia i `unknown`. Dwa dalsze artefakty są przerwane i nie wchodzą do agregatów.
- Pierwsze cztery ukończone runy spełniły kierunkową bramkę: mediana HP Wrót przy `6:00` wyniosła `358,94`, mediana DPS Inquisition `2,779` (`-19,2%` wobec v2), `2/4` dotarły do `9:00`, a maksimum `assignedToGate` w `[360, 540 s)` wyniosło `5`.
- Wszystkie pięć runów v3 zakończyło się porażką: cztery przez Wrota i jeden przez Lewiatana. Mediana końca wyniosła `9:23`, a `3/5` dotarły do `9:00` z żywymi Wrotami.
- Wczesne `Soul Furnace` porządkuje wynik silniej niż pozostałe fortyfikacje: wybór przy `3:00` dał zwycięstwo v2 albo bezpieczne Wrota do śmierci Lewiatana przy `12:26`; wybór przy `6:00` zakończył się przy `10:14`, przy `9:00` przy `9:23`, a dwa runy bez Furnace skończyły się przy `6:54` i `7:17`.
- Użytkownik potwierdził, że Hellspawn jako odpowiedź na dystansową presję i późny sustain Lewiatana są pożądanymi wymaganiami buildu. Problemem jest obowiązkowość jednej losowej karty Gate, nie sam wymóg świadomego zabezpieczenia słabości.

## Ostatnia istotna walidacja

- 2026-08-29: po implementacji M86 v2 celowane testy `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector` przeszły `38/38`; pełne `./scripts/verify.sh` przeszło — 66 plików, 536 testów, oba typechecki i build produkcyjny.
- 2026-08-29: niezależne review M86 v2 po poprawkach zakończyło się `APPROVED`, bez findings krytycznych, ważnych ani drobnych.
- 2026-08-29: ponowna walidacja CLI wszystkich czterech artefaktów v2 przeszła z pełnym uzgodnieniem HP, Souls i Gate oraz zerem `unknown`.
- 2026-08-29: celowane testy v3 `Combat`, `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector` przeszły `55/55`; pełne `./scripts/verify.sh` przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny.
- 2026-08-29: niezależne review całego diffu v3 zakończyło się `APPROVED`, bez findings krytycznych, ważnych ani drobnych.
- 2026-08-30: ręczna analiza pięciu ukończonych i dwóch przerwanych artefaktów v3 potwierdziła kierunkowe przejście bramki v3, brak zwycięstw oraz zależność wyniku od czasu uzyskania `Soul Furnace`.
- 2026-08-30: plan v4 przeszedł kontrolę rozmiaru kontekstu; kod i walidacja aplikacji nie były uruchamiane ani zmieniane.
- 2026-08-30: po implementacji v4 celowane testy `GateDraft`, `Combat`, `BalanceProfile` i `CrusadeRoleLimits` przeszły `35/35`; pełne `./scripts/verify.sh` przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny.
- 2026-08-30: review v4 zakończyło się `APPROVED` bez problemów blokujących; jedyna drobna niespójność ogólnego opisu pierwszego Gate Draftu została poprawiona.

## Aktywne ryzyka i blokery

- Brak blokera technicznego; przed promocją v4 pozostaje sześć ręcznych runów desktop.
- `Infernal Pulse` nie ma jeszcze danych jako pierwszy wybór przy `3:00`; zmiana puli może jedynie ujawnić, że obecne wartości Pulse są zbyt słabe. Nie uruchamia to automatycznie jego buffa.
- `Chains of Damnation` pozostaje kartą kontroli i legalnym wildcardem, ale nie jest traktowane jako samodzielna odpowiedź defensywna pierwszego draftu; jego zachowanie i wartości pozostają poza v4.
- Mała, niesparowana próbka miesza wpływ seedów, buildów i sposobu gry. Desktopowa bramka nie potwierdza profilu mobile ani pełnego balansu późnych faz.
- Jeśli oba runy kontrolne odrzucające odpowiedź defensywną przegrają przed `9:00`, v4 nie rozwiązuje problemu pozornego wyboru i nie może zostać promowane bez osobnej decyzji.

## Następny krok

Rozegrać sześć zwykłych runów desktop zgodnie z macierzą w `ROADMAP.md`, a następnie zwalidować i porównać ich artefakty.

## Handoff

- Aktywny plan i kryteria M86: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt balansu i plan v4: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- Kontrakt telemetrii: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
