# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80.
- Na branchu `codex/strojenie` ukończono implementację Milestone'ów 81–84 PRD 006, a M85 zamknięto decyzją użytkownika po ręcznej analizie sześciu ukończonych runów.
- PRD 006 nie stroi wartości gry. Najpierw ma automatycznie zapisywać rzeczywiste lokalne runy, przypisywać źródła presji i przygotowywać maszynowe podsumowania do analizy przez Codex.
- Lokalny dev server automatycznie zapisuje zwykłe interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a CLI `npm run balance:analyze -- <katalog-runu>` odtwarza walidację bez uruchamiania gry.
- Zebrano dziesięć ukończonych i poprawnie zwalidowanych runów desktop oraz jeden przerwany artefakt `active`, pominięty w analizie wyniku. Kohort nie wolno scalać bez zgodnego fingerprintu i `balanceRevision`.
- Kandydat M86 v1 utrzymał `gateAttackers: 5`, ale cztery nowe niesparowane runy zakończyły się zniszczeniem Wrót; mediana końca wyniosła `7:10,8`, tylko `1/4` dotarł do `9:00`, a mediana obrażeń Wrót w Inquisition wzrosła do `3,428 HP/s`.
- Kandydat M86 v2 zachowuje limit `5`, zmienia `incomingGateDamageMultiplier 0.22 → 0.18` i używa `balanceRevision: prd-005-m86-v2`. Spawny, role, bazowe obrażenia przeciwników, Souls, progresja i obrażenia Lewiatana pozostają bez zmian. Milestone pozostaje `in_progress` do ręcznej bramki A/B.

## Ostatnia istotna walidacja

- 2026-08-29: `./scripts/verify.sh` przeszedł dla M81–M84 — 66 plików, 536 testów, typecheck aplikacji i narzędzi oraz produkcyjny build Vite.
- Testy obejmują lifecycle i fail-open recordera, bezpieczeństwo collectora, odzyskiwanie JSONL, walidację pojedynczego runu, `unknown`, checkpoint oraz agregaty summary.
- Ciężkie i ręczne E2E zostały pominięte zgodnie z decyzją użytkownika; produkcyjny bundle nie zawiera endpointu ani aktywnego sinka telemetrii.
- 2026-08-29: read-only analiza sześciu ukończonych `summary.json` potwierdziła `5/6` porażek przez Wrota, medianę końca `7:41` i medianę obrażeń Wrót w Inquisition `3,224 HP/s`; surowe `events.jsonl` nie były potrzebne do weryfikacji głównej hipotezy.
- 2026-08-29: po implementacji M86 v2 celowane testy `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector` przeszły `38/38`; pełne `./scripts/verify.sh` przeszło — 66 plików, 536 testów, oba typechecki i build produkcyjny.
- 2026-08-29: niezależne review M86 v2 po poprawkach zakończyło się `APPROVED`, bez findings krytycznych, ważnych ani drobnych.
- 2026-08-29: M85 zaakceptowano jako ręczną bramkę danych. Dedykowany comparator wielu artefaktów nie istnieje i został jawnie usunięty z bieżącego zakresu; CLI nadal waliduje pojedynczy run.

## Aktywne ryzyka i blokery

- Brak blokera technicznego; findings z pierwszego review zostały poprawione i zatwierdzone, a przed zamknięciem M86 pozostaje ręczna bramka czterech seedów.
- Bezpośrednim baseline dla v2 są cztery runy v1 z fingerprintem `0566a0066494a8e3`; wcześniejszych fingerprintów nie wolno scalać z nimi w statystyce A/B.
- Mnożnik `0.18` działa we wszystkich fazach i na obu profilach urządzeń. Może przenieść część porażek na Lewiatana albo nadmiernie ułatwić mobile; desktopowa bramka nie potwierdzi pełnego balansu mobile.
- M86 zależy od czterech powtórzeń seedów przez użytkownika. Mała próbka może tylko potwierdzić kierunek korekty, nie pełny balans wszystkich seedów i buildów.

## Następny krok

Powtórzyć bez przyspieszenia seedy `3022376404`, `3697492705`, `3447125177` i `29334417`, zachowując możliwie tę samą politykę wyborów. Porównać v2 z odpowiadającymi runami v1 i rozstrzygnąć ręczną bramkę M86.

## Handoff

- Źródło wymagań: [`prd/006-lokalna-telemetria-balansu.md`](prd/006-lokalna-telemetria-balansu.md).
- Kontrakt techniczny: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
- Aktywny plan i kryteria M86: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt kandydata balansu M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md); PRD 006 nadal nie zmienia wartości gry.
