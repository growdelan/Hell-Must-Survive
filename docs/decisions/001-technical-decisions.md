# Decyzje techniczne

Aktualne, wiążące decyzje techniczne projektu. Ich skrócony indeks znajduje się w [`spec.md`](../../spec.md).

- Decyzja: używać TypeScriptu, Phaser 3 i Vite; nie przechodzić na Phaser 4 bez osobnej decyzji.
- Uzasadnienie: stos jest przeglądarkowy, typowany i oparty na stabilnej linii Phaser 3.
- Konsekwencje: gra jest rozwijana jako aplikacja webowa, a zależności muszą zachować zgodność z Phaser 3.
- Dotyczy PRD / milestone'u: Milestone 0.

- Decyzja: używać npm jako jedynego menedżera pakietów i utrzymywać `package-lock.json`.
- Uzasadnienie: jeden deterministyczny workflow upraszcza instalację lokalną i CI.
- Konsekwencje: zależności instaluje się przez `npm install` lub `npm ci`, a komendy projektu przez skrypty npm.
- Dotyczy PRD / milestone'u: Milestone 0.

- Decyzja: podstawowym artefaktem jest statyczny build webowy generowany przez Vite.
- Uzasadnienie: build można uruchamiać w przeglądarce i wdrażać na statycznym hostingu.
- Konsekwencje: ewentualny wrapper desktopowy i integracja Steam wymagają późniejszej, jawnej decyzji technicznej.
- Dotyczy PRD / milestone'u: Milestone 0.

- Decyzja: oddzielić czysty model `RunSession` i definicje danych od obiektów Phaser.
- Uzasadnienie: reguły progresji, ofert, krucjat i zakończenia muszą być deterministyczne oraz testowalne bez renderera.
- Konsekwencje: sceny adaptują model do Phaser, ale nie przechowują równoległej prawdy domenowej.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 1–11.

- Decyzja: używać typowanych modułów TypeScript jako definicji przeciwników, upgrade'ów i faz.
- Uzasadnienie: kompilator ma wykrywać brakujące pola i niezgodne efekty bez wprowadzania runtime schema ani dodatkowej warstwy JSON.
- Konsekwencje: dane balansowe wymagają buildu, ale pozostają łatwe do testowania i refaktoryzacji.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 3–10.

- Decyzja: stosować seedowany generator losowy do wszystkich decyzji wpływających na przebieg runu.
- Uzasadnienie: ten sam seed musi odtwarzać oferty kart i harmonogram losowych spawnów w testach oraz debugowaniu.
- Konsekwencje: bezpośrednie `Math.random` jest niedozwolone w logice rozgrywki.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 3–13.

- Decyzja: od PRD 003 losować produkcyjny root seed i wyprowadzać z niego nazwane strumienie domenowe.
- Uzasadnienie: zwykłe runy potrzebują różnorodności, a replay i walidacja muszą odtwarzać losowe subsystemy bez przypadkowego sprzęgania ich liczbą wywołań.
- Konsekwencje: `Nowy run` tworzy seed z Web Crypto i bezpiecznym fallbackiem, `Powtórz ten seed` zachowuje root seed, a parametr URL pozostaje tylko w DEV.
- Dotyczy PRD / milestone'u: PRD 003; Milestone 33.

- Decyzja: komunikować zależności bezpośrednio na legalnych kartach i nie dodawać kompendium w P0.
- Uzasadnienie: każdy z trzech slotów ma pozostać rzeczywistym wyborem, a ukrywanie niespełnionych kart usuwa martwe oferty bez tworzenia osobnego systemu encyklopedii.
- Konsekwencje: definicja karty ma maszynowy prerekwizyt i etykietę rdzenia/zależności/hybrydy, zablokowane karty nie są renderowane, a pierwszy wybór rdzenia ogłasza właśnie odblokowane karty.
- Dotyczy PRD / milestone'u: PRD 003; Milestone 34.

- Decyzja: używać Phaser Arcade Physics, bez ECS, pathfindingu i zewnętrznego silnika fizyki.
- Uzasadnienie: arena nie zawiera przeszkód, a proste sterowanie do celu wystarcza ośmiu rolom przeciwników.
- Konsekwencje: separacja i unikanie nakładania muszą pozostać lekkie; złożona nawigacja wymagałaby osobnej decyzji.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 1–11.

