# Specyfikacja techniczna

## Cel

- Problem: zweryfikować, czy automatyczna walka, obrona Wrót Piekła, wybór upgrade'ów, fizyczna transformacja Lewiatana i widoczne przejmowanie areny tworzą satysfakcjonującą, powtarzalną pętlę survivors-like; po `v0.5.0` błędne klasy celów i nieograniczone sprzężenia Devour pozwalają wybranym buildom jednocześnie dominować obrażenia, sustain i wzrost HP.
- Użytkownicy: gracze lubiący krótkie runy, eskalację mocy, eksperymentowanie z buildami, groteskową tematykę oraz grę w przeglądarce na desktopie lub telefonie.
- Oczekiwany rezultat: wymagający wewnętrzny build jednego kompletnego, około 15-minutowego runu, w którym trzy czyste ścieżki i trzy hybrydy zachowują odrębne koszty, żaden pojedynczy proc nie uruchamia nieograniczonej pętli mocy, końcowe fale eskalują przez skład, a Gabriel używa obu faz jako test buildu i ruchu.
- Poza zakresem: meta-progresja, inne demony, wiele map, czwarta główna ścieżka Corruption, `Crusade Adaptation`, publiczne demo, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam, natywne wydanie macOS oraz wskazane w PRD 005 nowe testy, trace, telemetria, eksport danych i ręczne bramki.

## Zakres funkcjonalny

### Pętla runu

1. Gracz uruchamia run z nowym losowym seedem i w ciągu 10 sekund przejmuje kontrolę nad Lewiatanem.
2. Porusza się po arenie, podczas gdy ataki działają automatycznie.
3. Broni własnego HP oraz Wrót Piekła przed przeciwnikami o różnych priorytetach celu.
4. Pokonani przeciwnicy pozostawiają Souls i trwałe Corruption, którego pokrycie tworzy drugi cel runu.
5. Przy 5% pokrycia gracz raz wybiera niezależną specjalizację Corruption; kolejne moce uruchamiają się przy 20%, 40% i 70%.
6. Souls podnoszą poziom; czas zatrzymuje się, a gracz wybiera jedną z maksymalnie trzech legalnych i funkcjonalnych kart. Pierwsza oferta zawsze przedstawia po jednym aktywnym rdzeniu Gluttony, Abyss i Hellspawn.
7. Rangi kart rozwijają Gluttony, Abyss, Hellspawn albo jedną z trzech hybryd i zmieniają wygląd Lewiatana.
8. Pięć faz krucjaty eskaluje liczebnością, tempem i składem do fal szczytowych oraz pojawienia się `Sir Gabriel, the Unbroken` około czternastej minuty.
9. Przed opening wave faz z 3:00, 6:00, 9:00 i 12:00 run zatrzymuje obowiązkowy Gate Draft, w którym jedna z trzech legalnych kart odblokowuje albo rozwija fortyfikację Wrót do maksymalnie Rank III.
10. Pierwsze osiągnięcie 90% Corruption trwale nadaje wszystkim posiadanym i późniejszym Gate Fortifications ich efekty Ascended bez bezpośredniego wzmacniania Lewiatana.
11. Zabicie bossa kończy run zwycięstwem; śmierć Lewiatana albo zniszczenie Wrót kończy go porażką. Samo przejęcie mapy nie jest zwycięstwem.
12. Ekran wyniku pokazuje statystyki buildu Lewiatana i Wrót, Corruption, przyczyny obrażeń, bilans Souls i seed oraz umożliwia `Nowy run` albo `Powtórz ten seed`.

### Sterowanie i prezentacja

