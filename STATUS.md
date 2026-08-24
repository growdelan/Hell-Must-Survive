# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` planuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build bazowy `v0.4.0` na `main` oraz Milestone'y 0–46 pozostają ukończone; PRD 004 kontynuuje Milestone'ami 47–60 ze statusem `planned`.
- Zakres obejmuje cztery Gate Drafty przed opening waves, dziewięć ulepszeń Wrót w rangach I–III, osobny stream RNG, runtime'y walki, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentację oraz ręczną bramkę balansu.
- 28 przygotowanych assetów PRD 004 znajduje się w `public/assets/{fx/gate,fx/ui,gate,ui/gate-draft,ui/gate-upgrades}`; nie są jeszcze podłączone do preloadu ani kodu.
- Milestone 46 rozdzielił przygotowanie i zatwierdzenie fazy, przycina duży `delta` dokładnie do 3/6/9/12 min, utrzymuje `gateDraft` przez pełną typowaną kolejkę modali i uwalnia announcement z pojedynczą opening wave dopiero po jej opróżnieniu. Prosty funkcjonalny wybór kart oczekuje na finalną prezentację M47.

## Ostatnia istotna walidacja

- 2026-08-24: Milestone 46 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 49 plików testowych, 399 testów, TypeScript i produkcyjny build Vite; ciężkie i manualne E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo oraz oba warunki porażki został wykonany pomyślnie; wydanie jest w pełni zweryfikowane i ukończone.

## Aktywne ryzyka i blokery

- Brak blokera dla Milestone'u 47.
- Brak otwartych decyzji lub blokerów dla rozpoczęcia PRD 004.
- Prosty modal M46 jest funkcjonalnym szkieletem; M47 musi zastąpić go pełnoekranowym layoutem i przygotowanymi rastrami bez naruszenia kolejki faz.
- Portrait `360 × 640 CSS px` wymaga trzech kompletnych pionowych kart bez scrollowania i bez usuwania wartości liczbowych.
- PRD 004 nie zbiera telemetrii; lokalny `GateRunSummary` istnieje wyłącznie przez czas bieżącego runu.
- Integracja 28 rastrów i kolejnych pocisków/VFX może pogłębić istniejące ostrzeżenie chunka Vite około 1,35 MB i wymaga pomiaru końcówki.

## Następny krok

Rozpocząć Milestone 47: pełnoekranowy Gate Draft UI z rasterami, kompletem wejść i obowiązkową bramką portrait `360 × 640 CSS px` bez scrollowania.

## Handoff

- Kanoniczne liczby i zachowanie produktu są w PRD 004, a rozstrzygnięte kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M44–46 znajduje się w `src/progression/{GateUpgrades,GateDraft}.ts`, `src/run/{GateFortificationState,PhaseModalQueue,RunSession}.ts`, `src/crusade/CrusadeDirector.ts` i scenach; sesja udostępnia bezpieczny wybór, a dyrektor osobno przygotowuje i zatwierdza fazę.
- Plan wykonania i zależności znajdują się w aktywnej części [`ROADMAP.md`](ROADMAP.md); nie trzeba czytać `docs/archive/`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana ani źródłem automatycznego leczenia między fazami.
- PRD 004 zastępuje dawną regułę „90% bez nowej mocy” cross-systemowym `Hell Reigns Supreme`; progi Corruption 5/20/40/70 nie zmieniają się.
