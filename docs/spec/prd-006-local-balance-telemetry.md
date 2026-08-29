# PRD 006 — kontrakt lokalnej telemetrii balansu

## Cel i granica zakresu

PRD 006 dodaje diagnostykę rzeczywistych, interaktywnych runów uruchamianych lokalnie przez użytkownika. Dane mają pozwolić Codexowi wyjaśnić utratę HP, presję faz, tempo progresji i wkład fortyfikacji bez oglądania nagrania.

Kontrakt nie zmienia wartości balansu ani zachowania produkcyjnego buildu. Nie dodaje chmury, konta, publicznej analityki, wykresów, nagrywania wejścia ani pełnego replayu. Syntetyczny `ProgressionTrace` pozostaje osobnym narzędziem testowym i nie jest formatem realnego runu.

## Aktywacja

- Telemetria jest automatycznie aktywna dla zwykłych interaktywnych runów uruchomionych przez lokalny serwer deweloperski Vite.
- Produkcyjny build statyczny nie zawiera aktywnego sinka ani endpointu zapisu.
- Automatyczne scenariusze deweloperskie i testy nie zapisują artefaktów użytkownika, chyba że jawnie uruchamiają test sinka.
- Brak kolektora lub błąd zapisu przełącza recorder w stan `degraded`, zgłasza jedno zwarte ostrzeżenie diagnostyczne i nie zatrzymuje gry.

## Architektura

### Komponenty

| Komponent | Odpowiedzialność |
| --- | --- |
| `BalanceTelemetryRecorder` | Przyjmuje typowane zdarzenia prawdziwego runu, nadaje monotoniczną sekwencję, tworzy jednosekundowe migawki i wysyła ograniczone partie bez wpływu na domenę gry. |
| `BalanceTelemetrySink` | Asynchroniczna granica zapisu; implementacja `Noop` obsługuje produkcję i awarię, a lokalna implementacja używa tego samego originu Vite. |
| `BalanceRunTraceV1` | Wersjonowany kontrakt metadanych, envelope zdarzeń, snapshotów i statusu runu. |
| `BalanceCollectorPlugin` | Lokalny plugin serwera Vite przyjmujący wyłącznie dozwolone operacje runu i zapisujący artefakty w workspace. |
| `BalanceRunAnalyzer` | Czysta logika walidacji, uzgadniania sum i agregacji pojedynczego runu do zwartego `summary.json`. |
| `BalanceRunSummaryV1` | Zwarte maszynowe podsumowanie przeznaczone do bezpośredniej analizy przez Codex. |

### Przepływ

1. Start interaktywnego runu tworzy `runKey`, metadane i status `active`.
2. `RunScene` przekazuje recorderowi zdarzenia na granicach, na których znane są ich pochodzenie i zaakceptowany skutek.
3. Recorder nie modyfikuje modelu; buforuje zdarzenia i co sekundę aktywnego czasu tworzy migawkę.
4. Sink wysyła uporządkowane partie do lokalnego endpointu Vite. Kolektor dopisuje je do JSONL i atomowo aktualizuje checkpoint.
5. Wynik finalizuje status `won` albo `lost` i generuje `summary.json`. `pagehide` próbuje wysłać końcowy checkpoint, ale nie jest jedyną ochroną przed utratą danych.
6. Artefakt pozostawiony jako `active` po utracie poprzedniej sesji jest przez walidator klasyfikowany jako `incomplete`, z zachowaniem ostatniego spójnego checkpointu.
7. Narzędzie repozytoryjne waliduje jeden run bez uruchamiania gry; Codex porównuje małą serię bezpośrednio z poprawnie zwalidowanych `summary.json`.

## Artefakty lokalne

Katalog główny to ignorowany przez Git `.playtest/balance-runs/`. Jeden run zajmuje osobny katalog o nazwie z bezpiecznego `runKey` i zawiera:

- `metadata.json` — wersję schematu, status, seed, profil, wersję aplikacji, rewizję źródeł, identyfikator konfiguracji balansu, czas rozpoczęcia i ostatni checkpoint;
- `events.jsonl` — uporządkowany, append-only zapis zdarzeń i migawek;
- `summary.json` — wynik walidacji i agregaty, tworzony po finalizacji albo na żądanie dla runu nieukończonego.

Zapisy atomowe używają pliku tymczasowego i zmiany nazwy; JSONL może zostać obcięty wyłącznie do ostatniej poprawnej linii. Kolektor nie przyjmuje ścieżek od klienta, normalizuje `runKey`, ogranicza rozmiar partii i zapisuje wyłącznie wewnątrz katalogu artefaktów.

PRD 006 nie usuwa artefaktów automatycznie. Retencja zostanie ustalona dopiero po poznaniu rzeczywistego rozmiaru kilku pełnych runów; usunięcie danych wymaga osobnej, jawnej operacji.

## Identyfikacja runu i konfiguracji

`metadata.json` zawiera co najmniej:

- `schemaVersion: 1` i stabilny `runKey` niezależny od domenowego `runId`;
- domenowy `runId`, root seed i źródło seeda;
- profil `desktop` albo `mobile`, rozmiar viewportu i klasyfikację urządzenia bez user-agenta;
- wersję pakietu, rewizję Git, informację o brudnym worktree i fingerprint źródeł potrzebny do odróżnienia lokalnych zmian;
- jawny `balanceRevision`, aktualizowany wraz ze zmianą kontraktowych danych balansu;
- wall-clock rozpoczęcia tylko do uporządkowania lokalnych plików oraz aktywny czas do wszystkich analiz gameplayu;
- status `active`, `won`, `lost` albo `incomplete`, wynik i przyczynę zakończenia, jeśli istnieją.

Porównanie nie może scalać runów o różnym `schemaVersion`, profilu albo `balanceRevision`. Fingerprint źródeł również wyznacza osobne kohorty, nawet gdy pozostałe pola są zgodne.

## Model zdarzeń

Każdy rekord ma `sequence`, `activeTimeMs`, `type` i typowany payload. Sekwencja jest ściśle rosnąca; aktywny czas może być równy dla wielu zdarzeń i nie rośnie podczas pauzy.

### Cykl życia i fazy

- `run-started`, `run-finished`, `run-checkpoint`;
- `pause-changed` z zestawem powodów;
- `phase-prepared`, `gate-draft-opened`, `phase-committed`, `gabriel-entered`;
- `enemy-spawned` i `enemy-removed` z `phaseId`, `groupKind`, rolą, klasą celu i informacją o fallbacku limitu roli.

Provenance spawnu przechodzi z `CrusadeSpawnRequest` do `EnemyEntity` oraz do utworzonych przez niego pocisków, stref i zdolności. Późniejsze przekształcenie roli przez resolver limitów zachowuje zarówno rolę zaplanowaną, jak i faktyczną.

### Obrażenia i sustain

`objective-damage` zapisuje:

- cel `leviathan` albo `gate`;
- rolę i identyfikator napastnika, `attackId` albo `abilityId`, fazę i provenance grupy;
- wartość nominalną, wartość po mnożniku balansu, blokadę ochrony, absorpcję wardu i zmianę HP;
- odległość Lewiatana od obrysu Wrót w chwili trafienia;
- dla Wrót stan przypisania napastnika, zasięg i gotowość do ataku.

Pociski i strefy zachowują źródło od momentu utworzenia do trafienia. Zwykły atak, siege impact, pocisk, strefa i atak Gabriela mają rozłączne identyfikatory źródła. Recorder nie zmienia obecnej kolejności ani agregacji obrażeń; warstwa atrybucji musi uzgodnić zapisany skutek z autorytatywną zmianą HP.

`objective-healing`, `ward-absorbed` i zdarzenia fortyfikacji zapisują źródło i zaakceptowaną wartość. Dodatnie obrażenia zmieniające HP podstawowego celu nie mogą mieć źródła `unknown`. Taki rekord unieważnia kompletność raportu; tolerancja sumarycznej rozbieżności bilansu HP wynosi maksymalnie `0,01 HP` na run.

### Migawka jednosekundowa

Migawka jest tworzona po przekroczeniu każdej pełnej sekundy aktywnego czasu i zawiera:

- HP i max HP Lewiatana, HP i max HP Wrót oraz Soul Ward;
- fazę, stan pauzy i odległość Lewiatana od obrysu Wrót;
- populację według roli i klasy celu;
- liczbę przeciwników przypisanych do Wrót, będących w zasięgu i gotowych zadać obrażenia;
- Souls wyprodukowane, zebrane, pozostające i utracone;
- poziom, punkty ścieżek, rangi upgrade'ów, Awakens, Ascendant i hybrydę;
- bieżące i maksymalne Corruption, etap i specjalizację;
- rangi fortyfikacji, Ascension i kumulatywny wkład Gate.

Snapshot zapisuje dokładną odległość zamiast narzucać arbitralną kategorię „blisko/daleko”. Analyzer może grupować odległość według jawnie podanych progów bez utraty danych źródłowych.

### Decyzje i ekonomia

- `upgrade-offered` oraz `upgrade-selected` zachowują pełną ofertę, wybór i stan przed/po;
- analogiczne zdarzenia obejmują Gate Draft oraz wybór Corruption;
- osobne zdarzenia oznaczają Awakens, Ascendant, hybrydę, progi Corruption i Gate Ascension;
- zmiany Soul ledgeru rozróżniają produkcję, zebranie, pozostawienie i niemożliwą według kontraktu utratę przez limit;
- wkład każdej fortyfikacji zachowuje damage source, healing, ward, pull, knockback i devour.

## Podsumowanie jednego runu

`summary.json` zawiera:

- status kompletności, błędy schematu, luki sekwencji, liczbę `unknown` i wynik uzgodnienia sum;
- wynik, przyczynę, czas, seed, profil, build, Corruption i fortyfikacje;
- dla każdej fazy: wejściowe/końcowe HP, obrażenia, leczenie, absorpcję, spawny, zabójstwa, populację, presję na Wrota, Souls i progresję;
- obrażenia według celu, roli, ataku/zdolności, `groupKind` i jednosekundowego bucketu;
- pięć największych jednosekundowych spadków HP oraz najdłuższe ciągłe okresy presji na Wrota;
- średnią, maksimum i czas ekspozycji dla napastników Wrót oraz odległość gracza przy trafieniach;
- tempo produkcji i zbierania Souls, Souls pozostawione na arenie oraz czasy level-upów, Awakens, Ascendant, hybrydy i progów Corruption;
- wkład fortyfikacji i bilans Soul Furnace/Ward.