- Gracz steruje wyłącznie ruchem: klawiaturą, gamepadem albo wirtualnym joystickiem.
- Wirtualny joystick jest tworzony i aktywny wyłącznie na rozpoznanym urządzeniu mobilnym; wąski viewport ani sam ekran dotykowy nie włączają go na desktopie.
- Zmiana aktywnego urządzenia wejścia nie wymaga restartu.
- Utrata fokusu, ręczna pauza, level-up, wybór specjalizacji Corruption i mobilny portrait są niezależnymi powodami zatrzymania gry.
- Mobile web jest obsługiwane w landscape; portrait na rozpoznanym urządzeniu mobilnym wyświetla blokującą planszę obrotu, natomiast proporcje okna desktopowego nie zatrzymują runu.
- Gate Draft jest wyjątkiem prezentacyjnym: w mobile portrait pojawia się ponad planszą obrotu jako modal `100dvh`, pozostaje interaktywny i mieści trzy pionowe karty bez scrollowania w `360 × 640 CSS px` z uwzględnieniem safe area.
- HUD pokazuje HP Lewiatana, HP Wrót, Souls, poziom, timer, fazę, upgrade'y, bieżące pokrycie i progi Corruption oraz zagrożenie Wrót poza ekranem.
- Gate Draft jest pełnoekranowym modalem z ilustracją Wrót, nazwą nadchodzącej fazy i trzema kartami pokazującymi następną rangę oraz konkretną zmianę wartości; obsługuje mysz, dotyk, klawiaturę i gamepad, a tap dokonuje wyboru bez potwierdzenia.
- Build playtestowy używa rasterowych assetów z `public/assets`; proceduralne odpowiedniki są dostępne wyłącznie jako fallback deweloperski.

### Reguły progresji

- Pula zawiera 15 bazowych upgrade'ów po trzy rangi i 3 jednorazowe hybrydy.
- Ranga bazowego upgrade'u dodaje punkt odpowiedniej ścieżki.
- `Awakens` uruchamia się przy 4 punktach, a pierwszy i jedyny `Ascendant` przy 10 punktach.
- Dla PRD 005 nagrody przeciwników są skalowane przez `0,20`, pierwszy próg wynosi 65 Souls, a kolejne rosną liniowo o 28; wartość nagrody nie może zniknąć po osiągnięciu limitu orbów.
- Docelowo mediana pierwszego level-upu wynosi 0:35–0:50, mediana pierwszego `Awakens` 4:30–5:20, trzy czyste buildy osiągają `Ascendant` około 11:00–12:00, a kanoniczny pełny build nie jest ukończony przed 13:00. Kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
- Karty zależne są legalne dopiero po zdobyciu funkcjonalnego rdzenia. Do pierwszego `Awakens` polityka oferty chroni kontynuację prowadzącej ścieżki, co najmniej jeden natychmiastowy efekt oraz wildcard bez naruszania terminu gwarancji hybrydy.
- Hybryda staje się legalna przy 3 punktach w obu wymaganych ścieżkach i musi pojawić się w ciągu trzech kolejnych level-upów.
- Corruption nie dodaje punktów ścieżki i nie trafia do zwykłej oferty. Przy 5% pokrycia udostępnia osobny, obowiązkowy wybór `Crimson Dominion`, `Abyssal Dominion` albo `Infernal Brood`, a dalsze poziomy odblokowuje automatycznie.
- Nieodwracalne progi Corruption wynoszą 5/20/40/70%; bieżące pokrycie może spaść po czyszczeniu Gabriela, ale raz zdobyte moce pozostają aktywne.
- Gate Fortifications używa osobnej puli dziewięciu ulepszeń, czterech ofert i rang I–III; draft nie zużywa Souls ani miejsca zwykłego level-upu i nie ma rerolla, skipu ani Rank IV.
- Gate Draft #1 zawiera trzy nowe karty, a drafty #2–#4 gwarantują legalną aktualizację posiadanej karty oraz nową kartę, dopóki odpowiedni kandydaci istnieją; karta Rank III jest wykluczona.
- Gate Draft korzysta z niezależnego strumienia `gate` wyprowadzonego z root seeda, dzięki czemu replay odtwarza oferty bez przesuwania RNG zwykłych kart i krucjaty.
- MVP nie zawiera rerolli, banish, skip, aktywnych zdolności ani meta-waluty.
- Szczegółowy katalog kart, ról przeciwników i faz znajduje się w kanonicznym GDD.

### Reguły balansu PRD 005

