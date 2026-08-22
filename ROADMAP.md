# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

PRD 003 planuje jeden spójny pakiet P0 dla `v0.4.0`. Źródła obowiązkowe dla wszystkich poniższych milestone'ów:

- PRD: [`prd/003-uczciwy-rebalans-p0-v0-4-0.md`](prd/003-uczciwy-rebalans-p0-v0-4-0.md)
- kontrakty: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- diagnoza, pełne tabele wartości startowych i mapa dowodów: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)

P0 używa wartości z pakietu jako pierwszego kompletnego profilu. Tuning jest dozwolony dopiero w zintegrowanej bramce Milestone'u 46 i nie może osłabić reguł strukturalnych ani kryteriów efektu PRD. `v0.4.0` jest gotowe dopiero po ukończeniu Milestone'ów 33–48; nie mieszać wariantów P0 pomiędzy runami tej samej próby.

### Milestone 33 — lokalna obserwowalność runu (`planned`)

- Cel: każdy run tworzy wiarygodne, typowane podsumowanie danych potrzebnych do diagnozy i porównania balansu bez zmiany zachowania `v0.3.1`.
- Zakres: `RunTelemetry`, agregacja obrażeń według źródła i celu, populacja i czas przy capie, ledger Souls, czasy ofert/transformacji, strefy, HP Wrót, przyczyna końca oraz kontrolowany lokalny eksport.
- Poza zakresem: continuous-run harness, nowe UI wyniku, zmiany seeda i jakikolwiek tuning balansu.
- Kryteria akceptacji: podsumowanie jest niezmienne, resetuje się między runami, nie wysyła danych i odtwarza oczekiwane agregaty dla kontrolowanej sekwencji zdarzeń; `lostSoulsByObjectLimit` jest mierzone niezależnie od pozostałego ledgera.
- Walidacja: testy jednostkowe akumulatora i integracji z `RunResult`, `./scripts/verify.sh`, kontrola braku zmian wartości profili oraz krótki smoke test zakończenia runu.
- Ryzyka i zależności: przed implementacją rozstrzygnąć `TODO-003-DATA-01`; instrumentacja nie może stać się równoległym źródłem prawdy ani dodać backendu.

### Milestone 34 — continuous-run harness i baseline v0.3.1 (`planned`)

- Cel: zamrozić porównywalny baseline przed pierwszą zmianą zachowania P0.
- Zakres: harness bez renderera współdzielący produkcyjne profile i czyste resolvery, trzy czyste i trzy hybrydowe strategie, minimum 100 seedów na build, raport baseline oraz ręczna próbka baseline zgodna z `TODO-003-DATA-02`.
- Poza zakresem: implementacja wartości P0, sztuczne Souls co stały interwał, start bossa z gotowym buildem oraz dostrajanie `v0.3.1`.
- Kryteria akceptacji: symulacja obejmuje ciągłe spawny, DPS, śmierci, Souls, oferty, Wrota i Gabriela; ten sam seed/strategia daje ten sam raport; raport zapisuje funnel, okna zgonów, burst 6:00, bilans Souls, czasy transformacji i bossa.
- Walidacja: testy determinizmu i regresji harnessu, macierz 600 runów baseline, `./scripts/verify.sh`, review zgodności modelu ze sceną oraz zapis metodologii i ograniczeń raportu.
- Ryzyka i zależności: zależy od Milestone'u 33 i decyzji o podziale próbki; uproszczony model ruchu lub celu może produkować pozornie precyzyjne, ale niewiarygodne wyniki.

### Milestone 35 — losowy i powtarzalny seed (`planned`)

