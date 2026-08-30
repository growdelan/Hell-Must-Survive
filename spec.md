# Specyfikacja techniczna

## Cel

- Problem: zweryfikować, czy automatyczna walka, obrona Wrót Piekła, wybór upgrade'ów, fizyczna transformacja Lewiatana i widoczne przejmowanie areny tworzą satysfakcjonującą, powtarzalną pętlę survivors-like; po zamknięciu PRD 005 rzeczywiste runy nadal nie pozwalają przypisać strat HP i presji do faz, fal, ról ani zdolności bez ręcznej analizy nagrania.
- Użytkownicy: gracze lubiący krótkie runy, eskalację mocy, eksperymentowanie z buildami, groteskową tematykę oraz grę w przeglądarce na desktopie lub telefonie.
- Oczekiwany rezultat: wymagający wewnętrzny build jednego kompletnego, około 15-minutowego runu oraz lokalna diagnostyka rzeczywistych playtestów, która bez zmiany balansu rozdziela HP, presję, progresję i ekonomię według faz oraz źródeł.
- Poza zakresem: meta-progresja, inne demony, wiele map, czwarta główna ścieżka Corruption, `Crusade Adaptation`, publiczne demo, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam, natywne wydanie macOS, telemetria publicznych graczy, zewnętrzny backend, panel wykresów oraz automatyczne strojenie wartości na podstawie pojedynczego runu.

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

### Lokalna telemetria balansu PRD 006

- Każdy zwykły interaktywny run uruchomiony przez lokalny serwer deweloperski automatycznie tworzy wersjonowany artefakt w ignorowanym przez Git katalogu `.playtest/balance-runs/`.
- Produkcyjny build statyczny nie zbiera ani nie wysyła danych; brak lokalnego collectora nie zmienia przebiegu gry.
- Trace zachowuje aktywny czas, fazy i provenance spawnów, źródła obrażeń, jednosekundowe migawki HP i presji, Souls, progresję, Corruption oraz wkład fortyfikacji.
- Każde dodatnie obrażenie zmieniające HP Lewiatana albo Wrót ma jawne źródło; `unknown` blokuje kompletność raportu, a bilans HP jest uzgadniany z tolerancją `0,01 HP`.
- Run wygrany albo przegrany jest finalizowany automatycznie; run przerwany zachowuje ostatni spójny checkpoint i status `incomplete`.
- Każdy run ma surowy `events.jsonl`, metadane oraz zwarte `summary.json`; narzędzie repozytoryjne waliduje pojedynczy run bez działającego serwera gry, a Codex porównuje małą zgodną serię bez dedykowanego comparatora.
- PRD 006 nie zmienia żadnej wartości balansu. Strojenie po `6:00` jest osobnym zakresem wymagającym kilku porównywalnych artefaktów.
- Pełny kontrakt danych i niezawodności określa [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).

### Kontrolowane strojenie M86

