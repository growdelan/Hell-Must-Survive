# Kontrakty Gate Fortifications — PRD 004

Planowane rozszerzenie PRD 015 (M189–M192, V1 M201–M202): [Żywe Piekło](hell-roots.md) dodaje warunek dostępności projekcji Pulse przez prawdziwe skażenie. Tłumienie odcina wyłącznie emiter organu i przywraca Wrota; lokalne fortyfikacje, ich Ascension i dotychczasowe efekty Corruption zachowują obecne reguły. To przyszły wyjątek dotyczący miejsca emisji, nie wdrożona zmiana bazowego kontraktu.

Źródło produktowe: [`../../prd/prd-004-gate-fortifications.md`](../../prd/prd-004-gate-fortifications.md).

PRD jest nadrzędne dla nazw, wartości rang, efektów Ascended, tekstów i docelowych kryteriów balansu. Ten dokument utrwala granice systemu, odpowiedzialności techniczne i integrację z istniejącym runem.

## Granice przyrostu

- Gate Fortifications jest osobną, runową progresją Wrót i nie dodaje czwartej ścieżki `UpgradePath`, meta-progresji ani osobnej waluty.
- Standardowy run daje dokładnie cztery obowiązkowe Gate Drafty przy wejściu w fazy z 3:00, 6:00, 9:00 i 12:00. Gabriel nie uruchamia draftu.
- Każdy wybór odblokowuje Rank I albo rozwija posiadane ulepszenie do Rank II lub III. Nie ma rerolla, skipu, resetu, sprzedaży ani Rank IV.
- Wrota nie leczą się automatycznie między fazami. Regularne leczenie zapewnia wyłącznie wybrany `Soul Furnace`.
- Lewiatan pozostaje główną aktywną siłą; fortyfikacje są sytuacyjnym wsparciem blisko Wrót, nie pasywnym warunkiem zwycięstwa.
- Zwycięstwo nadal wymaga zabicia Gabriela, a porażka wynika wyłącznie ze śmierci Lewiatana albo zniszczenia Wrót.
- System nie używa backendu, trwałej progresji, usług zewnętrznych ani nowych ręcznych wejść bojowych.

## Kontrakty domenowe

| Kontrakt | Odpowiedzialność |
| --- | --- |
| `GateUpgradeDefinition` | Kanoniczne dane dziewięciu ulepszeń, trzech rang, tekstów kart i ridera Ascended bez liczb duplikowanych w scenach. |
| `GateFortificationState` | Rangi posiadanych ulepszeń, liczba rozstrzygniętych draftów i trwała flaga `ascended`; odrzuca Rank IV i wybór spoza bieżącej oferty. |
| `GateDraftOffer` | Dokładnie trzy różne legalne karty wraz z bieżącą i następną rangą oraz różnicą parametrów. |
| `GateDraftPolicy` | Gwarancje nowej karty i rozwoju posiadanej karty, wykluczenie Rank III oraz deterministyczne wypełnienie wildcardu. |
| `GatePhaseTransition` | Dwustopniowe przygotowanie i zatwierdzenie nowej fazy, tak aby draft poprzedzał announcement i opening wave bez utraty lub duplikacji spawnu. |
| `GateFortificationRuntime` | Cooldowny liczone wyłącznie aktywnym czasem, wybór celów, obrażenia, kontrola, leczenie, bariera i VFX efektów Wrót. |
| `GateDamageSource` | Źródło `GateUpgrade` oraz szczegółowy identyfikator proca wymagany przez pipeline śmierci i statystyki wyniku. |
| `GateRunSummary` | Wybrane rangi, obrażenia per źródło, healing, absorpcja bariery, kontrola, devour, czas Ascension i HP Wrót przy wejściu Gabriela. |

Stan progresji należy do autorytatywnego modelu runu. Phaser przechowuje wyłącznie obiekty prezentacji i adaptery wykonujące skutki świata.

## Oferta i seed

- Pula zawiera dokładnie identyfikatory z sekcji 14 PRD 004; każdy ma trzy rangi i jeden rider Ascended.
- Draft #1 zawiera trzy różne nieposiadane karty Rank I.
- Drafty #2–#4 gwarantują co najmniej jedną legalną aktualizację posiadanej karty poniżej Rank III oraz, dopóki jest dostępna, co najmniej jedną nową kartę. Trzeci slot jest wildcardem legalnej puli.
- Deduplikacja i uzupełnianie slotów zachowują dokładnie trzy karty; Rank III nigdy nie jest legalnym kandydatem.
- `RunSeed` otrzymuje nazwany strumień `gate`, wyprowadzony z root seeda i niezależny od `offers`, `crusade`, `abilities`, `corruption` oraz `spawn`.
- Ten sam root seed i ta sama sekwencja Gate wyborów odtwarzają wszystkie cztery oferty. Losowania Bramy nie przesuwają żadnego innego strumienia.

## Granica fazy i kolejka modali

