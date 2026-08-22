# Aktualny stan projektu

Ten plik jest krótką pamięcią operacyjną między sesjami. Zapisuj tylko informacje potrzebne do bezpiecznej kontynuacji pracy.

## Aktualny zakres

- Milestone / zadanie: PRD 002 — Corruption: Hell Claims the Arena; Milestone'y 23–31 są ukończone.
- Status: techniczna implementacja PRD 002 oraz ręczna bramka zostały zaakceptowane. Użytkownik ocenił aktualny balans jako bardzo trudny, lecz odpowiedni na ten etap; Milestone 22 został równocześnie odblokowany i zaakceptowany.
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
- Milestone'y 23–30 dostarczyły kompletny system Corruption, trzy specjalizacje, rozrost, ofensywny teren, globalizację, rasterową przemianę, limity wydajności i automatyczną bramkę techniczną; każdy przeszedł niezależne review i ma osobny lokalny commit.
- Pełna tabela sześciu ręcznych runów po Milestone 30 potwierdziła bardzo wysoki poziom trudności, który użytkownik zaakceptował jako właściwy na obecny etap.

## Co jest następne

- Opublikować ukończony zakres jako `v0.3.0`, a następnie planować dalsze prace wyłącznie przez nowe PRD albo ograniczony milestone wynikający z konkretnych obserwacji.
- Dalsze strojenie trudności wykonywać dopiero na podstawie nowych danych; obecny bardzo trudny balans jest zaakceptowany.

## Ostatnia walidacja

| Data | Zakres | Komenda / sposób | Wynik | Uwagi |
|---|---|---|---|---|
| 2026-08-22 | Ręczna bramka Milestone'ów 22 i 31 | tabela sześciu runów użytkownika w rzeczywistej scenie Phaser | OK | Balans oceniony jako bardzo trudny, lecz odpowiedni na ten etap; obie ręczne bramki zaakceptowane. |
| 2026-08-22 | Milestone'y 23–30 i końcowa automatyczna bramka PRD 002 | `./scripts/verify.sh`, `git diff --check`, niezależne review każdego milestone'u | OK | 39 plików testowych, 274 testy, TypeScript i produkcyjny build Vite; M23–M30 uzyskały `DECISION: APPROVED`. |
| 2026-08-22 | Plan PRD 002 i spójność repozytorium | kontrola odnośników, `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check` | OK | 29 plików testowych, 197 testów, TypeScript i produkcyjny build Vite; główne dokumenty pozostają poniżej progów rozmiaru. |
| 2026-08-22 | Milestone 15–21 i końcowa automatyczna bramka PRD 001 | `./scripts/check-context-size.sh`, `./scripts/verify.sh`, `git diff --check`, niezależne review każdego milestone'u | OK | 29 plików testowych, 197 testów, TypeScript i produkcyjny build Vite; M15–M21 uzyskały `DECISION: APPROVED`. |
| 2026-08-22 | Pełna walidacja repozytorium przed PRD 001 | `./scripts/verify.sh` | OK | 24 pliki testowe, 144 testy, TypeScript i produkcyjny build Vite. |
| 2026-08-22 | Pełny run bez ochrony i autokilla | rzeczywista scena Phaser | OK technicznie | Zwycięstwo po 853,5 s; późniejszy ręczny playtest odrzucił balans jako zbyt łatwy. |

## Blokery i ryzyka

- Brak aktywnego blokera produktowego; Milestone'y 22 i 31 zostały zaakceptowane ręcznie.
- Tabela sześciu runów jest małą próbką wewnętrzną; kolejne obserwacje nadal mogą uzasadnić osobny, ograniczony milestone strojenia.
- `ROADMAP.md` pozostaje poniżej progu rozmiaru, ale kolejna duża rozbudowa będzie wymagała kompakcji ukończonych zależności.
- Gęstsza horda może ponownie przyspieszyć Souls mimo mnożnika `0,65`; okna progresji trzeba mierzyć po zmianie faz.
- Nakładanie telegrafów wrogów i Gabriela może pogorszyć czytelność albo stworzyć kombinacje bez drogi uniku.
- Limity 96/60 przeciwników wymagają ręcznego pomiaru około 60 FPS desktop i minimum 30 FPS mobile.
- Skuteczność sześciu presetów przeciw Gabrielowi, porażki antycampingowe przed 9:00 i czytelność nakładających się telegrafów nie mają jeszcze ręcznego potwierdzenia.
- Fizyczny telefon i gamepad pozostają nieweryfikowane; fizyczne mobile QA jest bramką dopiero przed publicznym demem.
- Produkcyjny chunk JavaScript około 1,31 MB nadal przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Handoff

- Najkrótsze streszczenie: PRD 001 i PRD 002 są technicznie ukończone, a ich wspólna ręczna bramka została jakościowo zaakceptowana mimo bardzo wysokiej trudności.
- Decyzje, których nie wolno zgubić: Corruption jest systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa; progi pozostają odblokowane po czyszczeniu Gabriela, a Exorcism nadal lokalnie tłumi wszystkie efekty.
- Pliki do przeczytania jako pierwsze: `STATUS.md`, `ROADMAP.md`, `docs/spec/prd-002-corruption.md` i `spec.md`.
- Następny bezpieczny krok po publikacji `v0.3.0`: przygotować następny PRD albo zebrać nowe dane z playtestów; bez dodatkowego strojenia balansu bez konkretnego problemu.