- Cel: zwykłe runy są różnorodne, a konkretny run można świadomie powtórzyć.
- Zakres: produkcyjny root seed z Web Crypto i fallbackiem, nazwane strumienie domenowe, seed w wyniku, `Nowy run`, `Powtórz ten seed` oraz DEV-only parametr URL.
- Poza zakresem: diagnoza porażki, challenge seedy, historia seedów i trwały zapis.
- Kryteria akceptacji: co najmniej 18 z 20 nowych runów ma różne seedy; replay odtwarza strumienie ofert, krucjaty, zdolności, Corruption i pomiotu dla tych samych decyzji; produkcyjny URL nie nadpisuje seeda.
- Walidacja: testy generatora, derivacji strumieni i restartu, `./scripts/verify.sh`, smoke test obu przycisków wyniku.
- Ryzyka i zależności: zależy od baseline Milestone'u 34; migracja RNG nie może zmienić kolejności zdarzeń w replay ani dopuścić bezpośredniego `Math.random` w domenie.

### Milestone 36 — funkcjonalne oferty i rdzenie buildu (`planned`)

- Cel: żadna legalna oferta nie zawiera martwej karty, a pierwszy wybór zawsze uruchamia wyrazisty rdzeń ścieżki.
- Zakres: prerekwizyty kart, pierwsza oferta trzech rdzeni, slot prowadzącej ścieżki, slot natychmiastowego efektu, wildcard, zachowanie gwarancji hybryd, opisy wymagań oraz startowe wartości sześciu pierwszych rang.
- Poza zakresem: rangi 2–3, reroll/skip/banish, nowe karty i szeroki tuning ścieżek.
- Kryteria akceptacji: pierwsza oferta to dokładnie trzy rdzenie w losowej kolejności; każdy działa w najwyżej 7 s; karty zależne są ukryte do spełnienia wymagania; legalna kontynuacja i funkcjonalny slot przetrwają wymuszoną hybrydę.
- Walidacja: macierz testów stanów buildu i seeda, regresja terminu hybryd, testy resolverów pierwszych rang, `./scripts/verify.sh`, smoke test czytelności oferty.
- Ryzyka i zależności: zależy od Milestone'u 35 i `TODO-003-UX-01`; aktualny build nie ma kompendium, więc sposób prezentacji wymagania nie może zostać zgadnięty w implementacji.

### Milestone 37 — bezstratne Souls i krzywa wczesnej progresji (`planned`)

- Cel: limit encji nie usuwa progresji, a pierwsze wybory przychodzą wcześniej bez przyspieszenia pełnego buildu.
- Zakres: ledger Souls, koalescencja od 80% limitu, zachowanie wartości przy pełnym poolu, pickup 48, magnet 230, szybkość 420 oraz startowy profil progów 35/31.
- Poza zakresem: zmiana mnożnika nagród `0,65`, nowe rodzaje waluty, auto-pickup całej mapy i tuning późnych rang.
- Kryteria akceptacji: `produced = collected + remaining` w kontrolowanym runie i `lostByObjectLimit = 0`; liczba encji nie przekracza profilu; kumulacyjne koszty odpowiadają profilowi P0, a pełny build nie wypada przed 13:00.
- Walidacja: testy koalescencji, remisów, pełnego poola, wielokrotnych level-upów i skalowania nagrody dokładnie raz, macierz harnessu, `./scripts/verify.sh`, smoke test zbierania gęstej grupy orbów.
- Ryzyka i zależności: zależy od Milestone'u 34 i `TODO-003-SOUL-01`; scalenie nie może pogorszyć wydajności ani stworzyć niezbieralnej wartości.

### Milestone 38 — recovery transformacji (`planned`)

- Cel: `Awakens` i `Ascendant` tworzą krótki, czytelny moment odzyskania przestrzeni bez trwałego obniżenia trudności.
- Zakres: leczenie Lewiatana, usunięcie slow, ochrona, bezobrażeniowe odepchnięcie zwykłych i elit oraz odporność Gabriela.
- Poza zakresem: leczenie Wrót, obrażenia transformacji, zmiana progów 4/10 i nowe animacje finalnej jakości.
- Kryteria akceptacji: `Awakens` stosuje 12% HP, 900 ms ochrony i profil odepchnięcia; `Ascendant` 10% HP, 1200 ms i zatwierdzony większy profil; efekty uruchamiają się raz, nie leczą Wrót i nie przesuwają Gabriela.
- Walidacja: testy kolejności transformacji, ochrony, slow, elit, bossa i końca runu, `./scripts/verify.sh`, smoke test czytelności momentu recovery.
- Ryzyka i zależności: przed implementacją rozstrzygnąć `TODO-003-TRANSFORM-01`; efekt nie może umożliwiać bezkarnego campingu ani ukrywać zaniedbania Wrót.

