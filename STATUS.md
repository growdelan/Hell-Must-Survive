# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` realizuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build `v0.4.0` i Milestone'y 0–57 są ukończone. Aktywny plan obejmuje M58–60 ze statusem `planned`.
- M44–47 dostarczyły model, niezależny RNG, integrację czterech Gate Draftów przed opening waves oraz pełnoekranowy DOM overlay `100dvh` obsługujący pointer, klawiaturę i gamepad także w `360 × 640` portrait.
- M48–56 dostarczyły wspólny pipeline Gate damage i komplet dziewięciu runtime'ów: Hellfire Moat, Infernal Artillery, Chains of Damnation, Soul Furnace, Flames of Retaliation, Infernal Pulse, Demonic Battlements, Maw Beneath the Gate oraz Brand of Ruin.
- M57 uruchamia `Hell Reigns Supreme` jednokrotnie przy pierwszym `maximumCoverage >= 0,90`, zapisuje aktywny czas, zachowuje Ascension po purge i Exorcism oraz obejmuje późniejsze rangi bez Rank IV i bonusu Lewiatana.
- Capstone emituje `gateAscended`, kolejkuje pauzujący overlay z rasterowym rune flash i ma osobny proceduralny cue; brakuje lokalnego wyniku oraz końcowej bramki techniczno-balansowej.

## Ostatnia istotna walidacja

- 2026-08-24: M57 przeszedł `./scripts/verify.sh` — OK, 60 plików testowych, 510 testów, TypeScript i produkcyjny build Vite.
- Testy regresyjne M57 objęły pojedyncze odpalenie, zapis czasu, spadek coverage, Exorcism przez niezależny bonus state, późniejszy upgrade, reset, zamrożenie aktywnego czasu, blokadę ukrytego level-upu oraz wszystkie dziewięć istniejących testów riderów Ascended.
- Lekki smoke `?m57Smoke=1` potwierdził overlay `HELL REIGNS SUPREME`, rasterowy rune flash, zatrzymanie aktywnego timera podczas prezentacji, wznowienie po niej i brak błędów lub ostrzeżeń konsoli. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo i oba warunki porażki zakończył się pomyślnie.

## Aktywne ryzyka i blokery

- Brak blokera i otwartych decyzji dla M58.
- Manualny smoke na rzeczywistym urządzeniu mobilnym pozostaje po stronie użytkownika; automatyczna walidacja używała kontrolowanych viewportów.
- PRD 004 nie zbiera telemetrii; `GateRunSummary` ma istnieć tylko przez czas bieżącego runu.
- Główny chunk Vite ma około 1,40 MB; końcowy pomiar i ewentualna korekta należą do M59.

## Następny krok

Rozpocząć M58: dodać nietrwały `GateRunSummary`, który zbiera rangi, damage per upgrade, healing, absorpcję, kontrolę, devour, czas Ascension i HP Wrót przy wejściu Gabriela oraz prezentuje je w wyniku.

## Handoff

- Kryteria M57–60 i zależności są w [`ROADMAP.md`](ROADMAP.md); ukończone M44–56 w [`docs/archive/roadmap/prd-004-milestones-44-56.md`](docs/archive/roadmap/prd-004-milestones-44-56.md).
- Kanoniczne liczby i zachowanie produktu są w PRD 004, a kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M58: `src/progression/GateUpgrades.ts`, `src/run/RunSession.ts`, wspólny `GateDamagePipeline`, runtime'y w `src/combat/`, `src/scenes/{RunScene,ResultScene}.ts` i `src/presentation/RunResultPresentation.ts`.
- Ascension jest flagą trwałą w obrębie runu, a `ascendedAtMs` jest już dostępne w snapshotcie jako źródło czasu dla `GateRunSummary`; ręczne `ascendGateFortifications()` pozostaje wyłącznie fundamentem testów i starszych smoke M52–56.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana; progi Corruption 5/20/40/70 nie zmieniają się, a Exorcism nie wyłącza fortyfikacji ani Ascension.
