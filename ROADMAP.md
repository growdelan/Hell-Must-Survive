# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

M122–M134 tworzą wydanie `v0.9.0` — [PR #14](https://github.com/growdelan/Hell-Must-Survive/pull/14).

Źródłem wymagań jest [PRD 010 — Meta-progresja Lewiatana i fundament wielu Kręgów](prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md), a kontrakt techniczny opisuje [specyfikacja PRD 010](docs/spec/prd-010-meta-progression.md). Plan nie dodaje jeszcze Drugiego Kręgu ani nowego demona. Najpierw buduje kompletną, poziomą progresję Lewiatana i trwały fundament danych, na którym przyszła zawartość nie będzie wymagała przebudowy profilu gracza.

Kolejność wykonania: M122 → M123 → M124–M126 → M127 → M128 → M129 → M130. M124–M126 są osobnymi przyrostami mechanik i po M123 mogą być realizowane w dowolnej kolejności, ale M127 wymaga ich wszystkich.

### M122 — Trwały profil meta i niezmienna konfiguracja runu

- **Status:** `done`.
- **Cel:** wprowadzić wersjonowany profil meta oraz jeden jawny, niezmienny zestaw ustawień opisujący meta-warunki runu, bez zmiany zachowania bazowej rozgrywki.
- **Kryteria akceptacji:**
  - istnieje `MetaProfileV1` z walidacją, wartościami domyślnymi, wersją schematu i bezpiecznym odczytem niepełnych lub uszkodzonych danych;
  - profil jest zapisywany w jednym kluczu przez adapter trwałego magazynu, a błąd odczytu lub zapisu nie blokuje uruchomienia gry;
  - domena meta nie odczytuje bezpośrednio `localStorage`, a reset usuwa wyłącznie profil meta i nie narusza ustawień audio;
  - stabilne identyfikatory demona, Kręgu, areny, wariantów i Paktów nie zależą od etykiet interfejsu;
  - każdy formalny run otrzymuje osobny `settlementId`, `RunMetaConfig` i rewizje reguł, bez zmiany istniejącego numerycznego `RunSession.runId`;
  - domyślna konfiguracja zachowuje dokładnie obecny Awakens, statystyki gracza, Gabriela, RNG, spawny, karty i ekonomię runu;
  - replay kopiuje pełną konfigurację poprzedniego runu, ale dostaje nowy `settlementId`;
  - wcześniejsze zwycięstwa z wersji bez profilu nie są zgadywane ani automatycznie migrowane.
- **Zakres:** czysta domena `src/meta/`, kodek i adapter magazynu, kontroler profilu należący do aplikacji, kontrakt `RunMetaConfig`, identyfikacja rozliczenia i przygotowanie danych wyniku.
- **Poza zakresem:** naliczanie Żaru, zakupy, ekran Kuźni, mechaniki wariantów, Pakty, kosmetyka i wybór Kręgu.
- **Walidacja:** testy kodeka, migracji, ograniczania błędnych wartości, błędów magazynu, resetu i replay; porównanie bazowego runu na ustalonych seedach; `./scripts/verify.sh`.
- **Ryzyka i zależności:** zbyt szeroka abstrakcja pod przyszłą zawartość; ograniczenia lub czyszczenie `localStorage`; brak wiarygodnego sygnału historycznych zwycięstw. Milestone nie ma zależności od innych pozycji PRD 010.

### M123 — Żar i idempotentne rozliczenie wyniku

- **Status:** `done`.
- **Cel:** rozliczać każdy ukończony formalny run dokładnie raz i uczynić Żar czytelną walutą stałych odblokowań, bez nagradzania restartów ani nieukończonych prób.
- **Kryteria akceptacji:**
  - porażka przyznaje bazowy Żar według czasu: przed `0:30` — 0, od `0:30` — 1 za każde pełne 30 sekund, maksymalnie 5 do `2:59`, następnie progi `3:00/6:00/9:00/12:00/Gabriel` — `30/60/100/150/180`, a zwycięstwo — 280;
  - jednorazowe bonusy profilu wynoszą: pierwszy formalny wynik +50, pierwszy Awakens każdej ścieżki +50, pierwszy Ascendant każdej ścieżki +80 i pierwsze zwycięstwo +100;
  - mnożnik wyniku to +8% za każdy Pakt skuteczny dla nagrody, maksymalnie +72%, z jednoznacznym zaokrągleniem opisanym w implementacji;
  - Pakt Unbroken Champion liczy się do bonusu tylko wtedy, gdy run dotarł do Gabriela;
  - przed 30. sekundą można otrzymać bonus pierwszego formalnego wyniku, ale nie bazową nagrodę za czas;
  - wynik formalny zawiera dane potrzebne do audytu: wybraną konfigurację, aktywowane ścieżki, osiągnięcie Ascendant, dotarcie do Gabriela, Krąg, arenę i rewizje balansu;
  - powtórne przetworzenie tego samego `settlementId`, ponowne wejście na ekran wyniku i odświeżenie strony nie wypłacają nagrody ponownie;
  - wyjście, restart przed wynikiem i run deweloperski nie wypłacają Żaru;
  - pierwsze zwycięstwo zapisuje trwałe prawo do przyszłego Drugiego Kręgu, ale nie pokazuje pustego wyboru zawartości;
  - ekran wyniku pokazuje bazę, bonus Paktów, bonusy jednorazowe, sumę i aktualne saldo.
- **Zakres:** czysta funkcja rozliczenia, trwały rejestr ostatnich rozliczeń, rekordy profilu, paragon wyniku i prezentacja nagrody.
- **Poza zakresem:** wydawanie Żaru, Kuźnia, warianty Awakens, mechaniczne działanie Paktów i nowy Krąg.
- **Walidacja:** test każdej granicy czasowej i bonusu, duplikatu, reloadu, błędu zapisu, runu nieformalnego i identycznych seedów z różnymi rozliczeniami; smoke ekranu wyniku; `./scripts/verify.sh`.
- **Ryzyka i zależności:** podwójna wypłata przy przejściach scen, zachęta do farmienia krótkich porażek i błędne zaokrąglenie. Zależność: M122.

### M124 — Warianty Awakens ścieżki Gluttony

- **Status:** `done`.
- **Cel:** dostarczyć dwa poziome warianty pierwszego Awakens Gluttony, które zmieniają sposób odzyskania kontroli, ale nie zwiększają bezpośrednio obrażeń ani Souls.
- **Kryteria akceptacji:**
  - bazowy `Infernal Rebirth` nadal leczy 12% maksymalnego HP, daje 900 ms ochrony i odpycha wrogów z siłą 200, z oporem 80 dla zwykłych i 20 dla elit;
  - `Second Heart` po pierwszym Awakens Gluttony leczy 24% HP i daje 250 ms ochrony, bez odpychania;
  - `Feeding Frenzy` leczy 5%, daje 450 ms ochrony i sprawia, że dwa pierwsze udane Devour w ciągu 8 sekund skracają swój cooldown o 40%, bez odpychania;
  - efekt dotyczy wyłącznie pierwszego Awakens właściwej ścieżki i nie uruchamia się ponownie przy późniejszych transformacjach;
  - okno, licznik i modyfikator czyszczą się poprawnie po wygaśnięciu, śmierci, restarcie i replay;
  - wariant jest wybierany wyłącznie z `RunMetaConfig`, nie trafia do losowej puli kart i nie przyznaje bezpośrednio Souls;
  - domyślna konfiguracja na tych samych seedach zachowuje bazowe zachowanie.
- **Zakres:** mechaniki obu wariantów Gluttony, konfiguracja, telemetria lokalna i testowalne czasy efektów.
- **Poza zakresem:** zakup i wybór w finalnym UI, warianty Abyss/Hellspawn, zmiany Devour niezwiązane z wariantem i strojenie ceny.
- **Walidacja:** test pierwszego i kolejnych Awakens, dwóch udanych Devour, nieudanej próby, końca 8 sekund, pauzy, restartu i replay; smoke na kontrolowanych seedach; `./scripts/verify.sh`.
- **Ryzyka i zależności:** skracanie Devour może przyspieszyć zdobycie Souls i Ascendant; wyścig między końcem okna a trafieniem. Zależności: M122–M123.

### M125 — Warianty Awakens ścieżki Abyss

- **Status:** `done`.
- **Cel:** dostarczyć dwa warianty Abyss oparte na chwilowym bezpieczeństwie albo repozycjonowaniu pola walki.
- **Kryteria akceptacji:**
  - `Void Shelter` nie leczy i nie odpycha, ale daje 1800 ms ochrony po pierwszym Awakens Abyss;
  - `Event Horizon` leczy 5%, daje 600 ms ochrony i jednokrotnie przyciąga cele w promieniu 240 z siłą 90 dla zwykłych i 25 dla elit;
  - bossowie mają siłę przyciągnięcia 0 i nie zmieniają pozycji;
  - repozycjonowanie respektuje granice świata, kolizje i istniejące reguły bezpieczeństwa przy Wrotach;
  - efekt dotyczy tylko pierwszego Awakens Abyss, a domyślny wariant zachowuje aktualny kontrakt;
  - konfiguracja nie zmienia spawnów, Souls, RNG, faz ani telegraphów.
- **Zakres:** mechaniki `Void Shelter` i `Event Horizon`, klasyfikacja celów, bezpieczne repozycjonowanie oraz telemetria lokalna.
- **Poza zakresem:** zakup i finalny wybór w UI, nowe VFX wymagające osobnego asset pipeline, warianty innych ścieżek.
- **Walidacja:** test ochrony, regular/elite/boss, celów przy granicy świata i Wrotach, pustego obszaru, pauzy, restartu i replay; smoke hybrydowego stanu walki; `./scripts/verify.sh`.
- **Ryzyka i zależności:** przyciągnięcie może nieumyślnie zwiększyć zagrożenie albo zakleszczyć wroga; różnice między fizyką i ręcznym ruchem. Zależności: M122–M123.

### M126 — Warianty Awakens ścieżki Hellspawn

- **Status:** `done`.
- **Cel:** dostarczyć dwa warianty Hellspawn wykorzystujące istniejącą pulę potomstwa bez niekontrolowanego spawnu ani rekursji.
- **Kryteria akceptacji:**
  - `Brood Bloom` leczy 5%, daje 500 ms ochrony i próbuje utworzyć do 3 larw z poszanowaniem limitu puli, suppressora i źródła spawnu;
  - larwy wariantu nie mogą wywołać kolejnego `Brood Bloom` ani ominąć istniejących ograniczeń wydajności;
  - `Molting Brood` nie leczy i nie tworzy jednostek, daje 500 ms ochrony, wybiera maksymalnie 4 najstarsze aktywne jednostki potomstwa inne niż imp z Corruption, odświeża im życie i na 8 sekund mnoży ruch oraz atak przez 1,25;
  - boost `Molting Brood` nie kumuluje się, a stan znika przy zwrocie do puli, restarcie i replay;
  - brak aktywnego potomstwa i pełna pula są bezpiecznymi, poprawnymi rezultatami;
  - wariant działa wyłącznie przy pierwszym Awakens Hellspawn, a bazowy wariant pozostaje niezmieniony.
- **Zakres:** mechaniki `Brood Bloom` i `Molting Brood`, pochodzenie jednostek, obsługa puli i czasowych mnożników.
- **Poza zakresem:** zwiększanie globalnych limitów, zakup i finalny wybór w UI, przeprojektowanie całego systemu summonów.
- **Walidacja:** test wolnych i pełnych slotów, suppressora, braku potomstwa, kolejności wieku, wykluczenia impa, braku rekursji, niekumulowania, pauzy, restartu i replay; smoke obciążeniowy; `./scripts/verify.sh`.
- **Ryzyka i zależności:** wyciek stanu w obiektach z puli, rekursja oraz skok kosztu CPU przy transformacji. Zależności: M122–M123.

### M127 — Kuźnia i przygotowanie runu

- **Status:** `done`.
- **Cel:** udostępnić po pierwszym formalnym wyniku spójne miejsce do oglądania, kupowania i wybierania wariantów Awakens przed kolejnym runem.
- **Kryteria akceptacji:**
  - dedykowana, DOM-owa `MetaScene` jest dostępna ze startu i wyniku po odblokowaniu Kuźni, a pierwszy run można rozpocząć bez dodatkowego obowiązkowego ekranu;
  - wszystkie sześć wariantów pokazuje ścieżkę, mechanikę, warunek osiągnięcia, cenę, stan zakupu i stan wyposażenia;
  - wariant poziomu I kosztuje 180 Żaru i wymaga pierwszego Awakens ścieżki, a poziomu II kosztuje 500 i wymaga pierwszego Ascendant ścieżki;
  - zakup jest atomowy, nie może stworzyć ujemnego salda ani podwójnie obciążyć profilu i nie wyposaża wariantu automatycznie;
  - gracz wybiera maksymalnie jeden wariant na ścieżkę, może zawsze wrócić do darmowego `Infernal Rebirth`, a wybór nie zmienia losowej puli kart;
  - przed startem widać Lewiatana, Hell Gate, aktywne warianty i przyszłe miejsce konfiguracji Paktów;
  - replay zachowuje konfigurację zakończonego runu także wtedy, gdy profil został później zmieniony;
  - reset profilu wymaga wyraźnego potwierdzenia, przywraca brak zakupów i postępu, nie usuwa audio i pozostawia grę uruchamialną;
  - obsługa działa myszą, klawiaturą, dotykiem i gamepadem w desktopie oraz układzie mobile portrait/landscape.
- **Zakres:** `MetaScene`, nawigacja Start/Result/Meta, zakupy, loadout, reset, opisy i stany dostępności.
- **Poza zakresem:** mechaniczne Pakty, kosmetyczne nagrody mistrzostwa, realny wybór Drugiego Kręgu i nowe warianty.
- **Walidacja:** testy zakupu, salda, loadoutu, replay i resetu; smoke całej nawigacji oraz wejść desktop/mobile/gamepad; sprawdzenie błędu magazynu i bazowego pierwszego runu; `./scripts/verify.sh`.
- **Ryzyka i zależności:** złożoność kolejnego DOM overlay, podwójne akcje wielu urządzeń wejścia i nieczytelność na małym ekranie. Zależności: M122–M126.

### M128 — Pakty i Condemnation

- **Status:** `done`.
- **Cel:** dodać po pierwszym zwycięstwie dobrowolną, łączalną trudność, która zwiększa nagrodę, ale nie daje trwałej przewagi bojowej.
- **Kryteria akceptacji:**
  - pierwsze zwycięstwo odblokowuje rangę I wszystkich trzech Paktów; zwycięstwo z daną rangą odblokowuje rangę II, a zwycięstwo z rangą II — rangę III tego Paktu;
  - `Broken Bastion` zmniejsza startowe i maksymalne HP Wrót o 10/20/30%, nie zmienia procentowych wzorów, ale proporcjonalnie zmniejsza wartości bezwzględne leczenia i ward;
  - `Blood Price` zwiększa obrażenia otrzymywane przez Lewiatana od wrogów i Gabriela o 10/20/30%;
  - `Unbroken Champion` zwiększa HP Gabriela o 15/30/45% i jego obrażenia o 8/16/24%;
  - `Blood Price` i `Unbroken Champion` sumują modyfikator obrażeń Gabriela addytywnie, do +54% przy obu rangach III;
  - Pakty można łączyć, a Condemnation jest sumą aktywnych rang w zakresie 0–9;
  - każdy Pakt skuteczny dla nagrody daje +8% Żaru; Unbroken Champion jest skuteczny dopiero po dotarciu do Gabriela;
  - interfejs przed runem pokazuje skutki, rangi, Condemnation i szacowany mnożnik bez sugerowania korzyści bojowej;
  - wynik i replay zachowują dokładny zestaw Paktów oraz rewizję reguł;
  - Condemnation 0 jest funkcjonalnie identyczne z bazową grą, a Pakty nie zmieniają spawnów, Souls, RNG, faz ani telegraphów.
- **Zakres:** logika trzech Paktów, łańcuch odblokowań, modyfikatory statystyk, konfiguracja UI, wynik i lokalna telemetria.
- **Poza zakresem:** nowe zachowania bossa, dodatkowe Pakty, rankingi online, permanentne statystyki gracza i strojenie poza progami PRD.
- **Walidacja:** test każdej rangi i kombinacji, addytywnego +54%, wszystkich źródeł obrażeń, HP Wrót, odblokowań po zwycięstwie i skutecznej nagrody; porównanie Condemnation 0; smoke wyników i replay; `./scripts/verify.sh`.
- **Ryzyka i zależności:** przypadkowe mnożenie zamiast dodawania, bonus za nieskuteczny Pakt i niemonotoniczna trudność. Zależność: M127.

### M129 — Mistrzostwo, kosmetyka i gotowość wielu Kręgów

- **Status:** `done`.
- **Cel:** domknąć poziomą motywację profilu oraz wprowadzić minimalny rejestr zawartości, dzięki któremu kolejny demon i Krąg będą rozszerzeniem, nie migracją całego systemu.
- **Kryteria akceptacji:**
  - profil śledzi rekord Kręgu i Lewiatana, aktywacje Awakens/Ascendant poszczególnych ścieżek oraz najwyższe ukończone Condemnation;
  - pierwsze Ascendant ścieżki odblokowuje lekką aurę profilową tej ścieżki, a zwycięstwa na Condemnation 3/6/9 odblokowują czytelne odznaki;
  - kosmetyka nie zmienia hitboxów, czytelności zagrożeń, statystyk ani ekonomii;
  - stabilny rejestr opisuje demonów, Kręgi, areny i ich dostępność, oddzielając globalny Żar i Pakty od wariantów, mistrzostwa oraz rekordów właściwych demonowi;
  - prawo Drugiego Kręgu po pierwszym zwycięstwie jest zachowane i testowalne, ale przy braku realnej drugiej pary Krąg–arena interfejs nie pokazuje pustego selektora;
  - fixture deweloperski z drugą parą potwierdza, że profil potrafi ją udostępnić i przekazać stabilne identyfikatory do konfiguracji runu;
  - reset czyści mistrzostwo, kosmetykę i prawa dostępu zgodnie z kontraktem profilu.
- **Zakres:** rekordy, aury i odznaki, rejestr zawartości, granice globalne/per-demon oraz ukryta gotowość wyboru przyszłego Kręgu.
- **Poza zakresem:** produkcyjny Drugi Krąg, nowa arena, nowy demon, nowe buildy, backend i synchronizacja chmurowa.
- **Walidacja:** test odblokowań i resetu, utrwalenia rekordów, profilu z jedną i dwiema parami zawartości; smoke czytelności WebGL/Canvas i różnych viewportów; `./scripts/verify.sh`.
- **Ryzyka i zależności:** mylące placeholdery przyszłej zawartości, zbyt słaba czytelność kosmetyki i nadmiernie ogólny rejestr. Zależność: M128.

### M130 — Kwalifikacja ekonomii i balansu PRD 010

- **Status:** `done`.
- **Cel:** potwierdzić na kontrolowanych danych i smoke testach, że meta-progresja tworzy regrywalność bez skrócenia pierwszego runu, pionowego power creep i dominującej strategii.
- **Kryteria akceptacji:**
  - w kontrolowanej kohorcie co najmniej 80% profili zdobywa pierwszy wariant po 2–3 formalnych runach;
  - co najmniej 80% profili zdolnych do regularnego dojścia do Gabriela może odblokować funkcjonalną pulę sześciu wariantów w ciągu maksymalnie około 6 godzin, a rangi III Paktów mieszczą się dla kompetentnych testerów w docelowych 4–6 godzinach;
  - optymalna farma porażek przed 3. minutą nie przekracza 20% Żaru na minutę uczciwego progresu gracza o porównywalnej skuteczności;
  - żaden wariant przy porównaniu sparowanych seedów i tej samej ścieżki nie przesuwa win rate o więcej niż 15 punktów procentowych ani mediany czasu do Ascendant o więcej niż 60 sekund względem bazowego wyboru;
  - wzrost Condemnation jest monotonicznie trudniejszy w reprezentatywnej macierzy buildów, a premie wynikają wyłącznie z ryzyka;
  - pierwszy run, domyślne warianty i Condemnation 0 przechodzą regresję bazowych seedów bez różnic w RNG, spawnach, kartach i ekonomii runu;
  - ewentualne korekty ograniczają się do wartości ekonomii i parametrów PRD, są zapisane w specyfikacji oraz chronione adekwatnymi testami;
  - pełna walidacja, smoke desktop/mobile/WebGL/Canvas, profil wydajności transformacji i niezależne review nie pozostawiają problemów blokujących wydanie.
- **Zakres:** macierz pomiarów, fixture/symulacja profili, sparowane runy, strojenie wartości startowych PRD, pełna regresja i review.
- **Poza zakresem:** nowa zawartość, szeroki refaktor, publiczne wydanie, commit lub push oraz dostrajanie pod hipotetyczny drugi demon.
- **Walidacja:** `./scripts/verify.sh`, kontrolowana macierz seedów i buildów, smoke wszystkich wejść i viewportów, pomiar wydajności, audyt ekonomii oraz niezależne review diffu M122–M130.
- **Ryzyka i zależności:** mała próba może dawać fałszywą pewność, symulacja nie zastąpi prawdziwych graczy, a fizyczne urządzenia mogą nadal wymagać osobnej kwalifikacji przed publicznym demem. Zależności: M122–M129.

### M131 — Oprawa i ergonomia Kuźni

- **Status:** `done`.
- **Cel:** dopasować Kuźnię do oprawy menu i kart gry na podstawie uwag użytkownika z 2026-09-05.
- **Zakres:** istniejące ilustracje, portret Lewiatana, podsumowanie loadoutu i Potępienia, działy Przebudzenia/Pakty/Mistrzostwo, wybór jednej ścieżki i trzy karty wariantów; po odbiorze pełny portret w okręgu, opis i podgląd aury oraz osobny panel resetu.
- **Kryteria akceptacji:** czytelny desktop i mobile bez poziomego przewijania; zachowane zakupy, wyposażenie, Pakty, aury, reset z potwierdzeniem, start/powrót oraz klawiatura/gamepad; fokus i wybrany dział pozostają po akcji.
- **Walidacja:** `./scripts/verify.sh`, smoke wizualny desktop/mobile oraz nawigacja i reprezentatywne akcje profilu PASS; niezależne review M131–M132 przed publikacją `APPROVED` (1 runda, bez poprawek).
- **Poza zakresem:** ekonomia, mechaniki runu, nowe zależności, commit i push.

### M132 — Niższe wypłaty Żaru i dłuższy grind

- **Status:** `done`.
- **Cel:** decyzja użytkownika 2026-09-05 — baza 0/5/10/20 za porażkę i 100 za zwycięstwo, z premią za Pakty.
- **Zakres:** settlement, bonusy 5/10/15/20, testy regresyjne, aktualny kontrakt oraz oddzielenie historycznych celów kohorty M130 od kontroli nowych wypłat.
- **Kryteria:** granice 3:00/7:00, priorytet Gabriela/zwycięstwa, idempotencja i brak ponownego bonusu; ceny i zapisane salda pozostają bez zmian; bez bonusów wariant 180/500 kosztuje 2/5 zwycięstw albo 9/25 porażek przy Gabrielu.
- **Walidacja:** `./scripts/verify.sh`, `npm run meta:qualify` PASS; niezależne review M131–M132 `APPROVED`; rzeczywiste tempo odblokowań do ponownego playtestu, dawne cele M130 (2–3 runy / 6 h) nie są już bramką ekonomii.

### M133 — Trwałe i atrakcyjne ulepszenia Awakens

- **Status:** `done`.
- **Cel:** zaakceptowana propozycja użytkownika 2026-09-05 — sześć trwałych wzmocnień, uzasadniających ceny 180/500 po M132.
- **Zakres:** HP/redukcja obrażeń, Devour, dodatkowe macki, lifetime i gwarantowany rój, katalog/UI, zachowanie zapisanych zakupów i jawne ograniczenia kwalifikacji.
- **Kryteria:** bonus od pierwszego Awakens do końca runu także po Ascendant; bazowe recovery zachowane; jeden wariant bez kumulacji; trzy miejsca ponad pełną pulą; odtwarzanie co 6 s; reset/replay bez przenoszenia bonusu; ceny i Żar bez zmian.
- **Walidacja:** `./scripts/verify.sh` PASS (99 plików / 721 testów, oba typechecki, build); `npm run meta:qualify` PASS z `variantBalanceQualified: false`; Kuźnia desktop/mobile i Canvas, start do gry oraz konsola PASS; po osobistym review poprawiono rejestrację leczenia i naturalny cykl życia roju; regresje PASS. Końcowe osobiste review: brak problemów blokujących. Rzeczywista siła wymaga playtestów.

### M134 — Korony Zdobywcy zamiast aur profilowych

- **Status:** `done`.
- **Cel:** wizualna nagroda mistrzostwa zmienia sylwetkę Lewiatana zamiast dodawać obręcz.
- **Zakres:** rogata Korona Zdobywcy w trzech odmianach, mocowanie do klatek postaci, animowany podgląd i porównanie w Kuźni; zachowane identyfikatory odblokowań i konfiguracja replayu.
- **Kryteria:** brak profilowej poświaty; korona podąża za ruchem, trafieniem i zasłanianiem przez Wrota, nie zasłania paszczy; widoczna z przemianami buildu; obecne nagrody zachowane; podgląd dostępny także przed odblokowaniem; brak wpływu na mechanikę.
- **Walidacja:** `./scripts/verify.sh` PASS (721 testów, oba typechecki, build). Smoke: wyposażenie/podgląd/porównanie/zdejmowanie/blokady, 1280×720, 390×844, 320×740 i 844×390 bez overflow; osiem klatek, zasłanianie przez Wrota, trzy buildy Ascendant, WebGL/Canvas PASS. Niezależne review `sol_reviewer`: `APPROVED` w drugiej rundzie po poprawkach kolorów Canvas, wielkości rastra, odświeżania podglądu i podpisu porównania. Ponowne verify i smoke Ametyst/Żar Canvas, Ametyst WebGL, 3 FPS podglądu i ograniczenia ruchu PASS. Commit/push autoryzowany przez użytkownika.

## Ostatnio ukończone przyrosty

- M121 (`done`) — animacje Wrót, Corruption i ataków Gabriela; wydane w `v0.8.5` po merge PR #13 (`db6a136`).
- M120 (`done`) — klatkowa animacja Infernal Spines; wydane w `v0.8.4`.
- M119 (`done`) — przejście Lewiatana za górną częścią Wrót; wydane w `v0.8.4`.
- Poprawka startu muzyki (`done`) — odtwarzanie dopiero po zaakceptowanym `START`; wydane w `v0.8.4`.
- Szczegóły, kryteria i walidacja: [archiwum v0.8.4–v0.8.5](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
- [PRD 009 — Milestone 110–111](docs/archive/roadmap/prd-009-milestones-110-111.md)
- [M112–M117 — poprawki playtestów, Gate Draft i animowana fosa (`v0.8.1–v0.8.2`)](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md)
- [M118 — zakładki informacyjne na ekranie startowym (`v0.8.3`)](docs/archive/roadmap/v0.8.3-milestone-118.md)
- [M119–M121 — przejście za Wrotami i animacje (`v0.8.4–v0.8.5`)](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md)
