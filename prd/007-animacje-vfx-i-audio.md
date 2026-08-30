# PRD 007 — Animacje, VFX i audio akcji

## Kontekst i problem

Obecne rasterowe assety dobrze definiują kierunek wizualny gry, ale większość postaci i elementów świata pozostaje statyczna. Wiele ataków Lewiatana, przeciwników, przywołań, Corruption i Gate Fortifications nie ma własnego assetu ani animacji; ich działanie jest komunikowane głównie przez abstrakcyjne oznaczenia. W rezultacie walka jest funkcjonalna, lecz sprawia wrażenie mało żywej i mniej atrakcyjnej niż pozwala na to obecna oprawa.

PRD rozszerza istniejący build `v0.6.1`. Nie zmienia podstawowej pętli runu, systemów progresji ani docelowego kierunku artystycznego.

## Odbiorcy

- Gracze obecnego wewnętrznego buildu na desktopie i mobile web.
- Osoby oceniające atrakcyjność, dynamikę i spójność prezentacji podczas playtestów.

## Cele

- Ożywić wszystkie postacie przez proste animacje bezczynności, ruchu, ataku, trafienia i śmierci.
- Nadać każdemu atakowi i efektowi rozgrywki własną, spójną reprezentację wizualną zamiast dotychczasowego abstrakcyjnego oznaczenia.
- Objąć oprawą Lewiatana, standardowych przeciwników, Gabriela, Impy/Hellspawny, pasożyty i pozostałe przywoływane jednostki.
- Uzupełnić VFX zdolności Lewiatana, przeciwników, Corruption oraz wszystkich dziewięciu Gate Fortifications.
- Ożywić interfejs i otoczenie areny bez redesignu istniejącej oprawy.
- Rozszerzyć proceduralne WebAudio o dźwięki ataków i zdarzeń powiązanych z animacjami.
- Zachować prostą produkcję assetów: niewiele klatek, czytelne sylwetki i wyraźny efekt przy rozsądnym koszcie wydajnościowym.

## Poza zakresem

- Redesign istniejących postaci, kart, areny lub kierunku artystycznego.
- Zmiana statystyk, hitboxów, obrażeń, cooldownów, harmonogramu fal, ekonomii albo zasad progresji.
- Finalna produkcja muzyki i pełna biblioteka nagranych plików audio.
- Ustawienie „ograniczone animacje” oraz osobny tryb redukcji ruchu, drgań lub błysków.
- Przebudowa silnika renderowania, systemu fizyki albo migracja poza TypeScript, Phaser 3 i Vite.

## Kolejność dostarczania wartości

1. Najpierw oprawę otrzymują Lewiatan i standardowi przeciwnicy, ponieważ są stale widoczni i definiują podstawowe odczucie walki.
2. Następnie zakres obejmuje Gabriela, Impy/Hellspawny, pasożyty i wszystkie pozostałe przywoływane jednostki.
3. Równolegle z właściwymi właścicielami akcji uzupełniane są ich ataki, pociski, obszary działania, trafienia i śmierci.
4. Kolejne przyrosty obejmują komplet efektów Corruption i dziewięciu Gate Fortifications.
5. Na końcu spójnie ożywiane są interfejs i arena oraz wykonywany jest przekrojowy polish całego runu.

Kolejność nie ogranicza końcowego zakresu: ukończenie PRD wymaga pokrycia wszystkich wymienionych obszarów.

## Główne przepływy gracza

### Ruch i zwykła walka

1. Gracz rozpoczyna run i widzi animowaną bezczynność Lewiatana oraz jednostek świata.
2. Ruch przełącza postać w prostą animację poruszania zgodną z kierunkiem lub charakterem jednostki.
3. Atak uruchamia właściwą animację właściciela, asset ataku lub pocisku, efekt trafienia i zsynchronizowany sygnał audio.
4. Otrzymanie obrażeń daje krótką reakcję wizualną, a śmierć kończy się rozpoznawalną animacją zamiast natychmiastowego zniknięcia.

