# Archiwum roadmapy — PRD 001–002, Milestone 15–31

Archiwum zachowuje pełne kryteria i walidacje zakończonych Milestone'ów 15–31. Aktualny plan znajduje się w [`ROADMAP.md`](../../../ROADMAP.md).

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## PRD 001 — rebalans presji i progresji

Źródło: [`prd/001-rebalans-presji-i-progresji.md`](../../../prd/001-rebalans-presji-i-progresji.md). Szczegółowe wartości i kontrakty: [`docs/spec/prd-001-rebalans.md`](../../spec/prd-001-rebalans.md).

### Milestone 15 — monumentalne Wrota i obwód obrony

- Status: `done`.
- Cel: uczynić Wrota realnie większym centralnym obiektem bez automatycznego wzmacniania ich HP ani psucia dojść jednostek.
- Kryteria akceptacji:
  - Prezentacja i statyczny korpus Wrót mają `300×300` jednostek świata, a maksymalne HP pozostaje bazowo `650`.
  - Lewiatan, Gabriel i przeciwnicy nie przenikają przez nowy obrys ani nie zostają uwięzieni pomiędzy Wrotami a granicą areny.
  - Osiem miejsc ataku jest rozmieszczonych wokół obwodu; dystans napastnika jest liczony do obrysu, nie do środka Wrót.
  - Machina oblężnicza zachowuje priorytet miejsca ataku, a nieaktywne jednostki nie zadają obrażeń Wrotom.
  - Ostrzeżenia kierunkowe, progi HP i pozycja kamery wskazują powiększone Wrota prawidłowo.
- Zakres: kontrakt prezentacji i kolizji Wrót, geometria obwodu, wybór ośmiu napastników, pozycje ataku i testy sceny.
- Poza zakresem: zmiana HP, obrażeń, tempa fal i zachowań ofensywnych ról.
- Walidacja: `./scripts/verify.sh`, testy geometrii i wyboru napastników oraz smoke kolizji Lewiatana, Gabriela i wszystkich ośmiu ról wokół Wrót.
- Zależności i ryzyka: zależy od Milestone 14; większy korpus może zaburzyć istniejące dystanse ataku i przestrzeń przechwytywania.

### Milestone 16 — czytelna presja istniejących ról

- Status: `done`.
- Cel: zmusić gracza do reagowania na dystans, obszary i kontrolę pola bez dodawania nowych przeciwników.
- Kryteria akceptacji:
  - Longbowman blokuje cel podczas telegrafu i wystrzeliwuje możliwy do uniknięcia pocisk zamiast gwarantowanego trafienia.
  - Priest naprzemiennie wspiera sojuszników i tworzy zapowiadany obszar konsekracji pod zapamiętaną pozycją Lewiatana.
  - Exorcist umieszcza egzorcyzm pod zapamiętaną pozycją Lewiatana; strefa zadaje obrażenia, spowalnia oraz tłumi Corruption i pomiot.
  - Szarża Paladina kończy się obszarowym uderzeniem, a atak machiny rani Wrota i Lewiatana pozostającego w pobliżu.
  - Wszystkie zdolności używają wspólnego, typowanego kontraktu telegraf → wykonanie → efekt i mają okno uniku określone w specyfikacji.
  - Bazowe prędkości ról odpowiadają tabeli PRD 001 i pozostają deterministyczne.
- Zakres: zachowania Longbowmana, Priesta, Exorcisty, Paladina i machiny, strefy kontroli, pociski, telegrafy, efekty ruchu i bazowe prędkości.
- Poza zakresem: nowe role, nowe rasterowe assety, liczebność faz, mnożniki obrażeń runu i Gabriel.
- Walidacja: `./scripts/verify.sh`, testy czystych resolverów zdolności i czasu uniku oraz smoke wszystkich pięciu zachowań na desktopie i mobile landscape.
- Zależności i ryzyka: zależy od Milestone 15; nakładające się strefy nie mogą tworzyć nieczytelnej ani trwałej blokady ruchu.

### Milestone 17 — narastająca krucjata i apogeum

