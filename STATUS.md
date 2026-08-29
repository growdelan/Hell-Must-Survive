# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80.
- Na branchu `codex/strojenie` ukończono implementację Milestone'ów 81–84 PRD 006, a M85 zamknięto decyzją użytkownika po ręcznej analizie sześciu ukończonych runów.
- PRD 006 nie stroi wartości gry. Najpierw ma automatycznie zapisywać rzeczywiste lokalne runy, przypisywać źródła presji i przygotowywać maszynowe podsumowania do analizy przez Codex.
- Lokalny dev server automatycznie zapisuje zwykłe interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a CLI `npm run balance:analyze -- <katalog-runu>` odtwarza walidację bez uruchamiania gry.
- Zebrano sześć ukończonych i poprawnie zwalidowanych runów desktop oraz jeden przerwany artefakt `active`, pominięty w analizie wyniku. Pełna seria ma zgodne schema/profile/`balanceRevision`, ale dwa różne fingerprinty źródeł.
- W aktualnej czystej kohorcie czterech runów Wrota zostały zniszczone w `4/4` przypadków. Kandydat M86 został zaimplementowany: `gateAttackers 6 → 5` dla desktopowego Inquisition `6:00–9:00`, `balanceRevision: prd-005-m86-v1`, bez innych zmian balansu. Milestone pozostaje `in_progress` do ręcznej bramki A/B.

## Ostatnia istotna walidacja

- 2026-08-29: `./scripts/verify.sh` przeszedł dla M81–M84 — 66 plików, 536 testów, typecheck aplikacji i narzędzi oraz produkcyjny build Vite.
- Testy obejmują lifecycle i fail-open recordera, bezpieczeństwo collectora, odzyskiwanie JSONL, walidację pojedynczego runu, `unknown`, checkpoint oraz agregaty summary.
- Ciężkie i ręczne E2E zostały pominięte zgodnie z decyzją użytkownika; produkcyjny bundle nie zawiera endpointu ani aktywnego sinka telemetrii.
- 2026-08-29: read-only analiza sześciu ukończonych `summary.json` potwierdziła `5/6` porażek przez Wrota, medianę końca `7:41` i medianę obrażeń Wrót w Inquisition `3,224 HP/s`; surowe `events.jsonl` nie były potrzebne do weryfikacji głównej hipotezy.
- 2026-08-29: po implementacji kandydata M86 celowane testy `CrusadeRoleLimits` i `CrusadeDirector` przeszły `35/35`; pełne `./scripts/verify.sh` przeszło — 66 plików, 536 testów, oba typechecki i build produkcyjny.
- 2026-08-29: M85 zaakceptowano jako ręczną bramkę danych. Dedykowany comparator wielu artefaktów nie istnieje i został jawnie usunięty z bieżącego zakresu; CLI nadal waliduje pojedynczy run.

## Aktywne ryzyka i blokery

- Brak blokera technicznego; przed zamknięciem M86 pozostają niezależne review diffu i ręczna bramka czterech seedów.
- Dwa starsze runy mają fingerprint `bfa9604efc55ebda`, a cztery aktualne `93b5ad3ce6da32c3`; nie wolno scalać obu kohort w statystyce A/B.
- M86 zależy od czterech powtórzeń seedów przez użytkownika. Mała próbka może tylko potwierdzić kierunek korekty, nie pełny balans wszystkich seedów i buildów.
- Zmniejszenie presji na Wrota może jedynie opóźnić ich zniszczenie albo przenieść część porażek na Lewiatana; bramka M86 kontroluje oba ryzyka.

## Następny krok

Wykonać niezależne review diffu, a następnie powtórzyć bez przyspieszenia seedy `452740569`, `3949682250`, `316356837` i `346469187`, zachowując możliwie tę samą politykę wyborów. Porównać nowe `summary.json` z baseline i rozstrzygnąć ręczną bramkę M86.

## Handoff

- Źródło wymagań: [`prd/006-lokalna-telemetria-balansu.md`](prd/006-lokalna-telemetria-balansu.md).
- Kontrakt techniczny: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
- Aktywny plan i kryteria M86: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt kandydata balansu M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md); PRD 006 nadal nie zmienia wartości gry.