### Zdolności i efekty obszarowe

1. Aktywacja zdolności Lewiatana, przeciwnika, przywołania, Corruption albo Wrót uruchamia właściwy zestaw animacji i VFX.
2. Nowa oprawa zastępuje dotychczasowe abstrakcyjne znaczniki i telegraphy.
3. Efekt wizualny pokazuje wykonanie oraz rezultat ataku, ale nie ma obowiązku jednoznacznie uprzedzać gracza o obszarze i dokładnym momencie nadchodzącego trafienia.
4. Istniejące czasy działania, zasięgi i rozliczenie obrażeń pozostają bez zmian.

### Interfejs i arena

1. HUD, ekrany wyborów, Gate Draft, pauza i wynik używają krótkich przejść lub reakcji na zmianę stanu.
2. Elementy areny otrzymują subtelny ruch i efekty atmosferyczne spójne z obecną oprawą.
3. Animacje interfejsu nie opóźniają decyzji, nie blokują wejścia i nie zmieniają czasu aktywnego runu.

## Wymagania funkcjonalne

### Animacje postaci

- Każdy typ postaci lub jednostki ma co najmniej stany: bezczynność, ruch, atak, trafienie i śmierć, o ile dany stan występuje w jej zachowaniu.
- Zakres obejmuje Lewiatana we wszystkich istotnych wariantach wizualnych, standardowych przeciwników, Gabriela, Impy/Hellspawny, pasożyty oraz inne przywoływane jednostki istniejące w kanonicznym katalogu gry.
- Przejścia stanów nie zmieniają hitboxów, szybkości ruchu, logiki celu ani momentu rozliczenia obrażeń.
- Pauza i modale zatrzymujące aktywny run zatrzymują również animacje świata zależne od rozgrywki.
- Jednostki pobierane z puli zawsze zaczynają z prawidłowego stanu i nie dziedziczą klatki, tintu ani efektu z poprzedniego użycia.

### Model hybrydowy

- Sprite sheety służą akcjom, w których rzeczywiście zmienia się sylwetka: przede wszystkim ruchowi, atakowi, trafieniu i śmierci.
- Animacje kodowe mogą obsługiwać prosty oddech, kołysanie, pulsowanie, odrzut, skalowanie, rotację i krótkie reakcje.
- Osobne VFX obsługują pociski, smugi, obszary działania, eksplozje, trafienia, śmierć, efekty statusów i zdolności środowiskowe.
- Liczba klatek ma pozostać mała; wymagany jest zauważalny ruch i czytelna akcja, a nie płynność charakterystyczna dla rozbudowanej animacji klatkowej.

### Pokrycie ataków i zdolności

- Każdy atak Lewiatana i każda funkcjonalna karta wpływająca wizualnie na walkę ma przypisany asset, animację albo VFX.
- Każdy atak, pocisk i zdolność standardowych przeciwników, Gabriela oraz przywołań ma własną reprezentację wykonania i trafienia.
- Każda specjalizacja i aktywny efekt Corruption ma własną, rozpoznawalną oprawę.
- Wszystkie dziewięć Gate Fortifications, ich rangi i stan Ascended mają oprawę adekwatną do działania; wspólne elementy mogą być współdzielone, jeśli rezultat nadal pozostaje rozpoznawalny.
- Efekty nakładające się w późnej fazie runu zachowują odrębność właściciela i rezultatu, choć nie muszą jasno uprzedzać o nadchodzącym zagrożeniu.

### Zastąpienie telegraphów

