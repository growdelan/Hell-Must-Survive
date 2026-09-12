# Kontrakt animacji, VFX i audio — PRD 007

## Status i granica

Dokument opisuje realizowany przyrost PRD 007 dla istniejącego buildu `v0.6.1`. Źródłem wymagań produktowych jest [`prd/007-animacje-vfx-i-audio.md`](../../prd/007-animacje-vfx-i-audio.md).

Przyrost zastępuje statyczną prezentację i abstrakcyjne rysunki akcji prostą oprawą hybrydową. Nie zmienia statystyk, hitboxów, cooldownów, harmonogramu fal, ekonomii ani reguł progresji. Jedyną zamierzoną zmianą wpływającą na odbiór trudności jest usunięcie czytelnych geometrycznych telegraphów po dostarczeniu zastępującego je VFX.

## Projekt przemian Awakens / Ascendant — 2026-09-12

Następca kierunku wizualnego: [anatomia Lewiatana](leviathan-body-redesign.md), M182–M185 `done`. Użytkownik zgłosił, że mutacje i przemiany za słabo zmieniają ciało. Poniższy opis dokumentuje wdrożenie v0.20.0; nowy projekt zastępuje jego docelowy kierunek oprawy, został wdrożony dla v0.21.0 i odebrany przez użytkownika. Kontrakt rzeczywistego recovery pozostaje obowiązujący.

Status: wdrożone w zakresie v0.20.0 (stan publikacji w [STATUS](../../STATUS.md)); historyczny branch `codex/awakens-ascension-vfx`, baza `2e367a1d36190e17c0b0755f8cbcb4d17de62c23`. Dotyczy transformacji Lewiatana; użytkownik potwierdził, że użyte w zleceniu „ascension” oznacza drugi etap postaci, czyli Ascendant. Osobne Gate Ascension nie należy do tego projektu. Adapter `TransformationPresentation` zastępuje bursztynowe wypełnienie i obwód usuniętego `RunScene.renderTransformationRecovery`.

Cel: przemiana pokazuje nową formę oraz rzeczywiste recovery. Obecny krąg jest nieruchomy względem postaci i nie odróżnia leczenia, ochrony ani jednorazowego przemieszczenia wrogów. Projekt nie zmienia progów 4/10, statystyk, obrażeń, hitboxów, RNG, audio ani momentu wykonania mechaniki.

| Etap | Choreografia od pierwszej aktywnej klatki | Znaczenie |
| --- | --- | --- |
| Awakens — Pęknięcie powłoki | 0–180 ms: lokalne pęknięcie powłoki przy ciele i ujawnienie warstwy ścieżki. 0–350 ms: krótkie, nieregularne smugi odrzutu z punktu transformacji. 180–550 ms: odłamki rozchodzą się, strugi regeneracji zbierają się w ciele. Do końca ochrony: cienka, fragmentaryczna osłona sylwetki wygasa. | Pierwsza moc przebija się na zewnątrz; postać odzyskuje siły i dostaje chwilę bezpieczeństwa. |
| Ascendant — Koronacja bestii | 0–200 ms: pionowe rozwarcie płatów mocy, krótki ruch prezentacji ku górze. 0–350 ms: mocniejszy wyrzut smug odrzutu. 200–600 ms: płaty otwierają się w większą, rogatą sylwetkę wokół istniejącej formy Ascendant. 600–1200 ms: płaszcz unosi się i rozprasza, osłona wygasa, docelowa forma pozostaje. | Kulminacja wybranej ścieżki, wyraźnie większa od pierwszego przebudzenia. |

Materiały ścieżek: Gluttony — ciemna tkanka, karminowe pęknięcia i kościane płaty; Abyss — czarne szczeliny, ametystowe krawędzie i rozciągnięte pasma pustki; Hellspawn — zwęglona skorupa, żar w pęknięciach i rozchylające się kolce. Różnić także kontur i ruch, nie tylko kolor. Po uwagach użytkownika oprawę przebudowano: nowy atlas `public/assets/fx/leviathan/transformation-shells-v2.png` zawiera sześć malowanych form (3 × 2, komórki 512 px), animowanych jako niezależne połówki. Awakens rozrywa skorupę na boki, Ascendant rozwija większy płaszcz rogów ku górze. Pełne 16-klatkowe sekwencje kolców, szczeliny i ognia tworzą erupcję pod postacią. Bez geometrycznych trójkątów. Atlas powstał przez wbudowane imagegen, na podstawie istniejących VFX; skrót promptu: sześć pustych w środku osłon z mięsa/kości, ametystowych macek i lawowego pancerza, dwie fazy przemiany, malarskie dark fantasy. Tło czarne jest składane przez SCREEN (także Canvas); plik nie deklaruje kanału alfa. Bez nowych zależności. Koronacja nie przyznaje kosmetycznej Korony Zdobywcy i nie przykrywa wyposażonej korony.

