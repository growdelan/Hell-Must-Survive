# Aktualny stan projektu

## Aktualny zakres

- Milestone'y 0–32 są ukończone; PRD 001 i PRD 002 przeszły automatyczne walidacje, niezależne review oraz wspólną ręczną bramkę.
- Wydanie `v0.3.1` zostało opublikowane jako poprawka po `v0.3.0`: ukrywa joystick dotykowy na desktopie i zwiększa bazową szerokość siedmiu ludzkich ról do 56 px bez zmiany hitboxów.
- Brak aktywnego milestone'u. Następny przyrost wymaga nowego PRD albo ograniczonego zadania wynikającego z konkretnych obserwacji.
- Poza obecnym zakresem: nowe role i buildy, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy, Steam oraz fizyczne mobile QA.

## Ostatnia istotna walidacja

- 2026-08-22: `./scripts/verify.sh` dla Milestone'u 32 — OK; 39 plików testowych, 275 testów, TypeScript i produkcyjny build Vite.
- 2026-08-22: smoke test w przeglądarce — brak joysticka w zwykłym i wąskim viewportcie desktopowym, większe sylwetki ludzi oraz brak błędów konsoli. Detekcja Android/iPhone/iPadOS przeszła testy automatyczne; użytkownik zaakceptował ręcznie sterowanie oraz skalę i czytelność postaci w grze.
- 2026-08-22: sześć ręcznych runów — zaakceptowano bardzo trudny balans oraz bramki Milestone'ów 22 i 31.
- Szczegółowe kryteria ukończonych prac znajdują się w [`ROADMAP.md`](ROADMAP.md) i archiwach roadmapy.

## Aktywne ryzyka

- Sześć runów to mała próbka wewnętrzna; dalsze strojenie wymaga nowych danych.
- Nie potwierdzono ręcznie na fizycznym sprzęcie wydajności mobile, gamepada ani czytelności wszystkich kombinacji telegrafów w końcówce.
- Produkcyjny chunk JavaScript ma około 1,35 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.
- Fizyczny telefon pozostaje obowiązkową bramką przed publicznym demem.

## Następny krok

Zebrać kolejne obserwacje z playtestów albo przygotować nowe PRD dla następnego przyrostu funkcjonalnego. Nie stroić obecnego balansu bez konkretnego, powtarzalnego problemu.

## Handoff

- Corruption pozostaje systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa.
- Progi Corruption pozostają odblokowane po czyszczeniu Gabriela, a Exorcism lokalnie tłumi wszystkie efekty.
- Do wznowienia wystarczą `STATUS.md`, bieżący `ROADMAP.md`, `spec.md` oraz dokument szczegółowy właściwy dla następnej decyzji.