- Status: `done`.
- Cel: zbudować monotoniczną eskalację pięciu faz zakończoną gęstym naporem i trzema falami szczytowymi.
- Kryteria akceptacji:
  - Profile desktop i mobile używają rozmiarów grup, interwałów, fal otwierających, wag ról i mnożników prędkości zapisanych w specyfikacji.
  - Średnia liczba planowanych jednostek na minutę rośnie w każdej kolejnej fazie dla obu profili.
  - `The Last Crusade` wywołuje fale szczytowe o 12:30, 13:10 i 13:50 aktywnego czasu bez zatrzymywania regularnych grup.
  - Fala szczytowa liczy 28 jednostek desktop i 20 mobile, dokładnie dwukrotnie więcej niż fala otwierająca `The Inquisition` tego profilu.
  - Limity wynoszą 96 przeciwników i 144 Souls desktop oraz 60 przeciwników i 96 Souls mobile; limity pomiotu pozostają 24/18.
  - Osiągnięcie limitu pomija nowy spawn bez usunięcia aktywnej jednostki, a seed nadal odtwarza pełny harmonogram.
- Zakres: profile intensywności, harmonogram regularnych i szczytowych fal, wagi ról, fazowe tempo, limity przeciwników i Souls.
- Poza zakresem: nagrody Souls, zasięgi Lewiatana, obrażenia runu, Gabriel i finalne strojenie wydajności.
- Walidacja: `./scripts/verify.sh`, testy kompletnego harmonogramu 0:00–14:00 dla obu profili, monotoniczności, stosunku `2×`, seedów i limitów oraz przyspieszony smoke apogeum.
- Zależności i ryzyka: zależy od Milestone 16; większa horda może nasycić limit zbyt wcześnie albo zasłonić telegrafy.

### Milestone 18 — krótszy zasięg i przełamanie campingu

- Status: `done`.
- Cel: przywrócić konieczność podchodzenia do celów i regularnej zmiany pozycji podczas obrony Wrót.
- Kryteria akceptacji:
  - Bazowy autoatak i wszystkie ofensywne zasięgi wskazane w specyfikacji maleją o 25–35% względem Milestone 14.
  - `Beneath All Things` wybiera skupiska wyłącznie w zasięgu 420 jednostek od Lewiatana zamiast globalnie.
  - Mnożniki otrzymywanych obrażeń wynoszą `0,16` dla Lewiatana i `0,22` dla Wrót.
  - Z pozycji przy Wrotach żaden z sześciu kanonicznych buildów nie obejmuje wszystkich czterech głównych podejść.
  - Nieruchomy scenariusz każdego z trzech czystych buildów kończy się porażką Lewiatana albo Wrót przed 9:00 bez ochrony i autokilla.
  - Ruch pozostaje wystarczający do opuszczenia każdego telegrafowanego obszaru przed jego wykonaniem.
- Zakres: zasięgi autoataku, Gluttony, Abyss i Hellspawn, ograniczenie globalnego capstone, mnożniki obrażeń i scenariusz antycampingowy.
- Poza zakresem: nagrody Souls, progi transformacji, skład fal i parametry Gabriela.
- Walidacja: `./scripts/verify.sh`, testy tabel zasięgów, geometrii podejść, skalowania obrażeń i czasu ucieczki oraz trzy pełne przyspieszone scenariusze bez ruchu.
- Zależności i ryzyka: zależy od Milestone 17; jednolita redukcja nie może zniszczyć tożsamości ani wykonalności żadnej ścieżki.

### Milestone 19 — tempo Souls na cały run

- Status: `done`.
- Cel: przesunąć rozwój buildu z pierwszych dziesięciu minut na pełny czas krucjaty bez opóźnienia pierwszej decyzji.
- Kryteria akceptacji:
  - Każda nagroda przeciwnika jest skalowana dokładnie raz przez `soulsRewardMultiplier = 0,65`, przed utworzeniem obiektu Souls.
  - Pierwszy próg pozostaje `40`, a liniowy przyrost progu zmienia się z `20` na `30` Souls na poziom.
  - Kanoniczny pełny build oznacza poziom 16 i pięć kart rangi 3 dla ścieżki czystej albo poziom 14, cztery wskazane karty rangi 3 i hybrydę dla ścieżki hybrydowej.
  - W sześciu deterministycznych śladach progresji żaden `Awakens` nie występuje przed 4:00, mediana mieści się w 4:30–5:30, a trzy czyste buildy osiągają `Ascendant` w 11:00–12:00; kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
  - Żaden kanoniczny pełny build nie jest ukończony przed 13:00, a pierwszy level-up następuje do 60 sekund.
  - Nadmiar Souls, kolejka level-upów i gwarancja hybrydy nadal działają bez podwójnego skalowania nagród.