Czytelność skutków:

- Odrzut: jeden krótki wyrzut smug z zapamiętanego punktu zdarzenia, bez pełnego okręgu i wypełnienia strefy. Rozliczenie przemieszczenia pozostaje natychmiastowe; smugi są śladem rezultatu, nie nadchodzącym trafieniem. Nie dodawać reakcji odrzutu Gabriela ani udawać obrażeń.
- Leczenie: strugi do ciała i pojedynczy komunikat rzeczywiście odzyskanego HP; przy pełnym HP brak liczby leczenia. Uwzględnić także rzeczywiste leczenie przy aktywacji wariantu, bez podwójnego raportowania. Nie kodować wartości procentowej na sztywno w animacji.
- Ochrona: lekka, otwarta osłona przy postaci, która podąża za ruchem i znika dokładnie z `transformationProtectionUntilMs`. Bazowo Awakens 900 ms, Ascendant 1200 ms; Void Shelter przedłuża ochronę do 2000 ms, bez przedłużania wybuchu. Second Heart zmienia leczenie, nie czas ochrony.
- Usunięcie slow: zerwanie krótkich pasm przy stopach tylko gdy faktycznie usunięto spowolnienie.
- Krótka lokalizowana etykieta etapu i ścieżki; dla pierwszego Awakens również nazwa aktywowanego wariantu. Nazwa pochodzi z istniejącego katalogu Kuźni (bazowo Infernal Rebirth); szczegółowy opis trwałego bonusu pozostaje w Kuźni. Krótka etykieta świata pokazuje etap, ścieżkę, wariant i rzeczywiste leczenie, bez nowych obietnic efektów. Komunikat nie blokuje sterowania ani nie wymaga potwierdzenia.
- Kolejne Awakens ścieżek dostają krótkie ujawnienie odpowiedniej warstwy bez powtórnego leczenia, osłony i odrzutu. Nie podłączać ich do kolejki mechanicznego recovery.

Integracja: osobny adapter prezentacji przyjmuje etap, ścieżkę, origin, aktywny czas, rzeczywiste leczenie, koniec ochrony i informację o usuniętym slow. `RunScene` przekazuje wynik po istniejącym rozliczeniu recovery i opróżnieniu modali. Wspólny batch Awakens + Ascendant prezentuje dominujący Ascendant oraz obie nazwy etapów, jedno łączne rzeczywiste leczenie i osłonę do rzeczywistego końca ochrony. Nie dublować rozliczeń. Przejścia czysto wizualne wykrywać osobno z flag ścieżek.

Warstwy i ograniczenia: ślady odrzutu na ziemi, odłamki i osłona przy aktorze zgodnie z zasłanianiem przez Wrota; tekst nad postacią bez zasłaniania HUD. Bez pełnoekranowego błysku, shake i blokady ruchu. Maksymalnie jeden aktywny zespół przemiany postaci; ponowne zdarzenie scala/przełącza prezentację. Czas oparty na `activeTimeMs`; pauza zatrzymuje całość. Śmierć, restart i shutdown usuwają prezentację oraz nasłuchy. Nie losować z domenowych strumieni RNG.

Kryteria odbioru wdrożenia: oba etapy rozpoznawalne po ruchu i sylwetce w trzech ścieżkach; brak starego kręgu recovery; komunikaty EN/PL odpowiadają realnym skutkom; osłona dokładnie pokrywa czas ochrony, także Void Shelter; brak fikcyjnego leczenia przy pełnym HP i recovery przy drugim Awakens. Krótki smoke obejmuje desktop/landscape, pauzę, ruch, Wrota, restart, oba progi razem i warianty. Minimalne testy chronią synchronizację ochrony, scalenie zdarzeń i brak podwójnego recovery; istniejące testy domeny pozostają. Pełne `./scripts/verify.sh` po implementacji. Ciężkie E2E, pełne runy i fizyczne urządzenia pozostają po stronie użytkownika.