- Decyzja: od początku normalizować klawiaturę, gamepad i dotyk przez jedną warstwę wejścia.
- Uzasadnienie: mobile landscape jest kryterium MVP, a późniejsze dopinanie dotyku grozi przebudową scen i HUD-u.
- Konsekwencje: każdy milestone z interakcją jest sprawdzany co najmniej na desktopie i w emulacji dotyku.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 1–13.

- Decyzja: przechowywać Corruption jako rzadką siatkę logiczną i renderować zbiorczo przez stałą liczbę warstw `TileSprite` ze wspólną maską; proceduralny `RenderTexture` pozostaje wyłącznie fallbackiem debugowym.
- Uzasadnienie: tysiące trwałych plam jako osobne obiekty pogorszyłyby wydajność i liczbę kolizji.
- Konsekwencje: dokładność granicy skażenia zależy od rozmiaru komórki, a koszt liczby warstw pozostaje stały względem liczby skażonych komórek.
- Dotyczy PRD / milestone'u: PRD 000–002; Milestone 5 i 23–30.

- Decyzja: prowadzić Corruption jako osobną progresję pomocniczą poza `UpgradePath` i standardową pulą kart.
- Uzasadnienie: drugi cel runu ma wzmacniać każdy czysty lub hybrydowy build bez opóźniania `Awakens`, `Ascendant` ani gwarancji hybryd.
- Konsekwencje: wybór przy 5% używa osobnego payloadu i powodu pauzy, progi 20/40/70 są automatyczne, a stan i wynik wymagają dedykowanych snapshotów.
- Dotyczy PRD / milestone'u: PRD 002; Milestone 23–31.

- Decyzja: blokować reakcje łańcuchowe Corruption przez jawne pochodzenie zabójstwa.
- Uzasadnienie: ogień, szczeliny, kolce i Impy mają być źródłem mocy, ale nie mogą generować nieograniczonej kaskady spawnów i aktywnie rosnących plam.
- Konsekwencje: każde zabójstwo nadal daje Souls i zwykłe pokrycie, natomiast wtórne źródło ma zerowy budżet rozrostu i nie uruchamia kolejnego Impa.
- Dotyczy PRD / milestone'u: PRD 002; Milestone 25–27.

- Decyzja: oddzielić modułowe warstwy wizualne Lewiatana od logicznego hitboxu.
- Uzasadnienie: build musi rosnąć wizualnie bez nieprzewidywalnej zmiany kolizji i przejść przez hordę.
- Konsekwencje: ewentualne zmiany hitboxu są jawnym efektem danych, a nie skutkiem skalowania sprite'a.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 4, 6, 7, 11–12.

- Decyzja: używać poolingu i twardych limitów dla często tworzonych obiektów.
- Uzasadnienie: końcówka runu musi pozostać responsywna także w emulowanym środowisku mobilnym.
- Konsekwencje: przekroczenie limitu blokuje nowy spawn, a docelowe wartości zostaną ustalone pomiarem.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 7–13.

- Decyzja: traktować Souls jako zachowywaną wartość ekonomiczną niezależną od liczby encji prezentacji.
- Uzasadnienie: limit poola nie może odbierać graczowi progresji dokładnie wtedy, gdy horda osiąga wysoką gęstość.
- Konsekwencje: Souls używają ledgera i deterministycznej koalescencji; limit może ograniczyć liczbę orbów, ale `lostByObjectLimit` zawsze wynosi zero.
- Dotyczy PRD / milestone'u: PRD 003; Milestone 35.

- Decyzja: utrzymywać osobne profile limitów dla desktopu i mobile oraz jawne mnożniki obrażeń runu.
- Uzasadnienie: reprezentatywna końcówka ma zachować responsywność i apogeum bez ukrytej nietykalności w scenariuszach walidacyjnych.
- Konsekwencje: PRD 001 ustala limity przeciwników/Souls/pomiotu na 96/144/24 desktop i 60/96/18 mobile, dodaje limity pocisków oraz stref, a obrażenia Lewiatana i Wrót mnoży odpowiednio przez 0,16 i 0,22.
- Dotyczy PRD / milestone'u: PRD 000–001; Milestone 13–14 i 17–18.

