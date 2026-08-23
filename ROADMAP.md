# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

PRD 003 planuje jeden spójny pakiet zmian gameplayowych P0 dla `v0.4.0`. Źródła obowiązkowe dla wszystkich poniższych milestone'ów:

- PRD: [`prd/003-uczciwy-rebalans-p0-v0-4-0.md`](prd/003-uczciwy-rebalans-p0-v0-4-0.md)
- kontrakty: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- diagnoza, pełne tabele wartości startowych i mapa dowodów: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)

P0 używa wartości z pakietu jako pierwszego kompletnego profilu. Dalsze strojenie użytkownik wykonuje samodzielnie na osobnym branchu; nie wymaga ono telemetrii, artefaktu baseline, macierzy symulacji ani osobnych bramek testowych. `v0.4.0` obejmuje Milestone'y 33–43.

### Milestone 33 — losowy i powtarzalny seed (`done`)

- Cel: zwykłe runy są różnorodne, a konkretny run można świadomie powtórzyć.
- Zakres: produkcyjny root seed z Web Crypto i fallbackiem, nazwane strumienie domenowe, seed w wyniku, `Nowy run`, `Powtórz ten seed` oraz DEV-only parametr URL.
- Poza zakresem: diagnoza porażki, challenge seedy, historia seedów i trwały zapis.
- Kryteria akceptacji: co najmniej 18 z 20 nowych runów ma różne seedy; replay odtwarza strumienie ofert, krucjaty, zdolności, Corruption i pomiotu dla tych samych decyzji; produkcyjny URL nie nadpisuje seeda.
- Walidacja: testy generatora, derivacji strumieni i restartu, `./scripts/verify.sh`, smoke test obu przycisków wyniku.
- Ryzyka i zależności: migracja RNG nie może zmienić kolejności zdarzeń w replay ani dopuścić bezpośredniego `Math.random` w domenie.
- Wynik: produkcyjny root seed korzysta z Web Crypto i niezerowego fallbacku, a nazwane strumienie izolują oferty, krucjatę, zdolności, Corruption i pomiot. Ekran wyniku obsługuje nowy run oraz replay bez produkcyjnego parametru URL. Walidacja: 40 plików testowych, 280 testów, TypeScript, build Vite i smoke test obu akcji wyniku.

### Milestone 34 — funkcjonalne oferty i rdzenie buildu (`done`)

- Cel: żadna legalna oferta nie zawiera martwej karty, a pierwszy wybór zawsze uruchamia wyrazisty rdzeń ścieżki.
- Zakres: dokładne prerekwizyty bazowe i hybrydowe, pięć źródeł Hellspawnów, pierwsza oferta rdzeni, trzy gwarancje slotów, etykiety kart, dwusekundowy komunikat odblokowania oraz startowe wartości sześciu pierwszych rang.
- Poza zakresem: kompendium, wyszarzone karty, rangi 2–3, reroll/skip/banish, nowe karty i szeroki tuning ścieżek.
- Kryteria akceptacji: pierwsza oferta to trzy rdzenie; każdy działa w 7 s; wszystkie trzy sloty są legalne; etykiety rdzenia/zależności/hybrydy są poprawne; wybór rdzenia ogłasza właściwe karty; gwarancja hybrydy nie usuwa funkcjonalnego slotu.
- Walidacja: pełna macierz prerekwizytów i źródeł Hellspawnów, testy slotów, seeda, etykiet, komunikatu i terminu hybryd, `./scripts/verify.sh`, smoke test desktop/mobile.
- Ryzyka i zależności: zależy od Milestone'u 33; dodatkowe copy nie może przepełniać kart ani sugerować, że `Infernal Spines` jest źródłem Hellspawnów.
- Wynik: pierwsza oferta zawiera trzy seedowane rdzenie, a maszynowe prerekwizyty usuwają martwe karty i rozróżniają pięć źródeł Hellspawnów od `Infernal Spines`. Do pierwszego `Awakens` polityka slotów chroni prowadzącą ścieżkę, samodzielnie działającą kartę i termin hybrydy. Karty pokazują etykiety wymagań, a odblokowania kolejnych rdzeni są agregowane i ogłaszane po zamknięciu całej kolejki wyborów; sześć pierwszych rang używa profilu P0. Walidacja: 40 plików, 301 testów, TypeScript, build Vite oraz smoke test 1280×720, mobilnego viewportu 800×450 i skumulowanych level-upów z dwoma rdzeniami bez błędów konsoli.