- Pierwsza seria obejmuje sześć ukończonych, poprawnie zwalidowanych runów desktop; `5/6` kończy się zniszczeniem Wrót, a cztery runy z aktualnego czystego fingerprintu kończą się tak w `4/4` przypadków.
- Pełnej szóstki nie wolno scalać w jedną kohortę porównawczą, ponieważ dwa starsze runy mają inny fingerprint źródeł. Kolejne iteracje używają osobnych, wewnętrznie zgodnych kohort i raportują wartości jednostkowe, medianę oraz zakres bez wymogu powtarzania seedów.
- Kandydat M86 v1 utrzymał desktopowy limit `gateAttackers: 5` od `6:00` do `9:00`, lecz cztery niesparowane runy zakończyły się zniszczeniem Wrót i nie wykazały spadku mediany obrażeń.
- Kandydat M86 v2 zachował limit `5` oraz zmienił `incomingGateDamageMultiplier: 0.22 → 0.18`. Cztery runy poprawiły medianę HP Wrót przy `6:00` o `24,7%` i dały pierwsze zwycięstwo, lecz mediana DPS Inquisition pozostała bez poprawy, a tylko `1/4` dotarł do `9:00`.
- Kandydat M86 v3 zachował mnożnik `0.18`, zmienił wyłącznie bazowe obrażenia Longbowmana przeciw Wrotom `13 → 10` i przeszedł kierunkową bramkę pierwszych czterech ukończonych runów: mediana HP przy `6:00` wyniosła `358,94`, DPS Inquisition `2,779` (`-19,2%` wobec v2), a `2/4` dotarły do `9:00`.
- Pełne pięć ukończonych runów v3 nie dało zwycięstwa: cztery zakończyły się zniszczeniem Wrót, a jeden śmiercią Lewiatana. Czas pierwszego wyboru `Soul Furnace` porządkował długość runów silniej niż pozostałe fortyfikacje, co wskazuje na obowiązkową kartę zamiast równorzędnych strategii Gate.
- M86 v4 zachowuje wszystkie liczby v3 i losowość `Soul Furnace`. Pierwszy Gate Draft ma zawierać dokładnie jedną seedowaną odpowiedź defensywną — `Soul Furnace` albo `Infernal Pulse` — jedną kartę damage i jeden wildcard bez drugiej odpowiedzi defensywnej; `Chains of Damnation` pozostaje legalnym wildcardem, a późniejsze drafty nie zmieniają struktury. Odpowiedź ma być bezpieczną opcją, nie obowiązkowym podatkiem: bramka obejmuje także świadome wybory damage i wildcardu zamiast oferowanej odpowiedzi.
- V4 nie zmienia parametrów Pulse ani Furnace. Osobna sześciorunowa bramka obejmuje po dwa wybrane warianty i dwa kontrolne odrzucenia odpowiedzi; ma rozstrzygnąć, czy obecny Pulse jest realną alternatywą i czy pozostałe karty zachowują sens pierwszego wyboru. Negatywny wynik wymaga nowej decyzji i nie uruchamia automatycznego buffa.
- Wynik małej serii pozostaje dowodem kierunkowym, nie potwierdzeniem pełnego balansu wszystkich seedów, buildów ani profilu mobile.
- M85 został zamknięty po ręcznej analizie sześciu ukończonych runów; planowany comparator wielu artefaktów nie został zaimplementowany i pozostaje poza zakresem, dopóki ręczny workflow jest wystarczający.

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
7. W lokalnym trybie deweloperskim `BalanceTelemetryRecorder` obserwuje jawne granice domeny i sceny, nie modyfikując `RunSession`, RNG ani aktywnego czasu.
8. Asynchroniczny sink wysyła ograniczone partie do same-origin collectora Vite, który zapisuje JSONL i checkpoint; analyzer tworzy podsumowanie poza główną pętlą Phaser.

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
| `BalanceRunTraceV1` | Wersjonowane zdarzenia i jednosekundowe migawki rzeczywistego interaktywnego runu, odrębne od syntetycznego `ProgressionTrace`. |
| `BalanceRunSummaryV1` | Zwarte agregaty faz, HP, źródeł obrażeń, presji, Souls, progresji i Gate wraz ze statusem kompletności. |
| `BalanceTelemetrySink` | Fail-open granica między recorderem w grze a lokalnym collectorem; produkcja używa implementacji `Noop`. |
| `CorruptionProgression` | Progi pokrycia, oczekujący wybór, specjalizacja, najwyższy etap i reguły `Hell Claims All`. |
| `CorruptionSnapshot` | Bieżące i maksymalne pokrycie, etap, specjalizacja oraz aktywność lub tłumienie bonusu dla HUD-u. |
| `CorruptionRunSummary` | Specjalizacja, najwyższy etap oraz końcowe i maksymalne pokrycie zapisane w wyniku runu. |
| `RunSeed` | Produkcyjny seed korzenia, jego źródło i stabilne strumienie domenowe używane przez replay. |
| `SoulLedger` | Wyprodukowana, zebrana, pozostająca i utracona wartość Souls z zerową utratą przez limit. |
| `GateFortificationState` | Rangi dziewięciu fortyfikacji, liczba draftów i trwała flaga Ascension należące do bieżącego runu. |
| `GateDraftPolicy` | Pierwsza legalna oferta zawiera damage, jedną seedowaną odpowiedź Furnace/Pulse i wildcard bez drugiej odpowiedzi; później gwarantuje rozwój, nową kartę i wildcard, zawsze bez duplikatów i Rank III. |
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
- Presja do Inquisition narasta przez mniejsze, rozdzielone grupy i zachowaną rampę napastników Wrót: First Crusade ma opening `4/3`, grupy `2–3/1–2` i interwały `3,5–4,2/3,7–4,4 s`, a Consecrated Host opening `5/4`, grupy `2–3` i interwały `2,8–3,4/3,2–3,8 s` na desktop/mobile. Limit napastników rośnie od `2` do `5/4`; M86 utrzymuje limit `5` dla obu profili od `6:00` do `9:00` i skaluje otrzymywane obrażenia Wrót przez `0.18`, bez zmiany parametrów faz.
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
- Projekt nie zbiera telemetrii publicznych graczy i nie używa zewnętrznego backendu. PRD 006 wprowadza wyłącznie lokalny, deweloperski collector artefaktów prawdziwych runów; produkcyjny build pozostaje statyczny i bez trwałego zapisu.

## Decyzje techniczne

Wiążące uzasadnienia i konsekwencje decyzji znajdują się w [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md). Najważniejsze granice:

