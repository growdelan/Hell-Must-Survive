# Lewiatan — ciało zbudowane z wyborów

Projekt wizualny z 2026-09-12, przygotowany na zlecenie użytkownika na branchu `codex/leviathan-body-redesign`, baza `8046d9afd3cb29c246c3ec53b2923a0ea8f7d452`. Kierunek i pełną animację zaakceptowano; implementacja M182–M185 ukończona (`done`) dla v0.21.0, z pozytywną samooceną i odbiorem użytkownika po meczu każdym buildem. Grafika koncepcyjna nie jest atlasem produkcyjnym ani dowodem działania w grze.

## Cel i granice

Każda wybrana karta postaci pozostawia czytelną zmianę jej anatomii. Rangi rozwijają ten sam organ; Awakens przebudowuje proporcje i materiał ciała; Ascendant utrwala kulminacyjną formę. Po wygaśnięciu wszystkich VFX gracz nadal widzi, czym stał się Lewiatan. Zachowujemy jego tożsamość: pionowe złote oko, centralną paszczę, rogi z kości oraz mięsiste macki. Sylwetka pozostaje lewitującą, groteskową bestią widzianą z obecnej kamery gry.

Zakres obejmuje 15 kart w rangach I–III, trzy jednorazowe hybrydy, trzy Awakens, trzy Ascendant, zgodność z wariantami Kuźni, animację ciała i przejścia. Karty fortyfikacji nadal zmieniają Wrota; nie otrzymują fikcyjnej mutacji Lewiatana. Istniejące efekty Corruption i synergii zachowują mechaniczne znaczenie; ich przebudowa nie jest częścią tego zadania, lecz trzeba sprawdzić ich współistnienie z nowym ciałem.

Bez zmian balansu, progów 4/10, hitboxa, zasięgów, obrażeń, timingu recovery, RNG, audio, zapisu profilu i replaya. Bez nowej postaci, areny, ekranu konfiguracji wyglądu i nowych zależności. Zmiany kodu realizują wyłącznie ten zakres prezentacji.

## Diagnoza v0.20.0

`LeviathanPresentation.redrawRaster` ustawia osobny obraz dla każdej karty pod kątem i w odległości od środka, z niezależnym falowaniem. `GameArt.getUpgradeVisualStates` wyznacza odległości 43–59 px, dla hybryd 65 px. Obrazy mutacji mają głębokość 2.82–2.90, przy bazowym sprite na 3. Awakens to obrazy na 2.66, a wspólna obracana ozdoba Ascendant na 2.62. Podstawowy atlas animacji nadal pokazuje tę samą anatomię.

Przejściowe powłoki w `TransformationPresentation` częściowo są już przed ciałem (3.5/3.65); problemem nie jest wyłącznie kolejność warstw. Efekt otwiera się wokół niezmienionego centrum i wygasa. Samo podniesienie depth albo powiększenie obecnych obrazów nie daje trwałej przemiany.

## Kierunek artystyczny

![Koncepcja trwałej ewolucji ciała](assets/leviathan-body-redesign-v1.png)

Plansza jest punktem odniesienia dla anatomii i materiałów. Pokazuje przykładowe rozwinięte buildy, nie obiecuje wszystkich narysowanych organów za sam próg Awakens. Organy kart pojawiają się wyłącznie przy posiadaniu odpowiedniej karty. Docelowe części wymagają uproszczenia detali w rozmiarze gameplay, wspólnego rejestru klatek i prawdziwej przezroczystości.

Malowane pikselowe krawędzie i kontrast zgodny z obecnym sprite’em. Karminowa tkanka, przybrudzona kość, głęboki fiolet i zwęglona skorupa; złote oko jest stałym punktem orientacji. Żar i fiolet służą niewielkim akcentom. Powierzchnie ciała są nieprzezroczyste, składane normalnie z kanałem alfa. SCREEN pozostaje wyłącznie dla chwilowej emisji światła. Bez stałego halo, orbitujących ikon i obracającej się korony Ascendant. Korona Zdobywcy pozostaje osobną kosmetyką.

