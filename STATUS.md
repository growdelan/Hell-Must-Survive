# Aktualny stan projektu

Ten plik jest krótką pamięcią operacyjną między sesjami. Zapisuj tylko informacje potrzebne do bezpiecznej kontynuacji pracy.

## Aktualny zakres

- Milestone / zadanie: PRD 001 — rebalans presji i progresji runu.
- Status: PRD 001 jest gotowy do realizacji jako Milestone 15–22; Milestone 0–14 pozostają zakończone.
- Poza zakresem: nowe role i buildy, fizyczne mobile QA, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy i Steam.

## Co zrobiono

- PRD 000 dostarczył kompletny około 15-minutowy run z trzema ścieżkami, trzema hybrydami, pięcioma fazami, ośmioma rolami i Gabrielem.
- Trzy ręczne runy po Milestone 14 wykazały `Awakens` przed 4:00, praktycznie pełny build około 10:00, zbyt małe fale i bezpieczny camping przy Wrotach.
- Ustalono docelową trudność 3–4 zwycięstw na 6 runów, `Awakens` około 5:00, `Ascendant` około 11:00–12:00 i pełny build nie przed 13:00.
- PRD 001 definiuje wolniejszą progresję, krótsze zasięgi, groźniejsze istniejące role, apogeum krucjaty, większe Wrota i trudniejszego Gabriela.
- Plan dzieli zakres na Milestone 15–22; szczegóły zakończonego PRD 000 przeniesiono do `docs/archive/roadmap/prd-000-milestones-1-14.md`.

## Co jest następne

- Zaimplementować Milestone 15 — monumentalne Wrota i obwód obrony — bez rozszerzania zakresu o balans fal albo obrażeń.

## Ostatnia walidacja

| Data | Zakres | Komenda / sposób | Wynik | Uwagi |
|---|---|---|---|---|
| 2026-08-22 | Plan PRD 001 i kompakcja kontekstu | `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check` | OK | Kontekst w limitach; 25 plików testowych, 156 testów, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełna walidacja repozytorium przed PRD 001 | `./scripts/verify.sh` | OK | 24 pliki testowe, 144 testy, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełny run bez ochrony i autokilla | rzeczywista scena Phaser | OK technicznie | Zwycięstwo po 853,5 s; późniejszy ręczny playtest odrzucił balans jako zbyt łatwy. |

## Blokery i ryzyka

- Brak aktywnych blokerów technicznych dla Milestone 15.
- Gęstsza horda może ponownie przyspieszyć Souls mimo mnożnika `0,65`; okna progresji trzeba mierzyć po zmianie faz.
- Nakładanie telegrafów wrogów i Gabriela może pogorszyć czytelność albo stworzyć kombinacje bez drogi uniku.
- Limity 96/60 przeciwników wymagają ponownego pomiaru 60 FPS desktop i minimum 30 FPS mobile.
- Dwukrotnie większe Wrota wymagają geometrii obwodu i ośmiu miejsc ataku, aby nie blokować jednostek.
- Fizyczny telefon i gamepad pozostają nieweryfikowane; fizyczne mobile QA jest bramką dopiero przed publicznym demem.
- Produkcyjny chunk JavaScript około 1,31 MB nadal przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Handoff

- Najkrótsze streszczenie: kompletne MVP działa, lecz jego balans został odrzucony po trzech runach; PRD 001 ma przywrócić ruch, trudność i apogeum.
- Decyzje, których nie wolno zgubić: TypeScript, Phaser 3, Vite, npm, czysty `RunSession`, seedowana logika, osiem istniejących ról, raster produkcyjny i fallback tylko w debug.
- Pliki do przeczytania jako pierwsze: `STATUS.md`, sekcja Milestone 15 w `ROADMAP.md`, `spec.md`, `docs/spec/prd-001-rebalans.md`, `src/presentation/GameArt.ts`, `src/combat/LateEnemyBehaviors.ts`, `src/scenes/RunScene.ts`.
- Następny bezpieczny krok: uruchomić `$codex-flow-implement-milestone` wyłącznie dla Milestone 15.
