# Aktualny stan projektu

Ten plik jest krótką pamięcią operacyjną między sesjami. Zapisuj tylko informacje potrzebne do bezpiecznej kontynuacji pracy.

## Aktualny zakres

- Milestone / zadanie: PRD 002 — Corruption: Hell Claims the Arena; następny jest Milestone 23.
- Status: PRD 002 ma zatwierdzony zakres produktowy i plan Milestone'ów 23–31; implementacja nie została rozpoczęta. Milestone 22 jest zablokowany do technicznego ukończenia PRD 002.
- Poza zakresem: nowe role i buildy, fizyczne mobile QA, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy i Steam.

## Co zrobiono

- PRD 000 dostarczył kompletny około 15-minutowy run z trzema ścieżkami, trzema hybrydami, pięcioma fazami, ośmioma rolami i Gabrielem.
- Trzy ręczne runy po Milestone 14 wykazały `Awakens` przed 4:00, praktycznie pełny build około 10:00, zbyt małe fale i bezpieczny camping przy Wrotach.
- Ustalono docelową trudność 3–4 zwycięstw na 6 runów, `Awakens` około 5:00, `Ascendant` czystych buildów około 11:00–12:00 i pełny build nie przed 13:00.
- PRD 001 definiuje wolniejszą progresję, krótsze zasięgi, groźniejsze istniejące role, apogeum krucjaty, większe Wrota i trudniejszego Gabriela.
- Milestone 15–21 dostarczyły większe Wrota, obwód ośmiu napastników, telegrafowane zdolności ról, eskalację faz, krótsze zasięgi, wolniejsze Souls oraz trudniejszego Gabriela z eskortą.
- Ustalono, że okno `Ascendant` 11:00–12:00 obowiązuje trzy czyste buildy; kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
- Każdy Milestone 15–21 przeszedł niezależne review i został zapisany osobnym lokalnym commitem.
- Ręczna próba po PRD 001 wykazała `Awakens` przed 1:00 i porażki około trzeciej minuty; pełna bramka Milestone'u 22 została wstrzymana zamiast strojenia samego balansu.
- PRD 002 definiuje Corruption jako uniwersalny drugi cel runu: trwałe pokrycie areny, progi 5/20/40/70%, trzy niezależne specjalizacje i niemal pełne przejęcie około 15:00.
- `spec.md` oraz `ROADMAP.md` obejmują kontrakty systemu i Milestone'y 23–31; szczegóły rozrostu i statystyki Impów mają zostać rozstrzygnięte w Milestone 25.

## Co jest następne

- Wykonać Milestone 23: mierzalny rdzeń Corruption z pokryciem, bazowym bonusem `×1,2` dla bezpośrednich ataków, HUD-em, podsumowaniem wyniku i czystym resetem.
- Nie wracać do Milestone'u 22 przed techniczną bramką Milestone'u 30; sześć runów Milestone'u 31 rozstrzygnie jednocześnie balans PRD 001 i Corruption.

## Ostatnia walidacja

| Data | Zakres | Komenda / sposób | Wynik | Uwagi |
|---|---|---|---|---|
| 2026-08-22 | Plan PRD 002 i spójność repozytorium | kontrola odnośników, `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check` | OK | 29 plików testowych, 197 testów, TypeScript i produkcyjny build Vite; główne dokumenty pozostają poniżej progów rozmiaru. |
| 2026-08-22 | Milestone 15–21 i końcowa automatyczna bramka PRD 001 | `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check`, niezależne review każdego milestone'u | OK | 29 plików testowych, 197 testów, TypeScript i produkcyjny build Vite; M15–M21 uzyskały `DECISION: APPROVED`. |
| 2026-08-22 | Pełna walidacja repozytorium przed PRD 001 | `./scripts/verify.sh` | OK | 24 pliki testowe, 144 testy, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełny run bez ochrony i autokilla | rzeczywista scena Phaser | OK technicznie | Zwycięstwo po 853,5 s; późniejszy ręczny playtest odrzucił balans jako zbyt łatwy. |

## Blokery i ryzyka

- Milestone 22 jest produktowo zablokowany: obecny balans daje `Awakens` przed 1:00 i zwykle kończy run około trzeciej minuty; ponowna ręczna bramka nastąpi w Milestone 31.
- Milestone 25 musi dobrać skończony budżet rozrostu oraz statystyki i podlimity Impów bez biernego przejęcia mapy i reakcji łańcuchowych.
- `ROADMAP.md` pozostaje poniżej progu rozmiaru, ale kolejna duża rozbudowa będzie wymagała kompakcji ukończonych zależności.
- Gęstsza horda może ponownie przyspieszyć Souls mimo mnożnika `0,65`; okna progresji trzeba mierzyć po zmianie faz.
- Nakładanie telegrafów wrogów i Gabriela może pogorszyć czytelność albo stworzyć kombinacje bez drogi uniku.
- Limity 96/60 przeciwników wymagają ręcznego pomiaru około 60 FPS desktop i minimum 30 FPS mobile.
- Skuteczność sześciu presetów przeciw Gabrielowi, porażki antycampingowe przed 9:00 i czytelność nakładających się telegrafów nie mają jeszcze ręcznego potwierdzenia.
- Fizyczny telefon i gamepad pozostają nieweryfikowane; fizyczne mobile QA jest bramką dopiero przed publicznym demem.
- Produkcyjny chunk JavaScript około 1,31 MB nadal przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Handoff

- Najkrótsze streszczenie: PRD 001 jest technicznie ukończony, lecz jego ręczna bramka wykazała zbyt brutalny początek; PRD 002 i plan Milestone'ów 23–31 są gotowe, bez zmian w kodzie gry.
- Decyzje, których nie wolno zgubić: Corruption jest systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa; progi pozostają odblokowane po czyszczeniu Gabriela, a Exorcism nadal lokalnie tłumi wszystkie efekty.
- Pliki do przeczytania jako pierwsze: `STATUS.md`, `prd/002-corruption-hell-claims-the-arena.md`, `docs/spec/prd-002-corruption.md`, sekcja Milestone 23 w `ROADMAP.md` i `spec.md`.
- Następny bezpieczny krok: uruchomić `$codex-flow-implement-milestone` dla Milestone'u 23; nie implementować jeszcze specjalizacji ani rozrostu z późniejszych milestone'ów.