- Osiągnięcie 3:00, 6:00, 9:00 lub 12:00 przygotowuje przejście, ale nie emituje jeszcze announcementu ani żadnego requestu opening wave.
- `gateDraft` jest osobnym `PauseReason`. Zatrzymuje model sesji, fizykę, ruch, ataki, cooldowny, pociski, DoT, czasy życia, Corruption, strefy i dyrektora.
- Po legalnym wyborze stan fortyfikacji jest aktualizowany, animacja zamyka Gate Draft i kolejka przechodzi do następnego oczekującego modala; faza nadal pozostaje niezatwierdzona.
- Kolejka ma stały priorytet: `Gate Draft → Corruption selection → Awakens / Ascendant → Soul level-up → pozostałe powiadomienia`.
- Jeśli Gate Draft i wybór Corruption oczekują równocześnie, po animacji wyboru Bramy natychmiast otwiera się wybór specjalizacji. Świat pozostaje zatrzymany przez cały ciąg.
- Announcement, opening wave i wznowienie schedulerów następują dopiero po całkowitym opróżnieniu kolejki, nie tylko po zamknięciu Gate Draft.
- Zamknięcie jednego modala nie usuwa niezależnych powodów pauzy, a zakończony run nie może uruchomić draftu, wyboru ani opening wave.
- `Awakens` i `Ascendant` zachowują recovery dopiero w pierwszej aktywnej klatce po opróżnieniu kolejki.

## Gate Draft UI

- `HudScene` prezentuje pełnoekranowy modal `100dvh` nad przyciemnioną areną, korzystając z tła Gate Draft, ramki, dziewięciu ikon i overlayu Ascended z `public/assets`.
- Overlay pokazuje nagłówek, nazwę nadchodzącej fazy i dokładnie trzy karty z etykietą `NEW` albo `UPGRADE`, następną rangą oraz konkretnym porównaniem wartości.
- Mysz, tap, `1`–`3`, fokus z klawiatury i Enter korzystają z jednego typowanego kontraktu decyzji. Gamepad zachowuje istniejącą politykę fokusowania kart.
- Każdy cel dotykowy ma co najmniej 48 px, nie wymaga hover ani przewijania poziomego i respektuje safe area.
- W mobile portrait tło używa `cover`, jest wyśrodkowane na Bramie i mocno przyciemnione. Trzy karty układają się pionowo i muszą być jednocześnie widoczne w `360 × 640 CSS px` bez scrollowania w obu osiach, z uwzględnieniem `safe-area-inset-top/bottom`.
- Karta portrait zachowuje ikonę po lewej, nazwę, `NEW/UPGRADE`, rangę oraz najważniejszą zmianę liczbową obok albo poniżej; nie wolno usuwać wartości liczbowych dla zmniejszenia layoutu.
- Tap wybiera kartę natychmiast, bez drugiego ekranu potwierdzenia. Gate Draft ma pierwszeństwo prezentacji przed ogólną planszą obrotu urządzenia.
- Po wyborze trwa sekwencja 450–650 ms: zaakcentowanie karty, wygaszenie pozostałych, rune flash na Wrotach i powrót areny. Nie zużywa aktywnego czasu.
- Brak wymaganego rastra w produkcji jest błędem preloadu; proceduralny fallback może działać wyłącznie w DEV.

## Runtime dziewięciu ulepszeń

- `Hellfire Moat` zadaje tickowany raw DPS w promieniu Wrót; burn Rank III i Ascended tylko odświeża czas.
- `Infernal Artillery` wybiera gate attackera, elitę albo najbliższy legalny cel; pocisk zachowuje ostatni punkt zniszczonego celu, a splash trafia cel najwyżej raz.
- `Chains of Damnation` wybiera gate attackerów, potem najbliższych; obrażenia działają na Gabriela, lecz pull i slow nie.
- `Soul Furnace` reaguje na legalną śmierć w zasięgu bez zużywania Souls; throttle blokuje wielokrotne leczenie, a overheal Rank III tworzy zanikający Soul Ward absorbujący obrażenia przed HP Wrót.
- `Flames of Retaliation` reaguje na bezpośrednie obrażenia Wrót i respektuje osobny cooldown per attacker; splash oraz burn nie ranią sojuszników.
- `Infernal Pulse` okresowo zadaje obrażenia i odpycha regularnych oraz osłabione elity; Gabriel otrzymuje damage bez displacement.
- `Demonic Battlements` tworzy niezniszczalne, niekolizyjne Hellwatchery należące do Wrót, poza limitami i bonusami Hellspawnów.
- `Maw Beneath the Gate` zatwierdza obszar po 650 ms zamiast śledzić cel; zasięg wyboru jest liczony od obrysu Wrót, obszar ugryzienia współdzieli promień 90 px ze smołą, devour obejmuje wyłącznie regularnych, a elity i Gabriel otrzymują jawne obrażenia.
- `Brand of Ruin` wzmacnia legalne źródła Lewiatana i Wrót w swoim promieniu; eksplozja Ascended respektuje globalny proc cap.
- Dokładne wartości każdej rangi i Ascended są kanoniczne w sekcji 8 PRD 004 i nie mogą być rozproszone w `RunScene`.

