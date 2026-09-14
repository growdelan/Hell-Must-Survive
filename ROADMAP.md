# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów i walidacji zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktywny plan

**M186–M206 ukończone, produkcyjne V1 domyślnie włączone decyzją użytkownika 2026-09-14.** Rollback: `VITE_HELL_ROOTS_ENABLED=0`. [Wyniki walidacji](docs/validation/hell-roots/README.md).

**Wybrany kierunek: sieć skażenia (N1 → V1).** Decyzja użytkownika jest zapisana w HR-D07 w [kontrakcie mechaniki](docs/spec/hell-roots.md#doprecyzowania-i-pierwszeństwo-kontraktów); nie pytamy ponownie o wybór wariantu. Na zlecenie użytkownika HR-D08 zastępuje bramki badania i ręcznego odbioru ciągłą implementacją M186–M206. Po uruchomieniu roadmapy nie są potrzebne potwierdzenia między milestone’ami ani osobne zlecenie V1.

Źródło: [PRD 015 — Żywe Piekło](prd/015-zywe-pieklo.md). [Kontrakt mechaniki](docs/spec/hell-roots.md), [eksperyment i walidacja](docs/spec/hell-roots-experiment.md). To rozszerzenie istniejącej gry; nie dodajemy Milestone 0. Oznaczenia M0–M5 wewnątrz PRD są grupami źródłowymi, mapowanymi poniżej na nowe identyfikatory repo.

| PRD / część | Stan planowania | Milestone’y repo | Warunek wykonania |
| --- | --- | --- | --- |
| 015 F0 / źródłowe M0 | `done` | M186–M188 | Baseline, progi UI i izolowany kontekst |
| 015 E0 / źródłowe M1–M3 | `done` | M189–M198 | Po F0; harness służy walidacji technicznej |
| 015 E0 kwalifikacja / źródłowe M4, zmienione HR-D08 | `done` | M199–M200 | Automatyczna kwalifikacja fixture’a i gotowości integracji |
| 015 V1 / źródłowe M5 | `done` | M201–M206 | Po technicznej walidacji E0, w tym samym przebiegu |
| 015 NEXT-A / NEXT-B / LATER | `partial` (odroczone kierunki) | Brak milestone’ów | Osobna mniejsza specyfikacja po danych; poza bieżącym planem wykonawczym |

Pełny zakres F0/E0 i V1 jest rozpisany; cały kierunek PRD pozostaje `partial` wyłącznie dla niedookreślonych rozszerzeń NEXT/LATER. Rozszerzenia NEXT/LATER nie są wdrożone. Decyzja użytkownika 2026-09-13: walka na mobile **tylko landscape** w E0 i V1 (doprecyzowanie 2026-09-14: wąskie okno desktopowe nie uruchamia blokady); portrait służy ekranom i blokadzie obrotu ([HR-D01](docs/spec/hell-roots.md#doprecyzowania-i-pierwszeństwo-kontraktów)). Aktywny checkpoint implementacji znajduje się w STATUS.

Kolejność wykonania M186 → … → M206, bez bramki GO, obowiązkowego badania uczestników i ręcznych odbiorów. Agent sam dobiera rutynowe rozwiązania w granicach kontraktu i po walidacji kontynuuje kolejny milestone. NEXT nie ma autoryzacji implementacji. Każdy milestone wymaga adekwatnej walidacji; `run-roadmap` wykonuje całość bez subagentów i weryfikuje integrację całego wyniku. Po poprawkach ponownie weryfikować zmieniony zakres.

Wspólna walidacja implementacji: `./scripts/verify.sh`, dla scen/sterowania/prezentacji także krótki smoke. Opisy poniżej dodają scenariusze specyficzne; T01–T44 i ograniczenia pomiarów są mapowane w [kontrakcie walidacji](docs/spec/hell-roots-experiment.md#śledzenie-kryteriów-prd). Ciężkie E2E, pełne playtesty i fizyczna macierz urządzeń pozostają poza przebiegiem; ich brak jest ograniczeniem walidacji, nie blokadą milestone’u. Niewykonanych kontroli nie oznaczać PASS. Błędy implementacji i wymaganych dostępnych kontroli nadal wymagają naprawy; tylko rzeczywista nierozwiązywalna blokada techniczna zatrzymuje zależną pracę. Wszystkie milestone’y M186–M206 mają status `done`; odroczone rozszerzenia nie mają jeszcze milestone’ów.

### M186 — F0 — Baseline i preflight Pulse (`done`)

- Cel: Odtwarzalna baza porównawcza przed zmianą mechaniki.
- Zakres: Rozpoznanie aktualnego HEAD, runtime’u Pulse, GateBounds, tłumienia, pauzy, zapisów i fixture’a; `docs/validation/hell-roots/preflight.md`; rozszerzenie tylko brakującej charakterystyki w istniejących testach.
- Kryteria: Raport wskazuje rzeczywiste adaptery oraz wszystkie trwałe zapisy do odizolowania. Referencja obejmuje rangę 0/I–III, Ascension, brak celu, aktywny czas, gate damage i displacement; uruchomione kontrole i niezmierzone metryki są rozróżnione.
- Poza zakresem: Nowa projekcja, UI organu, zmiana starego resolvera i pomiary udawane na podstawie testów.
- Walidacja: `./scripts/verify.sh`, obecne testy Pulse; przygotowanie reprodukowalnego baseline czasu klatki i pamięci z jawnie opisanym sprzętem/ograniczeniami.
- Zależności / ryzyka: Pierwszy krok; nie zmieniać kontroli podczas charakterystyki. Bazę przebiegu ustalić z HEAD na starcie, zachować obecne autoryzowane zmiany dokumentacji.

### M187 — F0 — Prawdziwe progi w panelu Build (`done`)

- Cel: Panel pokazuje progi przemian zgodne z mechaniką.
- Zakres: RunCollectionPanel i powiązane teksty EN/PL pobierają progi ze źródła używanego przez runtime’y ścieżek; poprawa potwierdzonego `/10 do AWAKENS`.
- Kryteria: Gluttony/Abyss/Hellspawn przed Awakens pokazują próg 4, a Ascendant pozostaje przy 10. Aktualizacja tekstu nie zmienia przyznawania przemian, recovery, statystyk i wyglądu.
- Poza zakresem: Balans, redesign panelu i nowe mechaniki progresji.
- Walidacja: Verify oraz krótki smoke panelu EN/PL przed i po progu; minimalna regresja dla rozjazdu progu wyświetlanego i domenowego.
- Zależności / ryzyka: Po M186; niezależna mała poprawka F0, nie uzasadnia refaktoru całej progresji.

### M188 — F0 — Izolowany kontekst eksperymentu (`done`)

- Cel: Próbę można uruchomić i zakończyć bez zmiany produkcyjnego profilu.
- Zakres: Jawny kontekst E0, stały tryb off/control/projection/network wybrany przed startem, bramka DEV/prywatnego buildu i odcięcie wszystkich zapisów/nagród. Minimalny start/koniec kontrolny na obecnej grze, jeszcze bez fixture’a.
- Kryteria: Zwykły build ignoruje wejście E0 i pozostaje off; off nie alokuje organu/BFS/HUD-u. Start, śmierć, zakończenie, przerwanie i restart eksperymentu nie zmieniają Żaru, odkryć, rekordów, zwycięstw ani prób; powrót do normalnej gry zachowuje zapis.
- Poza zakresem: 180-sekundowy scenariusz, nowa ekonomia, migracja profilu i publikacja prywatnego buildu.
- Walidacja: Verify; T30/T37/T44, testy integracyjne granic zapisu oraz smoke start–koniec–zwykły run.
- Zależności / ryzyka: Po M186–M187; ResultScene automatycznie rozlicza wynik bez settlementu, a odkrycia mogą być zapisywane w trakcie runu — ochrona obejmuje oba miejsca.

### M189 — E0 — Połączenie po prawdziwym skażeniu (`done`)

- Cel: Czysty moduł zwraca poprawną, aktualną sieć i reprezentatywną drogę.
- Zakres: Rewizje wszystkich mutacji CorruptionGrid; HellRootsConnectivity z geometrią źródła/odbioru, topologią i operacyjnością, oddzielną rewizją tłumienia i cache.
- Kryteria: T01–T10: cztery kierunki, realny GateBounds, kontakt koło–komórka 32, poprawne obejście, tłumienie punktu i odzyskanie bez dopisywania skażenia. No-op mutacji nie zmienia rewizji; wynik/ścieżka deterministyczne, zmiana dowolnego źródła tłumienia unieważnia wynik.
- Poza zakresem: Routing gracza, ataki, drugi model skażenia i obiekt Phaser na komórkę.
- Walidacja: Verify; domenowe T01–T10/T44, scenariusz niezmienionej siatki z poruszającym się lub wygasającym tłumieniem.
- Zależności / ryzyka: Po M188; adapter musi objąć zdolności i wydarzenia terenowe. Budżet odświeżania 100 ms nie zastępuje świeżości przed castem.

### M190 — E0 — Wybór emitera ruchem (`done`)

- Cel: Jeden snapshot organu daje stabilny i przewidywalny wybór miejsca ataku.
- Zakres: HellRootsRuntime: stany organu, projectionAvailable dla C0/P1/N1, aktywny czas i histereza bez zależności od Phaser.
- Kryteria: T11–T16: 149 ms nie wybiera, 150 ms w ≤72 wybiera; pasmo 72–96 nie wybiera samo; >96 wraca. Utrata dostępności wraca bez zwłoki, powrót połączenia wymaga nowych 150 ms. P1 nie fałszuje pól topologii; runtime nie posiada cooldownu ani damage.
- Poza zakresem: Emisja, oprawa i naturalne ujawnienie w V1.
- Walidacja: Verify; T11–T16/T32/T44 z jawnymi deltami, granicami i pauzą, dostępność wszystkich czterech trybów.
- Zależności / ryzyka: Po M189; czas poza promieniem wejścia nie liczy się jako nieprzerwany pobyt. M191/M192 dostarczą jedyny odczyt cooldownu.

### M191 — E0 — Bezpieczny Pulse z wybranego punktu (`done`)

- Cel: Istniejący Pulse obsługuje projekcję bez podwajania ataku i bez przenikania Wrót.
- Zakres: Kontekst emisji oddzielający origin/selekcję od realnych przeszkód, koło organu obliczane z profilu, sweep projekcji, odczyt jedynego cooldownu i castId.
- Kryteria: Off i gate zachowują wyniki referencji M186. Jeden cast/advance, brak celu pozostawia gotowość, przełączenie nie resetuje zegara. Wszystkie sześć profili czytane z katalogu; boss bez odrzutu, elity według profilu, sweep zatrzymuje przed bryłą/światem zamiast teleportować.
- Poza zakresem: Zmiana bazowego displacement Wrót, drugi runtime, dodatkowy damage, animacje i balans przeciwników.
- Walidacja: Verify; T17–T19/T21–T25/T30/T44, różnicowe off/gate kontra baza i geometria odcinka z collisionRadius.
- Zależności / ryzyka: Po M190; jednakowe pole nie dowodzi jednakowego DPS. Znalezione niezależne usterki starego pipeline’u zgłosić osobno.

### M192 — E0 — Atomowa integracja walki i sieci (`done`)

- Cel: Projekcja w aktywnym świecie rozlicza jeden atak i jedną śmierć.
- Zakres: Adaptery RunScene: aktualność obu rewizji, routing przed jedynym advance, istniejący damage/knockback/śmierć/Souls/wzrost i snapshot po rozliczeniu.
- Kryteria: Zatwierdzone odłączenie blokuje organ przed castem; zabójstwo domykające drogę nie daje drugiego castu. GateUpgrade/gate_pulse zachowane, ofiara rozliczana w rzeczywistej pozycji, bez fikcyjnego Furnace. T28/T29 zachowują 70% bonus i 90% Ascension, koniec runu blokuje dalsze ataki.
- Poza zakresem: Naturalny spawn organu, pełny scenariusz badania, przenoszenie innych fortyfikacji i refaktor całej sceny.
- Walidacja: Verify; T17–T20/T26–T29/T32–T33/T41, różnicowe gate z aktywną siecią; krótki smoke C0/P1/N1 w izolowanym kontekście.
- Zależności / ryzyka: Po M188–M191; porządek zdarzeń, wszystkie źródła tłumienia i wtórne skutki śmierci są głównym ryzykiem regresji.

### M193 — E0 — Porównywalny segment 180 sekund (`done`)

- Cel: Dwa fixture seedy odtwarzają ten sam plan ekspozycji w trzech wariantach.
- Zakres: Preset ataku + Grasp I + Pulse I, blood-soil/Abyss bez dalszej progresji, rzeczywista maska i luka, rytm czterech okien z egzorcystą około 110 s; zakończenie eksperymentu.
- Kryteria: 41001/41002: C0/P1/N1 mają zgodne bazowe HP, parametry, presetHash, maskę i plan spawnów. Zwykłe 2–4 zabójstwa domykają lukę bez losowego rozrostu. Segment kończy się przy 180 s aktywnego czasu lub śmierci, bez normalnego zwycięstwa/zapisów. Liczebności dobierane konserwatywnie i wersjonowane; techniczna kwalifikacja w M199.
- Poza zakresem: Balans normalnej krucjaty, finał, Ascension w fixture, założenie identycznych wyników po różnych działaniach gracza.
- Walidacja: Verify; T37–T38/T41/T43–T44, porównanie konfiguracji i scenariusza, krótki smoke obu seedów bez pełnego playtestu.
- Zależności / ryzyka: Po M192; izolować stage i RNG przez kontekst E0, nie mutować wspólnych globalnych katalogów. M199 sprawdza geometrię i ekspozycję; subiektywna trudność pozostaje ograniczeniem walidacji.

### M194 — E0 — Czytelny organ i sterowanie landscape (`done`)

- Cel: Tester rozpoznaje dostępność, emiter i cooldown podczas walki.
- Zakres: Tymczasowa oprawa organu/trasy/luki, strefa wyboru oddzielna od zasięgu, sygnał tłumienia i gotowości bez celu; maks. trzy hinty EN/PL, dostępność i obsługa pauzy/orientacji.
- Kryteria: C0 bez mechanicznych wskazówek, P1 bez fikcyjnej żyły; N1 rozróżnia brak drogi i tłumienie. Mute/reduced motion i brak koloru nie ukrywają stanów. Walka tylko landscape; portrait zatrzymuje czas, obrót zachowuje geometrię/zegary i nie powoduje phantom input. Priorytet Wrót/telegraphów/modali zachowany.
- Poza zakresem: Produkcja nowych atlasów, przebudowa Lewiatana, nowe przyciski walki i obsługa walki portrait.
- Walidacja: Verify; T32–T34/T42, interaktywny smoke EN/PL w czterech viewportach zgodnie z HR-D01, klawiatura/dotyk i zachowane wejście gamepada.
- Zależności / ryzyka: Po M193; ergonomia musi być sprawdzona w ruchu. Pełny odbiór fizyczny nie wynika z emulacji.

### M195 — E0 — Wiarygodny bufor danych próby (`done`)

- Cel: Próba pozostawia ograniczony i kompletny ślad zdarzeń bez zależności od serwera.
- Zakres: Schemat §17, metadane treści buildu/presetu, wszystkie zdarzenia i 1 Hz sample, castId/emitterId, lokalny bufor 2 MB i opcjonalny DEV collector.
- Kryteria: Zdarzenia monotoniczne, brak dublowania damage i emisji niezmienionych stanów co klatkę. Brak prawdziwych metadanych nie jest zastępowany przykładem. Limit/utrata danych nadaje jawne incomplete; błąd collectora zachowuje bufor i nie blokuje walki. Statyczny hosting nie wysyła do nieistniejącego endpointu.
- Poza zakresem: Publiczna analityka, backend, konta, trwała baza i interpretacja preferencji.
- Walidacja: Verify; T36/T44, limit bajtów, błędy transportu, przerwana próba, jedno cast/resolved i spójność z rzeczywistym damage.
- Zależności / ryzyka: Po M193–M194; bufor nie może usuwać początku bez oznaczenia niekompletności; istniejący sink wymaga dopasowania, nie zmiany starego formatu w ciemno.

### M196 — E0 — Obsługa sesji i eksport bez konsoli (`done`)

- Cel: Tester uruchamia warianty i odbiera komplet danych z ekranu harnessu.
- Zakres: Ekran Test Żywego Piekła, wybór uczestnika/warunku/seeda, restart, rejestr pomocy i obserwacji, wynik segmentu, eksport sesji do JSON oraz fallback pełnej kopii.
- Kryteria: Wszystkie trzy warianty i oba seedy uruchamiane bez edycji kodu. Eksport dostępny przed i po końcu, zawiera wszystkie próby/obserwacje sesji; download/clipboard mają jawny fallback. Ostrzeżenie o limicie i nietrwałej pamięci, przyciski ≥44×44 CSS px, brak zapisów E0 w profilu po wyjściu.
- Poza zakresem: Panel w zwykłym publicznym buildzie, dashboard chmurowy i rekrutacja testerów.
- Walidacja: Verify; T35–T37/T39, smoke pobrania i kopii JSON w EN/PL, menu portrait i walka landscape; poprawne odczytanie pełnego eksportu JSON. Analizę tego formatu dostarcza następnie M197.
- Zależności / ryzyka: Po M188/M195; brak ręcznego sklejania plików i brak wymogu konsoli na telefonie. Fizyczny eksport pozostaje późniejszą walidacją przed publicznym wydaniem, poza zależnościami roadmapy.

### M197 — E0 — Analyzer i protokół prób technicznych (`done`)

- Cel: Jeden eksport daje sprawdzalny raport techniczny i metryki per warunek.
- Zakres: Walidator metadanych/ciągłości, analyzer castów i czasu, generator raportu, instrukcja odtwarzalnych prób technicznych i opcjonalne pola obserwacji.
- Kryteria: Nie łączy różnych seedów/rewizji/presetów w nieoznaczoną średnią. Użyteczna zmiana wymaga dwóch kolejnych skutecznych castów różnych emiterów. Brak obserwacji oznacza unobserved, nie zero; awarie i wykluczenia pozostają w raporcie. Dane prób technicznych są jawnie oznaczone, bez fikcyjnych uczestników i wniosków o preferencjach.
- Poza zakresem: Prawdziwe badanie, wynik preferencji i statystyczne obietnice retencji.
- Walidacja: Verify; T38 i §17–18 na jawnie syntetycznych fixture’ach danych: brak końca, podwójny cast, mieszane rewizje, brak obserwacji, poprawny eksport M196.
- Zależności / ryzyka: Po M196; wyniki uszkodzone technicznie odróżnić od prawidłowej próby, w której gracz nie zrozumiał reguły.

### M198 — E0 — Walidacja techniczna harnessu (`done`)

- Cel: Harness ma zweryfikowaną technikę i jednoznaczną listę ograniczeń.
- Zakres: Kontrola scenariuszy E0, krótka macierz UI/renderera, lokalne pomiary sieci/klatki/pamięci i 20 krótkich restartów; wspólny indeks wyników w docs/validation/hell-roots/.
- Kryteria: Krytyczne techniczne T dla E0 zaliczone, zgodność off/gate i izolacja profilu potwierdzone. Na dostępnym środowisku p95 sieci ≤1 ms, p99 ≤2 ms, wzrost p95 klatki ≤max(2 ms,10% kontroli); stan/oprawa cel ≤4 MB bez eksportu, bez trendu zasobów po 20 restartach. Brak API pamięci oznacza liczniki i jawne ograniczenie, nie 0 MB.
- Poza zakresem: Pełne E2E, fizyczne urządzenia, ludzka ocena trudności i preferencji.
- Walidacja: Verify, krótki smoke oraz lokalne pomiary/restarty wykonywane przez agenta; raport wskazuje środowisko i surowe wyniki. Niedostępne fizyczne urządzenia nie blokują ukończenia.
- Zależności / ryzyka: Po M186–M197; regresje i błędy dostępnych kontroli wymagają naprawy. Wyniki lokalne nie dowodzą wydajności na telefonach.

### M199 — E0 — Techniczna kwalifikacja fixture’a (`done`)

- Cel: Fixture ma stabilną geometrię i odtwarzalny plan ekspozycji.
- Zakres: Kontrola obu seedów i C0/P1/N1, luki oraz okien presji; ograniczone poprawki fixture’a i zapis fixtureRevision/balanceRevision/presetHash.
- Kryteria: Test rzeczywistych plam potwierdza domknięcie luki przez 2–4 zabójstwa; scenariusz zapewnia ≥2 okna wyboru centrum/przedpole. Warianty mają zgodne parametry i plan spawnów. Brak ludzkiego pilota nie blokuje kwalifikacji technicznej.
- Poza zakresem: Badanie uczestników, ocena zabawy, osobne strojenie N1 i zmiana mechaniki.
- Walidacja: Verify, testy porównawcze fixture’a i krótki smoke obu seedów; wyniki dopisane do wspólnego indeksu walidacji.
- Zależności / ryzyka: Po M198; agent dobiera konserwatywne liczebności. Subiektywna trudność pozostaje niezweryfikowana i jest jawnie opisana.

### M200 — E0 — Techniczna gotowość integracji V1 (`done`)

- Cel: Potwierdzić kompletność technicznego E0 przed integracją wybranej sieci z normalnym runem.
- Zakres: Analiza eksportu przez M197, kontrola zgodności kontraktów, izolacji zapisów, pojedynczej emisji i kompletności wyników M186–M199.
- Kryteria: Eksport rzeczywistej próby technicznej przechodzi walidator; nie ma krytycznych regresji ani brakujących obowiązkowych kontroli dostępnego środowiska. Ograniczenia sprzętu, balansu i braku badania są zapisane. Po spełnieniu kryteriów agent przechodzi do M201 bez decyzji GO.
- Poza zakresem: 12 osób/36 prób, preferencje i decyzja właściciela; wybór sieci jest już rozstrzygnięty.
- Walidacja: Verify, analyzer M197 na eksporcie technicznym i kontrola dowodów we wspólnym indeksie; syntetyczne dane nie udają uczestników.
- Zależności / ryzyka: Po M199; brak ludzkich obserwacji jest oznaczany unobserved, nie blokuje V1 i nie staje się wynikiem pozytywnym.

### M201 — V1 — Organ po legalnym zdobyciu Pulse (`done`)

- Cel: Normalny run ujawnia jeden legalnie rozmieszczony organ bez dodatkowego wyboru.
- Zakres: Kuratorowane punkty 280–360 od obrysu, osobny seed, walidacja świata/przeszkód/znaczników, ujawnienie po modalach i fallback placement_failed.
- Kryteria: Bez Pulse nic nie powstaje; pierwsze zdobycie ujawnia po powrocie do walki w ≤1,2 s aktywnego czasu. Jeden stały organ bez kolizji/HP/aggro, ranga nie odtwarza go. Brak kandydata pozostawia zwykły Pulse i nie ponawia co klatkę. Ujawnienie nie maluje drogi i nie daje castu.
- Poza zakresem: Wymuszanie Pulse w draftach, dodatkowy modal, nowe punkty poza kuratorowaną pulą i produkcyjna oprawa.
- Walidacja: Verify; T30–T31/T40/T44, deterministyczne rozmieszczenie, smoke zdobycia/pauzy/fallbacku w normalnym runie.
- Zależności / ryzyka: Po technicznej kwalifikacji M200, bez dodatkowego potwierdzenia; konflikty z wydarzeniami i geometria Wrót wymagają bieżących adapterów.

### M202 — V1 — Integracja z pełną progresją runu (`done`)

- Cel: Organ współdziała z normalnym skażeniem, fortyfikacjami i finałem.
- Zakres: Naturalny wzrost/progi, I–III/Ascension, trzy ścieżki, modale/recovery, wydarzenia, Gabriel, koniec/replay i normalny settlement.
- Kryteria: 70% nie omija drogi, odłączenie nie cofa maksimum i 90% Ascension; inne fortyfikacje pozostają przy prawdziwych Wrotach. Jeden damage/kill/settlement, boss bez odrzutu, brak ataku po końcu. Restart/replay tworzy poprawny świeży stan, bez podwójnego cooldownu i resztek E0.
- Poza zakresem: Nowi przeciwnicy, balans buildów, zmiana nagród, finale-specific kasowanie sieci i redesign runu.
- Walidacja: Verify; T20–T34/T41 i regresje zdarzeń/settlementu, krótkie scenariusze integracyjne; M206 obejmuje końcową integrację, a pełne mecze i fizyczny sprzęt pozostają poza przebiegiem.
- Zależności / ryzyka: Po M201; izolacja E0 nie może zostać przeniesiona do normalnego runu. Brak dowodu pełnego replaya starej gry nie uzasadnia deklaracji deterministyczności całości.

### M203 — V1 — Produkcyjna oprawa organu (`done`)

- Cel: Stan przedpola jest czytelny w istniejącym języku wizualnym gry.
- Zakres: Minimalne rastry/animacje organu i żyły, VFX Pulse właściwego promienia, audio zmian, cleanup i reduced motion przez obecny pipeline.
- Kryteria: Produkcyjny organ i jedna prawdziwa trasa pozostają czytelne bez stałego pierścienia oraz podpisu stanu; reakcja organu/żyły, hinty i VFX castu nie zasłaniają telegraphów. Pojedyncza emisja pozostaje zgodna z castem; harness zachowuje diagnostykę stanów.
- Poza zakresem: Nowa anatomia Lewiatana, przemalowanie areny, pełna paczka NEXT i sterowanie mechaniką z animacji.
- Walidacja: Verify; T42, interaktywny smoke WebGL/Canvas, reduced motion/mute, stanów i cleanupu bez nowych niezależnych zegarów.
- Zależności / ryzyka: Po M202; assety powstają w tym milestone’u bez osobnego zatwierdzania wariantu; budżet pamięci/oprawy z §21 obowiązuje razem z M206.

### M204 — V1 — HUD i nauka w normalnej grze (`done`)

- Cel: Gracz rozpoznaje ofertę Pulse i stan przedpola bez nowego panelu zarządzania.
- Zakres: Wiersz karty z możliwością projekcji, kontekstowe hinty EN/PL, wspólny cooldown i emiter, podporządkowany Wrotom znacznik poza ekranem, landscape i modale portrait.
- Kryteria: Karta czyta aktualne profile; bez Pulse/flagą off nie ma pustego HUD-u. Maks. trzy hinty na ekspozycję bez zaległej kolejki; kamera nie skacze do organu. HUD pokazuje emiter i cooldown bez stałego tekstu połączenia/tłumienia; UI nie zajmuje obszaru joysticka ani nie przechwytuje sterowania.
- Poza zakresem: Pełna walka portrait, nowa kolekcja, wynik nagradzający przełączanie i opcjonalna statystyka wyniku V1.
- Walidacja: Verify; T31–T34/T42, EN/PL i cztery viewporty według HR-D01, smoke klawiatury/dotyku/gamepada oraz obrotu w modalu.
- Zależności / ryzyka: Po M203; priorytet alarmu Wrót i istniejących modali ważniejszy od prezentacji organu.

### M205 — V1 — Sprawdzone wyłączenie funkcji (`done`)

- Cel: Wyłączenie przywraca bazową grę bez utraty danych gracza.
- Zakres: Testowany rollback flagi i wejścia harnessu w zwykłym buildzie, zgodność off i czystego gate, ciągłość profilu po E0/V1/off.
- Kryteria: Off nie wykonuje BFS, nie tworzy organu/HUD-u i nie pozostawia eksperymentalnej ścieżki URL. Testy różnicowe nie wykazują zmiany Pulse; Żar, zakupy, historia i odkrycia pozostają niezależne od flagi. Udostępniony build nadal domyślnie off do odbioru.
- Poza zakresem: Faktyczne wdrożenie, zmiana dostępu repo, commit/push i usuwanie raportów badania.
- Walidacja: Verify; T30/T37 oraz różnicowe §20.3, smoke builda z off i prób niedozwolonego uruchomienia presetu.
- Zależności / ryzyka: Po M204; publikacja i przełączenie produkcyjne wymagają odrębnego jawnego zlecenia po M206.

### M206 — V1 — Końcowa walidacja integracji (`done`)

- Cel: Cały zakres M186–M206 jest zaimplementowany i sprawdzony w dostępnym środowisku.
- Zakres: Techniczna integracja trzech ścieżek, rang/Ascension, wydarzeń/finału, sterowania/eksportu, rollbacku, wydajności i stabilności; krótkie scenariusze zamiast pełnych meczów.
- Kryteria: Techniczne T01–T44 i UX są zweryfikowane testami oraz dostępnym smoke zgodnie z HR-D08. Raport podaje środowisko, renderer, treść buildu i rzeczywiste pomiary. Brak fizycznego iOS/Androida, pełnych runów lub niedostępnej metryki pamięci pozostaje NIEZBADANE i nie blokuje ukończenia implementacji. Regresje dostępnych kontroli są naprawione.
- Poza zakresem: Publikacja, NEXT, pełne playtesty, ciężkie E2E i zastępowanie fizycznego testu emulacją.
- Walidacja: Verify bieżącej wersji, krótki smoke WebGL/Canvas w dostępnych przeglądarkach, lokalne porównanie wydajności z kontrolą, 20 krótkich restartów i końcowa walidacja integracji całego wyniku.
- Zależności / ryzyka: Po M202–M205, bez ręcznego odbioru. Ukończenie roadmapy pozostawia wynik niecommitowany; fizyczna walidacja przed publicznym wydaniem jest osobnym późniejszym etapem.

## Ukończone przyrosty

Wszystkie poniższe milestone’y są `done`. Szczegółowe mapowania PRD, warunki odbiorów, raporty i linki do kontraktów zachowuje [indeks zamkniętych przyrostów](docs/archive/roadmap/2026-09-13-completed-index.md).

| Wydanie / zakres | Ukończona praca | Szczegóły |
| --- | --- | --- |
| <a id="ukończone-poprawki-v0211"></a>v0.21.1 | Oczyszczenie atlasów i usunięcie stałej szczęki Devouring Maw; bez nowego milestone’u | [STATUS](STATUS.md#wydanie-v0211--czyste-animacje) |
| <a id="ukończony-przyrost--anatomia-lewiatana-v0210"></a>v0.21.0 | M182–M185 — anatomia Lewiatana | [Archiwum](docs/archive/roadmap/v0.21.0-milestones-182-185.md) |
| <a id="ostatnio-ukończony-przyrost"></a>v0.20.0 | Animacje przemian i fullscreen Safari; bez nowego milestone’u | [Indeks](docs/archive/roadmap/2026-09-13-completed-index.md) |
| v0.19.0 | EN/PL i kompaktowe menu; bez nowego milestone’u | [Historia odbioru](https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/STATUS.md) |
| v0.18.0 | M181 — „Przed oblężeniem” | [Archiwum](docs/archive/roadmap/v0.18.0-milestone-181.md) |
| <a id="zakończony-plan--księga-prób"></a>v0.16.0 / PRD 014 | M173–M180 — Księga Prób | [Archiwum](docs/archive/roadmap/prd-014-milestones-173-180.md) |
| <a id="zakończony-plan--doktryny-krucjaty"></a>v0.15.0 / PRD 013 | M167–M172 — doktryny krucjaty | [Archiwum](docs/archive/roadmap/prd-013-milestones-167-172.md) |
| <a id="ukończony-przyrost-v0140"></a>v0.14.0 | M162–M166 — wydarzenia terenowe | [Archiwum](docs/archive/roadmap/v0.14.0-milestones-162-166.md) |
| <a id="wydanie-v0130"></a><a id="drobne-poprawki-po-m161"></a><a id="ukończony-plan-prd-012"></a>v0.13.0 / PRD 012 | M159–M161 — druga trójka synergii i skróty kolekcji | [Archiwum](docs/archive/roadmap/v0.13.0-milestones-159-161.md) |
| <a id="ostatnio-ukończone-przyrosty"></a>v0.12.0 / PRD 012 | M151–M158 — pierwsze synergie, kolekcja i kwalifikacja | [Archiwum](docs/archive/roadmap/v0.12.0-milestones-151-158.md) |
| <a id="wcześniej-ukończone-przyrosty"></a>v0.10.0–v0.11.2 | M135–M150 — UI, fullscreen i warstwy Wrót | [Archiwum](docs/archive/roadmap/v0.10.0-v0.11.2-milestones-135-150.md) |
| v0.9.0 | M122–M134 — meta-progresja | [Archiwum](docs/archive/roadmap/v0.9.0-milestones-122-134.md) |
| v0.8.4–v0.8.5 | M119–M121 — świat i muzyka | [Archiwum](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md) |

## Archiwum wcześniejszych milestone’ów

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
- [M112–M117 — poprawki playtestów, Gate Draft i animowana fosa](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md)
- [M118 — zakładki informacyjne na ekranie startowym](docs/archive/roadmap/v0.8.3-milestone-118.md)
