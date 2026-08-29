# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.0` obejmuje ukończone PRD 000–005 i Milestone'y 0–80; brak zaplanowanego lub aktywnego milestone'u.
- Milestone 80 jest `done`: implementacja, walidacja techniczna, review i ręczna bramka użytkownika są zakończone.
- M80 rozdziela wczesne grupy: First Crusade ma opening `4/3`, grupy `2–3/1–2` i interwały `3,5–4,2/3,7–4,4 s`; Consecrated Host ma opening `5/4`, grupy `2–3` i interwały `2,8–3,4/3,2–3,8 s` na desktop/mobile.
- Rampa napastników Wrót pozostaje bezpiecznikiem `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`; od Inquisition profile są niezmienione.
- Szczegóły ukończonego balansu znajdują się w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md), a roadmapy w archiwach [M61–M79](docs/archive/roadmap/prd-005-milestones-61-79.md) i [M80](docs/archive/roadmap/prd-005-milestone-80.md).

## Ostatnia istotna walidacja

- 2026-08-29: ręczna bramka M80 przeszła — 4/4 runy desktop dotarły do `6:00`; pierwszy upgrade pojawiał się w `0:25–0:45`, około `3:00` build miał 2–4 inwestycje, ekran dawał się okresowo oczyścić, a Wrota nadal wymagały aktywnej obrony.
- 2026-08-29: `./scripts/verify.sh` przeszedł — 63 pliki, 530 testów, TypeScript i produkcyjny build Vite; niezależne review M80 zakończyło się decyzją `APPROVED`.

## Aktywne ryzyka i blokery

- Brak blokera technicznego.
- Pacing do `6:00` jest potwierdzony; po wejściu pełnych profili trudność wyraźnie rośnie i może wymagać osobnej analizy, jeśli ma zostać złagodzona.
- Rzeczywisty TTK i względna siła buildów pozostają niepotwierdzone, ponieważ zakres PRD 005 nie dodaje telemetryki ani trace.
- Warunkowe korekty wymagające danych oraz główny chunk Vite około 1,46 MB pozostają poza bieżącym zakresem.

## Następny krok

Ustalić kolejny zakres prac. Ewentualna korekta trudności po `6:00` wymaga osobnego PRD lub milestone'u i danych wskazujących fazę, czas porażki oraz główne źródło presji; nie należy automatycznie rozszerzać M80.

## Handoff

- Kryteria i wynik M80: [`docs/archive/roadmap/prd-005-milestone-80.md`](docs/archive/roadmap/prd-005-milestone-80.md).
- Kontrakt balansu: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).
- M80 jest zamknięty; dalsze strojenie po `6:00` stanowi nowy zakres.