- Decyzja: zapisywać strojenie PRD 001 w niemutowalnych profilach danych i walidować je seedowanymi śladami oraz scenariuszami.
- Uzasadnienie: gęstość, skład, progresja i presja muszą być mierzalne bez rozrzucania nowych wartości pomiędzy logiką sceny.
- Konsekwencje: `RunScene` adaptuje profile do Phaser, a harmonogram, zasięgi, efekty zdolności i metryki progresji mają czyste resolvery oraz testy; zmiana wartości kontraktowych wymaga aktualizacji szczegółowej specyfikacji.
- Dotyczy PRD / milestone'u: PRD 001; Milestone 15–21.

- Decyzja: używać proceduralnego WebAudio do sygnałów pierwszego MVP.
- Uzasadnienie: Souls, level-up, transformacje, Wrota, fazy, oblężenie, boss i wynik wymagają czytelnego feedbacku bez rozpoczynania finalnej produkcji audio.
- Konsekwencje: audio wymaga gestu użytkownika; finalna muzyka i produkcja dźwięku pozostają poza zakresem.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 13.

- Decyzja: dodać Vitest jako jedyny framework testowy i nie dodawać Playwrighta w MVP.
- Uzasadnienie: czyste modele potrzebują szybkich testów regresji, natomiast zachowanie scen może być sprawdzane kontrolowanym smoke testem Codexa w przeglądarce.
- Konsekwencje: `./scripts/verify.sh` po Milestone 1 uruchamia testy, typecheck i build; E2E w repo pozostaje poza zakresem.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 1–13.

- Decyzja: tworzyć oprawę w dwóch etapach.
- Uzasadnienie: proceduralne placeholdery umożliwiają szybką iterację mechanik, a rasterowy art pass pozwala później rzetelnie ocenić fizyczną mutację.
- Konsekwencje: Milestone 12 używa skillu `imagegen`, zapisuje assety w `public/assets` i nie usuwa debugowego fallbacku.
- Dotyczy PRD / milestone'u: PRD 000; Milestone 1–12.

- Decyzja historyczna dla PRD 000–005: nie dodawać backendu, telemetrii, trwałego zapisu danych runów ani usług zewnętrznych.
- Uzasadnienie: ekran wyniku potrzebuje wyłącznie lokalnego podsumowania bieżącego runu, a użytkownik wyłączył mechanizmy pomiarowe PRD 005 z planowanego przyrostu.
- Konsekwencje: do końca PRD 005 projekt nie zawiera eventów analitycznych, IndexedDB, eksportu runów, continuous-run harnessu ani transmisji sieciowej; od PRD 006 decyzję zastępuje wyłącznie w lokalnym środowisku deweloperskim poniższy kontrakt telemetrii, nadal bez zewnętrznego backendu i bez zapisu produkcyjnych runów.
- Dotyczy PRD / milestone'u: PRD 000, 003–005; Milestone 1–13, 33–43 i 58–79.

- Decyzja: wdrażać PRD 005 jako serię małych zmian runtime i danych, bez nowych testów opisanych w analizie oraz bez ręcznej bramki balansowej.
- Uzasadnienie: zakres użytkownika obejmuje konkretne korekty zachowania i parametrów, ale jawnie wyłącza test plan, telemetrykę i ręczne bramki z dokumentu źródłowego.
- Konsekwencje: każdy milestone nadal musi przejść istniejące `./scripts/verify.sh` i review diffu, lecz roadmapa nie zawiera trace, macierzy seedów, agentów, eksportu ani playtestu jako kryterium ukończenia; zdolność do potwierdzenia jakości balansu pozostaje ograniczona.
- Dotyczy PRD / milestone'u: PRD 005; Milestone 61–79.

- Decyzja: prowadzić Gate Fortifications jako osobny autorytatywny stan runu z katalogiem dziewięciu typowanych definicji, poza `UpgradePath` i standardową ofertą Souls.
- Uzasadnienie: progresja Wrót ma własne momenty wyboru, rangi i capstone, lecz nie może opóźniać transformacji Lewiatana ani zmieniać Corruption w czwarty build.
- Konsekwencje: `RunSession` udostępnia snapshot i wynik fortyfikacji, sceny tylko adaptują runtime i prezentację, a wszystkie wartości rang pochodzą z jednej tabeli.
- Dotyczy PRD / milestone'u: PRD 004; Milestone 44–60.

