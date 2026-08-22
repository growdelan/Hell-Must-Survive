# Aktualny stan projektu

Ten plik jest krótką pamięcią operacyjną między sesjami. Zapisuj tylko informacje potrzebne do bezpiecznej kontynuacji pracy.

## Aktualny zakres

- Milestone / zadanie: PRD 000 — pierwszy kompletny MVP runu.
- Status: Milestone 0–14 zakończone i zatwierdzone; build jest gotowy do ręcznego playtestu użytkownika.
- Poza zakresem: fizyczne mobile QA, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy i Steam.

## Co zrobiono

- Dostarczono kompletny około 15-minutowy run z pięcioma fazami krucjaty, ośmioma rolami i bossem `Sir Gabriel, the Unbroken`.
- Działają trzy pełne ścieżki buildu, trzy hybrydy, 18 kart, Souls, level-up, Corruption, transformacje i oba warunki porażki.
- Gra obsługuje klawiaturę, gamepad i dotyk, niezależne powody pauzy, mobile landscape i safe areas.
- Dodano 55 rasterowych assetów playtestowych oraz proceduralny fallback dostępny wyłącznie w debug.
- Dodano proceduralne WebAudio, pooling, profile limitów i deterministyczne narzędzia scenariuszy deweloperskich.
- Portrait zatrzymuje run wyłącznie na rozpoznanym urządzeniu mobilnym; proporcje okna desktopowego nie blokują rozgrywki.
- Ludzkie role są o około 35% mniejsze od wcześniejszych sylwetek, a krucjaty napierają seedowanymi grupami i falami fazowymi.
- Każdy Milestone 1–14 przeszedł niezależne review i został zapisany osobnym lokalnym commitem.

## Co jest następne

- Ręcznie sprawdzić tempo Souls, odczuwalną trudność i czytelność większej hordy, a następnie zdecydować, czy zastosować warunkowy mnożnik Souls `0,65`.

## Ostatnia walidacja

| Data | Zakres | Komenda / sposób | Wynik | Uwagi |
|---|---|---|---|---|
| 2026-08-22 | Milestone 14 — skupiona walidacja | 6 plików Vitest, `npm run typecheck`, `git diff --check` | OK | 45 testów; niezależne review zatwierdziło diff po jednej rundzie poprawek. |
| 2026-08-22 | Pełna walidacja repozytorium | `./scripts/verify.sh` | OK | 24 pliki testowe, 144 testy, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełny run bez ochrony i autokilla | rzeczywista scena Phaser | OK | Zwycięstwo po 853,5 s przez `build-combat`; Lewiatan i Wrota otrzymały obrażenia. |
| 2026-08-22 | Macierz buildów i wydajność | 3 czyste + 3 hybrydowe presety; pomiar końcówki | OK | Wszystkie buildy wygrały; około 60 FPS desktop i 60 FPS w emulacji mobile przy progu 30 FPS. |

## Blokery i ryzyka

- Brak aktywnych blokerów technicznych dla wewnętrznego playtestu.
- Milestone 14 nie przeszedł nowego pełnego `verify`, produkcyjnego buildu, macierzy sześciu scenariuszy ani pomiaru końcówki; pominięto je na polecenie użytkownika.
- Odczucie trudności, tempo progresji Souls i czytelność limitów 64/44 przeciwników wymagają ręcznej oceny użytkownika.
- Przed playtestem trzeba ustalić liczbę testerów i mierzalny próg decyzji o dalszym rozwoju.
- Fizyczny telefon i fizyczny gamepad nie zostały zweryfikowane; fizyczne mobile QA pozostaje bramką przed publicznym demem.
- Produkcyjny chunk JavaScript ma około 1,31 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.
- Subiektywna jakość proceduralnych sygnałów audio wymaga oceny podczas playtestu.

## Handoff

- Najkrótsze streszczenie: techniczny zakres MVP wraz z korektami pierwszego playtestu jest zatwierdzony; końcowa ocena nowej gęstości i trudności należy do użytkownika.
- Decyzje, których nie wolno zgubić: TypeScript, Phaser 3, Vite, npm, czysty `RunSession`, seedowana logika, raster produkcyjny i fallback tylko w debug.
- Pliki do przeczytania jako pierwsze: `STATUS.md`, `ROADMAP.md`, `spec.md`, `src/run/RunSession.ts`, `src/scenes/RunScene.ts`.
- Następny bezpieczny krok: uruchomić grę ręcznie, ocenić Milestone 14 i dopiero na podstawie trzech kontrolnych runów rozważyć mnożnik Souls `0,65`.