### Milestone 35 — bezstratne Souls i krzywa wczesnej progresji (`done`)

- Cel: limit encji nie usuwa progresji, a pierwsze wybory przychodzą wcześniej bez przyspieszenia pełnego buildu.
- Zakres: bilans Souls w obrębie runu, koalescencja przy spawnie od progów 116/77 w promieniu 120 px, globalny fallback przy capie, bezpośrednie zaliczenie wartości przy braku orba, skale 1,00/1,15/1,35/1,55, pickup 48, magnet 230, szybkość 420 i progi 35/31.
- Poza zakresem: zmiana mnożnika nagród `0,65`, nowe rodzaje waluty, auto-pickup całej mapy i tuning późnych rang.
- Kryteria akceptacji: `soulsProduced = soulsCollected + soulsOnArena` i `soulsLost = 0`; remis wybiera najniższe ID, scalenie nie przesuwa orba, skala nie zmienia zasięgu zbierania, a liczba encji nie przekracza limitu.
- Walidacja: testy obu progów, promienia, remisów, globalnego merge, pustego poola, bilansu, prezentacji, wielokrotnych level-upów i pojedynczego skalowania, `./scripts/verify.sh`, smoke gęstych orbów.
- Ryzyka i zależności: wyszukiwanie wykonuje się tylko przy spawnie, a scalenie nie może stworzyć niezbieralnej wartości ani ułatwić mechanicznie dużego orba.
- Wynik: deterministyczna koalescencja zachowuje pełną wartość przy miękkim i twardym limicie, ledger utrzymuje zerową stratę, a skondensowane orby zmieniają wyłącznie prezentację. Profil używa progów 35/31 oraz zasięgów 48/230 i szybkości 420. Walidacja: 41 plików, 312 testów, TypeScript, build Vite oraz smoke 200 dropów z 116 encjami, bilansem 2600/0/2600/0 i bez błędów konsoli.

### Milestone 36 — recovery transformacji (`done`)

- Cel: `Awakens` i `Ascendant` tworzą krótki, czytelny moment odzyskania przestrzeni bez trwałego obniżenia trudności.
- Zakres: leczenie Lewiatana, usunięcie slow, ochrona, bezobrażeniowe odepchnięcie zwykłych i elit oraz odporność Gabriela.
- Poza zakresem: leczenie Wrót, obrażenia transformacji, zmiana progów 4/10 i nowe animacje finalnej jakości.
- Kryteria akceptacji: `Awakens` ma 200/80/20 px, 12% HP i 900 ms; `Ascendant` 280/140/50 px, 10% HP i 1200 ms; efekt startuje po zamknięciu całego łańcucha wyborów, nie leczy ani nie chroni Wrót i nie przesuwa Gabriela.
- Walidacja: testy klasyfikacji ról, radialnego kierunku, `enemy.id` w centrum, granic świata/Wrót, kolejki pauz, ochrony, slow, telegrafów, stref, cooldownów i bossa, `./scripts/verify.sh`, smoke recovery.
- Ryzyka i zależności: efekt nie może uruchomić się podczas pauzy, przerywać zachowań przeciwnika, umożliwiać campingu ani ukrywać zaniedbania Wrót.
- Wynik: pierwsze `Awakens` i `Ascendant` kolejkują profile recovery uruchamiane dopiero po zamknięciu całego łańcucha wyborów. Recovery leczy wyłącznie Lewiatana, usuwa czasowe slow, daje ochronę liczoną aktywnym czasem i deterministycznie odpycha zwykłych oraz elity bez naruszania granic świata i Wrót; Gabriel pozostaje nieruchomy, a zachowania, telegrafy, strefy i cooldowny nie są resetowane. Po review domknięto ruch do, od i stycznie względem wszystkich boków i narożników Wrót, testowalny plan integracji recovery oraz agregację obrażeń Gabriela pod ochroną. Walidacja: 42 pliki, 326 testów, TypeScript, build Vite oraz smoke `Gluttony Awakens` z leczeniem 418→420, niezmienionym HP Wrót 590, widoczną falą recovery i bez błędów konsoli.