- Wszystkie systemy klasyfikują Templara jako `elite`, a Gabriela jako `boss`; execute i displacement nie mogą traktować ich jak zwykłych celów.
- Jedna akcja Devour tworzy jeden batch: efekty per victim zachowują liczbę ofiar, lecz Ruptured Belly uruchamia się raz z limitowaną premią wielocelową.
- Feeding Tentacles egzekwuje najwyżej jeden zwykły cel na volley i używa wspólnego cooldownu `1250 ms`.
- Bottomless Stomach działa co sześć Devours i ma cap bonusu `+120/+210/+300 max HP` zależny od rangi.
- Szczegółowe wartości ścieżek, Corruption, Gate, fal, przeciwników i Gabriela określa [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

## Architektura i przepływ danych

- Plik `index.html` i konfiguracja npm znajdują się w katalogu głównym repozytorium.
- Kod gry znajduje się w `src/`; `src/main.ts` pozostaje cienkim modułem wejściowym konfigurującym Phaser i rejestrującym sceny.
- Vite uruchamia serwer deweloperski i generuje statyczny build produkcyjny w ignorowanym katalogu `dist/`.

### Sceny i odpowiedzialności

- `BootScene` ładuje assety, tworzy usługi wspólne i przechodzi do runu.
- `RunScene` utrzymuje świat Phaser, Arcade Physics, encje, kamerę i adaptery systemów rozgrywki.
- `HudScene` działa równolegle do `RunScene`, renderuje HUD, pauzę, portrait, wybory upgrade'ów i Gate Draft oraz komunikuje się typowanymi zdarzeniami.
- `ResultScene` prezentuje niezmienny `RunResult` i obsługuje restart albo powrót do ekranu startowego.
- Czysty model `RunSession` jest źródłem stanu runu; sceny nie duplikują reguł progresji, zakończenia ani timera.

### Przepływ danych

1. Adaptery wejścia łączą aktywne urządzenie w znormalizowany `InputVector`.
2. `RunScene` przekazuje aktywny czas i wejście do `RunSession` oraz systemów encji.
3. Systemy walki, Souls, upgrade'ów, Corruption i krucjat zmieniają model przez jawne operacje domenowe.
4. Na granicy fazy dyrektor przygotowuje przejście bez opening wave; `RunScene` rozstrzyga kolejkę `Gate Draft → Corruption selection → Awakens / Ascendant → Soul level-up → pozostałe powiadomienia` i dopiero po jej całkowitym opróżnieniu zatwierdza fazę oraz spawn.
5. `RunSession` publikuje zdarzenia przez `GameEventMap`; `HudScene` tylko prezentuje snapshot i wysyła decyzje użytkownika.
6. Po stanie końcowym tworzony jest niezmienny `RunResult` przekazywany do `ResultScene`.

### Wewnętrzne kontrakty

| Kontrakt | Odpowiedzialność |
| --- | --- |
| `RunConfig` | Seed, krzywe balansu, limity obiektów, fazy oraz wyłącznie deweloperskie przyspieszenie i preset buildu. |
| `RunSession` | Autorytatywny stan, aktywny timer, faza, HP, progresja, pauzy i zakończenie. |
| `RunPhase` | `playing`, `levelUp`, `paused`, `won` albo `lost`; uruchomienie scen pozostaje poza modelem runu. |
| `RunSnapshot` | Tylko-do-odczytu dane potrzebne HUD-owi bez referencji do obiektów Phaser. |
| `RunResult` | Wynik, przyczyna końca, czas, seed, statystyki, upgrade'y Lewiatana i Wrót, bilans Souls i pozostałe HP; prezentacja toleruje brak opcjonalnych podsumowań w starszym payloadzie. |
| `InputVector` | Znormalizowany kierunek `x`, `y` o długości nieprzekraczającej 1 oraz ostatnie aktywne źródło. |
| `PauseReason` | `manual`, `blur`, `portrait`, `levelUp`, `corruptionChoice` albo `gateDraft`; run wznawia się dopiero po usunięciu wszystkich powodów. |
| `EnemyDefinition` | Statystyki, klasa celu, zachowanie, wartość Souls oraz niezależne rozmiary prezentacji i kolizji. |
| `EnemyAbilityDefinition` | Seedowalna sekwencja cooldownu, telegrafu, wykonania i czasowego efektu istniejącej roli. |
| `UpgradeDefinition` | Ścieżka, limit rang, wymagania, efekt, warstwa wizualna i zasady oferty. |
| `CrusadePhaseDefinition` | Przedział aktywnego czasu, zestaw ról, interwał i rozmiar regularnej grupy, falę otwierającą oraz komunikat fazy. |
| `CrusadeIntensityProfile` | Parametry grup, fal otwierających i szczytowych, wag ról oraz tempa dla desktopu albo mobile. |
| `RunBalanceProfile` | Nagrody Souls, krzywa poziomów i jawne mnożniki obrażeń produkcyjnego runu. |
| `ProgressionTrace` | Wyłącznie deweloperski zapis czasów decyzji i transformacji używany w deterministycznej walidacji. |
| `CorruptionProgression` | Progi pokrycia, oczekujący wybór, specjalizacja, najwyższy etap i reguły `Hell Claims All`. |
| `CorruptionSnapshot` | Bieżące i maksymalne pokrycie, etap, specjalizacja oraz aktywność lub tłumienie bonusu dla HUD-u. |
| `CorruptionRunSummary` | Specjalizacja, najwyższy etap oraz końcowe i maksymalne pokrycie zapisane w wyniku runu. |
| `RunSeed` | Produkcyjny seed korzenia, jego źródło i stabilne strumienie domenowe używane przez replay. |
| `SoulLedger` | Wyprodukowana, zebrana, pozostająca i utracona wartość Souls z zerową utratą przez limit. |
| `GateFortificationState` | Rangi dziewięciu fortyfikacji, liczba draftów i trwała flaga Ascension należące do bieżącego runu. |
| `GateDraftPolicy` | Legalna oferta trzech różnych kart z gwarancją rozwoju, nowej karty, wildcardu i wykluczeniem Rank III. |
| `GatePhaseTransition` | Przygotowanie i zatwierdzenie zmiany fazy tak, aby Gate Draft poprzedzał dokładnie jedną opening wave. |
| `GateRunSummary` | Rangi, damage, healing, absorpcja, kontrola, devour, czas Ascension i HP Wrót przy wejściu Gabriela zapisane w wyniku. |
| `DevourBatch` | Jedna akcja pożarcia, jej źródło i faktycznie pożarte ofiary; efekty per victim nie mogą zwielokrotnić efektu per batch. |
| `BossDamageSourceClass` | Jawny podział źródeł na body-bound, spawned autonomous i Gate z właściwym scalarem przeciw Gabrielowi. |
| `GameEventMap` | Typowane zdarzenia modelu i scen, między innymi obrażenia, Souls, level-up, ostrzeżenia i wynik. |

Kontrakty są wewnętrzne i nie tworzą publicznego API pakietu.

### Systemy rozgrywki

- Definicje przeciwników, upgrade'ów i krucjat są niemutowalnymi modułami TypeScript oddzielonymi od wykonujących je systemów.
- Produkcyjny root seed jest losowany dla nowego runu i wyprowadza stabilne strumienie dla ofert, krucjaty, zdolności, Corruption oraz pomiotu; logika domenowa nie wywołuje bezpośrednio `Math.random`.
- Arcade Physics obsługuje ruch, proste kolizje i overlap. Arena MVP nie ma przeszkód wymagających navmesha ani pathfindingu.
- Przeciwnicy kierują się bezpośrednio do celu zgodnie z rolą; ograniczona separacja zapobiega pełnemu nakładaniu bez kosztownej symulacji tłumu.
- Siedem ludzkich ról używa bazowej szerokości prezentacji 56 px, czyli około połowy wysokości bazowego Lewiatana, przy niezmienionych indywidualnych hitboxach; Gabriel i machina oblężnicza zachowują odrębne, większe kontrakty rozmiaru.
- Wrota używają prezentacji i prostokątnego korpusu `300×300`, ośmiu miejsc ataku wokół obwodu oraz bazowych 650 HP.
- Presja do Inquisition narasta przez mniejsze, rozdzielone grupy i zachowaną rampę napastników Wrót: First Crusade ma opening `4/3`, grupy `2–3/1–2` i interwały `3,5–4,2/3,7–4,4 s`, a Consecrated Host opening `5/4`, grupy `2–3` i interwały `2,8–3,4/3,2–3,8 s` na desktop/mobile. Limit napastników rośnie od `2` do `5/4`; od `6:00` wracają niezmienione profile faz.
- Dyrektor krucjaty generuje seedowane regularne grupy, fale otwierające i trzy fale szczytowe `The Last Crusade`; P0 dodaje przejście 6:00–6:30, limity ról i fazowe limity atakujących Wrota, a intensywność i wagi zależą od profilu desktop/mobile.
- Longbowman, Priest, Exorcist, Paladin i machina używają typowanych, telegrafowanych zdolności dystansowych lub obszarowych; pierwszy cooldown jest seedowany, starty tej samej roli są rozszczepiane przez scheduler, spowolnienia nie mnożą się, a pociski i strefy są poolowane.
- Leviathan jest kontenerem modułów wizualnych. Jego logiczny hitbox i statystyki nie rosną automatycznie ze skalą grafiki.
- Corruption jest rzadką siatką logiczną renderowaną zbiorczo do `RenderTexture`; mierzy unikalne pokrycie, rozwija wyłącznie świeże legalne plamy i nie tworzy osobnych obiektów fizycznych komórek.
- Bazowy bonus Corruption przyspiesza wszystkie bezpośrednie cooldowny Lewiatana `×1,2`; osobny model prowadzi progi 5/20/40/70 i jedną z trzech specjalizacji bez rozszerzania `UpgradePath`.
- Efekty Corruption zapisują pochodzenie zabójstwa, aby ogień, szczeliny, kolce i Impy dawały Souls oraz zwykłą plamę bez uruchamiania kolejnej generacji proców.
- Przeciwnicy, pociski, Souls, pasożyty i Hellspawny używają poolingu oraz limitów z `RunConfig`; Souls ponad próg zagęszczenia są koalescowane z zachowaniem pełnej wartości.
- Po osiągnięciu limitu pomiotu nowy spawn jest pomijany; aktywna jednostka nie jest usuwana w celu zwolnienia miejsca.
- Dziewięć Gate Fortifications działa z jednego niemutowalnego katalogu rang i osobnych runtime'ów; cooldowny zużywają tylko aktywny czas, a liczby nie są duplikowane w scenie.
- Gate kill przechodzi przez standardowy pipeline śmierci i Souls. Exorcism nie tłumi fortyfikacji, ale nadal tłumi zależne od Corruption skutki śmierci w swojej strefie; Gabriel zachowuje immunitety na kontrolę i devour.
- Soul Ward absorbuje obrażenia przed HP Wrót, nie przekracza limitu zależnego od rangi/Ascension i zanika wyłącznie podczas aktywnej gry.
- Szczegółowe wartości progresji, Wrót, zasięgów, ról, faz, profili i Gabriela określa [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md).
- Szczegółowe kontrakty pokrycia, specjalizacji, rozrostu i prezentacji Corruption określa [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md).
- Nadrzędne dla zmienionych przez P0 ofert, Souls, profili faz, zdolności i finału są [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md) oraz wskazany w nim pakiet źródłowy.
- Kontrakty Gate Draft, dziewięciu fortyfikacji, 90% Ascension, źródeł obrażeń i diagnostyki określa [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Dla elementów zmienionych przez PRD 005 nadrzędne są [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md): klasy celów, Devour, krzywe mocy, Souls, Gate, fale, Gabriel i obrażenia telegraphów.

### Reguły brzegowe

- Timer liczy tylko aktywny czas `playing`; pauza i wybór karty nie przesuwają harmonogramu krucjat.
- Nadmiar Souls może zakolejkować kilka level-upów, ale każda decyzja jest pokazywana osobno.
- Jeśli 5% Corruption zostanie osiągnięte podczas widocznego level-upu, bieżąca karta jest rozstrzygana pierwsza, a wybór Corruption pojawia się przed następnym zakolejkowanym level-upem.
- Gate Draft ma pierwszeństwo na granicy fazy; po nim wybór Corruption poprzedza transformacje i zwykłe level-upy. Announcement oraz opening wave czekają na całkowite opróżnienie kolejki, a zamknięcie jednego modala nie może wznowić świata, zgubić ani zdublować pozostałych zdarzeń.
- Oferta nie zawiera duplikatów ani kart z maksymalną rangą. Jeśli legalnych kart jest mniej niż trzy, pokazuje wszystkie; przy pustej puli automatycznie wraca do gry.
- Karta z niespełnionym wymaganiem funkcjonalnym nie jest legalna; gwarancja hybrydy nie może usunąć ostatniej dostępnej karty działającej natychmiast.
- Brak wolnego miejsca w puli Souls nie może usunąć wartości nagrody; scalenie zmniejsza liczbę encji, ale zachowuje ledger.
- Boss ma tagi odporności na egzekucję i wymuszone przemieszczenie; elity używają osłabionych wariantów kontroli.
- Jeżeli śmierć Lewiatana albo Wrót wystąpi w tej samej aktualizacji co śmierć bossa, porażka ma pierwszeństwo.
- Zdarzenia wynikające z zakończonego runu nie mogą uruchomić kolejnego level-upu, spawnu ani obrażeń.
- Porażka ma pierwszeństwo przed leczeniem Crimson, przejściem progu Corruption i śmiercią Gabriela; restart usuwa siatkę, źródła rozrostu, specjalizację i wszystkie efekty.
- Utrata jednego powodu pauzy nie wznawia gry, dopóki pozostaje inny aktywny powód.
- Sam ekran dotykowy nie klasyfikuje urządzenia jako mobile; polityka portrait używa Client Hints, mobilnego user-agentu i fallbacku iPadOS.
- Pierwsze osiągnięcie 90% `maximumCoverage` nadaje Gate Fortifications trwałe Ascension; spadek bieżącego pokrycia, Exorcism i późniejsze rozwinięcie rangi nie cofają efektu.

### Assety i narzędzia deweloperskie

- Build `v0.4.0` używa 55 rasterowych assetów playtestowych z `public/assets`; dla PRD 004 przygotowano dodatkowe ikony, Gate Draft UI, Hellwatchera i VFX dziewięciu fortyfikacji, które będą włączane wraz z odpowiednimi milestone'ami.
- Proceduralne odpowiedniki pozostają fallbackiem dostępnym tylko w trybie debug; brak wymaganego rastra w produkcji jest jawnym błędem preloadu.
- Parametr URL seeda, przyspieszenie czasu i presety buildów są dostępne jedynie przy `import.meta.env.DEV`; produkcyjny przepływ losuje root seed, pokazuje go w wyniku i pozwala powtórzyć go bez URL.
- Proceduralne sygnały WebAudio są odblokowywane dopiero po geście użytkownika i nie wymagają plików audio ani sekretów.
- Deweloperski parametr `measureGatePerformance=1` uruchamia 30-sekundowy pomiar reprezentatywnej końcówki z Gabrielem, co najmniej 90% Corruption i czterema aktywnymi fortyfikacjami; raport `M59_PERF` używa celu 60 FPS desktop albo 30 FPS mobile.
- Projekt nie zbiera telemetrii, nie używa backendu ani nie zapisuje lub eksportuje danych runów. PRD 004 utrzymuje wyłącznie nietrwałe statystyki potrzebne do lokalnego `GateRunSummary` i ekranu wyniku, a PRD 005 nie rozszerza tego zakresu.

## Decyzje techniczne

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

- Decyzja: nie dodawać backendu, telemetrii, trwałego zapisu danych runów ani usług zewnętrznych.
- Uzasadnienie: ekran wyniku potrzebuje wyłącznie lokalnego podsumowania bieżącego runu, a użytkownik wyłączył mechanizmy pomiarowe PRD 005 z planowanego przyrostu.
- Konsekwencje: projekt nie zawiera eventów analitycznych, IndexedDB, eksportu runów, continuous-run harnessu ani transmisji sieciowej; `GateRunSummary` znika wraz z runem, a wartości PRD 005 są przyjmowane jako pierwszy profil bez bramki telemetrycznej.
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

## Dokumenty szczegółowe

Gdy specyfikacja rośnie, zachowaj tutaj krótki indeks aktualnych dokumentów zamiast kopiować ich pełną treść:

- Kanoniczny koncept pierwszego MVP: [`docs/product/hell-must-survive-mvp.md`](docs/product/hell-must-survive-mvp.md)
- Kontrakty rebalansu PRD 001: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md)
- Kontrakty Corruption PRD 002: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md)
- Kontrakty uczciwego rebalansu P0 PRD 003: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- Kontrakty Gate Fortifications PRD 004: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md)
- Kontrakty Game Balance PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md)
- Pakiet analityczny i wartości startowe P0: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)
- Obszary domenowe i kontrakty: `docs/spec/`
- Samodzielne decyzje techniczne: `docs/decisions/`