Raport rozdziela obserwację od wniosku. Narzędzie wylicza fakty i rankingi, ale nie ogłasza automatycznie zmiany balansu.

## Ręczne porównanie runów

Po zamknięciu M85 dedykowany comparator wielu artefaktów nie jest częścią bieżącego zakresu. Codex odczytuje `summary.json` co najmniej dwóch zgodnych runów i raportuje wartości każdego runu oraz medianę i zakres wyniku i czasu końca, HP na granicach faz, głównych źródeł obrażeń, presji na Wrota, dystansu gracza, Souls, progresji i fortyfikacji.

Mała próba pozostaje jawna; raport zawsze podaje `sampleSize` i nie ukrywa pojedynczych wartości za samą średnią. Run nieukończony może być analizowany do ostatniego checkpointu, lecz nie jest liczony do statystyki zwycięstw.

## Narzędzia i zależności

- Kontrakty, recorder i analyzer pozostają w TypeScript.
- Lokalny collector jest pluginem Vite używającym wyłącznie API Vite oraz wbudowanych modułów Node do HTTP, plików, ścieżek i hashowania.
- Dev dependency `tsx` uruchamia typowane narzędzie analizy na wspieranym Node `20.19+`; `@types/node` zapewnia bezpośrednio deklarowane typy narzędzi.
- Osobny `tsconfig` narzędzi jest częścią repozytoryjnego typechecku. Runtime schema używa własnych jawnych guardów i nie dodaje biblioteki walidacyjnej.
- Skrypt npm obsługuje walidację jednego runu; nie wymaga działającego serwera gry. Porównanie małej serii nie wymaga osobnego runtime ani formatu wyjściowego.

Nowe zależności są wyłącznie deweloperskie, nie trafiają do produkcyjnego bundla i eliminują konieczność utrzymywania nietypowanego duplikatu schematu w JavaScript.

## Bezpieczeństwo i niezawodność

- Endpoint działa tylko w lokalnym serwerze deweloperskim i przyjmuje żądania same-origin.
- Klient nie wybiera ścieżki zapisu; operuje tylko bezpiecznym `runKey` i dozwolonym typem operacji.
- Partie mają limit rozmiaru, a niepoprawny envelope jest odrzucany przed zapisem.
- Telemetria nie zapisuje naciśniętych klawiszy, nagrania, user-agenta, adresu IP ani sekretów.
- Batching i jednosekundowe snapshoty ograniczają I/O; zapis nie czeka synchronicznie w głównej pętli Phaser.
- Brak automatycznej rotacji chroni materiał źródłowy przed nieoczekiwanym usunięciem.

## Walidacja

- Guardy schematu odrzucają brakujące pola, nieznany typ zdarzenia, złą wersję i nieciągłą sekwencję.
- Test lifecycle pokrywa start, partie, checkpoint, zwycięstwo, porażkę, przerwanie oraz odzyskanie poprawnego prefiksu obciętego JSONL.
- Testy źródeł pokrywają zwykły atak, siege impact, pocisk, strefę, ochronę Lewiatana, Soul Ward i kilka źródeł w jednym ticku.
- Test deterministyczny potwierdza, że sink `Noop` i sink rejestrujący nie zmieniają ofert, spawnów ani domenowego wyniku dla tego samego seeda i wejścia.
- Testy uzgadniają HP, Souls i wkład fortyfikacji z `RunResult` z tolerancją `0,01 HP`.
- Smoke lokalnego serwera zapisuje artefakt do katalogu tymczasowego, nie do repozytoryjnego katalogu użytkownika.
- `./scripts/verify.sh` obejmuje typecheck aplikacji i narzędzi, testy oraz produkcyjny build bez aktywnego collectora.

## Decyzje zamknięte i TODO

- Brak automatycznej retencji w PRD 006; rozmiar jest mierzony w ręcznej bramce końcowej.
- Notatki użytkownika do runu pozostają poza zakresem pierwszej wersji.
- Wymagana kompletność atrybucji dodatnich obrażeń podstawowych celów wynosi 100%; `unknown` jest widoczny, ale blokuje wiarygodny raport.
- M85 został zamknięty po ręcznej analizie sześciu ukończonych runów. Dedykowany comparator pozostaje poza zakresem, dopóki wielkość serii nie uczyni ręcznego workflow realnym problemem.
- TODO po zebraniu pierwszej serii: ustalić, czy potrzebna jest rotacja, kompresja JSONL albo opcjonalne notatki.
- Dalsze strojenie po `6:00` jest osobnym zakresem opartym na co najmniej kilku zgodnych artefaktach; PRD 006 nie zawiera kandydatów nowych wartości balansu.