### Milestone 37 — przejście The Inquisition i profile naporu P0 (`done`)

- Cel: granica 6:00 wprowadza nowy problem warstwowo zamiast tworzyć skumulowaną ścianę.
- Zakres: pełne tabele grup, interwałów, otwarć, szybkości i wag desktop/mobile, osobny przedział 6:00–6:30 oraz przerwa 3,5 s po otwarciu The Inquisition.
- Poza zakresem: limity aktywnych ról, limity atakujących Wrota, zdolności i późne peak waves.
- Kryteria akceptacji: w pierwszych 5 s fazy powstaje najwyżej 13/11 jednostek, w 5:55–6:05 najwyżej 18/15, a żadna granica fazy nie zwiększa aktywnej populacji o ponad 30% w 5 s.
- Walidacja: seedowane testy harmonogramu obu profili, granic faz i przeskoków czasu oraz `./scripts/verify.sh`.
- Ryzyka i zależności: zmiana definicji przedziałów nie może podwójnie uruchamiać otwarcia ani przesuwać harmonogramu podczas pauzy.
- Wynik: profile desktop/mobile używają pełnych tabel P0 oraz osobnego przedziału 6:00–6:30 bez ponownego otwarcia o 6:30. Otwarcie The Inquisition ma 8/7 jednostek, lokalne okno przejściowe odracza regularne grupy tuż przed granicą, a pierwsza grupa po otwarciu czeka dokładnie 3,5 s od faktycznego wypuszczenia całej fali otwierającej. Gate populacyjny zachowuje batchowe granice grup i otwarć, odracza nadmiar requestów przez osobne 5 s na każdej nazwanej granicy fazy i utrzymuje aktywną populację na poziomie najwyżej 130% stanu wejściowego; historyczne otwarcia wykryte po dużym lub wielofazowym skoku uruchamiają własne okna od chwili dojścia do czoła kolejki, a backlog jest opróżniany najwyżej jedną maksymalną grupą na minimalny interwał i tylko do capu profilu. Testy 100 seedów na profil potwierdzają limity 13/11 i 18/15, deterministyczność przy przeskokach czasu oraz brak przesunięcia podczas pauzy. Po review dodano testy niepustej pierwszej grupy, pauzy, wszystkich granic, dużych i wielofazowych skoków, produkcyjnej przerwy 3,5 s, warstwowego opróżniania i zachowania requestów przy capie. Walidacja: 42 pliki, 334 testy, TypeScript i build Vite; manualny smoke pominięto na prośbę użytkownika.

### Milestone 38 — limity ról i fazowa presja na Wrota (`done`)

- Cel: zachować liczebność i ekonomię fal bez nieczytelnych stosów ról kontrolnych lub stałych ośmiu napastników Wrót od początku.
- Zakres: fazowe limity Priest/Exorcist/Paladin/Siege, mapowanie Priest→Longbowman i pozostałe role→Templar, liczenie żywych i wcześniejszych requestów grupy, własne statystyki/Souls zastępcy oraz limity atakujących Wrota.
- Poza zakresem: zmiany HP Wrót, obrażeń, miejsc na obwodzie i parametrów zdolności ról.
- Kryteria akceptacji: limity nie są przekraczane także wewnątrz jednej fali; jeden request daje jednego przeciwnika; zastępca nie dziedziczy nagrody żądanej roli; reguła obejmuje regularne/otwarcia/peaki/eskorty, a jawny DEV scenario może ją ominąć.
- Walidacja: testy mapowania, każdej granicy fazy, wielu requestów w grupie, własnych statystyk/Souls, wszystkich typów fal, DEV bypass i punktów ataku, `./scripts/verify.sh`.
- Ryzyka i zależności: zależy od Milestone'u 37; zbyt częsty Templar może spłaszczyć późną kompozycję mimo zachowania liczebności.
- Wynik: wspólna tabela fazowa dla desktop/mobile ogranicza Priestów, Exorcistów, Paladynów, machiny oblężnicze i przydziały punktów ataku Wrót. Rozwiązywanie ról liczy żywe jednostki oraz wcześniejsze requesty całego batcha przed jego podziałem na ticki, zachowuje jeden spawn na request i jego metadane, mapuje Priesta na Longbowmana, a pozostałe role na Templara. Regularne grupy, otwarcia, peaki i eskorty Gabriela przechodzą przez ten sam kontrakt, natomiast jawne scenariusze DEV zachowują żądane role. Walidacja: 43 pliki testowe, 344 testy, TypeScript i build Vite.