- Zakres: profil nagród, krzywa level-upu, definicja pełnego buildu, ślady czasowe i metryki progresji sześciu buildów.
- Poza zakresem: progi transformacji 4/10, pula kart, liczebność fal i trudność bossa.
- Walidacja: `./scripts/verify.sh`, testy skalowania i krzywej, sześć deterministycznych śladów progresji oraz kontrolowany run pierwszej minuty.
- Zależności i ryzyka: zależy od Milestone 17; rzeczywista skuteczność buildów może zmienić liczbę zbieranych Souls mimo poprawnej krzywej modelowej.

### Milestone 20 — Gabriel pod presją krucjaty

- Status: `done`.
- Cel: utrzymać apogeum po pojawieniu się bossa i zakończyć run wymagającą, lecz uczciwą walką.
- Kryteria akceptacji:
  - Gabriel ma 3000 HP, zachowuje dwie fazy i dotychczasową odporność na egzekucję oraz przemieszczenie.
  - Cooldown ataków wynosi 2200 ms w fazie pierwszej i 1500 ms w drugiej; wszystkie dotychczasowe telegrafy pozostają co najmniej tak długie jak w Milestone 14.
  - Obrażenia surowe charge/wide-strike/beam/aura wynoszą odpowiednio 70/54/86/36 przed mnożnikiem runu.
  - Gabriel przywołuje czteroosobową eskortę przy wejściu, przy przejściu do fazy drugiej i nie częściej niż co 35 sekund, gdy liczba aktywnych wrogów spadnie poniżej 40% limitu profilu.
  - Skład eskorty używa wyłącznie istniejących Paladynów, Longbowmenów i Exorcystów oraz respektuje limit przeciwników.
  - Każdy z sześciu presetów pokonuje Gabriela przez rzeczywiste obrażenia buildu bez ochrony runu i wymuszonej śmierci bossa.
- Zakres: HP, obrażenia, cooldowny, eskorta i walidacja Gabriela podczas aktywnej presji.
- Poza zakresem: trzecia faza bossa, nowe ataki, nowa rola eskorty i nowe assety.
- Walidacja: `./scripts/verify.sh`, testy faz, obrażeń, cooldownów, warunku eskorty i limitów oraz sześć przyspieszonych walk z bossem.
- Zależności i ryzyka: zależy od Milestone 16, 17, 18 i 19; nakładanie telegrafów bossa i hordy może stworzyć kombinacje bez legalnej drogi uniku.

### Milestone 21 — build technicznie gotowy do playtestu PRD 001

- Status: `done`.
- Cel: potwierdzić spójność całego rebalansu, wydajność i brak regresji przed sześcioma ręcznymi runami.
- Kryteria akceptacji:
  - `./scripts/verify.sh` przechodzi wraz z pełną macierzą regresji sterowania, pauzy, level-upu, obu porażek, zwycięstwa i restartu.
  - Automatyczna macierz trzech czystych i trzech hybrydowych buildów przechodzi z rzeczywistymi obrażeniami po obu stronach.
  - Reprezentatywne apogeum utrzymuje około 60 FPS desktop oraz minimum 30 FPS w emulacji mobile, bez przekraczania limitów obiektów.
  - Telegrafy pozostają czytelne przy maksymalnej gęstości, a ważne cele, Souls, Lewiatan i Wrota nie znikają pod efektami.
  - Jeden pełny kontrolowany run w normalnym tempie potwierdza okna progresji oraz brak bezpiecznego campingu.
