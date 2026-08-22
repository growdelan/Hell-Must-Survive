# Aktualny stan projektu

## Aktualny zakres

- Milestone'y 0–31 są ukończone; PRD 001 i PRD 002 przeszły automatyczne walidacje, niezależne review oraz wspólną ręczną bramkę.
- Wydanie `v0.3.0` zostało opublikowane. `main` zawiera późniejszy commit `cf28cce` zmieniający wyłącznie teksturę `public/assets/world/arena.png` i jest zsynchronizowany z `origin/main`.
- Brak aktywnego milestone'u. Następny przyrost wymaga nowego PRD albo ograniczonego zadania wynikającego z konkretnych obserwacji.
- Poza obecnym zakresem: nowe role i buildy, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy, Steam oraz fizyczne mobile QA.

## Ostatnia istotna walidacja

- 2026-08-22: `./scripts/verify.sh` po publikacji i zmianie tekstury — OK; 39 plików testowych, 274 testy, TypeScript i produkcyjny build Vite.
- 2026-08-22: sześć ręcznych runów — zaakceptowano bardzo trudny balans oraz bramki Milestone'ów 22 i 31.
- Szczegółowe kryteria ukończonych prac znajdują się w [`ROADMAP.md`](ROADMAP.md) i archiwach roadmapy.

## Aktywne ryzyka

- Sześć runów to mała próbka wewnętrzna; dalsze strojenie wymaga nowych danych.
- Nie potwierdzono ręcznie na fizycznym sprzęcie wydajności mobile, gamepada ani czytelności wszystkich kombinacji telegrafów w końcówce.
- Produkcyjny chunk JavaScript ma około 1,35 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.
- Fizyczny telefon pozostaje obowiązkową bramką przed publicznym demem.

## Następny krok

Przygotować nowe PRD dla kolejnego kierunku produktu albo zebrać dane z playtestów i utworzyć wąski milestone korekty. Nie stroić obecnego balansu bez konkretnego, powtarzalnego problemu.

## Handoff

- Corruption pozostaje systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa.
- Progi Corruption pozostają odblokowane po czyszczeniu Gabriela, a Exorcism lokalnie tłumi wszystkie efekty.
- Do wznowienia wystarczą `STATUS.md`, bieżący `ROADMAP.md`, `spec.md` oraz dokument szczegółowy właściwy dla następnej decyzji.