### Milestone 39 — przejście The Inquisition i profile naporu P0 (`planned`)

- Cel: granica 6:00 wprowadza nowy problem warstwowo zamiast tworzyć skumulowaną ścianę.
- Zakres: pełne tabele grup, interwałów, otwarć, szybkości i wag desktop/mobile, osobny przedział 6:00–6:30 oraz przerwa 3,5 s po otwarciu The Inquisition.
- Poza zakresem: limity aktywnych ról, limity atakujących Wrota, zdolności i późne peak waves.
- Kryteria akceptacji: w pierwszych 5 s fazy powstaje najwyżej 13/11 jednostek, w 5:55–6:05 najwyżej 18/15, a żadna granica fazy nie zwiększa aktywnej populacji o ponad 30% w 5 s.
- Walidacja: seedowane testy harmonogramu obu profili i przeskoków czasu, raport burstu dla 100 seedów, `./scripts/verify.sh`.
- Ryzyka i zależności: zależy od Milestone'u 34; zmiana definicji przedziałów nie może podwójnie uruchamiać otwarcia ani przesuwać harmonogramu podczas pauzy.

### Milestone 40 — limity ról i fazowa presja na Wrota (`planned`)

- Cel: zachować liczebność i ekonomię fal bez nieczytelnych stosów ról kontrolnych lub stałych ośmiu napastników Wrót od początku.
- Zakres: fazowe limity Priest/Exorcist/Paladin/Siege dla desktop/mobile, deterministyczne zastępstwo fodderem oraz fazowe limity atakujących Wrota.
- Poza zakresem: zmiany HP Wrót, obrażeń, miejsc na obwodzie i parametrów zdolności ról.
- Kryteria akceptacji: aktywne role i atakujący nigdy nie przekraczają tabel P0; zastępstwo zachowuje rozmiar grupy i Souls; ten sam seed i stan populacji daje ten sam skład.
- Walidacja: testy każdej granicy fazy i obu profili, scenariusze pełnego limitu, regresja przypisania punktów ataku, `./scripts/verify.sh`.
- Ryzyka i zależności: zależy od Milestone'u 39 i `TODO-003-CRUSADE-01`; zbyt monotonne zastępstwo może spłaszczyć późną kompozycję.

### Milestone 41 — rozszczepione zdolności i wartości P0 (`planned`)

- Cel: telegrafowane zdolności pozostają groźne, ale jednostki tej samej roli nie uruchamiają ich synchronicznie.
- Zakres: seedowany pierwszy cooldown, scheduler minimalnych odstępów oraz startowe wartości Longbowmana, Priest support, Consecration i Exorcism.
- Poza zakresem: limity aktywnych stref, zachowanie Hellspawn w Exorcism i nowe zdolności.
- Kryteria akceptacji: zakresy pierwszych cooldownów i minimalne odstępy odpowiadają specyfikacji; pauza nie zużywa schedulera; ten sam seed i spawn order odtwarza starty; wartości efektów odpowiadają profilowi P0.
- Walidacja: testy schedulera, remisów, przeskoków czasu, definicji i telemetrii startów, `./scripts/verify.sh`, smoke test czytelności nakładających się telegrafów.
- Ryzyka i zależności: zależy od Milestone'ów 35 i 40; kolejka nie może głodzić zdolności ani powodować burstu po pauzie.

### Milestone 42 — limity stref i miękkie Exorcism (`planned`)