| Ścieżka | Mutacje przed progiem | Awakens — trwałe ciało | Ascendant — trwałe ciało |
| --- | --- | --- | --- |
| Gluttony | Cięższa żuchwa, tkanka podgardla i brzucha; wybrane organy wrastają w boki | Tułów szeroki i nisko osadzony; żebra rozsuwają się wokół gardzieli, mięsiste fałdy wyraźnie zmieniają obrys | Paszcza dominuje w tułowiu, podwójny kostny zawias i odsłonięty brzuch; sylwetka ciężkiego pożeracza |
| Abyss | Ramiona wyrastają z barków; oczy i przyssawki są osadzone w skórze | Wąski tułów rozchodzi się wokół ciemnej szczeliny; dłuższe, wygięte kończyny zachowują kontakt z barkami | Rozwarta klatka wokół pionowej pustki, wielostawowe ramiona; wyraźne prześwity między kończynami |
| Hellspawn | Komory lęgowe pod skórą, płyty i kolce wyrastające z grzbietu | Grzbiet staje się segmentowanym gniazdem, boczne płyty tworzą ciężkie barki | Zwęglony, wysoki pancerz inkubatora, duże zintegrowane komory i grzebień kolców; widoczna twarz bestii |

Rozmiar roboczy: względem obecnego pola prezentacji 112×149 px, obrys spoczynkowy całego ciała maksymalnie 1.15× przed Awakens, 1.30× po Awakens i 1.45× po Ascendant. To granice do weryfikacji w M182, nie nowy rozmiar kolizji. Różnica wynika przede wszystkim z proporcji i pustych przestrzeni. Kończyny w trakcie istniejącego ataku mogą wychodzić poza obrys; ich grafika nie wyznacza zasięgu. Środek ruchu i kontakt z ziemią pozostają stabilne.

## Mapa kart na anatomię

Każdy wiersz opisuje trwały wygląd w spoczynku. Ranga zastępuje poprzednią wersję części. Ruch organu przy akcji jest dodatkiem zależnym od rzeczywistego zdarzenia; nie udaje dodatkowych ataków lub proców.

| Karta | Ranga I | Ranga II | Ranga III |
| --- | --- | --- | --- |
| Devouring Maw | Duża animowana paszcza podczas ataku; bez dodatkowego organu na ciele | Ten sam sposób prezentacji | Ten sam sposób prezentacji |
| Feast of Flesh | Grube przewody od gardzieli do brzucha | Dwie szerokie wiązki po obu stronach | Mięsisty splot podgardla; impuls tylko przy realnym leczeniu |
| Bottomless Stomach | Wypukły dolny brzuch | Rozszerzone boczne fałdy | Ciężki brzuch z rozpartymi żebrami; ograniczony wspólnym obrysem |
| Ruptured Belly | Wyraźny szew na przedzie brzucha | Dwie rozwarte szczeliny | Duży rozszczep z podwiniętymi brzegami; krótki skurcz przy eksplozji |
| Second Mouth | Mała tylna szczęka widoczna przy dolnej krawędzi | Większa tylna szczęka z grubym zawiasem | Dwie szczęki na bokach zgodnie z istniejącym zachowaniem |
| Grasp of the Abyss | Jedno ramię przy barku | Grubsza nasada i wyraźniejszy chwytak | Ciężkie, segmentowane ramię; nie dodaje liczby atakujących ramion |
| Many-Armed Horror | Drugie ramię | Trzecie ramię | Czwarte ramię; nasady rozdzielone na barkach |
| Drag Them Below | Haki na wewnętrznej stronie ramion | Rząd zakrzywionych haków | Duże chwytne końcówki; forma wspólna z zasięgiem i hybrydami |
| Abyssal Reach | Wydłużony końcowy segment ramienia | Dłuższy segment środkowy | Smukłe, podwinięte ramiona; pełne wyprostowanie dopiero przy ataku |
| Eyes of the Deep | Para dodatkowych oczu w barkach | Oczy również przy nasadach ramion | Pasy oczu wzdłuż barków; główne oko nadal dominujące |
| Brood Within | Komora z larwalnym kształtem na grzbiecie | Dwie komory | Zespół trzech komór pod wspólną błoną; nie jest licznikiem jednostek |
| Parasitic Birth | Otwory wylotowe w bocznej tkance | Wydłużone szyjki otworów | Rozwarte, ząbkowane ujścia; nie pokazują narodzin, jeśli proc zaszedł przy zwłokach |
| Infernal Spines | Kostne ostrze w grzbiecie | Dłuższe ostrza barkowe | Grzebień ostrzy z przodu pancerza; wysuwanie zgodne z atakiem |
| Living Carcass | Pęknięta skorupa wokół komór | Szersze szwy i odsłonięta tkanka | Kościane rozpórki nad szczelinami; nie animuje fikcyjnej eksplozji Lewiatana |
| Broodmother | Dolny worek lęgowy | Worek podzielony na dwie komory | Duży segmentowany worek; skurcz tylko przy rzeczywistych narodzinach |