- TypeScript, Phaser 3, Vite i npm pozostają jedynym stosem aplikacji.
- `RunSession` i typowane definicje danych są oddzielone od scen Phaser; gameplay używa seedowanych, izolowanych strumieni RNG.
- Projekt używa Arcade Physics, poolingu i profili desktop/mobile; PRD 006 dopuszcza wyłącznie lokalny zapis runów przez deweloperski plugin Vite, bez zmiany statycznego artefaktu produkcyjnego.
- Gate Fortifications mają osobny stan i domenę RNG, a przejścia faz respektują kolejkę modali.
- M80 łagodzi pierwsze sześć minut danymi spawnów, zachowując rampę napastników Wrót.
- Realne runy używają osobnego, wersjonowanego `BalanceRunTraceV1`; lokalny analyzer TypeScript jest uruchamiany przez dev dependency `tsx`, a format nie zależy od biblioteki walidacyjnej runtime.
- M86 zachowuje zasadę jednej spójnej zmiany na iterację: po liczbowym v3 kandydat v4 nie stroi obrażeń ani fortyfikacji, lecz w izolowanym streamie `gate` wybiera dokładnie jedną z dwóch oznaczonych odpowiedzi defensywnych pierwszego draftu i wymaga osobnego `balanceRevision` oraz zgodnej kohorty obu wariantów.

## Dokumenty szczegółowe

Gdy specyfikacja rośnie, zachowaj tutaj krótki indeks aktualnych dokumentów zamiast kopiować ich pełną treść:

- Kanoniczny koncept pierwszego MVP: [`docs/product/hell-must-survive-mvp.md`](docs/product/hell-must-survive-mvp.md)
- Kontrakty rebalansu PRD 001: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md)
- Kontrakty Corruption PRD 002: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md)
- Kontrakty uczciwego rebalansu P0 PRD 003: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- Kontrakty Gate Fortifications PRD 004: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md)
- Kontrakty Game Balance PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md)
- Kontrakt lokalnej telemetrii balansu PRD 006: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md)
- Pakiet analityczny i wartości startowe P0: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)
- Obszary domenowe i kontrakty: `docs/spec/`
- Rejestr aktualnych decyzji technicznych: [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md)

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
- Milestone 80 rozszerza istniejące testy profili dyrektora i resolvera limitów; ręczna bramka użytkownika przeszła w 4/4 runach do `6:00`, z potwierdzonym tempem upgrade'ów, okresowym czyszczeniem ekranu i aktywną obroną Wrót.
- PRD 006 wymaga wersjonowanego schematu, odzyskiwalnego lokalnego zapisu, pełnej atrybucji obrażeń podstawowych celów, uzgodnienia HP/Souls/Gate, testu neutralności RNG i walidacji jednego runu. Ręczna bramka M85 została zaakceptowana na sześciu ukończonych runach; dedykowany comparator nie jest wymagany.
- M86 v4 wymaga testu dokładnie jednej seedowanej odpowiedzi `Soul Furnace`/`Infernal Pulse` w pierwszym drafcie, wykluczenia drugiej z wildcardu, niezmienności późniejszych draftów i wartości v3, nowej rewizji, pełnego `./scripts/verify.sh` oraz sześciu zgodnych runów bez `unknown`. Bramka obejmuje po dwa runy z wybraną odpowiedzią każdej gałęzi oraz dwa runy odrzucające ją na rzecz damage i wildcardu; porównuje HP Wrót, DPS, czas końca, presję, wkład Gate, populację, Souls i build bez wymogu powtarzania seedów.

## Otwarte decyzje i TODO

- TODO: przed publicznym demem wskazać minimalną macierz fizycznych telefonów, przeglądarek i wersji systemów.
- Parametry rozrostu, Impów i limitów Corruption są utrwalone w [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md); dalsze zmiany wymagają danych z kolejnych playtestów.
- Rasterowy kierunek oprawy Corruption został zatwierdzony w Milestone 28: krew i tkanka, kości i szczeliny oraz kolce i ogień, z osobnymi ilustracjami trzech specjalizacji.
- TODO: muzyka i finalna produkcja audio pozostają poza pierwszym MVP; Milestone 13 zapewnia tylko proceduralne sygnały informacji zwrotnej.
- TODO po pierwszej serii PRD 006: na podstawie rzeczywistego rozmiaru artefaktów zdecydować o retencji, kompresji i ewentualnych notatkach użytkownika; pierwsza wersja niczego nie usuwa automatycznie.

## Zasady ewolucji

- Zmiany funkcjonalne aktualizują `ROADMAP.md`.
- Trwałe zmiany zachowania lub architektury aktualizują `spec.md`.
- README aktualizuj tylko przy zmianie sposobu użycia, uruchamiania lub konfiguracji.
- Refaktory wykonuj w zakresie bieżącego zadania albo jako osobny milestone.

## Status specyfikacji

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-08-30.
- Aktualny zakres obowiązywania: wydanie `v0.6.0` obejmujące PRD 000–005 i ukończone Milestone'y 0–85 oraz realizowane M86 kontrolowanego strojenia presji na Wrota.