### Milestone 39 — rozszczepione zdolności i wartości P0 (`done`)

- Cel: telegrafowane zdolności pozostają groźne, ale jednostki tej samej roli nie uruchamiają ich synchronicznie.
- Zakres: seedowany pierwszy cooldown, scheduler minimalnych odstępów oraz startowe wartości Longbowmana, Priest support, Consecration i Exorcism.
- Poza zakresem: limity aktywnych stref, zachowanie Hellspawn w Exorcism i nowe zdolności.
- Kryteria akceptacji: zakresy pierwszych cooldownów i minimalne odstępy odpowiadają specyfikacji; pauza nie zużywa schedulera; ten sam seed i spawn order odtwarza starty; wartości efektów odpowiadają profilowi P0.
- Walidacja: testy schedulera, remisów, przeskoków czasu i definicji startów, `./scripts/verify.sh`, smoke test czytelności nakładających się telegrafów.
- Ryzyka i zależności: zależy od Milestone'ów 33 i 38; kolejka nie może głodzić zdolności ani powodować burstu po pauzie.
- Wynik: pierwszy cooldown pięciu ról korzysta z deterministycznego jitteru strumienia `abilities`, a wspólny scheduler porządkuje gotowe starty przez planowany czas, rolę i ID oraz zachowuje minimalne odstępy bez nadrabiania burstem po skoku czasu. Longbow shot, Priest support, Consecration i Exorcism używają kompletu wartości P0, w tym parametrów leczenia i buffu Priesta. Po review rozdzielono stan buffu Priesta i aury Gabriela, zachowując dotychczasową siłę bossa również przy nakładaniu efektów. Walidacja: 43 pliki testowe, 349 testów, TypeScript i build Vite; manualny smoke/E2E pominięto na prośbę użytkownika.

### Milestone 40 — limity stref i miękkie Exorcism (`done`)

- Cel: kontrola pola wymusza zmianę pozycji bez nieczytelnego stosu stref i całkowitego wyłączenia istniejącego roju.
- Zakres: limity Consecration/Exorcism per faza i profil, odświeżenie lub zastąpienie najstarszej strefy, 70% działania istniejących Hellspawnów oraz blokada nowych narodzin i lokalne tłumienie Corruption.
- Poza zakresem: globalny nerf Corruption, zwiększanie limitów pomiotu i zmiana specjalizacji.
- Kryteria akceptacji: aktywne strefy nie przekraczają 2+2/1+1 w The Inquisition ani 3+3/2+2 od 9:00; przekroczenie ma deterministyczny efekt; Hellspawny zachowują 70% ruchu i ataku, a lifetime płynie.
- Walidacja: testy poola per rodzaj, zastępowania, tłumienia i lifetime, scenariusz Hellspawn/Corruption pod Exorcism, `./scripts/verify.sh`, smoke test czytelności.
- Ryzyka i zależności: zależy od Milestone'u 39; miękkie tłumienie może nadmiernie wzmocnić Hellspawn albo Infernal Brood.
- Wynik: Consecration i Exorcism używają osobnych limitów 2/2 desktop i 1/1 mobile w The Inquisition oraz 3/3 i 2/2 od 9:00; wejście w fazę i nadmiarowa nowa strefa deterministycznie usuwają najstarszy nadmiar tego samego rodzaju. Exorcism lokalnie blokuje wzrost i bonusy Corruption, w tym podwojenie obrażeń Impa, oraz narodziny w ich faktycznych punktach, ale istniejące jednostki zachowują 70% ruchu i tempa ataku przy niezmienionym upływie lifetime. Walidacja po review: 44 pliki testowe, 358 testów, TypeScript i build Vite; manualny smoke/E2E pominięto na prośbę użytkownika.