Hybrydy są jednorazowe: **Feeding Tentacles** dodaje zębate wewnętrzne krawędzie ramion i przewód do gardzieli; **Brood Feast** łączy gardziel z dolną komorą lęgową; **Tentacled Brood** osadza jaja i ujścia pasożytów w nasadach ramion. Nie tworzą osobnych satelitów i nie usuwają cech swoich składników.

## Składanie mieszanych buildów

Jeden zestaw części składa jedno ciało. Stałe miejsca: rdzeń/oko, szczęka, brzuch, barki, ramiona, grzbiet, dolny worek, powierzchnia skóry. Części mają wspólną perspektywę, oświetlenie, pivot i rejestr animacji. Nasada każdej kończyny zachodzi pod bark; żadna część nie unosi się obok ciała.

1. Rdzeń bazowy → forma `snapshot.firstAwakenedPath` → forma `snapshot.ascendantPath`. Oba pola istnieją w `RunSession`; resolver korzysta z nich bez własnej pamięci kolejności, losowania i nowego pola zapisu. Przed pierwszym przebudzeniem obowiązuje rdzeń bazowy.
2. Drugie/trzecie Awakens rozwija organy swojej ścieżki; nie zmienia przy każdym zakupie dominującego rdzenia. Ascendant ustala rdzeń do końca runu. Kupowanie późniejszych kart nadal aktualizuje ich organy.
3. Kolizje rozwiązuje kompozycja, nie ukrywanie karty: Bottomless Stomach zmienia kształt brzucha, Ruptured Belly jego przedni szew, Feast of Flesh boczne przewody, Broodmother dolną komorę. Wszystkie cztery cechy mogą współistnieć.
4. Grasp ustala grubość ramienia, Many-Armed liczbę, Reach długość, Drag haki, hybrydy powierzchnię i ujścia. Potrzebne są wspólne warianty ramion, nie nakładanie pięciu całych obrazów w to samo miejsce.
5. Brood Within zajmuje komory grzbietu, Spines środkowy grzebień, Parasitic Birth boki pancerza, Living Carcass szwy komór. Rdzenie trzech ścieżek mają odpowiadające sobie gniazda.
6. Każda posiadana karta musi zachować co najmniej jedną widoczną cechę także w gęstym buildzie. Gdy odczyt wymaga powiększenia, należy uprościć i powiększyć cechę, a nie dodawać blasku.

## Przemiana zachodząca na ciele

Wybór zwykłej rangi: po zamknięciu wyboru 120–240 ms miejscowego napięcia, rozwarcie szwu i osadzenie nowego organu; bez eksplozji całego aktora. Finalna część pozostaje widoczna. Przy kilku zmianach w jednym batchu wykonuje się jedno zsynchronizowane przejście.

Awakens: 0–120 ms ciało napina się przy zachowanym środku ruchu; 120–320 ms rozchodzą się szczęka/żebra/pancerz danej ścieżki; do 550 ms nowy rdzeń i organy osiadają. Gluttony otwiera zawias i wypycha brzuch, Abyss rozsuwa tułów i rozwija ramiona, Hellspawn unosi segmenty grzbietu i otwiera komory. Zmiana odbywa się przed kamerą na powierzchni ciała, po czym zostaje forma spoczynkowa.

Ascendant: 0–160 ms kompresja, 160–480 ms fizyczne rozwarcie dominującej anatomii, do 800 ms osadzenie końcowej formy. Nie ma powrotu do bazowego sprite’a po wygaśnięciu efektu. Czas animacji jest niezależny od czasu mechanicznej ochrony; już od rozpoczęcia przejścia obowiązuje prawdziwy stan domeny.

Odrzut nadal ma źródło w miejscu aktywacji. Leczenie przedstawia krótki przepływ do ciała tylko dla rzeczywiście odzyskanych HP. Ochrona to krótkie segmenty przylegające do przedniej powierzchni ciała, wygaszane dokładnie według `transformationProtectionUntilMs`. Void Shelter utrzymuje ochronę do rzeczywistego końca, bez przedłużania otwierania ciała. Second Heart zachowuje rzeczywiste leczenie. Drugie Awakens nie dodaje recovery; batch obu progów prowadzi bezpośrednio do formy Ascendant. Zachowujemy etykiety EN/PL i istniejące dane komunikatu.

