# Architektura i przepływ danych

Planowane rozszerzenie PRD 015 (M189–M192, V1 M201–M202): [Żywe Piekło](hell-roots.md) dodaje warunek dostępności projekcji Pulse przez prawdziwe skażenie. Tłumienie odcina wyłącznie emiter organu i przywraca Wrota; lokalne fortyfikacje, ich Ascension i dotychczasowe efekty Corruption zachowują obecne reguły. To przyszły wyjątek dotyczący miejsca emisji, nie wdrożona zmiana bazowego kontraktu. Prywatny harness E0 jest ograniczonym wyjątkiem od DEV-only presetów i produkcyjnych rastrów; [zasady izolacji i landscape](hell-roots.md#doprecyzowania-i-pierwszeństwo-kontraktów) nie dopuszczają eksperymentalnych nagród w zwykłym buildzie.

- Plik `index.html` i konfiguracja npm znajdują się w katalogu głównym repozytorium.
- Kod gry znajduje się w `src/`; `src/main.ts` pozostaje cienkim modułem wejściowym konfigurującym Phaser i rejestrującym sceny.
- Vite uruchamia serwer deweloperski i generuje statyczny build produkcyjny w ignorowanym katalogu `dist/`.

### Sceny i odpowiedzialności

- `BootScene` ładuje assety, tworzy usługi wspólne i przechodzi do `StartScene`.
- `StartScene` utrzymuje stan planszy startowej, montuje responsywną warstwę DOM i dopiero po prawidłowym `START` uruchamia świeży run wraz z HUD-em.
- `RunScene` utrzymuje świat Phaser, Arcade Physics, encje, kamerę i adaptery systemów rozgrywki.
- `HudScene` działa równolegle do `RunScene`, renderuje HUD, pauzę, portrait, wybory upgrade'ów i Gate Draft oraz komunikuje się typowanymi zdarzeniami.
- `ResultScene` prezentuje niezmienny `RunResult` i bezpośrednio obsługuje świeży restart albo replay seeda bez powrotu do `StartScene`.
- Czysty model `RunSession` jest źródłem stanu runu; sceny nie duplikują reguł progresji, zakończenia ani timera.

### Przepływ danych

1. `BootScene` kończy preload i pokazuje `StartScene`; przed świadomym `START` nie istnieje `RunSession`, seed, timer ani recorder telemetrii.
2. `StartScene` rozstrzyga wejście menu i po jednym prawidłowym `START` uruchamia `RunScene` oraz `HudScene`.
3. Adaptery wejścia runu łączą aktywne urządzenie w znormalizowany `InputVector`.
4. `RunScene` przekazuje aktywny czas i wejście do `RunSession` oraz systemów encji.
5. Systemy walki, Souls, upgrade'ów, Corruption i krucjat zmieniają model przez jawne operacje domenowe.
6. Na granicy fazy dyrektor przygotowuje przejście bez opening wave; `RunScene` rozstrzyga kolejkę `Gate Draft → Corruption selection → Awakens / Ascendant → Soul level-up → pozostałe powiadomienia` i dopiero po jej całkowitym opróżnieniu zatwierdza fazę oraz spawn.
7. `RunSession` publikuje zdarzenia przez `GameEventMap`; `HudScene` tylko prezentuje snapshot i wysyła decyzje użytkownika.
8. Po stanie końcowym tworzony jest niezmienny `RunResult` przekazywany do `ResultScene`, skąd świeży restart lub replay omija `StartScene`.
9. W lokalnym trybie deweloperskim `BalanceTelemetryRecorder` obserwuje jawne granice domeny i sceny, nie modyfikując `RunSession`, RNG ani aktywnego czasu.
10. Asynchroniczny sink wysyła ograniczone partie do same-origin collectora Vite, który zapisuje JSONL i checkpoint; analyzer tworzy podsumowanie poza główną pętlą Phaser.

### Wewnętrzne kontrakty

| Kontrakt | Odpowiedzialność |
| --- | --- |
| `StartScreenState` | Prezentacyjne stany `main`, `credits` i `exiting`, wybrana akcja oraz blokada portrait; nie należy do `RunSession`. |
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
- Wrota używają prezentacji `300×300` i statycznego korpusu `246×228` z offsetem Y `+12` (`GateGeometry`), ośmiu miejsc ataku wokół tego obwodu oraz bazowych 650 HP. Atak wręcz we Wrota wymaga dystansu do przydzielonego punktu nie większego niż promień przeciwnika + 4; dystanse do Lewiatana i ataki dystansowe nie zmieniają się. M119 wydziela wyłącznie dla kolizji i wspomagania ruchu Lewiatana podstawę `246×80`, offset Y `+86` (`getPlayerGateBounds`); pula przeciwników, Gabriel i fortyfikacje nadal używają pełnej bryły. Szczegóły i status odbioru: [M119](m119-leviathan-behind-gate.md).
- `GateMovement` ślizga Lewiatana wzdłuż Wrót zgodnie ze składową aktualnego wejścia wzdłuż ściany. Przy wejściu prostopadłym wybiera bliższy narożnik; pamięć strony rozstrzyga tylko niemal remis. Nie przypisuje przekątnych do stałego zwrotu obrotu. Histereza wyjścia z kontaktu zapobiega utracie pamięci przy narożnikach, a prędkość pozostaje zgodna z wejściem. Napastnicy wręcz zachowują lokalne obejście przy kontakcie, jeśli przydzielony punkt leży za bryłą.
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
- Szczegółowe wartości progresji, Wrót, zasięgów, ról, faz, profili i Gabriela określa [`docs/spec/prd-001-rebalans.md`](prd-001-rebalans.md).
- Szczegółowe kontrakty pokrycia, specjalizacji, rozrostu i prezentacji Corruption określa [`docs/spec/prd-002-corruption.md`](prd-002-corruption.md).
- Nadrzędne dla zmienionych przez P0 ofert, Souls, profili faz, zdolności i finału są [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](prd-003-rebalans-p0-v0-4-0.md) oraz wskazany w nim pakiet źródłowy.
- Kontrakty Gate Draft, dziewięciu fortyfikacji, 90% Ascension, źródeł obrażeń i diagnostyki określa [`docs/spec/prd-004-gate-fortifications.md`](prd-004-gate-fortifications.md).
- Dla elementów zmienionych przez PRD 005 nadrzędne są [`docs/spec/prd-005-game-balance.md`](prd-005-game-balance.md): klasy celów, Devour, krzywe mocy, Souls, Gate, fale, Gabriel i obrażenia telegraphów.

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
- `START` w rozpoznanym mobile portrait tylko pokazuje komunikat obrotu; obrót nie zachowuje zamiaru i nie może automatycznie utworzyć runu.
- Otwarte credits oraz rozpoczęte wyjście blokują wszystkie wejścia startu, a przejście do runu może zostać wykonane tylko raz.
- Pierwsze osiągnięcie 90% `maximumCoverage` nadaje Gate Fortifications trwałe Ascension; spadek bieżącego pokrycia, Exorcism i późniejsze rozwinięcie rangi nie cofają efektu.

### Assety i narzędzia deweloperskie

- Build `v0.4.0` używa 55 rasterowych assetów playtestowych z `public/assets`; dla PRD 004 przygotowano dodatkowe ikony, Gate Draft UI, Hellwatchera i VFX dziewięciu fortyfikacji, które będą włączane wraz z odpowiednimi milestone'ami.
- Proceduralne odpowiedniki pozostają fallbackiem dostępnym tylko w trybie debug; brak wymaganego rastra w produkcji jest jawnym błędem preloadu.
- Plansza startowa ponownie używa tła Gate Draft `public/assets/ui/gate-draft/gate_draft_background.webp`; responsywny interfejs DOM, przyciemnienie i subtelne animacje nie modyfikują współdzielonego pliku ani nie dodają zależności runtime.
- Parametr URL seeda, przyspieszenie czasu i presety buildów są dostępne jedynie przy `import.meta.env.DEV`; produkcyjny przepływ losuje root seed, pokazuje go w wyniku i pozwala powtórzyć go bez URL.
- Proceduralne sygnały WebAudio są odblokowywane dopiero po geście użytkownika i nie wymagają plików audio ani sekretów.
- Deweloperski parametr `measureGatePerformance=1` uruchamia 30-sekundowy pomiar reprezentatywnej końcówki z Gabrielem, co najmniej 90% Corruption i czterema aktywnymi fortyfikacjami; raport `M59_PERF` używa celu 60 FPS desktop albo 30 FPS mobile.
- Projekt nie zbiera telemetrii publicznych graczy i nie używa zewnętrznego backendu. PRD 006 wprowadza wyłącznie lokalny, deweloperski collector artefaktów prawdziwych runów; produkcyjny build pozostaje statyczny i bez trwałego zapisu.


Dokument jest częścią aktualnej specyfikacji. `spec.md` pozostaje indeksem i skrótem najważniejszych granic systemu.
