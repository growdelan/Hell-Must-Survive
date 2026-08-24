# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` planuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build bazowy `v0.4.0` na `main` oraz Milestone'y 0–45 pozostają ukończone; PRD 004 kontynuuje Milestone'ami 46–60 ze statusem `planned`.
- Zakres obejmuje cztery Gate Drafty przed opening waves, dziewięć ulepszeń Wrót w rangach I–III, osobny stream RNG, runtime'y walki, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentację oraz ręczną bramkę balansu.
- 28 przygotowanych assetów PRD 004 znajduje się w `public/assets/{fx/gate,fx/ui,gate,ui/gate-draft,ui/gate-upgrades}`; nie są jeszcze podłączone do preloadu ani kodu.
- Milestone 45 dostarczył niezależny strumień RNG `gate`, deterministyczną politykę ofert owned/new/wildcard, payload rang i zmian parametrów oraz wybór ograniczony do bieżącej oferty w `RunSession`; integracja z granicami faz, UI i runtime walki pozostaje poza tym przyrostem.

## Ostatnia istotna walidacja

- 2026-08-24: Milestone 45 przeszedł `./scripts/verify.sh` — OK, 48 plików testowych, 384 testy, TypeScript i produkcyjny build Vite; ciężkie i manualne E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo oraz oba warunki porażki został wykonany pomyślnie; wydanie jest w pełni zweryfikowane i ukończone.

## Aktywne ryzyka i blokery

- Brak blokera dla Milestone'u 46.
- Brak otwartych decyzji lub blokerów dla rozpoczęcia PRD 004.
- Kolejka `Gate Draft → Corruption → Awakens/Ascendant → Soul level-up → powiadomienia` wymaga testu pełnego handoffu przed opening wave.
- Portrait `360 × 640 CSS px` wymaga trzech kompletnych pionowych kart bez scrollowania i bez usuwania wartości liczbowych.
- PRD 004 nie zbiera telemetrii; lokalny `GateRunSummary` istnieje wyłącznie przez czas bieżącego runu.
- Integracja 28 rastrów i kolejnych pocisków/VFX może pogłębić istniejące ostrzeżenie chunka Vite około 1,35 MB i wymaga pomiaru końcówki.

## Następny krok

Rozpocząć Milestone 46: Gate Draft przed opening wave z przygotowaniem i zatwierdzeniem granicy fazy, typowaną kolejką modali oraz pełnym handoffem przed wznowieniem świata.

## Handoff

- Kanoniczne liczby i zachowanie produktu są w PRD 004, a rozstrzygnięte kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M44–45 znajduje się w `src/progression/{GateUpgrades,GateDraft}.ts`, `src/run/GateFortificationState.ts` i `src/run/RunSession.ts`; sesja udostępnia snapshot, aktualną ofertę i bezpieczny wybór oraz blokuje mutacje po zakończeniu runu.
- Plan wykonania i zależności znajdują się w aktywnej części [`ROADMAP.md`](ROADMAP.md); nie trzeba czytać `docs/archive/`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana ani źródłem automatycznego leczenia między fazami.
- PRD 004 zastępuje dawną regułę „90% bez nowej mocy” cross-systemowym `Hell Reigns Supreme`; progi Corruption 5/20/40/70 nie zmieniają się.