- Zakres: pełna walidacja, macierz scenariuszy, pomiar wydajności, smoke desktop/mobile i poprawki wyłącznie problemów blokujących PRD 001.
- Poza zakresem: ręczna bramka 3–4 zwycięstw, fizyczne mobile QA, nowe funkcje i szeroki refaktor.
- Walidacja: pełne `./scripts/verify.sh`, sześć scenariuszy, normalny run, profil desktop/mobile oraz niezależne review całego zakresu PRD 001.
- Zależności i ryzyka: zależy od Milestone 15–20; produkcyjny chunk JavaScript pozostaje osobnym ryzykiem, jeśli nie wpływa na responsywność runu.

### Milestone 22 — ręczna bramka balansu PRD 001

- Status: `done`.
- Cel: zdecydować na podstawie sześciu ręcznych runów, czy rebalans realizuje trudność i apogeum wymagane przez PRD 001.
- Kryteria akceptacji:
  - Tester wykonuje po jednym runie dla trzech czystych i trzech hybrydowych buildów w normalnym tempie.
  - Dokładnie 3–4 z 6 runów kończą się zwycięstwem, a każda porażka ma możliwą do wskazania przyczynę w ruchu, priorytecie celów albo buildzie.
  - Żaden `Awakens` nie występuje przed 4:00, mediana przypada około 5:00, trzy czyste buildy osiągają `Ascendant` około 11:00–12:00, a pełny build nie jest ukończony przed 13:00; kanoniczne hybrydy nie wymagają `Ascendant`.
  - Tester potwierdza konieczność regularnego ruchu od środkowej fazy i wyraźne apogeum w ostatnich 2–3 minutach.
  - Wynik playtestu, aktywne ryzyka i decyzja o akceptacji albo osobnym milestone korekty są zapisane w `STATUS.md`.
- Zakres: sześć ręcznych runów, zapis wyników i decyzja produktowa.
- Poza zakresem: automatyczna implementacja dalszego strojenia, publiczna kohorta i fizyczne mobile QA.
- Walidacja: tabela sześciu wyników z czasami transformacji, wynikiem, przyczyną porażki i oceną czytelności końcówki.
- Zależności i ryzyka: zależy od Milestone 21 i działania użytkownika; ręczna próba po PRD 001 wykazała `Awakens` przed 1:00 oraz porażki około trzeciej minuty, dlatego pełna bramka jest wstrzymana do technicznego ukończenia PRD 002. Tabela z Milestone'u 31 ma równocześnie rozstrzygnąć ten blocker.

## PRD 002 — Corruption: Hell Claims the Arena

Źródło: [`prd/002-corruption-hell-claims-the-arena.md`](../../../prd/002-corruption-hell-claims-the-arena.md). Szczegółowe kontrakty: [`docs/spec/prd-002-corruption.md`](../../spec/prd-002-corruption.md).

### Milestone 23 — mierzalny i użyteczny rdzeń Corruption

- Status: `done`.
- Cel: uczynić bazowe Corruption widocznym, mierzalnym i zgodnym z obietnicą `×1,2` szybkości wszystkich bezpośrednich ataków.
- Kryteria akceptacji:
  - Każda rozliczona śmierć przeciwnika tworzy dokładnie jedną trwałą plamę zależną od roli, a nakładanie nie podwaja pokrycia.
  - Snapshot podaje bieżące i maksymalne pokrycie oraz stan `inactive`, `active` albo `suppressed`; restart zeruje wszystkie wartości.
  - Bazowy bonus dynamicznie przyspiesza autoatak, `Devour`/`Endless Maw`, `Second Mouth`, macki, `Beneath All Things` i `Infernal Spines` dokładnie `×1,2`, bez wpływu na autonomiczny pomiot.
  - HUD pokazuje pasek, procent, znaczniki 5/20/40/70% oraz aktywny albo tłumiony bonus, a wynik zawiera końcowe i maksymalne pokrycie.
  - Produkcyjna plama używa istniejącego rastra `corruption.png`; proceduralna powierzchnia pozostaje fallbackiem tylko w debug.
- Zakres: kontrakty siatki i snapshotu, katalog cooldownów, bazowy renderer, HUD, wynik i reset stanu.
- Poza zakresem: wybór specjalizacji, pasywny rozrost, nowe efekty walki i nowe rasterowe warstwy etapów.
- Walidacja: `./scripts/verify.sh`, testy pokrycia, nakładania, usuwania, wszystkich cooldownów, snapshotu i restartu oraz smoke pierwszych plam na desktopie i mobile landscape.
- Zależności i ryzyka: zależy od Milestone'ów 5, 16, 18 i 21; przeliczenie wszystkich timerów nie może podwójnie przyspieszyć ataków już objętych częściowym bonusem.

