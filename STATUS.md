# Aktualny stan projektu

## Aktualny zakres

- Milestone'y 0–32 są ukończone; PRD 001 i PRD 002 przeszły automatyczne walidacje, niezależne review oraz wspólną ręczną bramkę.
- Wydanie `v0.3.1` zostało opublikowane jako poprawka po `v0.3.0`: ukrywa joystick dotykowy na desktopie i zwiększa bazową szerokość siedmiu ludzkich ról do 56 px bez zmiany hitboxów.
- PRD 003 planuje jeden spójny pakiet P0 dla `v0.4.0` w Milestone'ach 33–48. Wszystkie mają status `planned`; żaden milestone nie jest obecnie `in_progress` ani `blocked`.
- P0 obejmuje obserwowalność i baseline `v0.3.1`, seed/replay, funkcjonalne oferty, bezstratne Souls, recovery transformacji, profile naporu i zdolności, handoff do Gabriela, czytelność decyzji/wyniku oraz automatyczne i ręczne bramki danych.
- Poza obecnym zakresem: P1/P2 audytu balansu, nowe role i buildy, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy oraz Steam.

## Ostatnia istotna walidacja

- 2026-08-23: rozstrzygnięto wszystkie sześć decyzji implementacyjnych PRD 003 i zaktualizowano kontrakty oraz Milestone'y 33–48. Zmiana jest wyłącznie dokumentacyjna; kontrola kontekstu i spójności odnośników zastępuje testy aplikacji.
- 2026-08-22: `./scripts/verify.sh` dla Milestone'u 32 — OK; 39 plików testowych, 275 testów, TypeScript i produkcyjny build Vite.
- 2026-08-22: smoke test w przeglądarce — brak joysticka w zwykłym i wąskim viewportcie desktopowym, większe sylwetki ludzi oraz brak błędów konsoli. Detekcja Android/iPhone/iPadOS przeszła testy automatyczne; użytkownik zaakceptował ręcznie sterowanie oraz skalę i czytelność postaci w grze.
- 2026-08-22: sześć ręcznych runów — zaakceptowano bardzo trudny balans oraz bramki Milestone'ów 22 i 31.
- Szczegółowe kryteria ukończonych prac znajdują się w [`ROADMAP.md`](ROADMAP.md) i archiwach roadmapy.

## Aktywne ryzyka

- Przed zmianami zachowania trzeba ukończyć obserwowalność i zamrozić baseline `v0.3.1`; inaczej porównanie P0 straci wiarygodność.
- Sparowana walidacja wymaga 2400 symulowanych runów, a niezmienny baseline nie może być rekonstruowany flagą w kodzie P0.
- Ręczne bramki wymagają osobno dla baseline i P0 po 30 runów desktop oraz 10 na fizycznym telefonie; dostępność segmentów 12/9/9 i 4/3/3 może stać się blokerem.
- Produkcyjny chunk JavaScript ma około 1,35 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.
- Fizyczny telefon jest obowiązkową bramką ukończenia PRD 003; szersza macierz urządzeń nadal obowiązuje dopiero przed publicznym demem.

## Następny krok

Zaimplementować Milestone 33 — lokalną obserwowalność runu z IndexedDB, JSON i fallbackiem pamięciowym, bez zmiany zachowania `v0.3.1`. Nie wdrażać ani nie stroić wartości P0 przed zamrożeniem baseline w Milestone 34.

## Handoff

- Corruption pozostaje systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa.
- Progi Corruption pozostają odblokowane po czyszczeniu Gabriela, a Exorcism lokalnie tłumi wszystkie efekty.
- Liczby P0 są profilem startowym; można je dostrajać wyłącznie na zintegrowanym buildzie w Milestone 46, bez osłabienia reguł strukturalnych i kryteriów efektu.
- Wszystkie decyzje implementacyjne P0 są zamknięte; nic nie blokuje rozpoczęcia Milestone'u 33.
- Do wznowienia wystarczą `STATUS.md`, aktywna część `ROADMAP.md`, `spec.md`, [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md) oraz podlinkowany tam pakiet analityczny.
