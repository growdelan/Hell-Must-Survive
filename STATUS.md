# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80.
- Na branchu `codex/strojenie` zaplanowano PRD 006 — lokalną telemetrię balansu — jako Milestone'y 81–85 ze statusem `planned`.
- PRD 006 nie stroi wartości gry. Najpierw ma automatycznie zapisywać rzeczywiste lokalne runy, przypisywać źródła presji i przygotowywać maszynowe podsumowania do analizy przez Codex.
- Plan dzieli zakres na: lokalny artefakt runu, atrybucję obrażeń i presji, kontekst progresji/Souls/Gate, analizę jednego runu oraz porównanie serii z ręczną bramką trzech runów.

## Ostatnia istotna walidacja

- 2026-08-29: ręczna bramka M80 przeszła — 4/4 runy desktop dotarły do `6:00`; pierwszy upgrade pojawiał się w `0:25–0:45`, około `3:00` build miał 2–4 inwestycje, ekran dawał się okresowo oczyścić, a Wrota nadal wymagały aktywnej obrony.
- 2026-08-29: `./scripts/verify.sh` przeszedł — 63 pliki, 530 testów, TypeScript i produkcyjny build Vite; niezależne review M80 zakończyło się decyzją `APPROVED`.
- Plan PRD 006 nie zmienił kodu aplikacji; walidacja dokumentacji obejmuje `git diff --check` i kontrolę limitów kontekstu.

## Aktywne ryzyka i blokery

- Brak blokera technicznego przed M81.
- Przeglądarka wymaga lokalnego collectora Vite, aby automatycznie zapisywać przewidywalne pliki w workspace; collector musi pozostać nieaktywny w produkcji i fail-open w grze.
- Pełna atrybucja wymaga przeniesienia provenance przez zwykłe ataki, pociski, strefy i siege bez zmiany kolejności rozstrzygania obrażeń.
- Wielkość pełnego artefaktu jest nieznana; PRD 006 nie usuwa runów automatycznie, a retencja zostanie oceniona po trzech rzeczywistych playtestach.
- Dalsze strojenie po `6:00` pozostaje zablokowane decyzyjnie do czasu zebrania kilku zgodnych artefaktów, ale nie blokuje implementacji telemetrii.

## Następny krok

Zaimplementować Milestone 81 — wersjonowany lifecycle runu, lokalny collector Vite, checkpointy i odzyskiwalny artefakt w `.playtest/balance-runs/` — bez dodawania metryk bojowych ani zmian balansu.

## Handoff

- Źródło wymagań: [`prd/006-lokalna-telemetria-balansu.md`](prd/006-lokalna-telemetria-balansu.md).
- Kontrakt techniczny: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).
- Aktywny plan i kryteria M81–M85: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt balansu pozostaje w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md); PRD 006 nie zmienia jego wartości.