Dokumenty szczegółowe są częścią aktualnej specyfikacji, a nie archiwum. Linkuj tylko pliki istniejące i potrzebne do zrozumienia systemu.

## Jakość i kryteria akceptacji

- Każdy milestone ma mierzalne kryteria akceptacji.
- Testy nie używają prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Walidacje odpowiadają ryzyku zmiany i są zapisywane w `STATUS.md`.
- Problemy blokujące z review muszą zostać rozwiązane przed publikacją.
- Od Milestone 1 `./scripts/verify.sh` obejmuje kontrolę kontekstu, testy Vitest, typecheck i build produkcyjny.
- Czysta logika ma testy jednostkowe; sceny, wejście, layout i prezentacja mają kontrolowane smoke testy w przeglądarce.
- Mobile MVP jest formalnie walidowane w Chromium przez emulację landscape, dotyku i bezpiecznych obszarów.
- Test na fizycznym telefonie jest obowiązkową bramką przed publicznym demem, ale nie blokuje wewnętrznego MVP.
- Hipoteza wydajnościowa końcowego buildu to 60 FPS na desktopie i minimum 30 FPS w emulacji mobile podczas reprezentatywnej końcówki.
- Co najmniej jeden pełny run jest sprawdzany w normalnym tempie; pozostałe ścieżki i hybrydy mogą używać deweloperskiego przyspieszenia oraz presetów.
- PRD 001 wymaga dodatkowo scenariusza bez ruchu przegrywającego przed 9:00, sześciu śladów progresji, trzech fal szczytowych, sześciu rzeczywistych walk z Gabrielem i ponownego pomiaru apogeum.
- Końcowa ręczna bramka PRD 001 obejmuje sześć runów w normalnym tempie i akceptuje dokładnie 3–4 zwycięstwa wraz z potwierdzeniem aktywnego ruchu oraz czytelnej końcówki.
- PRD 002 wymaga seedowanych śladów pokrycia około 1:00/4:00/8:00/12:00–13:00/15:00, braku biernego przejęcia mapy, trzech specjalizacji, kontroli reakcji łańcuchowych oraz ponownej bramki 3–4 zwycięstw na 6 runów.
- Ręczna tabela sześciu runów PRD 002 została zaakceptowana; obecny balans jest bardzo trudny, lecz odpowiedni na ten etap.
- PRD 003 wymaga zwykłej walidacji repozytoryjnej zmian gameplayowych. Ręczna ocena balansu przez użytkownika nie jest milestone'em ani bramką ukończenia implementacji.
- PRD 004 wymaga testów deterministycznych ofert, izolacji RNG, pojedynczej opening wave po opróżnieniu kolejki każdego z czterech draftów, wszystkich rang i immunitetów dziewięciu runtime'ów, trwałego Ascension przy 90% oraz smoke desktop/mobile i ekranu wyniku.
- PRD 005 wymaga wyłącznie istniejącej walidacji `./scripts/verify.sh` oraz review zakresu względem kontraktu; wskazane w analizie nowe testy, trace, telemetria i ręczne bramki nie należą do planu.
- Milestone 80 rozszerza istniejące testy profili dyrektora i resolvera limitów, a manualny playtest po implementacji wykonuje wyłącznie użytkownik; Codex nie uruchamia runu.