### Milestone 41 — czytelny handoff do Gabriela (`done`)

- Cel: finał sprawdza ukończony build, a nie niesprzątniętą falę z 13:50.
- Zakres: peak waves 12:30/13:10/13:35 o rozmiarach P0, usunięcie 13:50, odroczenie eskorty ponad 60% capu i telegraf 1200 ms przed purge fazy drugiej.
- Poza zakresem: zmiana 3000 HP, obrażeń, repertuaru ataków, promienia purge i warunkowy nerf P1.
- Kryteria akceptacji: harmonogram i rozmiary peaków odpowiadają specyfikacji; Gabriel wchodzi o 14:00; eskorta czeka ponad 60% limitu; Corruption jest czyszczone dopiero po pełnym telegrafie.
- Walidacja: testy dyrektora i bossa, scenariusze od 12:00 do końca, `./scripts/verify.sh`, smoke test handoffu i purge.
- Ryzyka i zależności: zależy od Milestone'ów 37–40; mniejsza presja przed bossem może ujawnić HP sponge podczas ręcznego runu.
- Wynik: trzy fale szczytowe mają rozmiary 16/12, 18/14 i 20/16 o 12:30, 13:10 i 13:35, bez dawnej fali o 13:50. Gabriel nadal wchodzi o 14:00, a jego wejściowa eskorta czeka bez usuwania przeciwników, dopóki aktywna populacja nie spadnie do najwyżej 60% limitu. Przejście do fazy drugiej pokazuje osobny okrąg purge przez pełne 1200 ms przed wyczyszczeniem Corruption i przywołaniem eskorty. Walidacja: 44 pliki testowe, 359 testów, TypeScript i build Vite; manualny smoke/E2E pominięto na prośbę użytkownika.

### Milestone 42 — podgląd ewolucji Corruption (`done`)

- Cel: wybór specjalizacji jest świadomym planem progów 20/40/70, nie zgadywaniem na podstawie pierwszego efektu.
- Zakres: skrócony, wieloplatformowy podgląd trzech kolejnych etapów w istniejącym wyborze specjalizacji.
- Poza zakresem: zmiany progów, wartości specjalizacji, nowy wybór, reroll i przebudowa zwykłej oferty.
- Kryteria akceptacji: każda specjalizacja pokazuje zgodne z bieżącą specyfikacją skutki 20/40/70; modal zachowuje obsługę myszy, klawiatury, gamepada i dotyku oraz kolejność powodów pauzy.
- Walidacja: testy prezentacji i payloadu, `./scripts/verify.sh`, smoke test desktop/mobile wszystkich trzech specjalizacji.
- Ryzyka i zależności: tekst nie może przepełnić mobile landscape ani zasłonić różnic między etapami.
- Wynik: typowany payload każdej specjalizacji zawiera skrócony podgląd progów 20/40/70 zgodny z kontraktami Corruption, a wspólny formatter prezentuje go w istniejących kartach bez zmiany logiki wyboru, źródeł wejścia ani powodów pauzy. Poprawka po review wprowadziła jawne, krótkie linie oraz konserwatywny test wysokości; pomiar systemowej czcionki potwierdził maksymalnie 239 z 260 px. Walidacja: 45 plików testowych, 362 testy, TypeScript i build Vite; manualny smoke/E2E pominięto na prośbę użytkownika.

### Milestone 43 — diagnoza wyniku i decyzja o kolejnym runie (`done`)