## Model prezentacji

- Rasterowe sprite sheety są używane tam, gdzie akcja zmienia sylwetkę: bezczynność, ruch, atak, trafienie i śmierć.
- Krótkie tweens mogą realizować oddech, kołysanie, puls, odrzut, skalę, obrót i reakcję UI.
- Osobne, limitowane VFX realizują pociski, smugi, wybuchy, strefy, trafienia, efekty statusów i przemiany świata.
- Każdy aktor używa priorytetu stanu `death > hit > attack > move > idle`. Stan wyższy może przerwać niższy, ale prezentacja nie opóźnia rozliczenia domenowego.
- Animacja ataku rozpoczyna się na istniejącej granicy rozpoczęcia akcji, a trafienie i rezultat na istniejącej granicy jej rozliczenia. Klatki nie sterują obrażeniami ani ruchem.
- Pauza świata zatrzymuje animacje i VFX zależne od aktywnego czasu. Animacje modalnego UI mogą działać podczas pauzy, ale nie mogą zmieniać aktywnego czasu ani blokować wejścia po zakończeniu przejścia.
- Obiekty wracające do puli resetują animację, klatkę, tint, alpha, skalę, rotację i aktywne tweens.

## Assety i katalog

- `public/assets/characters/` zachowuje bazowe ilustracje jako referencje stylu; animowane warianty trafiają do jednoznacznych podkatalogów lub atlasów w `public/assets/`.
- Manifest assetów rozróżnia co najmniej obraz statyczny i sprite sheet z wymiarami klatki. `BootScene` ładuje oba typy z jednego typowanego katalogu.
- Definicja animacji wskazuje klucz sprite sheetu, klatki, FPS, powtarzalność i stan końcowy. Wartości te należą do prezentacji, nie do definicji balansu.
- Produkcja wymaga wszystkich assetów objętych macierzą. Proceduralny tryb deweloperski może pozostać narzędziem awaryjnym, ale nie jest dowodem ukończenia elementu.
- Nie ustala się jednej liczby klatek dla wszystkich rodzin. Każda używa najmniejszej liczby, która daje rozpoznawalny ruch i zachowuje obecną sylwetkę.
- Nowa zależność runtime nie jest wymagana; Phaser 3 obsługuje sprite sheety, animacje, tweens i pule.

## Macierz postaci i jednostek

| Rodzina | Elementy | Wymagane stany | Milestone |
| --- | --- | --- | --- |
| Gracz | Lewiatan i jego aktywne warstwy mutacji | idle, move, bazowy attack, hit, death; warstwy mutacji podążają za ruchem | M87 |
| Piechota | Penitent, Crusader, Templar | idle, move, contact attack, hit, death | M90 |
| Dystans i wsparcie | Longbowman, Priest, Exorcist | idle, move, basic/ability attack, hit, death | M91–M92 |
| Ciężkie role | Paladin, Siege Engine | idle, move, charge/siege attack, hit, death | M93 |
| Pomiot | Larva, Parasite, Hellspawn, Imp | maturing/seeking/hunting odpowiednio do typu, attack, hit lub birth, death/despawn | M94–M95 |
| Boss | Sir Gabriel, the Unbroken | entry, idle, move, cztery attacks, hit, phase transition, death | M96 |

Stany niewystępujące w zachowaniu jednostki nie wymagają sztucznej animacji. Bazowe rasterowe projekty pozostają rozpoznawalne; PRD 007 nie jest redesignem.

## Macierz akcji Lewiatana i pomiotu