## Otwarte decyzje i TODO

- TODO: przed publicznym demem wskazać minimalną macierz fizycznych telefonów, przeglądarek i wersji systemów.
- Parametry rozrostu, Impów i limitów Corruption są utrwalone w [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md); dalsze zmiany wymagają danych z kolejnych playtestów.
- Rasterowy kierunek oprawy Corruption został zatwierdzony w Milestone 28: krew i tkanka, kości i szczeliny oraz kolce i ogień, z osobnymi ilustracjami trzech specjalizacji.
- TODO: muzyka i finalna produkcja audio pozostają poza pierwszym MVP; Milestone 13 zapewnia tylko proceduralne sygnały informacji zwrotnej.

## Zasady ewolucji

- Zmiany funkcjonalne aktualizują `ROADMAP.md`.
- Trwałe zmiany zachowania lub architektury aktualizują `spec.md`.
- README aktualizuj tylko przy zmianie sposobu użycia, uruchamiania lub konfiguracji.
- Refaktory wykonuj w zakresie bieżącego zadania albo jako osobny milestone.

## Status specyfikacji

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-08-29.
- Aktualny zakres obowiązywania: wydanie `v0.6.0` obejmujące PRD 000–005 i Milestone'y 0–79 oraz technicznie zweryfikowaną korektę startu M80 oczekującą na ręczną bramkę użytkownika.
