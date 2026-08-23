# Aktualny stan projektu

## Aktualny zakres

- Milestone'y 0–32 są ukończone; PRD 001 i PRD 002 przeszły automatyczne walidacje, niezależne review oraz wspólną ręczną bramkę.
- Wydanie `v0.3.1` zostało opublikowane jako poprawka po `v0.3.0`: ukrywa joystick dotykowy na desktopie i zwiększa bazową szerokość siedmiu ludzkich ról do 56 px bez zmiany hitboxów.
- Wydanie `v0.4.0` domyka PRD 003 i Milestone'y 33–43 jako kompletny pakiet zmian gameplayowych P0.
- PRD 003 realizuje pakiet zmian gameplayowych P0 dla `v0.4.0` w Milestone'ach 33–43. Wszystkie Milestone'y 33–43 są ukończone; żaden milestone nie jest obecnie `in_progress`, `planned` ani `blocked`.
- P0 obejmuje seed/replay, funkcjonalne oferty, bezstratne Souls, recovery transformacji, profile naporu i zdolności, handoff do Gabriela oraz czytelność decyzji i wyniku.
- Telemetria, IndexedDB, eksport danych, continuous-run harness, baseline `v0.3.1` i osobne automatyczne lub ręczne bramki danych zostały usunięte z zakresu. Użytkownik sam oceni balans na osobnym branchu.
- Poza obecnym zakresem: P1/P2 audytu balansu, nowe role i buildy, meta-progresja, publiczne demo, finalna muzyka, wrapper desktopowy oraz Steam.

## Ostatnia istotna walidacja

- 2026-08-23: Milestone 43 po dwóch rundach review — oba review `APPROVED`; `./scripts/verify.sh` OK; 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite. Testy potwierdziły rzeczywisty, niezmienny bilans Souls z zerową utratą, fallback dla brakujących danych, deterministyczny katalog wskazówek dla wszystkich zakończeń oraz konserwatywny budżet wysokości wyniku z kompletem 18 upgrade'ów na maksymalnych rangach. Wynik zachowuje akcje nowego runu i replay. Manualny smoke/E2E zwycięstwa i obu porażek pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 42 po review — `./scripts/verify.sh` OK; 45 plików testowych, 362 testy, TypeScript i produkcyjny build Vite. Testy potwierdziły zgodny ze specyfikacją payload progów 20/40/70 wszystkich trzech specjalizacji, ich kolejność i jawne linie mieszczące się w konserwatywnym budżecie istniejącej karty desktop/mobile landscape. Pomiar systemowej czcionki dał 217–239 z dostępnych 260 px. Logika wyboru, wejścia i powodów pauzy pozostała bez zmian. Manualny smoke/E2E pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 41 — `./scripts/verify.sh` OK; 44 pliki testowe, 359 testów, TypeScript i produkcyjny build Vite. Testy potwierdziły peaki 16/12, 18/14 i 20/16 o 12:30, 13:10 i 13:35 bez fali 13:50, odroczenie wejściowej eskorty Gabriela ponad 60% capu bez usuwania aktywnych przeciwników oraz pełne 1200 ms osobnego telegrafu przed purge fazy drugiej. Manualny smoke/E2E pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 40 po review — `./scripts/verify.sh` OK; 44 pliki testowe, 358 testów, TypeScript i produkcyjny build Vite. Testy potwierdziły brak nowego limitu przed 6:00, deterministyczne przycięcie nadmiaru na wejściu w The Inquisition, dalsze limity Consecration/Exorcism per profil, lokalne tłumienie wzrostu i bonusów Corruption wraz z podwojeniem obrażeń Impa, blokadę narodzin w faktycznych punktach oraz 70% ruchu i tempa ataku istniejących Hellspawnów przy pełnym upływie lifetime. Manualny smoke/E2E pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 39 po review — `./scripts/verify.sh` OK; 43 pliki testowe, 349 testów, TypeScript i produkcyjny build Vite. Testy potwierdziły komplet zakresów pierwszego cooldownu i minimalnych odstępów P0, deterministyczną sekwencję startów ze strumienia `abilities`, rozstrzyganie remisów przez planowany czas/rolę/ID, brak zużycia schedulera bez postępu aktywnego czasu, brak burstu po dużym skoku oraz komplet wartości Longbow shot, Priest support, Consecration i Exorcism. Poprawka po review rozdziela buff Priesta od aury Gabriela i zachowuje silniejsze parametry aury `1,18/0,78` przy nakładaniu obu efektów. Manualny smoke/E2E pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 38 po review — `./scripts/verify.sh` OK; 43 pliki testowe, 344 testy, TypeScript i produkcyjny build Vite. Testy potwierdziły pełne tabele limitów ról i atakujących Wrota na każdej granicy desktop/mobile, mapowanie Priest→Longbowman i pozostałych limitowanych ról→Templar, jednorazowe rozstrzygnięcie całego batcha przed jego podziałem na ticki, zachowanie liczebności i metadanych regularnych/otwierających/peak waves, ograniczenie eskort Gabriela, własne statystyki/Souls zastępców oraz jawny bypass scenariuszy DEV.
- 2026-08-23: Milestone 37 po review — `./scripts/verify.sh` OK; 42 pliki testowe, 334 testy, TypeScript i produkcyjny build Vite. Seedowane testy obu profili potwierdziły pełne tabele P0, osobny przedział 6:00–6:30, dokładną produkcyjną przerwę 3,5 s od końca faktycznie wypuszczonego otwarcia, brak drugiego otwarcia o 6:30, deterministyczność przy przeskokach czasu oraz limity 13/11 i 18/15 dla 100 seedów na profil. Poprawki po review dodają batchowy gate maksymalnego wzrostu aktywnej populacji o 30% na wszystkich nazwanych granicach faz, osobne okna po skoku przez wiele faz, warstwowe opróżnianie bez utraty requestów przy capie, niepustą asercję pierwszej grupy i bezpośredni test pauzy. Manualny smoke/E2E pominięto na prośbę użytkownika.
- 2026-08-23: Milestone 36 po review — `./scripts/verify.sh` OK; 42 pliki testowe, 326 testów, TypeScript i produkcyjny build Vite. Poprawki rozróżniają ruch do, od i stycznie względem wszystkich boków i narożników Wrót oraz dodają testowalny plan integracji leczenia, ochrony aktywnym czasem, slow, zachowania zdolności, braku ochrony Wrót i agregacji obrażeń Gabriela. Smoke `Gluttony Awakens` potwierdził leczenie Lewiatana 418→420, niezmienione HP Wrót 590, widoczną falę recovery i brak błędów oraz ostrzeżeń konsoli.
- 2026-08-23: Milestone 35 — `./scripts/verify.sh` OK; 41 plików testowych, 312 testów, TypeScript i produkcyjny build Vite. Smoke 200 dropów Souls potwierdził koalescencję do 116 encji przy limicie 144, największą wartość 1105 ze skalą 1,55, bilans `2600 = 0 + 2600`, `soulsLost = 0` oraz brak błędów i ostrzeżeń konsoli.
- 2026-08-23: Milestone 34 po review — `./scripts/verify.sh` OK; 40 plików testowych, 301 testów, TypeScript i produkcyjny build Vite. Test regresyjny oraz smoke skumulowanych level-upów z wyborem `Devouring Maw` i `Grasp of the Abyss` potwierdziły agregację wszystkich siedmiu odblokowanych kart po zamknięciu kolejki, bez nadpisania pierwszego komunikatu i bez błędów konsoli. Smoke test desktop 1280×720 i mobilnego viewportu landscape 800×450 potwierdził też trzy rdzenie pierwszej oferty i czytelne etykiety.
- 2026-08-23: Milestone 33 — `./scripts/verify.sh` OK; 40 plików testowych, 280 testów, TypeScript i produkcyjny build Vite. Smoke test wyniku potwierdził, że `Powtórz ten seed` zachowuje `424242`, a `Nowy run` zmienił seed z `2275225122` na `3273923201`; brak błędów konsoli.
- 2026-08-23: wycofano nieukończoną implementację telemetrii M33 i usunięto z PRD 003, pakietu źródłowego, specyfikacji oraz roadmapy telemetrię, baseline, harness i osobne bramki danych. Kod aplikacji wrócił do stanu sprzed M33; `git diff --check` i kontrola rozmiaru kontekstu przeszły poprawnie.
- 2026-08-22: `./scripts/verify.sh` dla Milestone'u 32 — OK; 39 plików testowych, 275 testów, TypeScript i produkcyjny build Vite.
- 2026-08-22: smoke test w przeglądarce — brak joysticka w zwykłym i wąskim viewportcie desktopowym, większe sylwetki ludzi oraz brak błędów konsoli. Detekcja Android/iPhone/iPadOS przeszła testy automatyczne; użytkownik zaakceptował ręcznie sterowanie oraz skalę i czytelność postaci w grze.
- 2026-08-22: sześć ręcznych runów — zaakceptowano bardzo trudny balans oraz bramki Milestone'ów 22 i 31.
- Szczegółowe kryteria ukończonych prac znajdują się w [`ROADMAP.md`](ROADMAP.md) i archiwach roadmapy.

