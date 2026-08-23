# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.4.0` jest opublikowane na `main`; domyka PRD 003 i Milestone'y 33–43 jako kompletny pakiet zmian gameplayowych P0.
- Wszystkie Milestone'y 0–43 są ukończone. Nie ma pozycji `planned`, `in_progress` ani `blocked`.
- P0 obejmuje seed i replay, funkcjonalne oferty, bezstratne Souls, recovery transformacji, profile naporu i zdolności, handoff do Gabriela oraz czytelność decyzji i wyniku.
- Telemetria, IndexedDB, eksport danych, continuous-run harness, baseline porównawczy i osobne bramki danych nie należą do zakresu. Użytkownik oceni balans we własnych runach.
- Poza obecnym zakresem pozostają P1/P2 audytu balansu, nowe role i buildy, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy oraz Steam.

## Ostatnia istotna walidacja

- 2026-08-23: po kompakcji kontekstu `git diff --check`, `./scripts/check-context-size.sh` i `./scripts/verify.sh` zakończyły się powodzeniem; 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite.
- 2026-08-23: Milestone 43 przeszedł dwie rundy niezależnego review z wynikiem `APPROVED`.
- `./scripts/verify.sh` — OK: 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite.
- Testy obejmują zerową utratę Souls, fallback brakujących danych, deterministyczne wskazówki wszystkich zakończeń i budżet wysokości ekranu wyniku dla kompletu 18 upgrade'ów na maksymalnych rangach.
- Manualny smoke/E2E zwycięstwa i obu porażek nie został jeszcze wykonany.

## Aktywne ryzyka i blokery

- Brak blokerów.
- Łączne zmiany ofert, ekonomii, presji i zdolności mogą wymagać dalszego strojenia po ręcznych runach.
- Produkcyjny chunk JavaScript ma około 1,35 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Następny krok

Użytkownik wykona manualny smoke zwycięstwa, śmierci Lewiatana i zniszczenia Wrót, sprawdzi layout wyniku oraz zdecyduje o dalszym tuningu balansu.

## Handoff

- Corruption pozostaje systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa.
- Progi Corruption pozostają odblokowane po czyszczeniu Gabriela, a Exorcism lokalnie tłumi wszystkie efekty.
- Liczby P0 są profilem startowym do ręcznej oceny; szczegóły ukończonych Milestone'ów 33–43 znajdują się w `docs/archive/roadmap/prd-003-milestones-33-43.md`.
- Do kolejnego wznowienia wystarczą `STATUS.md`, skrócony indeks w `ROADMAP.md`, `spec.md` oraz wynik manualnego smoke użytkownika.