- Dotychczasowe abstrakcyjne znaczniki i telegraphy ataków zostają usunięte, gdy zastępujący je asset lub VFX jest gotowy.
- Nowe efekty nie mają wymagania wyraźnego sygnalizowania obszaru ani momentu nadchodzącego ataku.
- Użytkownik świadomie akceptuje, że ta decyzja może zwiększyć trudność i ograniczyć możliwość unikania części ataków dystansowych lub obszarowych.
- Mechaniczne parametry ataku pozostają niezmienione; ewentualny późniejszy rebalans jest osobnym zakresem opartym na playtestach.

### Interfejs i otoczenie

- Najważniejsze zmiany HUD otrzymują krótką reakcję wizualną bez utraty czytelności wartości.
- Modale wyboru, Gate Draft i ekran wyniku mają spójne wejście, reakcję na wybór i wyjście bez dodatkowego potwierdzenia ani opóźnienia wejścia.
- Arena otrzymuje subtelne animowane elementy i efekty atmosferyczne, które nie zasłaniają postaci ani aktywnych efektów.
- Istniejące projekty UI, kart, Wrót i areny pozostają rozpoznawalne i nie są przebudowywane.

### Audio

- Każda główna rodzina ataków i zdarzeń ma zsynchronizowany sygnał proceduralnego WebAudio: rozpoczęcie lub wykonanie ataku, trafienie, śmierć oraz najważniejsze efekty Corruption i Wrót.
- Dźwięki mogą współdzielić syntezę i warianty parametrów, ale nie mogą sprowadzać wszystkich akcji do jednego identycznego sygnału.
- Warstwa audio respektuje obecne odblokowanie po geście użytkownika, pauzę oraz ograniczenia przeglądarki.
- Duża liczba jednoczesnych zdarzeń nie powoduje niekontrolowanego nakładania głośności; powtarzalne dźwięki wymagają limitowania lub grupowania.
- Nowe nagrane pliki audio nie są wymagane w tym przyroście.

### Kierunek wizualny i assety

- Obecne projekty i rasterowy styl są wiążącą referencją dla nowych klatek oraz VFX.
- Nowe assety rozwijają istniejące sylwetki, kolory i materiały bez redesignu postaci lub systemów.
- Produkcyjny build nie może polegać na proceduralnym placeholderze dla ukończonego elementu objętego tym PRD.
- Przed implementacją powstaje kompletna macierz: właściciel lub system, akcja, istniejąca reprezentacja, wymagany asset, rodzaj animacji, VFX, audio i stan realizacji.

## Kryteria akceptacji

1. Macierz pokrycia zawiera wszystkie postacie, przywołania, ataki, zdolności, efekty Corruption, dziewięć Gate Fortifications, kluczowe elementy UI i animowane elementy areny; żaden wiersz wymagany przez PRD nie pozostaje bez przypisanej oprawy.
2. Lewiatan i każdy standardowy przeciwnik mają działające, rozpoznawalne stany bezczynności, ruchu, ataku, trafienia i śmierci odpowiednio do swoich zachowań.
3. Gabriel, Impy/Hellspawny, pasożyty i pozostałe przywołania mają analogiczne pokrycie wszystkich występujących stanów.
4. Każdy atak i zdolność objęte macierzą mają widoczne wykonanie, rezultat lub oba te elementy oraz właściwy sygnał audio; nie pozostaje przypadek komunikowany wyłącznie przez dawny abstrakcyjny znacznik.
5. Dawne telegraphy są usunięte po zastąpieniu, a testy potwierdzają zachowanie dotychczasowych czasów, zasięgów, obrażeń i liczby trafień.
6. Wszystkie specjalizacje Corruption i wszystkie Gate Fortifications są wizualnie rozpoznawalne podczas rzeczywistego runu, również przy wielu jednoczesnych efektach.
7. HUD, modale, Gate Draft, ekran wyniku i arena mają zaakceptowane animacje, które nie blokują sterowania ani nie zmieniają aktywnego czasu.
8. Pula encji poprawnie resetuje animacje i VFX; pauza nie pozwala animacjom świata ani proceduralnemu audio kontynuować logiki aktywnej akcji.
9. Reprezentatywny pełny run desktop oraz przekrojowy smoke mobile nie wykazują brakujących assetów, trwałych efektów po despawnie, istotnych skoków głośności ani regresji sterowania.
10. Obowiązują istniejące cele wydajnościowe: 60 FPS na desktopie i minimum 30 FPS w reprezentatywnej końcówce emulowanego mobile.
11. `./scripts/verify.sh` przechodzi, a większe partie zmian wizualnych przechodzą niezależne review i ręczną ocenę w grze.

