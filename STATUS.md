# Aktualny stan projektu

Ten plik jest krótką pamięcią operacyjną między sesjami. Zapisuj tylko informacje potrzebne do bezpiecznej kontynuacji pracy.

## Aktualny zakres

- Milestone / zadanie: Milestone 22 — ręczna bramka balansu PRD 001.
- Status: Milestone 15–21 są zaimplementowane, zweryfikowane automatycznie i zatwierdzone w review; Milestone 22 oczekuje na sześć ręcznych runów.
- Poza zakresem: nowe role i buildy, fizyczne mobile QA, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy i Steam.

## Co zrobiono

- PRD 000 dostarczył kompletny około 15-minutowy run z trzema ścieżkami, trzema hybrydami, pięcioma fazami, ośmioma rolami i Gabrielem.
- Trzy ręczne runy po Milestone 14 wykazały `Awakens` przed 4:00, praktycznie pełny build około 10:00, zbyt małe fale i bezpieczny camping przy Wrotach.
- Ustalono docelową trudność 3–4 zwycięstw na 6 runów, `Awakens` około 5:00, `Ascendant` czystych buildów około 11:00–12:00 i pełny build nie przed 13:00.
- PRD 001 definiuje wolniejszą progresję, krótsze zasięgi, groźniejsze istniejące role, apogeum krucjaty, większe Wrota i trudniejszego Gabriela.
- Milestone 15–21 dostarczyły większe Wrota, obwód ośmiu napastników, telegrafowane zdolności ról, eskalację faz, krótsze zasięgi, wolniejsze Souls oraz trudniejszego Gabriela z eskortą.
- Ustalono, że okno `Ascendant` 11:00–12:00 obowiązuje trzy czyste buildy; kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
- Każdy Milestone 15–21 przeszedł niezależne review i został zapisany osobnym lokalnym commitem.

## Co jest następne

- Wykonać Milestone 22: sześć ręcznych runów, po jednym dla trzech czystych i trzech hybrydowych buildów, a następnie zapisać decyzję o akceptacji balansu lub osobnym ograniczonym strojeniu.

## Ostatnia walidacja

| Data | Zakres | Komenda / sposób | Wynik | Uwagi |
|---|---|---|---|---|
| 2026-08-22 | Milestone 15–21 i końcowa automatyczna bramka PRD 001 | `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check`, niezależne review każdego milestone'u | OK | 29 plików testowych, 197 testów, TypeScript i produkcyjny build Vite; M15–M21 uzyskały `DECISION: APPROVED`. |
| 2026-08-22 | Pełna walidacja repozytorium przed PRD 001 | `./scripts/verify.sh` | OK | 24 pliki testowe, 144 testy, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełny run bez ochrony i autokilla | rzeczywista scena Phaser | OK technicznie | Zwycięstwo po 853,5 s; późniejszy ręczny playtest odrzucił balans jako zbyt łatwy. |

## Blokery i ryzyka

- Brak aktywnych blokerów technicznych; akceptacja balansu zależy od ręcznego Milestone 22.
- Gęstsza horda może ponownie przyspieszyć Souls mimo mnożnika `0,65`; okna progresji trzeba mierzyć po zmianie faz.
- Nakładanie telegrafów wrogów i Gabriela może pogorszyć czytelność albo stworzyć kombinacje bez drogi uniku.
- Limity 96/60 przeciwników wymagają ręcznego pomiaru około 60 FPS desktop i minimum 30 FPS mobile.
- Skuteczność sześciu presetów przeciw Gabrielowi, porażki antycampingowe przed 9:00 i czytelność nakładających się telegrafów nie mają jeszcze ręcznego potwierdzenia.
- Fizyczny telefon i gamepad pozostają nieweryfikowane; fizyczne mobile QA jest bramką dopiero przed publicznym demem.
- Produkcyjny chunk JavaScript około 1,31 MB nadal przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Handoff

- Najkrótsze streszczenie: automatyczna implementacja i review PRD 001 są zakończone; pozostała ręczna bramka sześciu runów.
- Decyzje, których nie wolno zgubić: TypeScript, Phaser 3, Vite, npm, czysty `RunSession`, seedowana logika, osiem istniejących ról, raster produkcyjny i fallback tylko w debug.
- Pliki do przeczytania jako pierwsze: `STATUS.md`, sekcja Milestone 22 w `ROADMAP.md`, `spec.md`, `docs/spec/prd-001-rebalans.md` oraz harnessy w `src/playtest/`.
- Następny bezpieczny krok: wykonać ręcznie Milestone 22 i zebrać tabelę sześciu wyników; nie stroić balansu przed analizą pełnego zestawu.