## Współdziałanie walki

- Gate kill przechodzi przez standardowy pipeline śmierci, daje pełną wartość Soul i legalnie uruchamia istniejące skutki śmierci na Corruption, o ile miejsce nie jest tłumione przez Exorcism.
- `Soul Furnace` nie konsumuje ani nie modyfikuje Soul orbów i nie dubluje reakcji na tę samą śmierć.
- Exorcism nie tłumi fortyfikacji ani ich riderów Ascended. Nadal tłumi zależne od Corruption skutki śmierci zgodnie z kontraktem PRD 002.
- Fortyfikacje i Hellwatchery nie są Hellspawnami, nie zajmują ich limitu i nie otrzymują ich bonusów.
- Gabriel przyjmuje legalne obrażenia i `Brand of Ruin`, lecz jest odporny na pull, knockback, slow, devour i pozostałe wymuszone przemieszczenie.
- Burny tego samego Gate Upgradu nie kumulują się, a proce po zakończeniu runu nie mogą zadać obrażeń, leczyć ani tworzyć Souls.
- Gate attacker caps i zasady dyrektora nie zmieniają się; fortyfikacje odpowiadają na presję zamiast rozszerzać albo omijać limity.

## Hell Reigns Supreme

- Pierwsze osiągnięcie `maximumCoverage >= 0,90` ustawia nieodwracalną flagę `ascended` i emituje pojedyncze zdarzenie `gateAscended`.
- Wszystkie posiadane ulepszenia natychmiast otrzymują swoje ridery Ascended. Ulepszenia zdobyte lub rozwinięte później również je zachowują.
- Spadek bieżącego pokrycia po purge Gabriela nie cofa Ascension. Nie powstaje Rank IV ani bezpośredni bonus Lewiatana.
- Exorcism nie tłumi Ascension. Restart i nowy run resetują flagę wraz z całym stanem fortyfikacji.
- UI pokazuje jednorazowe `HELL REIGNS SUPREME`, overlay i rune flash bez zmiany aktywnego czasu.

## Wynik i diagnostyka

- `RunResult` otrzymuje niezmienne `GateRunSummary`; renderer toleruje brak pola w starszym payloadzie.
- Podsumowanie obejmuje rangi, damage każdego źródła, healing `Soul Furnace`, absorpcję Soul Ward, liczbę pull/knockback/devour, czas 90% oraz HP Wrót przy wejściu Gabriela.
- PRD 004 nie tworzy eventów telemetrycznych, backendu, trwałego zapisu ani eksportu. W pamięci istnieją wyłącznie akumulatory potrzebne do `GateRunSummary` i prezentacji `ResultScene`.
- Lokalne statystyki wyniku nie wpływają na RNG, wynik walki ani kolejność modali i są usuwane wraz z runem.

## Walidacja przekrojowa

- Testy jednostkowe obejmują 1000 ofert bez duplikatów, gwarancje owned/new, izolację RNG, przejścia I→II→III i wykluczenie maxed.
- Każdy runtime ma testy wartości rang, immunitetów, cooldownów, pauzy i interakcji ze standardowym pipeline śmierci.
- Test integracyjny czterech granic faz potwierdza pełną kolejność Gate Draft → Corruption → transformacja → Soul level-up → powiadomienia przed announcementem i opening wave oraz brak utraty albo duplikacji requestów.
- Test Ascension potwierdza pojedyncze odpalenie, trwałość po spadku pokrycia, działanie istniejących i późniejszych rang oraz reset nowego runu.
- Smoke desktop/mobile sprawdza wszystkie wejścia, landscape oraz portrait `360 × 640 CSS px`, `100dvh`, safe area, brak scrollowania w obu osiach, czytelność kompletnych porównań rang, natychmiastowy tap, animację wyboru, Ascension i ekran wyniku.
- Reprezentatywna końcówka zachowuje cel 60 FPS desktop i minimum 30 FPS w profilu mobile; fortyfikacje nie przekraczają istniejących limitów obiektów bez jawnej decyzji.

## Rozstrzygnięte decyzje

- Gate Draft jest interaktywny w mobile portrait jako modal `100dvh` z trzema pionowymi kartami mieszczącymi się bez scrollowania w `360 × 640 CSS px`; dla tego wyboru jest prezentowany ponad blokadą obrotu.
- PRD 004 nie zawiera telemetrii. `GateRunSummary` jest wyłącznie lokalnym, nietrwałym podsumowaniem bieżącego runu dla ekranu wyniku.
- Kolejność modali to Gate Draft, wybór Corruption, prezentacja Awakens/Ascendant, zwykły Soul level-up i pozostałe powiadomienia. Opening wave czeka na opróżnienie całej kolejki.