- Cel: kontrola pola wymusza zmianę pozycji bez nieczytelnego stosu stref i całkowitego wyłączenia istniejącego roju.
- Zakres: limity Consecration/Exorcism per faza i profil, odświeżenie lub zastąpienie najstarszej strefy, 70% działania istniejących Hellspawnów oraz blokada nowych narodzin i lokalne tłumienie Corruption.
- Poza zakresem: globalny nerf Corruption, zwiększanie limitów pomiotu i zmiana specjalizacji.
- Kryteria akceptacji: aktywne strefy nie przekraczają 2+2/1+1 w The Inquisition ani 3+3/2+2 od 9:00; przekroczenie ma deterministyczny efekt; Hellspawny zachowują 70% ruchu i ataku, a lifetime płynie.
- Walidacja: testy poola per rodzaj, zastępowania, tłumienia i lifetime, scenariusz Hellspawn/Corruption pod Exorcism, `./scripts/verify.sh`, smoke test czytelności.
- Ryzyka i zależności: zależy od Milestone'u 41; miękkie tłumienie może nadmiernie wzmocnić Hellspawn albo Infernal Brood.

### Milestone 43 — czytelny handoff do Gabriela (`planned`)

- Cel: finał sprawdza ukończony build, a nie niesprzątniętą falę z 13:50.
- Zakres: peak waves 12:30/13:10/13:35 o rozmiarach P0, usunięcie 13:50, odroczenie eskorty ponad 60% capu i telegraf 1200 ms przed purge fazy drugiej.
- Poza zakresem: zmiana 3000 HP, obrażeń, repertuaru ataków, promienia purge i warunkowy nerf P1.
- Kryteria akceptacji: harmonogram i rozmiary peaków odpowiadają specyfikacji; Gabriel wchodzi o 14:00; eskorta czeka ponad 60% limitu; Corruption jest czyszczone dopiero po pełnym telegrafie.
- Walidacja: testy dyrektora i bossa, ciągłe scenariusze od 12:00 do końca, `./scripts/verify.sh`, smoke test handoffu i purge.
- Ryzyka i zależności: zależy od Milestone'ów 39–42; mniejsza presja przed bossem może ujawnić HP sponge dopiero w zintegrowanych runach.

### Milestone 44 — podgląd ewolucji Corruption (`planned`)

- Cel: wybór specjalizacji jest świadomym planem progów 20/40/70, nie zgadywaniem na podstawie pierwszego efektu.
- Zakres: skrócony, wieloplatformowy podgląd trzech kolejnych etapów w istniejącym wyborze specjalizacji.
- Poza zakresem: zmiany progów, wartości specjalizacji, nowy wybór, reroll i przebudowa zwykłej oferty.
- Kryteria akceptacji: każda specjalizacja pokazuje zgodne z bieżącą specyfikacją skutki 20/40/70; modal zachowuje obsługę myszy, klawiatury, gamepada i dotyku oraz kolejność powodów pauzy.
- Walidacja: testy prezentacji i payloadu, `./scripts/verify.sh`, smoke test desktop/mobile wszystkich trzech specjalizacji.
- Ryzyka i zależności: tekst nie może przepełnić mobile landscape ani zasłonić różnic między etapami.

### Milestone 45 — diagnoza wyniku i decyzja o kolejnym runie (`planned`)

- Cel: wynik odpowiada, dlaczego run się skończył i co gracz może sprawdzić następnym razem.
- Zakres: główne źródło obrażeń Lewiatana, główny agresor Wrót, obrażenia buildu, max populacji, czas przy capie, ledger Souls, czasy transformacji, deterministyczna wskazówka oraz finalne akcje nowego/replay runu.
- Poza zakresem: generatywne porady, publiczna analityka, historia runów, leaderboard i meta-progresja.
- Kryteria akceptacji: UI prezentuje wszystkie pola PRD i poprawnie obsługuje brak danych; wskazówka wynika z testowanego katalogu; wynik raportuje zero utraconych Souls przez limit po Milestone'u 37.
- Walidacja: testy agregacji, rankingów przyczyn, remisów, copy i prezentacji, `./scripts/verify.sh`, smoke test zwycięstwa i obu porażek.
- Ryzyka i zależności: zależy od Milestone'ów 33, 35 i 37; rozbudowany wynik musi pozostać czytelny na mobile.

