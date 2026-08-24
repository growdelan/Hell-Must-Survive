# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` realizuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build `v0.4.0` i Milestone'y 0–56 są ukończone. Aktywny plan obejmuje M57–60 ze statusem `planned`.
- M44–47 dostarczyły model, niezależny RNG, integrację czterech Gate Draftów przed opening waves oraz pełnoekranowy DOM overlay `100dvh` obsługujący pointer, klawiaturę i gamepad także w `360 × 640` portrait.
- M48–56 dostarczyły wspólny pipeline Gate damage i komplet dziewięciu runtime'ów: Hellfire Moat, Infernal Artillery, Chains of Damnation, Soul Furnace, Flames of Retaliation, Infernal Pulse, Demonic Battlements, Maw Beneath the Gate oraz Brand of Ruin.
- Wszystkie ridery Ascended i potrzebne rastry są podłączone; brakuje produkcyjnego uruchomienia Ascension przy 90%, prezentacji capstone'u, lokalnego wyniku i końcowej bramki techniczno-balansowej.

## Ostatnia istotna walidacja

- 2026-08-24: M56 po poprawkach z niezależnego review przeszedł `./scripts/verify.sh` — OK, 60 plików testowych, 506 testów, TypeScript i produkcyjny build Vite.
- Lekki smoke `?m56Smoke=1` potwierdził widoczny raster mark, wzmocniony kill, eksplozję `gate_brand_explosion` 24/60 oraz brak błędów i ostrzeżeń konsoli. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo i oba warunki porażki zakończył się pomyślnie.

## Aktywne ryzyka i blokery

- Brak blokera i otwartych decyzji dla M57.
- Manualny smoke na rzeczywistym urządzeniu mobilnym pozostaje po stronie użytkownika; automatyczna walidacja używała kontrolowanych viewportów.
- PRD 004 nie zbiera telemetrii; `GateRunSummary` ma istnieć tylko przez czas bieżącego runu.
- Główny chunk Vite ma około 1,40 MB; końcowy pomiar i ewentualna korekta należą do M59.

## Następny krok

Rozpocząć M57: pierwsze `maximumCoverage >= 0,90` ma jednokrotnie i trwale uruchomić `Hell Reigns Supreme`, nadać Ascension wszystkim obecnym i późniejszym fortyfikacjom, wyemitować zdarzenie, zapisać czas oraz pokazać overlay i rune flash.

## Handoff

- Kryteria M57–60 i zależności są w [`ROADMAP.md`](ROADMAP.md); ukończone M44–56 w [`docs/archive/roadmap/prd-004-milestones-44-56.md`](docs/archive/roadmap/prd-004-milestones-44-56.md).
- Kanoniczne liczby i zachowanie produktu są w PRD 004, a kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M57: `src/run/{GateFortificationState,RunSession}.ts`, `src/corruption/CorruptionProgression.ts`, `src/progression/GateUpgrades.ts`, sceny, moduły prezentacji i dziewięć runtime'ów w `src/combat/`.
- Ascension jest już flagą trwałą w obrębie runu i wszystkie runtime'y przyjmują jej stan; obecne ręczne `ascendGateFortifications()` służy wyłącznie fundamentowi/testom i smoke M52–56.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana; progi Corruption 5/20/40/70 nie zmieniają się, a Exorcism nie wyłącza fortyfikacji ani Ascension.
