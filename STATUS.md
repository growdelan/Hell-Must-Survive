# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` planuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build bazowy `v0.4.0` na `main` oraz Milestone'y 0–44 pozostają ukończone; PRD 004 kontynuuje Milestone'ami 45–60 ze statusem `planned`.
- Zakres obejmuje cztery Gate Drafty przed opening waves, dziewięć ulepszeń Wrót w rangach I–III, osobny stream RNG, runtime'y walki, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentację oraz ręczną bramkę balansu.
- 28 przygotowanych assetów PRD 004 znajduje się w `public/assets/{fx/gate,fx/ui,gate,ui/gate-draft,ui/gate-upgrades}`; nie są jeszcze podłączone do preloadu ani kodu.
- Milestone 44 dostarczył głęboko niemutowalny, typowany katalog dziewięciu Gate Upgrades, autorytatywny `GateFortificationState`, kontrakt `GateRunSummary` oraz snapshot/reset w `RunSession`; draft RNG, UI i runtime walki pozostają poza tym przyrostem.

## Ostatnia istotna walidacja

- 2026-08-23: Milestone 44 przeszedł `./scripts/verify.sh` — OK, 47 plików testowych, 378 testów, TypeScript i produkcyjny build Vite; ciężkie i manualne E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo oraz oba warunki porażki został wykonany pomyślnie; wydanie jest w pełni zweryfikowane i ukończone.

## Aktywne ryzyka i blokery

- Brak blokera dla Milestone'u 45.
- Brak otwartych decyzji lub blokerów dla rozpoczęcia PRD 004.
- Kolejka `Gate Draft → Corruption → Awakens/Ascendant → Soul level-up → powiadomienia` wymaga testu pełnego handoffu przed opening wave.
- Portrait `360 × 640 CSS px` wymaga trzech kompletnych pionowych kart bez scrollowania i bez usuwania wartości liczbowych.
- PRD 004 nie zbiera telemetrii; lokalny `GateRunSummary` istnieje wyłącznie przez czas bieżącego runu.
- Integracja 28 rastrów i kolejnych pocisków/VFX może pogłębić istniejące ostrzeżenie chunka Vite około 1,35 MB i wymaga pomiaru końcówki.

## Następny krok

Rozpocząć Milestone 45: deterministyczny Gate Draft z osobnym strumieniem RNG, gwarancjami owned/new/wildcard i odrzucaniem wyboru spoza bieżącej oferty.

## Handoff

- Kanoniczne liczby i zachowanie produktu są w PRD 004, a rozstrzygnięte kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M44 znajduje się w `src/progression/GateUpgrades.ts` i `src/run/GateFortificationState.ts`; `RunSession` udostępnia jego snapshot i blokuje mutacje po zakończeniu runu.
- Plan wykonania i zależności znajdują się w aktywnej części [`ROADMAP.md`](ROADMAP.md); nie trzeba czytać `docs/archive/`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana ani źródłem automatycznego leczenia między fazami.
- PRD 004 zastępuje dawną regułę „90% bez nowej mocy” cross-systemowym `Hell Reigns Supreme`; progi Corruption 5/20/40/70 nie zmieniają się.