### Milestone 46 — zintegrowana techniczna bramka P0 (`planned`)

- Cel: złożyć jeden niezmienny kandydat P0, dostroić wyłącznie wartości startowe na podstawie danych i potwierdzić automatyczne kryteria PRD.
- Zakres: pełna macierz 100 seedów × 6 buildów, oba profile tam, gdzie wpływają na kryterium, funnel automatyczny, czasy progresji i bossa, burst faz, ledger Souls, okna zgonów, balans ścieżek, wydajność i review całego diffu P0.
- Poza zakresem: ręczna akceptacja desktop/mobile, P1/P2, nowe funkcje oraz tuning bez zapisanego dowodu.
- Kryteria akceptacji: AC-01–AC-12 i automatyczna część AC-15–AC-16 PRD 003 przechodzą; czyste ścieżki różnią się o najwyżej 15 pp przy przyjętej próbce; żadne okno 30 s nie skupia ponad 25% zgonów, a 5:45–6:30 mniej niż 20%.
- Walidacja: raport porównawczy baseline/P0, `./scripts/verify.sh`, smoke test desktop/mobile, reprezentatywny pomiar końcówki i niezależne review diffu.
- Ryzyka i zależności: zależy od Milestone'ów 35–45 i rozstrzygniętych TODO specyfikacji; jeżeli kryteria wymagają zmiany strukturalnej, wrócić do właściwego milestone'u zamiast stroić poza zakresem.

### Milestone 47 — ręczna bramka danych desktop P0 (`planned`)

- Cel: potwierdzić na rzeczywistych pełnych runach, że P0 usuwa nieuczciwą ścianę bez utraty wymagającej końcówki.
- Zakres: niezmienny kandydat z Milestone'u 46, co najmniej 30 pełnych runów desktop w uzgodnionych segmentach, porównanie z baseline, funnel, przyczyny zgonów, ścieżki, czas Gabriela i jakościowa czytelność porażki.
- Poza zakresem: tuning pomiędzy runami, fizyczne mobile, P1/P2 i publikacja.
- Kryteria akceptacji: funnel nowych i doświadczonych mieści się w przedziałach PRD; nowi regularnie przekraczają 6:00; różnica ścieżek nie przekracza 15 pp przy przyjętej próbce; mediana Gabriela wynosi 45–80 s; testerzy potrafią wskazać przyczynę porażki.
- Walidacja: kompletna tabela runów i raport porównawczy z seedami, segmentem, buildem, wynikiem oraz zdarzeniami diagnostycznymi; review kompletności danych.
- Ryzyka i zależności: zależy od Milestone'u 46 i `TODO-003-DATA-02`; dostępność odpowiedniej liczby testerów może stać się blokerem ręcznej akceptacji.

### Milestone 48 — fizyczna bramka mobile P0 (`planned`)

- Cel: potwierdzić na fizycznym telefonie grywalność, czytelność i wynik profilu mobile wobec desktopu.
- Zakres: co najmniej 10 pełnych runów na fizycznym telefonie, dotyk, landscape, telegrafy i strefy, aktywny ruch, wydajność końcówki, funnel oraz różnica względem porównywalnego segmentu desktop.
- Poza zakresem: szeroka macierz urządzeń publicznego dema, portrait gameplay, natywny wrapper i tuning między runami.
- Kryteria akceptacji: mobile pozostaje w 10 pp od desktopu dla porównywalnego segmentu, sterowanie umożliwia wymagany ruch, strefy i telegrafy są czytelne, a reprezentatywna końcówka utrzymuje minimum 30 FPS.
- Walidacja: tabela 10 runów z urządzeniem/systemem/przeglądarką, seedem, buildem, wynikiem, FPS i obserwacjami; ręczny smoke wszystkich wejść i niezależne review bramki.
- Ryzyka i zależności: zależy od Milestone'u 46; brak fizycznego urządzenia lub porównywalnej próbki blokuje ukończenie PRD 003, ale nie rozszerza zakresu do pełnej macierzy publicznego QA.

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
