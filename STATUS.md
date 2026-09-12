# Aktualny stan projektu

## Wydanie v0.18.0 — 2026-09-12

- `v0.18.0` opublikowano na `main`: merge PR #25, commit `b9d31cb`, tag i GitHub Release. `main` jest zsynchronizowany z `origin/main`; brak aktywnego, nieopublikowanego przebiegu.
- Wydanie obejmuje M181 „Przed oblężeniem”, dopracowanie kart i raportu wyniku, płynną pętlę muzyki oraz centralny dialog ustawień z muzyką, SFX i fullscreen. Szczegóły zakresu i odbioru: [archiwum v0.18.0](docs/archive/roadmap/v0.18.0-milestone-181.md).
- Ostatnia istotna walidacja przed publikacją: `./scripts/verify.sh` PASS — 815 testów / 113 plików, oba projekty TypeScript, build, harness i diff-check. Samoocena pełnego zakresu względem `553458c921b0b3078a1c3c2ed8b152818ce21cce`: APPROVED, bez nowych usterek.
- Smoke Chromium objął menu i poradnik, Kuźnię, rzeczywisty run, wybory, pauzę, wynik, ustawienia, fullscreen oraz układy 1280×720, 844×390 i 320×600. Dialog ustawień zatrzymuje run, izoluje wejście i zachowuje inne powody pauzy; zamknięcie przywraca właściwy fokus.
- Ograniczenia walidacji: brak ciężkich E2E, pełnych runów, fizycznego dotyku, gamepada, Safari/iOS i pomiarów p50/p95. Fizyczny smoke iOS/fullscreen pozostaje bramką przed publicznym demem; znane ostrzeżenie dużego chunka Vite pozostaje.

## Następny krok

- Brak aktywnego milestone'u i blokera implementacyjnego. Kolejny zakres rozpocząć od nowego PRD/milestone'u albo małego, jawnie uzgodnionego zadania na bieżącym `HEAD`.