- Cel: wynik odpowiada, dlaczego run się skończył i co gracz może sprawdzić następnym razem.
- Zakres: przyczyna końca, podsumowanie buildu i Souls, deterministyczna wskazówka oraz finalne akcje nowego/replay runu, bez trwałego magazynu danych.
- Poza zakresem: generatywne porady, publiczna analityka, historia runów, leaderboard i meta-progresja.
- Kryteria akceptacji: UI poprawnie obsługuje brak danych; wskazówka wynika z testowanego katalogu; wynik raportuje zero utraconych Souls przez limit po Milestone'u 35.
- Walidacja: testy copy i prezentacji, `./scripts/verify.sh`, smoke test zwycięstwa i obu porażek.
- Ryzyka i zależności: zależy od Milestone'ów 33 i 35; rozbudowany wynik musi pozostać czytelny na mobile.
- Wynik: ekran wyniku pokazuje przyczynę końca, seed, build, Corruption, HP i rzeczywisty bilans Souls z istniejącego ledgera, w tym jawne zero utraconej wartości. Starszy lub niepełny payload bez bilansu ma bezpieczny fallback `brak danych`. Mały katalog wybiera deterministycznie wskazówkę dla zwycięstwa, śmierci Lewiatana albo upadku Wrót, a akcje nowego runu i replay pozostają bez zmian. Poprawka po review dzieli pełną listę upgrade'ów na ograniczone linie i dodaje konserwatywną bramkę wysokości dla wszystkich 18 definicji na maksymalnych rangach. Walidacja: 45 plików testowych, 368 testów, TypeScript i build Vite; manualny smoke/E2E zwycięstwa i obu porażek pominięto na prośbę użytkownika.

## Ukończone milestone'y

Pełne kryteria, zakresy, zależności i walidacje znajdują się w archiwach:

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)

### PRD 000 — pierwszy kompletny run

- Milestone 0: fundament projektu webowego (`done`) — TypeScript, Phaser 3, Vite i podstawowa walidacja.
- Milestone 1–4 (`done`) — arena wieloplatformowa, obrona Wrót, Souls, upgrade'y i pełna ścieżka Gluttony.
- Milestone 5–8 (`done`) — Corruption, ścieżki Abyss i Hellspawn oraz trzy buildy hybrydowe.
- Milestone 9–11 (`done`) — pięć faz krucjaty, osiem ról, Gabriel i kompletny wynik runu.
- Milestone 12–14 (`done`) — rasterowa oprawa, build playtestowy oraz korekty orientacji, skali i naporu.

### PRD 001 — rebalans presji i progresji

Źródło: [`prd/001-rebalans-presji-i-progresji.md`](prd/001-rebalans-presji-i-progresji.md). Kontrakty: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md).

- Milestone 15–18 (`done`) — monumentalne Wrota, groźniejsze role, eskalacja krucjaty i przełamanie campingu.
- Milestone 19–22 (`done`) — tempo Souls, trudniejszy Gabriel, automatyczna gotowość i zaakceptowana ręczna bramka balansu.

### PRD 002 — Corruption: Hell Claims the Arena

Źródło: [`prd/002-corruption-hell-claims-the-arena.md`](prd/002-corruption-hell-claims-the-arena.md). Kontrakty: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md).

- Milestone 23–27 (`done`) — mierzalny rdzeń Corruption, wybór specjalizacji, rozrost, teren ofensywny i globalizacja.
- Milestone 28–31 (`done`) — rasterowa przemiana, limity wydajności, automatyczna gotowość i zaakceptowana ręczna bramka.

### Korekty po `v0.3.0`

- Milestone 32: czytelność sterowania i skali postaci (`done`) — joystick dotykowy jest tworzony wyłącznie na rozpoznanym mobile, a siedem ludzkich ról ma bazową szerokość 56 px przy niezmienionych hitboxach i balansie. Walidacja: 39 plików testowych, 275 testów, TypeScript, build Vite, smoke test w zwykłym i wąskim viewportcie desktopowym oraz zaakceptowany ręczny playtest sterowania i czytelności postaci.
