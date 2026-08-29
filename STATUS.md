# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80.
- Na branchu `codex/strojenie` ukończono implementację Milestone'ów 81–84 PRD 006; M85 pozostaje `planned`.
- PRD 006 nie stroi wartości gry. Najpierw ma automatycznie zapisywać rzeczywiste lokalne runy, przypisywać źródła presji i przygotowywać maszynowe podsumowania do analizy przez Codex.
- Lokalny dev server automatycznie zapisuje zwykłe interaktywne runy do `.playtest/balance-runs/`, finalizuje `summary.json`, a CLI `npm run balance:analyze -- <katalog-runu>` odtwarza walidację bez uruchamiania gry.

## Ostatnia istotna walidacja

- 2026-08-29: `./scripts/verify.sh` przeszedł dla M81–M84 — 66 plików, 536 testów, typecheck aplikacji i narzędzi oraz produkcyjny build Vite.
- Testy obejmują lifecycle i fail-open recordera, bezpieczeństwo collectora, odzyskiwanie JSONL, walidację pojedynczego runu, `unknown`, checkpoint oraz agregaty summary.
- Ciężkie i ręczne E2E zostały pominięte zgodnie z decyzją użytkownika; produkcyjny bundle nie zawiera endpointu ani aktywnego sinka telemetrii.

## Aktywne ryzyka i blokery

- Brak blokera technicznego przed M85.
- Pierwszy rzeczywisty pełny artefakt nie został jeszcze ręcznie sprawdzony; M85 wymaga trzech runów desktop do co najmniej `6:00`.
- Wielkość pełnego artefaktu jest nieznana; PRD 006 nie usuwa runów automatycznie, a retencja zostanie oceniona po trzech rzeczywistych playtestach.
- Dalsze strojenie po `6:00` pozostaje zablokowane decyzyjnie do czasu zebrania kilku zgodnych artefaktów, ale nie blokuje implementacji telemetrii.

## Następny krok

Zaimplementować Milestone 85 — porównanie zgodnej serii — a następnie wykonać ręczną bramkę trzech runów desktop.

## Handoff

- Źródło wymagań: [`prd/006-lokalna-telemetria-balansu.md`](prd/006-lokalna-telemetria-balansu.md).
- Kontrakt techniczny: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
- Aktywny plan i kryteria M81–M85: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt balansu pozostaje w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md); PRD 006 nie zmienia jego wartości.
