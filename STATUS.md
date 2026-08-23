# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` planuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build bazowy `v0.4.0` na `main` oraz Milestone'y 0–43 pozostają ukończone; PRD 004 jest rozpisane na Milestone'y 44–60 ze statusem `planned`.
- Zakres obejmuje cztery Gate Drafty przed opening waves, dziewięć ulepszeń Wrót w rangach I–III, osobny stream RNG, runtime'y walki, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentację oraz ręczną bramkę balansu.
- 28 przygotowanych assetów PRD 004 znajduje się w `public/assets/{fx/gate,fx/ui,gate,ui/gate-draft,ui/gate-upgrades}`; nie są jeszcze podłączone do preloadu ani kodu.
- Implementacja kodu aplikacji nie została rozpoczęta.

## Ostatnia istotna walidacja

- 2026-08-23: po rozstrzygnięciu portrait, braku telemetrii i kolejki modali plan PRD 004 przeszedł `git diff --check` i `./scripts/check-context-size.sh`; linki dokumentacji i kompletność wymaganych pól Milestone'ów 44–60 sprawdzono lokalnie.
- Ostatnia pełna walidacja buildu bazowego: `./scripts/verify.sh` — OK, 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo oraz oba warunki porażki został wykonany pomyślnie; wydanie jest w pełni zweryfikowane i ukończone.

## Aktywne ryzyka i blokery

- Brak blokera dla Milestone'ów 44–45.
- Brak otwartych decyzji lub blokerów dla rozpoczęcia PRD 004.
- Kolejka `Gate Draft → Corruption → Awakens/Ascendant → Soul level-up → powiadomienia` wymaga testu pełnego handoffu przed opening wave.
- Portrait `360 × 640 CSS px` wymaga trzech kompletnych pionowych kart bez scrollowania i bez usuwania wartości liczbowych.
- PRD 004 nie zbiera telemetrii; lokalny `GateRunSummary` istnieje wyłącznie przez czas bieżącego runu.
- Integracja 28 rastrów i kolejnych pocisków/VFX może pogłębić istniejące ostrzeżenie chunka Vite około 1,35 MB i wymaga pomiaru końcówki.

## Następny krok

Rozpocząć Milestone 44: typowany katalog dziewięciu Gate Upgrades i autorytatywny `GateFortificationState`, bez losowania, UI ani runtime'u walki.

## Handoff

- Kanoniczne liczby i zachowanie produktu są w PRD 004, a rozstrzygnięte kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Plan wykonania i zależności znajdują się w aktywnej części [`ROADMAP.md`](ROADMAP.md); nie trzeba czytać `docs/archive/`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana ani źródłem automatycznego leczenia między fazami.
- PRD 004 zastępuje dawną regułę „90% bez nowej mocy” cross-systemowym `Hell Reigns Supreme`; progi Corruption 5/20/40/70 nie zmieniają się.