- Decyzja: rozdzielić zmianę fazy krucjaty na przygotowanie i zatwierdzenie oraz obsłużyć Gate Draft przez jawny powód pauzy i kolejkę modali.
- Uzasadnienie: obecny dyrektor może zwrócić announcement i opening wave w tej samej aktualizacji, podczas gdy nagroda PRD 004 musi być rozstrzygnięta wcześniej i bez przesuwania aktywnego czasu.
- Konsekwencje: granice 3/6/9/12 minut tworzą oczekujące przejście; kolejność to Gate Draft, Corruption, transformacje, Soul level-up i pozostałe powiadomienia, a dokładnie jedna opening wave jest uwalniana dopiero po całkowitym opróżnieniu kolejki.
- Dotyczy PRD / milestone'u: PRD 004; Milestone 46.

- Decyzja: dodać domenę RNG `gate` i nie używać strumienia zwykłych ofert do Gate Draft.
- Uzasadnienie: replay ma odtwarzać oferty Bramy, a dodatkowe losowanie jednego systemu nie może przesuwać sekwencji innego.
- Konsekwencje: izolację strumieni i cztery oferty sprawdzają testy deterministyczne; nowy run i replay nadal używają tego samego root seeda.
- Dotyczy PRD / milestone'u: PRD 004; Milestone 45.

- Decyzja: łagodzić pierwsze sześć minut głównie przez mniejsze opening waves, regularne grupy i dłuższe interwały, zachowując rampę napastników Wrót jako bezpiecznik.
- Uzasadnienie: sama rampa nie ograniczyła liczby mobów na ekranie; nagrany run zakończył się zniszczeniem Wrót w `2:20` mimo aktywnej obrony, poziomu 7 i 224 zabójstw.
- Konsekwencje: średnie tempo rośnie od około `0,65/0,37` wroga/s w First Crusade przez `0,81/0,71` w Consecrated Host do niezmienionego Inquisition na desktop/mobile; role, prędkość, statystyki, Souls i upgrade'y pozostają bez zmian.
- Dotyczy PRD / milestone'u: follow-up balansu po PRD 005; Milestone 80.

- Decyzja: zapisywać każdy interaktywny lokalny playtest jako wersjonowany `BalanceRunTraceV1` przez same-origin plugin serwera deweloperskiego Vite, bez collectora w statycznym buildzie produkcyjnym.
- Uzasadnienie: przeglądarka nie może automatycznie zapisywać przewidywalnych artefaktów w workspace, a lokalny plugin Vite pozwala zachować pełną automatyzację bez chmury, konta i ręcznego eksportu.
- Konsekwencje: recorder jest fail-open i oddzielony od `RunSession`; kolektor zapisuje `metadata.json`, append-only `events.jsonl` i `summary.json` w ignorowanym `.playtest/balance-runs/`, nie przyjmuje ścieżek klienta i nie usuwa runów automatycznie. Syntetyczny `ProgressionTrace` pozostaje osobnym kontraktem testowym.
- Dotyczy PRD / milestone'u: PRD 006; Milestone 81–85.

- Decyzja: utrzymywać kontrakty, recorder i analyzer telemetrii w TypeScript oraz uruchamiać lokalne narzędzia Node przez dev dependency `tsx` z bezpośrednio zadeklarowanym `@types/node`, bez biblioteki runtime schema.
- Uzasadnienie: wspierany Node 20.19 nie uruchamia przenośnie plików TypeScript bez loadera, a nietypowany skrypt JavaScript duplikowałby wersjonowany schemat i agregację używaną przez grę oraz testy.
- Konsekwencje: osobny `tsconfig` narzędzi wchodzi do repozytoryjnego typechecku; `tsx` i typy Node nie trafiają do produkcyjnego bundla, a walidacja formatu używa jawnych guardów chronionych testami.
- Dotyczy PRD / milestone'u: PRD 006; Milestone 81 i 84–85.

- Decyzja: hostować statyczny build gry w Cloudflare Pages z produkcją śledzącą branch `main`, bez własnej domeny i bez Cloudflare Access w pierwszym publicznym wdrożeniu.
- Uzasadnienie: Vite generuje samowystarczalny katalog `dist/`, a Pages zapewnia bezpłatny hosting i natywny CI/CD z prywatnego repozytorium GitHub bez dodawania backendu.
- Konsekwencje: `npm run build` publikuje `dist/` pod `hell-must-survive.pages.dev`; automatyczne preview innych branchy pozostaje wyłączone, produkcyjna telemetria nadal jest nieaktywna, a każdy znający adres może obecnie uruchomić grę.
- Dotyczy PRD / milestone'u: operacyjne wdrożenie wydania `v0.8.0` po Milestone 111.