| Rodzina | Akcje i zależne upgrade’y | Prezentacja | Milestone |
| --- | --- | --- | --- |
| Bazowa | automatyczny atak, trafienie, otrzymanie obrażeń, porażka | animacja właściciela, VFX toru/trafienia i cue | M87 |
| Gluttony | Devouring Maw, Feast of Flesh, Bottomless Stomach, Ruptured Belly, Second Mouth | paszcze, połknięcie, leczenie/wzrost, eksplozja i trafienie | M88 |
| Abyss | Grasp of the Abyss, Many-Armed Horror, Drag Them Below, Abyssal Reach, Eyes of the Deep, Feeding Tentacles | uderzenia macek, chwyt, przyciągnięcie, przekazanie do paszczy i trafienie | M89 |
| Hellspawn | Brood Within, Parasitic Birth, Infernal Spines, Living Carcass, Broodmother, Brood Feast, Tentacled Brood | larwa/kokon, narodziny, zakażenie, kolec, atak pomiotu i eksplozja śmierci | M94–M95 |
| Transformacje | trzy Awakens, trzy warianty Ascendant i aktywne warstwy 18 kart | ruch warstw, przejście progu i utrzymanie właściwej sylwetki | M87–M89 i M94–M95 z właścicielem rodziny |

Pasywny upgrade bez osobnej granicy akcji nie otrzymuje sztucznego ataku. Musi jednak być reprezentowany przez poruszającą się warstwę mutacji albo wspólny efekt rezultatu, jeśli obecnie ma widoczny skutek w świecie.

## Macierz przeciwników i Gabriela

| Właściciel | Akcja | Zastępująca prezentacja | Milestone |
| --- | --- | --- | --- |
| Wszystkie standardowe role | podstawowy atak na Lewiatana lub Wrota | animacja ataku, kontakt/trafienie i rodzinna odmiana audio | M90–M93 |
| Longbowman | projectile | naciągnięcie/strzał, rasterowy pocisk i trafienie | M91 |
| Priest | support, consecration | gest, aura wsparcia albo utrzymująca się strefa | M92 |
| Exorcist | exorcism | gest i utrzymująca się strefa tłumienia | M92 |
| Paladin | charge-impact | zamach/szarża, smuga i impakt | M93 |
| Siege Engine | siege-impact | przygotowanie, wystrzał i impakt przy Wrotach | M93 |
| Gabriel | charge, wide-strike, aura, beam | cztery odrębne animacje i VFX rezultatu | M96 |
| Gabriel | wejście, escort, przejście fazy, purge, śmierć | osobne VFX zdarzeń i reakcje sylwetki | M96 |

Mechaniczne czasy przygotowania nadal istnieją, lecz geometryczne linie, okręgi i wypełnienia ostrzegawcze są usuwane po wdrożeniu zastępującej prezentacji. Nowe animacje mogą naturalnie poprzedzać wykonanie, ale nie mają obowiązku czytelnie ujawniać obszaru ani dokładnego momentu trafienia.

## Macierz Corruption

| Rodzina | Efekty | Milestone |
| --- | --- | --- |
| Crimson Dominion | aktywność na Corruption, leczenie ciągłe i po śmierci, redukcja obrażeń, próg 70% | M97 |
| Abyssal Dominion | wpływ na ruch/zasięg, rift, przyciągnięcie i próg 70% | M98 |
| Infernal Brood | ogień, narodziny Impa, spikes i próg 70% | M99 |
| Wspólne progi | Living Hell, Infernal Growth, Hell Claims All oraz wybór specjalizacji | M97–M99 i M104–M105 |

Każda specjalizacja zachowuje obecną paletę i materiał: krew/tkanka, kości/szczeliny albo kolce/ogień. Nakładające się efekty używają limitowanych puli zgodnych z profilem wydajnościowym.

## Macierz Gate Fortifications

| Rodzina | Fortyfikacje i zdarzenia | Milestone |
| --- | --- | --- |
| Obrażenia obszarowe | Hellfire Moat, Flames of Retaliation, Infernal Pulse | M100 |
| Artyleria | Infernal Artillery, Demonic Battlements/Hellwatcher | M101 |
| Kontrola i sustain | Chains of Damnation, Soul Furnace | M102 |
| Egzekucja i oznaczenie | Maw Beneath the Gate, Brand of Ruin | M103 |
| Wrota | otrzymanie obrażeń, Soul Ward, draft, Ascension i zniszczenie | M102–M104 |

Ranga i Ascended mogą zmieniać liczbę, skalę, intensywność lub wariant istniejącego VFX bez wymagania osobnego atlasu dla każdej wartości. Efekt nadal musi być rozpoznawalny jako konkretna fortyfikacja.

## Interfejs i świat