### Milestone 24 — pierwszy wybór specjalizacji Corruption

- Status: `done`.
- Cel: przy 5% zaoferować jeden niezależny wybór, który natychmiast daje odczuwalną i samodzielnie użyteczną moc.
- Kryteria akceptacji:
  - Pierwsze przekroczenie 5% ustawia nieodwracalny wybór spośród dokładnie trzech zawsze legalnych specjalizacji i zatrzymuje aktywny czas.
  - Widoczny level-up kończy się przed wyborem Corruption, a wybór pojawia się przed następnym zakolejkowanym level-upem bez zgubienia żadnej decyzji.
  - Mysz, dotyk, klawiatura i gamepad wybierają specjalizację bez skipu, rerolla i możliwości ponownego wyboru.
  - `Crimson Dominion` regeneruje `0,4%` maksymalnego HP/s, `Abyssal Dominion` zwiększa zasięg bezpośrednich ataków o `15%`, a `Infernal Brood` zadaje wrogom na Corruption `6` surowych obrażeń/s.
  - Exorcism lokalnie tłumi każdą z trzech mocy, a wynik runu zapisuje wybraną specjalizację i etap `Blood Soil`.
- Zakres: model progów, `corruptionChoice`, osobny payload, UI trzech wyborów, pierwsze efekty specjalizacji i integracja wyniku.
- Poza zakresem: standardowe karty Corruption, efekty 20/40/70%, rozrost i finalne rasterowe ilustracje.
- Walidacja: `./scripts/verify.sh`, testy progu, nieodwracalności, kolejek pauzy i trzech resolverów oraz smoke wszystkich urządzeń wejścia i nakładających się powodów pauzy.
- Zależności i ryzyka: zależy od Milestone'u 23; osobny modal nie może przykryć level-upu, portrait ani ręcznej pauzy.

### Milestone 25 — Living Hell i świeże źródła rozrostu

- Status: `done`.
- Cel: osiągać około 20% pokrycia w czwartej minucie przez walkę w różnych miejscach, bez samoczynnego przejęcia mapy i reakcji łańcuchowych.
- Kryteria akceptacji:
  - Przy 20% odblokowuje się `Living Hell`, a legalne świeże plamy otrzymują skończony, seedowany czas i budżet wzrostu zapisany w profilu danych.
  - Bez nowych śmierci wszystkie źródła wyczerpują się i pokrycie przestaje rosnąć; scenariusz bez ruchu nadal przegrywa przed 9:00 i nie osiąga 70%.
  - `Crimson Dominion` daje `+35%` powierzchni plamy i leczenie `0,5%` maksymalnego HP najwyżej raz na 500 ms; `Abyssal Dominion` spowalnia zwykłych o 12%, elity o 6%; `Infernal Brood` ma seedowane 15% szansy na ośmiosekundowego Impa.
  - Milestone zapisuje w specyfikacji ustalone obrażenia, cooldown ataku oraz podlimity Impów desktop/mobile i respektuje wspólny limit pomiotu.
  - Zabójstwa ognia i Impa dają Souls oraz zwykłą plamę, ale nie tworzą aktywnie rosnącego źródła ani kolejnego Impa.
- Zakres: profil rozrostu, kolejka świeżych źródeł, pochodzenie zabójstwa, drugi poziom trzech specjalizacji i parametry Impa.
- Poza zakresem: efekty 40/70%, finalne warstwy rastra i pełne strojenie końcówki.
- Walidacja: `./scripts/verify.sh`, seedowane ślady do 4:00, test zatrzymania wzrostu, reakcji łańcuchowych, limitów i Exorcism oraz trzy przyspieszone scenariusze specjalizacji.
- Zależności i ryzyka: zależy od Milestone'u 24 oraz obecnych systemów Souls i pomiotu; parametry muszą osiągnąć okno pokrycia bez przywrócenia campingu.

### Milestone 26 — Infernal Growth i teren ofensywny