Warianty Kuźni korzystają ze wspólnych gniazd anatomii. Event Horizon ma dwie dodatkowe macki osadzone w barkach, zamiast planszy z tyłu. Pozostałe warianty wymagają zgodności opisu i sygnału aktywacji z `AwakensVariants`/`VariantCatalog`; nie dostają dodatkowych stałych organów sugerujących nieposiadane karty. Korona Zdobywcy ma własne miejsce nad głównym okiem i musi pozostawać czytelna we wszystkich rdzeniach.

## Kontrakt wdrożenia i zasobów

Czysty resolver wyglądu odczytuje rangi, flagi przebudzeń, Ascendant i aktywny wariant. Zwraca rdzeń i deskryptory części, bez Phaser, efektów walki i RNG. Adapter prezentacji odpowiada za atlas, pozycje i animację. `RunScene` przekazuje istniejący snapshot oraz zdarzenia akcji; nie dodaje kolejnych reguł rozstrzygania obrażeń.

Fizyka pozostaje na dotychczasowym aktorze. Widoczne ciało otrzymuje osobny, wspólny transform kopiujący pozycję, flip, reakcję trafienia i stan animacji. Wszystkie części muszą podążać za tą samą klatką idle/move/attack/hit/death; obecna maszyna stanów ma pierwszeństwo. Śmierć składa lub gasi także nowe części. Samo kopiowanie pozycji bez fazy animacji nie spełnia projektu.

Porządek lokalny: tylne odcinki kończyn → rdzeń → przednie powierzchnie brzucha i barków → szczęki/oczy → przednie kończyny → chwilowe szwy przemiany → kosmetyka. Cały aktor przechodzi wspólnie przed/za Wrota według istniejącego `PresentationDepth`; przód ciała nie oznacza rysowania ponad Wrotami. Cień i ślady odrzutu zostają na ziemi. Brak niezależnego sortowania organów względem świata.

Zasoby produkcyjne: bazowy rdzeń i sześć rdzeni progowych, wspólne części rang oraz warianty połączeń hybryd. Każdy rdzeń obsługuje pięć istniejących stanów; części korzystają ze zgodnych klatek i pivotów. Punktem wyjścia są obecne 8 klatek, z ręcznie dopasowanymi zmianami organów; generowanie niezależnych ilustracji każdej klatki bez rejestracji jest niedopuszczalne. Atlas PNG z prawdziwą alfą i marginesem przeciw przeciekaniu sąsiednich klatek, bez czarnego tła składanego SCREEN. Koncepcja pozostaje w docs, nie w bundlu gry.

Budżet projektowy: najwyżej 24 aktywne elementy trwałego ciała, dwa rdzenie podczas przejścia i jedna współdzielona pula VFX przemiany. Części nie są tworzone co klatkę; resolver przelicza się po zmianie sygnatury stanu. Złożone cechy powierzchni można wypiec w atlasie, bez utraty widocznych kart. Konkretne rozmiary atlasów i pamięć tekstur rozstrzyga M182 po prototypie najgęstszego buildu. Pauza zamraża aktywny czas; reduced motion ogranicza falowanie i zastępuje rozwarcie krótką podmianą bez błysku. Wspierać WebGL i Canvas.

## Odbiór

- Porównanie przed/po każdej z 15 kart w I/II/III i trzech hybrydach: zmiana pozostaje na ciele bez VFX. Druga/trzecia ranga zmienia kształt lub strukturę, nie tylko skalę i kolor. Nie wymaga pełnego runu.
- Baza, trzy Awakens i trzy Ascendant rozpoznawalne na nieruchomym kadrze w skali gry i po odbarwieniu. Oddzielnie porównać formę 2 s po przemianie, już bez wybuchu. Ocena czytelności i atrakcyjności należy do użytkownika; sam screenshot nie oznacza akceptacji.
- Trzy pary mieszanych ścieżek, wszystkie trzy naraz i każda hybryda: zachowane cechy kart, centralne oko oraz kontakt kończyn z ciałem. Kolejność zakupów i nowe karty po Ascendant nie powodują migania rdzenia.
- Ruch, trafienie, atak, śmierć, pauza, wznowienie, Wrota, restart, WebGL/Canvas i reduced motion. Smoke w 1280×720 i 844×390; brak przesłaniania telegraphów większą plamą VFX. Porównać obrys i niezmieniony hitbox.
- Wszystkie warianty Kuźni, drugi Awakens, pełne HP oraz wspólny batch progów: tylko rzeczywiste recovery. Zachować istniejące testy; nowe minimalne regresje dla kompozycji konfliktujących kart, stabilnej dominacji i zgodności animacji części.
- `./scripts/verify.sh` i krótki smoke po implementacji. Powtórzyć trzy restarty i sprawdzić brak narastania obiektów/nasłuchów. Budżet elementów to kryterium konstrukcji, nie dowód p50/p95. Ciężkie E2E, pełne runy, fizyczny dotyk/gamepad i iOS pozostają po stronie użytkownika; bramka publicznego dema obowiązuje.