## Ograniczenia

- Stos pozostaje bez zmian: TypeScript, Phaser 3, Vite i npm.
- Statyczne assety znajdują się w `public/`, a artefakty produkcyjne powstają w `dist/` i nie trafiają do repozytorium.
- Animacje muszą działać w profilach desktop i mobile oraz respektować aktywny czas gry, pauzy i kolejkę modali.
- Zakres nie może zmieniać mechaniki pod pretekstem dopasowania animacji; wyjątkiem jest jawnie zaakceptowane usunięcie dotychczasowej funkcji telegraphów.
- Nie powstaje osobne ustawienie ograniczenia ruchu lub efektów.

## Ryzyka

- Pełne pokrycie całej gry jest szerokie i wymaga kilku niezależnie weryfikowalnych przyrostów oraz ścisłej macierzy kompletności.
- Usunięcie czytelnych telegraphów może uczynić część obrażeń trudną lub niemożliwą do uniknięcia i zmienić odczuwaną trudność mimo niezmienionych wartości mechanicznych.
- Nadmiar VFX, animacji i proceduralnych dźwięków w końcówce runu może obniżyć wydajność, zasłaniać rezultaty akcji lub powodować męczący miks.
- Rozbudowa sprite sheetów może zwiększyć rozmiar preloadu i pamięć tekstur, szczególnie na mobile.
- Animacje śmierci i trafienia mogą kolidować z poolingiem, rozliczeniem obrażeń albo kolejnością despawnu, jeśli prezentacja nie pozostanie oddzielona od logiki domenowej.
- Zachowanie spójności z istniejącymi assetami będzie wymagało wizualnego review każdej rodziny, nie tylko kontroli technicznej.

## Ustalone decyzje

- Zakres obejmuje wszystkie postacie, ataki, przywołania, Corruption, Gate Fortifications, interfejs, arenę i proceduralne audio.
- Najpierw realizowane są Lewiatan i standardowi przeciwnicy, później boss i jednostki przywoływane.
- Obowiązuje hybryda małych sprite sheetów, prostych animacji kodowych i osobnych VFX.
- Istniejący styl oraz projekty pozostają bez redesignu.
- Dawne abstrakcyjne telegraphy mają zostać zastąpione i usunięte; nowa oprawa nie musi jasno uprzedzać o obszarze ani momencie ataku.
- Nie powstaje tryb ograniczonych animacji.
- Na tym etapie audio rozszerza istniejące proceduralne WebAudio zamiast wymagać biblioteki nagranych plików.

## Założenia do zweryfikowania podczas planowania

- Kanoniczny katalog postaci, akcji i efektów istniejący w momencie rozpoczęcia implementacji wyznaczy zamkniętą macierz pokrycia PRD 007.
- Dokładna liczba klatek, format atlasów i współdzielenie VFX są decyzjami technicznymi, które należy dobrać osobno dla każdej rodziny bez naruszania wymogu prostoty.
- Ręczna ocena wizualna będzie wymagała kontrolowanych scen lub presetów pozwalających zobaczyć wszystkie rzadkie zdolności bez rozgrywania wielu pełnych runów.

## Otwarte pytania

- Brak otwartych decyzji produktowych blokujących planowanie. Szczegółowy audyt istniejących akcji i assetów należy wykonać podczas tworzenia specyfikacji i roadmapy.