## Aktywne ryzyka

- Jednoczesne zmiany ofert, ekonomii, presji i zdolności mogą przesunąć balans mocniej niż zakładają wartości startowe; użytkownik oceni ten efekt we własnych runach.
- Produkcyjny chunk JavaScript ma około 1,35 MB i przekracza domyślny próg ostrzegawczy Vite 500 kB.

## Następny krok

Użytkownik wykona manualny smoke zwycięstwa i obu porażek, a następnie zdecyduje o dalszym tuningu balansu.

## Handoff

- Corruption pozostaje systemem pomocniczym, nie czwartym buildem ani warunkiem zwycięstwa.
- Progi Corruption pozostają odblokowane po czyszczeniu Gabriela, a Exorcism lokalnie tłumi wszystkie efekty.
- Liczby P0 są profilem startowym; użytkownik może je później dostroić po własnych runach bez formalnej bramki porównawczej.
- Milestone 41 domknął handoff do Gabriela; ręczna ocena czasu walki i ewentualnego HP sponge pozostaje po stronie użytkownika.
- Milestone 42 pokazuje pełny plan specjalizacji przy wyborze; użytkownik wykona manualny smoke desktop/mobile, ale jego pominięcie nie blokuje rozpoczęcia Milestone'u 43.
- Milestone 43 pokazuje przyczynę końca, rzeczywisty bilans Souls i deterministyczną wskazówkę; manualne sprawdzenie layoutu wyniku pozostaje po stronie użytkownika.
- Do kolejnego wznowienia wystarczą `STATUS.md`, ukończony plan PRD 003 w `ROADMAP.md`, `spec.md` oraz wynik manualnego smoke użytkownika.
