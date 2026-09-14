# Aktualny stan projektu

## Bieżący zakres

- Ukończony lokalnie przebieg: PRD 015 NEXT-A, milestone’y M207–M209.
- Cel: dopracować świadome użycie sześciu istniejących synergii oraz pokazać na wyniku portret rzeczywistego końcowego buildu, bez nowych synergii i bez zmian balansu.
- M207, M208 i M209 są `done`; wszystkie wykonano od początku do końca bez bramki zatwierdzenia użytkownika.
- Kontrakt: [NEXT-A](docs/spec/hell-roots-next-a.md). Plan: [ROADMAP](ROADMAP.md#aktywny-plan).
- Poza zakresem: NEXT-B/LATER, PRD 016, nowe karty/waluty/nagrody, mechaniczne bufory, publiczna telemetria, ciężkie E2E i publikacja.

## Checkpoint run-roadmap

- run_id: `hell-roots-next-a-2026-09-14`; workflow: `run-roadmap`; phase: `complete`.
- review_base: `45a4eb5b1ed37fb5279e14cbe467ad5c78f0b2a4`; expected_head: `45a4eb5b1ed37fb5279e14cbe467ad5c78f0b2a4`.
- scope: M207, M208, M209.
- publication: `prepared`; review_rounds: `0`; review_required: `false`; review_fingerprint: brak.
- Własność przebiegu: ROADMAP.md, STATUS.md, spec.md, docs/spec/hell-roots.md, docs/spec/hell-roots-next-a.md, docs/archive/roadmap/prd-015-milestones-186-206.md oraz zmieniane pliki implementacji/testów NEXT-A.
- Istniejący przed przebiegiem `prd/016-czytelne-cooldowny-wrot.md` pozostaje osobnym, nieśledzonym zakresem użytkownika i nie należy do M207–M209.

## Ostatnia walidacja

- Integracja NEXT-A 2026-09-14: `./scripts/verify.sh` PASS — 883 testy / 127 plików, oba typechecki, build, harness i diff-check.
- Smoke przeglądarkowy PASS: panel i wskazówka EN/PL, WebGL i Canvas bez błędów konsoli, wynik z portretem mieszanego buildu oraz układ 844×390. Pauzę/reduced motion chroni użycie aktywnego czasu i statyczna gałąź prezentacji; nie emulowano systemowej preferencji reduced motion w przeglądarce.
- Limity kontekstu po kompakcji: STATUS, ROADMAP i spec mieszczą się w progach.
- Pełny playtest, fizyczne iOS/Android/gamepad oraz szeroka ocena ergonomii pozostają NIEZBADANE; zgodnie z planem nie blokują technicznego `done`.

## Stan opublikowanej bazy

- M186–M206 i publiczne V1 Żywego Piekła są opublikowane na `codex/015-zywe-pieklo` w commicie `45a4eb5`; szczegóły milestone’ów: [archiwum](docs/archive/roadmap/prd-015-milestones-186-206.md).
- Produkcyjne V1 jest domyślnie włączone; rollback: `VITE_HELL_ROOTS_ENABLED=0`.
- Aktualna wersja produktu pozostaje `v0.21.1`. Ostrzeżenie dużego chunka Vite jest znanym ograniczeniem.