- Status: `done`.
- Cel: przy 40% nadać każdej specjalizacji trzeci, wyraźny efekt walki bez naruszania odporności i czytelności telegrafów.
- Kryteria akceptacji:
  - Osiągnięcie 40% około ósmej minuty nieodwracalnie odblokowuje `Infernal Growth` i trzeci poziom wybranej specjalizacji.
  - `Crimson Dominion` zmniejsza obrażenia Lewiatana na aktywnym Corruption mnożnikiem `0,85` bez wpływu na Wrota.
  - `Abyssal Dominion` co 3000 ms wybiera legalne skażone skupisko, zadaje 40 surowych obrażeń i przyciąga zwykłych o 60, elity o 20; Gabriel respektuje odporności.
  - `Infernal Brood` co 2500 ms wybiera skażonego przeciwnika w promieniu 90 i zadaje kolcami 32 surowe obrażenia.
  - Zabójstwa szczeliny i kolców zachowują Souls oraz zwykłą plamę, ale nie uruchamiają wtórnego rozrostu ani proców; brak legalnego celu nie tworzy efektu.
- Zakres: trzeci poziom specjalizacji, resolver skupisk, obrażenia i kontrola, pooling szczelin i kolców oraz pochodzenie zabójstw.
- Poza zakresem: globalizacja 70%, finalne assety i ręczny balans całego runu.
- Walidacja: `./scripts/verify.sh`, testy progów, mnożników, seedowanych celów, odporności, poolingu i braku łańcuchów oraz smoke nakładania z telegrafami wrogów.
- Zależności i ryzyka: zależy od Milestone'u 25; szczeliny i kolce nie mogą wypierać wrogich stref z ich puli ani zasłaniać drogi uniku.

### Milestone 27 — Hell Claims All

- Status: `done`.
- Cel: nagrodzić 70% pokrycia finałową globalizacją specjalizacji i doprowadzić aktywny run do niemal pełnego przejęcia mapy.
- Kryteria akceptacji:
  - Pierwsze osiągnięcie 70% około 12:00–13:00 odblokowuje `Hell Claims All` na resztę runu, nawet gdy Gabriel później obniży bieżący procent.
  - Bazowe `×1,2` działa globalnie poza Exorcism i nie jest podwajane; wartości wybranej specjalizacji odpowiadają dokładnie tabelom PRD 002.
  - Globalne efekty nadal respektują lokalne Exorcism, odporności Gabriela, cooldowny i niezmienione limity obiektów.
  - Legalne świeże źródła osiągają co najmniej 90% około piętnastej minuty, lecz 70% ani 90% nie kończy runu automatycznie.
  - Czyszczenie Gabriela zmniejsza bieżące, ale nie maksymalne pokrycie, etap ani moce; restart usuwa wszystko.
- Zakres: próg 70%, globalizacja i podwojenie wartości, końcowy profil rozrostu, podsumowanie wyniku i regresja Gabriela.
- Poza zakresem: nowe fazy bossa, nowe progi mocy powyżej 70% i finalna oprawa rasterowa.
- Walidacja: `./scripts/verify.sh`, pełne ślady pokrycia do 15:00 dla trzech specjalizacji, testy czyszczenia, Exorcism, odporności, wyniku i restartu.
- Zależności i ryzyka: zależy od Milestone'u 26; globalne spowolnienie, regeneracja i obrażenia mogą usunąć koszt pozycjonowania albo zbyt wcześnie oczyścić hordę.

### Milestone 28 — rasterowa przemiana areny

- Status: `done`.
- Cel: pokazać przejście od zwykłej ziemi do pełnego Piekła bez utraty czytelności walki na desktopie i mobile.
- Kryteria akceptacji:
  - Z użyciem skillu `imagegen` powstają trzy przezroczyste warstwy etapów `Living Hell`, `Infernal Growth`, `Hell Claims All` oraz trzy ilustracje specjalizacji zgodne z istniejącą oprawą.
  - Produkcja łączy istniejący `corruption.png` z warstwami krwi i tkanki, kości i szczelin oraz kolców i ognia; proceduralny fallback działa wyłącznie w debug.
  - Warstwy zmieniają się z pokryciem i specjalizacją, nie tworzą obiektu na komórkę i prawidłowo odbudowują się po czyszczeniu Gabriela.
  - Przeciwnicy, Lewiatan, Souls, Exorcism, telegrafy i ostrzeżenia Wrót pozostają jednoznacznie czytelne przy co najmniej 90% pokrycia.
  - Wybór specjalizacji jest czytelny w 1280×720 oraz mobile landscape bez przewijania i obsługuje wszystkie źródła wejścia.