## Źródło planszy

Wbudowane `imagegen`, referencja `public/assets/characters/leviathan.png`. Pełny prompt: [leviathan-body-redesign-prompt.txt](assets/leviathan-body-redesign-prompt.txt). Plansza nie została podłączona do gry. Jej większa szczegółowość i powiększenie postaci służą ocenie kierunku; rozmiary runtime określa kontrakt powyżej.

## Realizacja i decyzje produkcyjne

- Rdzenie: trzy atlasy `public/assets/characters/animated/anatomy/{gluttony,abyss,hellspawn}-body-v1.png`, każdy 1024×1280 RGBA. Klatki 256×320: 0–7 Awakens, 8–15 Ascendant, zgodne ze stanami istniejącego animatora. Baza zachowuje dotychczasowy atlas. Każda klatka ma jawny rejestr oka w `LeviathanAnatomy`, co usuwa przesuwanie mocowań pomiędzy ilustracjami.
- Organy: trzy atlasy `*-organs-v1.png`, 384×640 RGBA, klatki 128×128. Rangi podmieniają malowaną część; Many-Armed Horror rozwija liczbę ramion, bez nakładania osobnej ikony gniazda. Hybrydy komponują paszczę, przewody i komory przy wspólnych organach. Wygląd powierzchni jest współdzielony z atlasami rodziców, nie wymaga osobnej tekstury satelity.
- Animacja organów jest klatkowym układem mocowań i deformacji nałożonym na malowane części: wspólny rejestr oka, oddech, postawa ruchu/trafienia, alpha/obrót aktora, złożenie części w śmierci. Nie powielamy 45 organów w ośmiu osobnych obrazach. Oba rdzenie progowe mają własne malowane klatki ruchu, ataku, trafienia i śmierci. Akcje Devour/Second Mouth/Rupture, rzeczywisty wzrost HP i narodziny z runtime’u zasilają lokalne skurcze.
- Jedna aktywna kompozycja: maksymalnie 23 organy + rdzeń; jeden dodatkowy stary rdzeń tylko podczas przejścia. Globalny przyrost tekstur RGBA to 17.8125 MiB bez mipmap; największy atlas ma 1280 px. Renderer nie tworzy obiektów co klatkę, rozstrzyga organy przy zmianie sygnatury. Trzy restarty dały po 958 obiektów sceny.
- Ruch rozwarcia: nowy rdzeń rozszerza/napina się, stary zanika, organy osiadają; Gluttony opuszcza szczękę, Abyss rozsuwa ramiona, Hellspawn unosi grzebień. 550 ms Awakens / 800 ms Ascendant, 240 ms przy zmianie organów; reduced motion skraca przejście do 100 ms bez rozciągania i dodatkowego falowania. Drugie Awakens rozwija organy swojej ścieżki przy zachowanym dominującym rdzeniu.
- Generator źródeł zwrócił również nieprawidłową siatkę Abyss i tło zamiast alfy. Źródła sprawdzono wizualnie, zamówiono jednolite tło do separacji, wybrano właściwe rzędy i technicznie spakowano atlas. Wycięcie tła oraz pakowanie użyło lokalnego Sharp z narzędzi środowiska, bez zależności produktu. Końcowe PNG mają prawdziwą alfę; brak SCREEN dla ciała. Prompty źródeł: [produkcja](assets/leviathan-anatomy-production-prompts.txt); referencje to obecny sprite i zaakceptowana plansza.
- Ograniczenie odbioru: plansza jest kierunkiem, a ostateczna ocena wyglądu odbywa się na animacji w grze. Nagranie i zrzuty smoke są w ignorowanym `.playtest/leviathan-body/`; nie zastępują pełnych playtestów ani pomiarów urządzeń.

## Szczęka Gluttony — doprecyzowanie po v0.21.0

Devouring Maw nie dokłada stałej szczęki na środku ciała w żadnej randze ani formie. Umiejętność wizualizuje istniejąca duża animowana paszcza podczas ataku. Mechanika, rdzenie Awakens/Ascendant oraz osobne organy Second Mouth i Feeding Tentacles pozostają bez zmian. Zastąpienie efektu ataku smugami oraz dodatkowa animacja doklejonej szczęki zostały wycofane po doprecyzowaniu użytkownika.