- HUD reaguje na zmianę HP, Souls, poziomu, fazy, Corruption i zagrożenia Wrót krótkim tweenem bez utraty czytelności wartości.
- Level-up, wybór Corruption, Gate Draft, pauza, transformacja, zmiana fazy i wynik mają spójne wejście, reakcję wyboru i wyjście. Przejście nie dodaje potwierdzenia ani nie blokuje dostępnego sterowania.
- Arena otrzymuje subtelną animację atmosfery. Wrota, Souls i warstwy Corruption dostają ruch odpowiadający stanowi, ale nie zasłaniają postaci ani efektów akcji.
- Mobilny portrait zachowuje aktualną kolejność i interaktywność Gate Draftu; animacje respektują safe area i `100dvh`.

## Audio proceduralne

- Istniejące WebAudio pozostaje jedynym źródłem audio w PRD 007. Końcowy miks walki zachowuje wyłącznie trafienie Wrót, trafienie Lewiatana oraz wspólny dźwięk bezpośrednich ataków Lewiatana z rodzin bazowej, Gluttony i Abyss.
- Souls, pomiot, Corruption, wykonania standardowych przeciwników, Gabriel oraz ofensywne i podtrzymujące efekty Wrót nie generują dźwięku. Okazjonalne cue progresji, draftu, fazy i wyniku pozostają aktywne.
- Sterownik filtruje zbędne cue przed syntezą, grupuje bezpośrednie ataki Lewiatana w jednej rodzinie oraz zachowuje cooldown i limit całkowitego gainu.
- Audio odblokowuje się wyłącznie po geście. Pauza nie uruchamia nowych cue świata; aktywne krótkie głosy nie mogą pozostać zapętlone po pauzie, zakończeniu runu ani zniszczeniu sceny.
- UI zachowuje obecne cue progresji, draftu, wyniku i faz, rozszerzone tylko tam, gdzie wymaga tego animacja przejścia.

## Harness i walidacja wizualna

- Deweloperski `presentation showcase` pozwala wybrać rodzinę z macierzy i wymusić jej stany lub akcje bez pełnego runu. Nie jest dostępny w produkcji i nie zapisuje telemetrii balansu.
- Showcase używa tej samej typowanej definicji prezentacji co gra; nie może stanowić osobnej implementacji efektu.
- Każdy milestone ma ręczny smoke w showcase oraz reprezentatywny smoke w normalnej scenie. Test jednostkowy jest wymagany tylko dla ważnego kontraktu stanu, manifestu, resetu puli, pauzy albo niezmienności momentu rozliczenia.
- Usunięcie telegraphu wymaga testu regresyjnego potwierdzającego niezmienione `telegraphMs`, moment wykonania, zasięg, obrażenia i liczbę trafień.
- Końcowa bramka obejmuje pełny run desktop, mobile landscape, Gate Draft w mobile portrait i reprezentatywną końcówkę wydajnościową 60/30 FPS.

## Ryzyka i granice akceptacji

- Brak czytelnych telegraphów jest zaakceptowaną decyzją produktową, lecz może zwiększyć trudność. Rebalans po playteście nie należy do PRD 007.
- Pełne pokrycie jest kontrolowane przez powyższą macierz. Nowa funkcja dodana po rozpoczęciu PRD wymaga jawnego dopisania do macierzy, a nie milczącego rozszerzenia milestone’u.
- Współdzielenie assetu lub cue jest dopuszczalne tylko wtedy, gdy akcje pozostają rozpoznawalne i nie wyglądają jak brak oprawy.
- Nie powstaje ustawienie ograniczonego ruchu. Efekty nadal nie mogą blokować UI, wejścia ani stabilności renderowania.
- Pamięć tekstur, preload, liczba VFX i polifonia audio są mierzone podczas realizacji; przekroczenie celu wydajności wymaga uproszczenia prezentacji, nie zmiany mechaniki.

## Decyzje zamknięte

- Obowiązuje model hybrydowy sprite sheet + tween + VFX.
- Istniejący styl jest wiążący i nie podlega redesignowi.
- Zakres obejmuje wszystkie rodziny postaci, akcji, Corruption, Gate, UI, arenę i audio wskazane w macierzy.
- Finalne nagrane audio, muzyka i ustawienie ograniczonego ruchu pozostają poza zakresem.
- Nie ma otwartej decyzji produktowej blokującej implementację M87.