- Zakres: nowe rasterowe assety, katalog preloadu, zbiorczy renderer etapów, ilustracje wyboru i kontrola depth/kontrastu.
- Poza zakresem: nowe animacje postaci, finalna muzyka, nowe efekty mechaniczne i szeroki redesign HUD-u.
- Walidacja: `./scripts/verify.sh`, galeria assetów, smoke etapów 5/20/40/70/90%, porównanie proceduralnego fallbacku oraz wizualna kontrola desktop/mobile.
- Zależności i ryzyka: zależy od Milestone'u 27; wielowarstwowy renderer może podnieść koszt fill-rate i zasłonić telegraphy.

### Milestone 29 — limity i wydajność końcówki Corruption

- Status: `done`.
- Cel: utrzymać budżet wydajności przy pełnym Piekle, Impach, szczelinach, kolcach, hordzie i Gabrielu.
- Kryteria akceptacji:
  - Profile desktop/mobile mają jawne, przetestowane podlimity Impów oraz osobne limity szczelin i kolców, które nie wypierają wrogich pocisków ani stref.
  - Osiągnięcie każdego limitu pomija nowy efekt bez usuwania aktywnego obiektu, utraty deterministyczności i błędu restartu.
  - Reprezentatywne ostatnie 30 sekund krucjaty, fala 13:50 i Gabriel przy co najmniej 90% pokrycia utrzymują około 60 FPS desktop oraz minimum 30 FPS mobile.
  - Liczba warstw renderera pozostaje stała względem liczby skażonych komórek, a rozrost nie skanuje pełnej siatki w każdej klatce.
- Zakres: profile limitów, pooling, pomiar końcówki, optymalizacje wyłącznie systemu Corruption i raport metryk.
- Poza zakresem: redukcja liczebności krucjaty, zmiana targetów FPS i ogólna optymalizacja bundla.
- Walidacja: `./scripts/verify.sh`, testy nasycenia limitów, deterministyczności i restartu oraz pomiar desktop/mobile pełnej końcówki.
- Zależności i ryzyka: zależy od Milestone'u 28; fill-rate i dodatkowe cele mogą przekroczyć budżet mimo zachowania limitów encji.

### Milestone 30 — build technicznie gotowy do playtestu PRD 002

- Status: `done`.
- Cel: potwierdzić pełną spójność PRD 002 i brak regresji przed sześcioma ręcznymi runami.
- Kryteria akceptacji:
  - Pełna macierz obejmuje trzy czyste i trzy hybrydowe buildy, każdą specjalizację dwa razy, wszystkie progi, rzeczywiste obrażenia i możliwą porażkę.
  - Kontrolowane ślady potwierdzają okna około 1:00/4:00/8:00/12:00–13:00/15:00, brak biernego wzrostu oraz zakaz reakcji łańcuchowych.
  - Smoke desktop/mobile potwierdza wybór, HUD, nakładające się pauzy, Exorcism, Gabriela, oba warunki porażki, zwycięstwo, wynik i czysty restart.
  - Automatyczna walidacja, pomiary Milestone'u 29 i niezależne review całego PRD 002 nie zawierają problemów blokujących.
- Zakres: pełna regresja, macierz scenariuszy, normalny kontrolowany run, poprawki wyłącznie problemów blokujących PRD 002 i niezależne review.
- Poza zakresem: ręczna bramka 3–4 zwycięstw, fizyczny telefon, nowe funkcje i szeroki refaktor.
- Walidacja: `./scripts/verify.sh`, `git diff --check`, sześć scenariuszy, normalny run, profile desktop/mobile i niezależne review zakresu Milestone'ów 23–29.
- Zależności i ryzyka: zależy od Milestone'ów 23–29; deterministyczna macierz nie zastępuje oceny czytelności i satysfakcji rzeczywistego gracza.

### Milestone 31 — ręczna bramka Corruption i balansu

- Status: `done`.
- Cel: zdecydować na podstawie sześciu pełnych runów, czy Corruption przywraca trudny, lecz przechodni balans i daje czytelny drugi cel.
- Kryteria akceptacji:
  - Tester wykonuje trzy czyste i trzy hybrydowe buildy w normalnym tempie, a każda specjalizacja występuje dokładnie dwa razy.
  - Dokładnie 3–4 z 6 runów kończą się zwycięstwem; porażki mają czytelną przyczynę w ruchu, priorytecie celów, buildzie albo strategii przejęcia.
  - Runy, które docierają do odpowiednich faz, mieszczą progi pokrycia około 1:00/4:00/8:00/12:00–13:00 i co najmniej 90% około 15:00.
  - Tester potwierdza odczuwalną przewagę każdej specjalizacji, konieczność walki w różnych miejscach i czytelność pełnego Piekła podczas Gabriela.
  - Ta sama tabela zapisuje czasy `Awakens`, `Ascendant`, pełnego buildu, wynik i przyczynę porażki, aby rozstrzygnąć zablokowany Milestone 22.
- Zakres: sześć ręcznych runów, tabela pokrycia i progresji, ocena trzech specjalizacji oraz decyzja o akceptacji albo osobnym ograniczonym strojeniu.
- Poza zakresem: automatyczne strojenie po wynikach, publiczna kohorta i fizyczne mobile QA.
- Walidacja: tabela sześciu wyników z buildem, specjalizacją, czasami progów, transformacjami, wynikiem, przyczyną porażki i oceną czytelności.
- Zależności i ryzyka: zależał od Milestone'u 30 i działania użytkownika; pełna tabela sześciu runów została wykonana, a użytkownik zaakceptował obecny balans jako bardzo trudny, lecz odpowiedni na ten etap. Mała próbka pozostaje wewnętrzną bramką jakości, a nie pomiarem statystycznym szerokiej populacji.

## Ukończone milestone'y

Pełne kryteria i walidacje PRD 000 znajdują się w [`prd-000-milestones-1-14.md`](prd-000-milestones-1-14.md).

- Milestone 0: fundament projektu webowego (done) — TypeScript, Phaser 3, Vite, walidacja typów, produkcyjny build i smoke test serwera deweloperskiego.
- Milestone 1: sterowalna arena wieloplatformowa (done) — klawiatura, gamepad, dotyk, kamera i niezależne powody pauzy.
- Milestone 2: bazowy loop obrony (done) — autoatak, Wrota, dwie role przeciwników, porażki i czysty restart.
- Milestone 3: Souls i pierwsza decyzja buildu (done) — seedowane oferty, level-up i trzy rangi `Devouring Maw`.
- Milestone 4: pełny pionowy slice Gluttony (done) — pięć kart, progi transformacji i capstone.
- Milestone 5: Corruption (done) — trwała rzadka siatka, zbiorczy renderer i bonus szybkości ataku.
- Milestone 6: pełna ścieżka Abyss (done) — wielocelowe macki, kontrola i transformacje.
- Milestone 7: pełna ścieżka Hellspawn (done) — pooling, limity i lifecycle pomiotu.
- Milestone 8: trzy buildy hybrydowe (done) — kompletna pula 18 kart i gwarancje ofert.
- Milestone 9: pierwsze dwie krucjaty (done) — deterministyczny dyrektor i cztery role.
- Milestone 10: pełny roster i The Last Crusade (done) — pięć faz, osiem ról i ostrzeżenia Wrót.
- Milestone 11: Gabriel i kompletny wynik runu (done) — boss, zwycięstwo, wynik i restart.
- Milestone 12: rasterowa oprawa playtestowa (done) — 55 assetów, preload i debugowy fallback.
- Milestone 13: build gotowy technicznie do wewnętrznego playtestu (done) — audio, safe areas, profile balansu, macierz scenariuszy i pomiary wydajności.
- Milestone 14: korekty orientacji, skali ludzi i naporu krucjaty (done) — portrait tylko na mobile, mniejsze sylwetki ludzi, grupowe fale oraz podniesione limity i presja obrażeń.
