# Hell Must Survive — PRD „Żywe Piekło”

## Wrota jako serce. Lewiatan jako bestia. Przedpole jako żywy organizm.

| Metadane | Wartość |
|---|---|
| Wersja dokumentu | **1.0** |
| Data | **13 września 2026** |
| Rodzaj dokumentu | Product Requirements Document, kontrakt gameplayu i plan walidacji |
| Status | **Specyfikacja do implementacji prototypu; rozszerzenie produkcyjne warunkowe** |
| Produkt | Istniejące **Hell Must Survive**, nie osobna gra |
| Kierunek główny | C — Signature Idea: **Żywe Piekło** |
| Kierunki wspierające | A — świadome wykorzystanie synergii; B — czytelne zamiary krucjaty |
| Platforma | Przeglądarka desktopowa i mobilna; portrait oraz landscape |
| Stack | Istniejący TypeScript + Phaser 3 + Vite; bez migracji silnika |
| Odbiorca implementacyjny | Codex oraz agent wykonujący przegląd zmian |
| Repozytorium | `growdelan/Hell-Must-Survive` |
| Zweryfikowana baza | `main`, commit `88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0`, wersja pakietu `0.21.1` |
| Pierwszy rezultat | Działający eksperyment **E0: jedna żyła, jeden organ, jeden współdzielony Infernal Pulse** |

> **Decyzja produktowa:** najpierw sprawdzamy, czy tworzenie połączenia między Wrotami a przedpolem daje ciekawsze decyzje niż sama możliwość przenoszenia ataku. Nie budujemy od razu rozległej sieci, nowych walut, katalogu organów ani kolejnej gry typu tower defense.

### Jak czytać ten dokument

**MUSI / NIE WOLNO** oznaczają wymaganie odbiorowe. **POWINNO** oznacza oczekiwanie jakościowe, którego odstępstwo trzeba opisać. **DO TESTU** oznacza roboczą wartość albo hipotezę, a nie potwierdzony balans.

Dokument rozdziela cztery zakresy: **F0** — przygotowanie i ochrona obecnej gry, **E0** — mały eksperyment, **V1** — warunkowy wycinek w normalnym runie oraz **NEXT** — dalsze kierunki. Zatwierdzenie PRD nie oznacza automatycznej zgody na realizację wszystkich zakresów jednocześnie.

Wartości nowych mechanik są decyzjami projektowymi do walidacji. Nie przeprowadzono na potrzeby tego dokumentu playtestów, pomiarów wydajności ani implementacji w repozytorium. Zweryfikowano wymienione źródła kodu; nie jest to ponowny audyt każdej linii całej gry.

### Spis treści

1. [Decyzja produktowa i wizja](#sec-1)
2. [Stan obecny i punkty integracji](#sec-2)
3. [Problemy, cele i filary](#sec-3)
4. [Zakres: F0, E0, V1 i NEXT](#sec-4)
5. [Model gracza i słownik](#sec-5)
6. [Organ przedpola: pojawianie i cykl życia](#sec-6)
7. [Żyła: reguły połączenia](#sec-7)
8. [Wybór miejsca emisji ruchem](#sec-8)
9. [Współdzielony Infernal Pulse](#sec-9)
10. [Corruption, buildy i pozostałe systemy](#sec-10)
11. [Krucjata, tłumienie i finał](#sec-11)
12. [Przebieg runu oraz kolejność zdarzeń](#sec-12)
13. [UX, onboarding i teksty](#sec-13)
14. [Kierunek artystyczny i audio](#sec-14)
15. [Mobile i dostępność](#sec-15)
16. [Parametry startowe oraz polityka balansu](#sec-16)
17. [Telemetria i eksport](#sec-17)
18. [Eksperyment E0 i decyzja produktowa](#sec-18)
19. [Architektura i kontrakty danych](#sec-19)
20. [Testy i kryteria akceptacji](#sec-20)
21. [Wydajność, stabilność i publikacja](#sec-21)
22. [Milestony dla Codexa](#sec-22)
23. [Definition of Done](#sec-23)
24. [Ryzyka i warianty wycofania](#sec-24)
25. [Rozszerzenia warunkowe A i B](#sec-25)
26. [Instrukcja wykonawcza dla Codexa](#sec-26)
27. [Źródła i rejestr decyzji](#sec-27)

---

<a id="sec-1"></a>

## 1. Decyzja produktowa i wizja

### 1.1. Jednozdaniowa obietnica

**Miejsce, w którym zabijasz najeźdźców, pomaga zdecydować, dokąd sięgnie obrona Piekła.**

Lewiatan nadal jest jedynym bezpośrednio sterowanym bohaterem. Walka pozostaje automatyczna. Gracz wpływa na jej wynik poprzez ruch, wybór ofiar, przygotowanie terenu i decyzję, czy wykorzystać obronę przy Wrotach, czy na przedpolu.

### 1.2. Wizja produktu

Hell Must Survive jest grą o bestii broniącej żywego serca Piekła przed ludzką krucjatą. Ofiary nie tylko rozwijają potwora, ale także zmieniają ziemię w narzędzie obrony. Każdy run ma prowadzić od walki o przetrwanie do odczuwalnego przejęcia inicjatywy. Ludzie pozostają groźnym, czytelnym przeciwnikiem, którego działania można rozpoznać i przerwać. Gracz wraca, aby stworzyć inną bestię i inaczej rozegrać obronę, nie tylko zebrać kolejne stałe premie.

### 1.3. Czego nie zmieniamy

Nie zmieniamy gatunku na grę o układaniu budynków. Nie zastępujemy Lewiatana kursorem zarządzającym planszą. Nie dodajemy obowiązkowego celowania, przełączania trybów przyciskiem ani osobnego przycisku dla organu.

Wygląd, animacje i anatomia Lewiatana pozostają poza zakresem redesignu. Brama pozostaje głównym bronionym obiektem. Utrata jej życia albo życia bohatera nadal kończy run według istniejących zasad. Nowy organ nie jest dodatkowym warunkiem przegranej.

### 1.4. Decyzja finansująca dalszą pracę

Pierwszą inwestycją jest wiedza: **czy żywe połączenie poprawia grę bardziej niż prostsza projekcja bez połączenia?** Dopiero odpowiedź uzasadnia produkcyjną oprawę, rozwój interakcji z krucjatą i obsługę innych funkcji obronnych.

Nie przyjmujemy założenia, że mechanika automatycznie zapewni popularność lub retencję. Rozpoznawalność jest celem; wyniki testów są warunkiem dalszych decyzji.

---

<a id="sec-2"></a>

## 2. Stan obecny i punkty integracji

### 2.1. Zweryfikowana baza

Podczas przygotowania PRD gałąź `main` nadal wskazywała commit z wcześniejszej analizy. `package.json` określa wersję `0.21.1` i istniejące polecenia `test`, `typecheck` oraz `build`. [S1] [S2]

| Obszar | Stan potwierdzony w kodzie | Konsekwencja dla PRD |
|---|---|---|
| Skażenie | `CorruptionGrid` przechowuje zbiór komórek; obsługuje dodawanie, usuwanie, pobieranie komórek i czterokierunkowe sąsiedztwo. | Używamy tej siatki. Nie tworzymy konkurencyjnego systemu malowania terenu. |
| Rozrost | `CorruptionGrowth` korzysta z seeda, budżetów komórek i zapytania o tłumienie. Dalszy rozrost zależy od etapu oraz pochodzenia zabójstwa. | Nowa funkcja nie może omijać istniejących ograniczeń wzrostu. |
| Progresja skażenia | Progi to 5%, 20%, 40% i 70%; osiągnięty etap wynika z maksymalnego pokrycia. | Utrata połączenia nie cofa progresji. |
| Wysokie Corruption | `hell-claims-all` pozwala działać bonusom poza skażonym podłożem, o ile nie są tłumione. | Dostępność bonusów postaci i połączenie organu to różne zapytania. |
| Fortyfikacje | Katalog zawiera dziewięć ulepszeń, w tym `infernal_pulse`, z rangami I–III i Ascension. | Organ nie dopisuje nowej karty ani czwartego poziomu. |
| Infernal Pulse | Jeden runtime, cooldown, selekcja celów od obrysu Wrót, obrażenia i radialne odepchnięcie. Brak celów nie zużywa cooldownu. | Rozdzielamy miejsce emisji od fizycznej geometrii Wrót; zachowujemy jedną instancję cyklu. |
| Geometria Wrót | Istnieją różne kontrakty bryły Wrót i kolizji gracza; rozmiar grafiki nie jest tożsamy z obrysem mechanicznym. | Nie wolno użyć wielkości sprite’a jako promienia ataku lub źródła sieci. |
| Modale | Kolejność: Gate Draft → Corruption → Transformation → Level Up → Notification. | Organ nie dodaje nowej konkurencyjnej kolejki wyborów. |
| Gate Draft | Granice występują przy 3:00, 6:00, 9:00 i 12:00 aktywnego czasu. | V1 wykorzystuje istniejące zdobywanie Pulse, bez piątego draftu. |
| Orkiestracja | `RunScene` łączy runtimy walki, skażenia, prezentacji, synergii i wydarzeń. | Logika sieci musi być osobnym, testowalnym modułem, a nie kolejnym dużym blokiem sceny. |
| Telemetria | Istnieje interfejs sinka, wariant Noop i lokalny collector pod `/__balance-telemetry`. | Nie zakładamy, że ten endpoint działa na statycznym hostingu. |

Źródła tabeli: [S3] [S4] [S5] [S6] [S7] [S8] [S9] [S10] [S11].

### 2.2. Ważna kolizja nazewnictwa

W istniejącym kodzie `living-hell` jest już nazwą etapu Corruption od 20%. **Nowy system nie może przejąć tego identyfikatora.**

Proponowana przestrzeń nazw implementacji to `hellRoots`, a etykieta produktowa to „Żywe Piekło”. Przykładowe identyfikatory: `hellRootsMode`, `HellRootsConnectivity`, `HellRootsRuntime`. Są to proponowane nowe nazwy, nie deklaracja, że klasy już istnieją. [S5] [S6]

### 2.3. Preflight zamiast ślepego kopiowania

Codex przed implementacją MUSI porównać aktualny commit z bazą dokumentu. Gdy zmieniły się ścieżki plików lub sygnatury, adapter należy dostosować. Nie wolno przywracać starego kodu tylko dlatego, że PRD wskazuje historyczny plik.

F0 obejmuje sprawdzenie niespójności opisów progów przemian wskazanej przez Council. Oczekiwany rezultat to jedno źródło danych dla mechaniki i UI. Rzeczywiste progi należy odczytać z aktualnych runtime’ów; naprawa tekstu nie może przy okazji zmieniać warunków przemiany.

---

<a id="sec-3"></a>

## 3. Problemy, cele i filary

### 3.1. Problem → insight → rozwiązanie

| Problem | Insight | Rozwiązanie w zakresie tego PRD |
|---|---|---|
| Pokrycie skażeniem może być odczytywane głównie jako pasek postępu. | Teren już powstaje w konkretnych miejscach i ma sąsiedztwo. | Połączony teren umożliwia wykorzystanie organu. |
| Część decyzji rozgrywa się przede wszystkim w ekranach wyboru. | Pozycja gracza może być wejściem do sterowania automatycznymi systemami. | Ruchem wybiera się miejsce następnej emisji Pulse. |
| Brama i bohater mogą rozwijać się obok siebie zamiast współpracować. | Wspólny budżet obrony tworzy realny kompromis przestrzenny. | Jedna fortyfikacja działa przy Wrotach albo przy organie, nie w obu miejscach naraz. |
| Rozbudowa katalogu grozi większą złożonością bez zmiany zachowania. | Jedna relacja może wpłynąć na ruch, zabójstwa, priorytety i fortyfikacje. | Jeden organ i jedna funkcja zamiast nowych rodzin kart. |
| Tematyka odwróconej inwazji może pozostawać głównie oprawą. | Śmierci najeźdźców mogą zasilać obronę ich przeciwnika. | Czytelny cykl: ofiara → skażenie → połączenie → kontratak. |

Powyższe problemy są diagnozą projektową i hipotezami do sprawdzenia, nie pomiarami zachowania obecnych graczy.

### 3.2. Cele produktu

**G1 — Sprawczość przestrzenna:** gracz potrafi zaplanować co najmniej jedną walkę ze względu na miejsce jej skutków.

**G2 — Dwa użyteczne miejsca obrony:** zarówno Wrota, jak i organ mają sytuacje, w których warto tam skierować impuls.

**G3 — Prostota obsługi:** nowa funkcja nie wymaga nowego przycisku, waluty ani obowiązkowej lektury panelu.

**G4 — Czytelna przyczynowość:** gracz rozumie, dlaczego organ jest dostępny, dlaczego przestał działać i gdzie wyjdzie następny impuls.

**G5 — Ochrona tożsamości:** gracz nadal prowadzi Lewiatana w grze action-survival i nadal musi bronić Wrót.

**G6 — Bezpieczne wdrożenie:** wyłączenie funkcji przywraca obecne zachowanie bez migracji profilu i bez utraty zakupów.

### 3.3. Filary

1. **Dwa ciała, jedno Piekło:** bestia i Wrota współpracują, ale nie zastępują się wzajemnie.
2. **Miejsce zabójstwa ma znaczenie:** przestrzeń jest częścią buildu.
3. **Krucjata daje się odczytać:** ważne zagrożenie ma zrozumiałą przyczynę i odpowiedź.
4. **Potęga wynika z wyborów:** rozwój zmienia użyteczne możliwości, nie tylko liczby.
5. **Proste sterowanie, jasne skutki:** złożone rezultaty wynikają z niewielu czytelnych reguł.

### 3.4. Antycele

Nie maksymalizujemy liczby aktywnych systemów, czasu spędzanego w menu ani obowiązkowej długości runu. Nie projektujemy zadania polegającego na „naprawianiu kabli”. Nie wymuszamy nowej funkcji przez podwyższenie obrażeń przeciwników. Nie obiecujemy, że gracz korzystający z organu zawsze wygra łatwiej.

---

<a id="sec-4"></a>

## 4. Zakres: F0, E0, V1 i NEXT

| Zakres | Zawartość | Warunek uruchomienia |
|---|---|---|
| **F0 — fundament** | Audyt integracji, testy zachowania Pulse, sprawdzenie progów w UI, flaga funkcji, pomiar baseline. | Rozpoczęcie implementacji PRD. |
| **E0 — eksperyment** | Trzy warianty tego samego segmentu, jeden organ, jedna żyła, Pulse I, telemetria i eksport, prosta oprawa. | Zaliczone krytyczne testy F0. |
| **V1 — normalny run** | Jeden organ po zdobyciu Pulse, rangi I–III i Ascension, normalne Corruption, tłumienie, pełna integracja UI/mobile. | Pozytywny wynik E0 i jawna decyzja GO. |
| **NEXT-A** | Dopracowanie komunikacji i świadomego użycia istniejących synergii; końcowy portret z rzeczywistym buildem. | Oddzielny zakres po E0; nie warunek samego badania. |
| **NEXT-B** | Jeden czytelny zamiar krucjaty rozwijający istniejące natarcie. | Stabilne V1 i potrzeba interesującej presji na przedpole. |
| **LATER** | Druga funkcja organu, kolejne kuratorowane pozycje, rozwój finału. | Osobne testy oraz ograniczony nowy PRD. |

### 4.1. Twarde limity E0 i V1

Maksymalnie **jeden organ w runie**. Maksymalnie **jedna projektowana fortyfikacja: Infernal Pulse**. Maksymalnie **jeden wybrany emiter Pulse w danym momencie**. Żadnej nowej waluty, obowiązkowej karty, osobnego ekwipunku organu ani przebudowy postaci.

### 4.2. Poza zakresem

Kooperacja, drugi demon, edytor map, nowe tryby runu, crafting, pełny system budowania bazy, sieć wielu aktywnych organów, kopiowanie wszystkich fortyfikacji, globalna przebudowa balansu i migracja stacku.

### 4.3. Co jest specyfikacją wiążącą

Mechanika połączenia, współdzielenie Pulse, priorytety, bezpieczeństwo danych i warunki testu są wiążące. Wymiary oprawy oraz parametry oznaczone DO TESTU można zmieniać w kontrolowanej rewizji. Nie wolno zmieniać kilku rodzin parametrów naraz bez zapisania powodu i nowego `balanceRevision`.

---

<a id="sec-5"></a>

## 5. Model gracza i słownik

### 5.1. Cztery zdania, które powinien zrozumieć gracz

**Zabijaj najeźdźców w luce, żeby połączyć skażenie z Wrotami.**

**Podejdź do połączonego organu, żeby skierować do niego impuls.**

**Impuls działa tu albo przy Wrotach — nigdy w obu miejscach jednocześnie.**

**Odejdź lub utracisz połączenie: obrona wraca do Wrót.**

Nie są to cztery obowiązkowe ekrany tutorialu. Informacje pojawiają się wtedy, gdy po raz pierwszy mają zastosowanie.

### 5.2. Słownik

| Termin | Znaczenie |
|---|---|
| **Wrota / serce** | Istniejący główny obiekt obrony, z własnym HP i fizycznym obrysem. |
| **Organ przedpola** | Niezależny punkt emisji Pulse. Nie ma HP, nie blokuje ruchu i nie strzela samodzielnie. |
| **Skażenie** | Rzeczywiste komórki istniejącego `CorruptionGrid`. |
| **Żyła** | Prezentacja rzeczywistej ścieżki skażenia między Wrotami a organem; nie osobny budynek ani zasób. |
| **Połączenie topologiczne** | Istnieje czterokierunkowa ścieżka skażonych komórek od Wrót do organu, niezależnie od chwilowego tłumienia. |
| **Połączenie operacyjne** | Istnieje taka ścieżka bez skutecznie tłumionych komórek, a punkt organu nie jest tłumiony. |
| **Emiter** | Wybrane miejsce następnego impulsu: `gate` albo `organ`. |
| **Projekcja** | Emisja tego samego ataku z organu zamiast z Wrót. |
| **Cykl Pulse** | Jedno odpalenie i następujący po nim wspólny cooldown. |
| **Gotowy** | Pulse ma cooldown równy zero; nie znaczy to, że już trafił cel. |
| **Aktywny czas** | Czas symulacji bez pauzy, ekranów wyboru i uśpienia karty. |

### 5.3. Przykład pożądanego doświadczenia

Gracz widzi uśpiony organ za prawym przedpolem. Zamiast bez celu krążyć wokół Wrót, sprowadza kilka ofiar w lukę pomiędzy plamami skażenia. Połączenie ożywa. Gracz zbliża się do organu, czytelny sygnał pokazuje zmianę emitera, a następny impuls odrzuca napastników właśnie tam. Gdy presja wraca pod Wrota, gracz opuszcza strefę organu i wraca do centrum; cooldown nie został zresetowany.

Niepożądany odpowiednik: gracz przez kilkadziesiąt sekund szuka pojedynczej brakującej komórki, a później stoi przy organie do końca runu.

---

<a id="sec-6"></a>

## 6. Organ przedpola: pojawianie i cykl życia

### 6.1. Charakter obiektu

**ORG-01.** Organ jest punktem projekcji, a nie drugim zamkiem. Nie ma HP, aggro, ataku kontaktowego, własnych statystyk obrażeń ani osobnego cooldownu.

**ORG-02.** Gracz i przeciwnicy mogą przez niego przechodzić. Nie dodajemy collidera ani sztucznej przeszkody pathfindingu.

**ORG-03.** Organ ma stałą pozycję do końca runu. Nie można go przeciągać, sprzedawać, przestawiać ani tworzyć ponownie w celu odnowienia ataku.

### 6.2. Pojawianie w E0

Organ i niepełne połączenie są elementami przygotowanego fixture’a. Ich położenie jest identyczne dla odpowiadających sobie wariantów seeda. W kontroli organ jest nieaktywnym elementem scenografii bez mechanicznego wpływu.

### 6.3. Pojawianie w V1

**ORG-04.** Organ ujawnia się po pierwszym legalnym zdobyciu `infernal_pulse` w danym runie. Gdy gracz nie ma Pulse, organ nie pojawia się, nie wyświetla się pusty licznik i nie zajmuje miejsca na karcie.

Nie wymuszamy Pulse w draftach. Funkcja nie uzasadnia zmiany prawdopodobieństw kart podczas E0 ani pierwszego V1.

**ORG-05.** Ujawnienie następuje po zamknięciu istniejących obowiązkowych modali. Prezentacja nie zatrzymuje walki, nie uruchamia nowego wyboru i trwa maksymalnie 1,2 s aktywnego czasu. Dźwięk i animacja nie przyznają ataku.

**ORG-06.** Jeżeli zdarzenie ujawnienia wystąpiło podczas pauzy, funkcjonalność i prezentacja zaczynają się po powrocie do aktywnego runu. Nie wolno wydać impulsu w pauzie.

### 6.4. Rozmieszczenie

V1 korzysta z małej puli ręcznie zatwierdzonych kandydatów na istniejącej arenie. Proponowany punkt startowy do testów: środek organu około **320 jednostek świata od najbliższego obrysu Wrót**, z dozwolonym przedziałem kandydatów **280–360**.

Punkt MUSI być w granicach świata, na obszarze osiągalnym dla gracza i poza wnętrzem nieprzekraczalnej przeszkody. Organ nie może zasłaniać Wrót, głównego wejścia na arenę ani ważnego znacznika istniejącego wydarzenia. Samo zachodzenie stref zagrożenia w późniejszej walce nie unieważnia punktu.

Wybór korzysta z osobnego, pochodnego seeda. Nie wolno zużyć losowania z RNG ofert ulepszeń, krucjaty albo rozrostu Corruption. Rozdzielczość ekranu nie zmienia wybranego punktu świata.

Jeżeli żaden kandydat nie jest legalny, V1 kontynuuje zwykły run bez organu, rejestruje `placement_failed` i nie zmienia karty Pulse w bezużyteczny wybór. Nie wolno bez końca ponawiać losowania w każdej klatce.

### 6.5. Stany prezentacyjne

| Stan | Warunek | Widok dla gracza |
|---|---|---|
| `hidden` | Brak Pulse lub funkcja wyłączona. | Brak organu i brak nowego HUD-u. |
| `disconnected` | Nie ma połączenia topologicznego. | Uśpiony organ, widoczna najbliższa użyteczna luka. |
| `suppressed` | Połączenie topologiczne jest, ale nie ma operacyjnego lub tłumiony jest organ. | Zatrzymany puls i czytelny sygnał tłumienia. |
| `connected` | Jest połączenie operacyjne; wybrano emiter Wrót. | Spokojny puls, organ gotowy do wykorzystania ruchem. |
| `selected` | Jest połączenie operacyjne i organ jest wybranym emiterem. | Wyraźny znacznik przy organie oraz stan wspólnego cooldownu. |

Gotowość cooldownu jest osobną właściwością, a nie szóstym niezależnym systemem. Organ `selected` może nadal czekać na następny impuls.

### 6.6. Dostępność projekcji w poszczególnych wariantach

Wymagania sieciowe tego dokumentu opisują N1 oraz docelowe V1. W P1 celowo usuwamy tylko wymóg drogi. Wprowadzamy więc osobne, pochodne pole `projectionAvailable`:

```text
off / control: false
projection: organ istnieje AND Pulse jest posiadany AND punkt organu nie jest tłumiony
network: organ istnieje AND Pulse jest posiadany AND operationalConnected
```

Surowe pola `topologicalConnected` i `operationalConnected` zawsze opisują prawdziwą siatkę, również w diagnostyce P1. Nie ustawiamy ich sztucznie na true. Routing korzysta z `projectionAvailable`; w N1/V1 oznacza to dokładnie warunek operacyjnej żyły.

W P1 stan prezentacyjny odpowiada dostępności organu, ale nie pokazuje fałszywej połączonej żyły ani wskazówki o zabijaniu w luce. Dla gracza jest to po prostu dostępny punkt projekcji. Gdy punkt organu jest tłumiony, blokada i powrót do Wrót zachowują się tak samo jak w N1. C0 może mieć identyczną dekorację areny, lecz nie ma aktywnej strefy wyboru ani nowych wskazówek.

---

<a id="sec-7"></a>

## 7. Żyła: reguły połączenia

### 7.1. Źródło prawdy

**NET-01.** Jedynym źródłem prawdy o skażeniu jest istniejący `CorruptionGrid`. Żyła nie przechowuje osobnej listy „trwale zbudowanych kabli”. [S3]

**NET-02.** Używamy sąsiedztwa góra/dół/lewo/prawo. Samo zetknięcie po przekątnej nie przewodzi. Render ma tę regułę pokazywać, zamiast sugerować pełne połączenie dwoma stykającymi się narożnikami.

### 7.2. Złącze Wrót i złącze organu

Źródłami przeszukiwania są **już skażone komórki**, których prostokąt dotyka lub przecina rzeczywisty `GateBounds`. Nie wystarczy dotknięcie ozdobnego płomienia lub przezroczystego marginesu sprite’a. Nie tworzymy darmowego rozrostu od każdego piksela obrysu.

Punkt odbioru organu ma **promień kontaktu 32 jednostki świata**. Połączenie dociera do organu, gdy co najmniej jedna osiągalna, rzeczywiście skażona komórka przecina ten krąg. Kontakt jest testem geometrycznym komórka–koło, nie wyłącznie sprawdzeniem pojedynczego piksela pod środkiem obiektu.

Zwykłe przeszkody terenowe nie tworzą dodatkowej, ukrytej warstwy blokowania żył. Jeżeli rzeczywiste skażenie może istnieć pod przeszkodą, sieć je widzi. Osobne maski „podziemnej infrastruktury” są poza zakresem. Legalność samego położenia organu nadal podlega walidacji rozmieszczenia z rozdziału 6.4.

### 7.3. Dwa przeszukiwania, dwa znaczenia

`topologicalConnected` sprawdza ścieżkę po wszystkich rzeczywistych komórkach skażenia.

`operationalConnected` sprawdza ścieżkę po komórkach skażenia z wyłączeniem komórek tłumionych. Dodatkowo punkt organu nie może być tłumiony. Komórkę uznajemy za tłumioną według zapytania w jej środku — zgodnie z istniejącym sposobem oceny kandydatów rozrostu. [S4]

Jeśli tłumiona jest tylko jedna odnoga, a istnieje legalne obejście, organ nadal działa. Render powinien wówczas pokazać działające połączenie, a nie oznaczać całą sieć jako zerwaną.

### 7.4. Skażenie powstaje przez zwykłą walkę

**NET-03.** Nie dodajemy narzędzia malowania, kosztu Souls, czasu budowania ani oddzielnego dropu. Korzystamy z istniejących plam i rozrostu po zabójstwach.

**NET-04.** W V1 ujawnienie organu nie dodaje automatycznie korytarza skażenia ani nie zwiększa pokrycia do wybranego progu. To cecha testowego fixture’a E0, a nie darmowy bonus w normalnej grze.

**NET-05.** Istniejące ograniczenia pochodzenia zabójstw zostają bez zmian. Zabójstwo przez projekcję przechodzi przez tę samą ścieżkę rozliczenia co obecny Pulse. Nie dodajemy drugiej plamy, drugiego dropu ani osobnego źródła rozrostu za to samo zabójstwo. [S4] [S5]

### 7.5. Usuwanie i tłumienie

Usunięcie skażenia rzeczywiście zmienia topologię. Tłumienie nie usuwa komórek tylko na potrzeby nowej mechaniki — wyłącza ich przewodzenie tak długo, jak wynika z istniejącego efektu.

Po zakończeniu tłumienia przewodzenie wraca, jeżeli fizyczna ścieżka nadal istnieje. Nie trzeba płacić za ponowne połączenie ani odbudowywać nieusuniętych komórek.

Nie istnieje specjalna kara za odłączenie: brak utraty HP, rangi fortyfikacji, specjalizacji, procentu maksymalnego Corruption lub zasobów.

### 7.6. Aktualizowanie stanu

Przeliczenie jest uruchamiane zmianą siatki, zmianą położenia/aktywności stref tłumienia, zmianą punktów źródłowych albo organu. Wynik można buforować.

Roboczy maksymalny interwał odświeżania podczas aktywnej symulacji to **100 ms**. Przed faktyczną emisją Pulse trzeba zapewnić aktualny wynik dla bieżącej wersji siatki i tłumienia. Nie wolno wydać ataku z organu na podstawie starego, już nieprawdziwego połączenia.

Pauza nie starzeje liczników i nie odświeża animacją mechanicznego stanu. Powrót z ukrytej karty nie wykonuje zaległej serii przeliczeń ani ataków.

### 7.7. Czytelność brakującej drogi

Przed połączeniem pokazywana jest jedna użyteczna luka: obszar pomiędzy skażeniem osiągalnym od Wrót a stroną organu. Wskaźnik jest pomocą wizualną, nie automatycznym celem pożerania i nie zmienia wzrostu.

Nie migamy każdą brakującą komórką. Minimalny obszar prezentowanej luki powinien obejmować co najmniej szerokość typowej plamy po zwykłej ofierze w danym buildzie. Jeśli zależność wymaga polowania na pojedynczy piksel, jest to wada odbiorowa.

W E0 luka jest przygotowana tak, aby **2–4 zwykłe zabójstwa w oznaczonym obszarze** wystarczały do domknięcia połączenia bez wymogu konkretnego losowego rozrostu. Ten warunek należy zweryfikować testem fixture’a, nie zakładać na podstawie samego rysunku.

---

<a id="sec-8"></a>

## 8. Wybór miejsca emisji ruchem

### 8.1. Podstawowa reguła

**ROUTE-01.** Domyślnym emiterem są Wrota. Organ może przejąć kolejne emisje tylko wtedy, gdy `projectionAvailable = true` i gracz świadomie wejdzie w jego strefę. W N1 oraz V1 wymaga to połączenia operacyjnego; wyjątek porównawczy P1 opisano w rozdziale 6.6.

### 8.2. Histereza i ochrona przed miganiem

Proponowane parametry startowe:

- wejście w strefę wyboru: odległość środka Lewiatana od środka organu **≤ 72 jednostki**;
- wymagany nieprzerwany czas wewnątrz: **150 ms aktywnej symulacji**;
- powrót do Wrót: odległość **> 96 jednostek**;
- utrata połączenia operacyjnego: natychmiastowy powrót do Wrót przy najbliższej aktualizacji logicznej, bez 150 ms zwłoki.

Odległość w paśmie 72–96 utrzymuje poprzedni wybór. Nie wybiera organu samodzielnie. Dzięki temu drobna korekta joysticka nie przełącza ataku kilkadziesiąt razy.

### 8.3. Brak ukrytego autopilota

**ROUTE-02.** Gdy organ jest wybrany, ale nie ma legalnego celu w jego zasięgu, Pulse pozostaje gotowy. Nie przeskakuje automatycznie do Wrót tylko dlatego, że tam znajdzie więcej przeciwników.

To jest istota decyzji: gracz wybiera miejsce, a nie prosi grę o automatycznie najlepszy atak. UI MUSI pokazać wybranego emitera i brak celu. Powrót do Wrót ruchem pozostaje prosty.

**ROUTE-03.** Gdy połączenie znika, routing wraca do Wrót niezależnie od obecności celu przy organie. Nie ma okresu łaski pozwalającego strzelać przez przerwaną sieć.

### 8.4. Ponowne połączenie

Jeżeli gracz nadal stoi w promieniu 72 po odzyskaniu połączenia, 150 ms warunku wejścia liczy się od nowa. Czas spędzony przy odłączonym organie nie jest kredytem natychmiastowej emisji.

Nie zmienia to cooldownu Pulse. Gotowy impuls może odpalić po ponownym wyborze, ale jest to zwykłe wykorzystanie istniejącej gotowości, nie nowy atak z nagrody za połączenie.

### 8.5. Niezmienniki

Przełączenie emitera nie leczy Wrót, nie nadaje invulnerability, nie zatrzymuje krucjaty, nie zmienia aggro i nie zużywa Souls. Organ nie staje się drugim Lewiatanem dla reguł celowania przeciwników.

<a id="sec-9"></a>

## 9. Współdzielony Infernal Pulse

### 9.1. Jeden mechanizm, nie dwie wieże

**PULSE-01.** Istnieje dokładnie jeden właściciel cooldownu Pulse w runie. Organ nie tworzy drugiej instancji `InfernalPulseRuntime`.

**PULSE-02.** W jednym aktywnym kroku symulacji można rozliczyć najwyżej jedno odpalenie Pulse. Podłączenie, odłączenie, wejście do strefy, opuszczenie jej i ujawnienie organu nie odpalają osobnego impulsu.

**PULSE-03.** Zmiana emitera nie zeruje cooldownu i nie zmniejsza jego pozostałego czasu. Wzrost rangi zachowuje istniejącą semantykę aktualizacji parametrów; nie jest traktowany jako ponowne zbudowanie organu.

### 9.2. Zachowanie czasu i celu

Cooldown zmniejsza się wyłącznie w aktywnym runie. Jeśli wynosi zero i wybrany emiter ma legalne cele, następuje atak i ustawienie czasu z aktualnego profilu. Jeśli nie ma celów, czas pozostaje równy zero — zgodnie z obecnym zachowaniem Pulse. [S8]

Pauza, zmiana orientacji i uśpienie karty nie prowadzą do odpalania zaległych cykli. Nie stosujemy pętli „odtwórz wszystkie ataki, które wypadły podczas nieobecności”.

Brak Pulse, czyli ranga 0, zachowuje dotychczasowy stan wyłączenia fortyfikacji. W normalnym runie nie istnieje organ działający niezależnie od legalnego posiadania tej karty.

### 9.3. Emiter Wrót

Dla `gate` selekcja celów, obrys, obrażenia, odporności, cooldown i efekty MUSZĄ pozostać zgodne z bazową implementacją. W szczególności `radius` oznacza zasięg **od obrysu Wrót**, a nie promień od ich środka. [S8]

### 9.4. Emiter organu i budżet obszaru

Organ jest punktem, dlatego mechaniczne skopiowanie wartości `radius = 70` dałoby inną powierzchnię działania niż zasięg 70 od dużego prostokąta Wrót. Z kolei przeniesienie całego wirtualnego collidera Wrót byłoby błędem.

Przyjmujemy początkowy promień organu odpowiadający w przybliżeniu **zewnętrznemu obszarowi wokół obrysu Wrót**:

```text
w = szerokość aktualnego GateBounds
h = wysokość aktualnego GateBounds
r = radius z getInfernalPulseProfile(rank, ascended)

A = 2 × r × (w + h) + π × r²
organRadius = roundToNearest5(sqrt(A / π))
```

Pole wnętrza bryły Wrót `w × h` nie jest doliczane: to nie jest zwykłe dostępne pole, na którym stoją napastnicy. Ta zależność jest **punktem startowym do testu**, nie dowodem identycznej skuteczności. Inna geometria i czas dostępności celów mogą zmienić realne obrażenia nawet przy podobnym obszarze.

W bazie `w = 246`, `h = 228`. Daje to następujące wartości referencyjne: [S9]

| Ranga | Cooldown bazowy | Raw damage | Zasięg od obrysu Wrót | Promień organu DO TESTU | Odepchnięcie regular / elite |
|---|---:|---:|---:|---:|---:|
| I | 14 000 ms | 20 | 70 | 160 | 85 / 20 |
| II | 12 000 ms | 35 | 100 | 200 | 105 / 30 |
| III | 10 000 ms | 50 | 130 | 235 | 125 / 40 |
| I + Ascension | 11 200 ms | 35 | 90 | 190 | 85 / 20 |
| II + Ascension | 9 600 ms | 50 | 120 | 225 | 105 / 30 |
| III + Ascension | 8 000 ms | 65 | 150 | 260 | 125 / 40 |

Istniejące wartości Pulse pochodzą z katalogu [S7]; kolumna promienia organu jest nową propozycją wyliczoną powyższą regułą. **Runtime ma czytać istniejący profil, a nie kopiować całą tabelę jako drugi balans.** E0 używa wyłącznie pierwszego wiersza, bez Ascension.

Cel organu jest legalny, jeśli żyje i jego punkt pozycji znajduje się w tym promieniu. Nie dodajemy jednocześnie promienia kolizji do selekcji, skoro stary test zasięgu operuje pozycją celu; promień kolizji nadal służy bezpiecznemu przemieszczaniu.

### 9.5. Obrażenia i źródło

**PULSE-04.** Oba emitery używają tej samej ścieżki obrażeń, tych samych mnożników i tej samej klasy źródła `DamageSource.GateUpgrade` z istniejącym `sourceId = gate_pulse`. Nowy metadany opis emitera nie może podmienić klasy źródła ani wyłączyć obecnych odporności. [S8]

Księga obrażeń i podsumowanie fortyfikacji agregują ataki tak jak wcześniej. Dodatkowa diagnostyka rozdziela `emitterId: gate | organ`, ale nie dolicza tego samego hitu jako osobnego „ataku żyły”.

Zabicie przez projekcję generuje jedną śmierć, jedno rozliczenie Souls, jedną ocenę wzrostu i jeden zestaw efektów on-kill. Położeniem śmierci jest rzeczywista pozycja ofiary, nie środek organu lub Wrót.

### 9.6. Odepchnięcie i kolizje

Kierunek odrzutu dla projekcji jest radialny od organu. Dla Wrót pozostaje radialny od Wrót. Boss zachowuje zerowe przemieszczenie; elity stosują właściwy, mniejszy parametr.

**PULSE-05.** Fizyczny obrys Wrót nadal istnieje w prawdziwej pozycji. Nie wolno przekazać „fałszywych Wrót przy organie” jako zamiennika jednocześnie źródła emisji i przeszkody fizycznej.

Rozwiązywanie przemieszczenia MUSI uwzględniać odcinek ruchu rozszerzony o promień kolizji celu. Napastnik nie może przelecieć przez prawdziwe Wrota tylko dlatego, że docelowy punkt znajduje się po drugiej stronie bryły. Dotyczy to również istniejących nieprzekraczalnych przeszkód obsługiwanych przez grę.

Nowy wymóg testu odcinka dotyczy nowej ścieżki projekcji. Bazowy emiter Wrót zachowuje swój dotychczasowy pipeline; znalezione w nim niezależne błędy należy zgłosić oddzielnie, bez cichej zmiany warunku kontrolnego.

Przy przecięciu przeszkody ruch projekcji kończy się w ostatnim legalnym punkcie. Nie teleportujemy celu do innej krawędzi. W przypadku zerowej odległości od emitera zachowujemy deterministyczny kierunek oparty na ID celu albo równoważną istniejącą regułę. [S8]

### 9.7. Jedno atomowe odpalenie

W momencie odpalenia zapamiętujemy emiter, aktualny profil i posortowany zestaw legalnych celów. Wszystkie efekty tego odpalenia należą do jednego `castId`.

Zabójstwa i powstałe z nich nowe skażenie mogą wpłynąć na sieć w dalszej części aktualizacji, ale nie uruchamiają drugiego impulsu w tym samym kroku. Gdy śmierć kończy run, żadne dalsze przeliczenie sieci nie „wskrzesza” aktywnej walki.

---

<a id="sec-10"></a>

## 10. Corruption, buildy i pozostałe systemy

### 10.1. Progresja jest zachowana

**INT-01.** Odłączenie nie obniża `maximumCoverage`, nie cofa etapu Corruption i nie odbiera specjalizacji. Bieżące pokrycie nadal może zmienić się wskutek prawdziwego usuwania komórek, tak jak w obecnej grze. [S6]

**INT-02.** Bonus poza skażoną ziemią od 70% nie oznacza wirtualnego skażenia całej mapy. Sieć organu czyta prawdziwe komórki. W przeciwnym razie `hell-claims-all` niezamierzenie ominąłby cały warunek połączenia.

To nie jest osłabienie zdobytego bonusu: stare efekty działają tak jak wcześniej, a nowa funkcja organu ma własny warunek przestrzenny.

**INT-03.** Warunki osiągania Ascension Wrót pozostają niezmienione. Odłączenie organu nie odbiera go. Jeśli połączenie zostanie odzyskane, Pulse korzysta z prawidłowego aktualnego profilu Ascension, bez oddzielnego poziomu organu.

### 10.2. Wzrost nie jest przepisywany na potrzeby żył

Budżety, czas życia źródeł, interwały oraz ograniczenia wtórnych zabójstw Corruption pozostają w jednym istniejącym miejscu. Nie podnosimy ich globalnie tylko po to, aby nowe połączenie zawsze powstawało szybciej. [S4] [S5]

W późnym runie rozległe skażenie może ułatwiać utrzymanie połączenia. To dopuszczalna nagroda za rozwój, nie wada wymagająca sztucznego usuwania podłoża. Nadal pozostaje wybór miejsca emisji. Jeżeli sieć staje się bez znaczenia we wszystkich testowanych sytuacjach, jest to argument za prostszą projekcją, a nie za karaniem rozwiniętego buildu.

### 10.3. Fortyfikacje poza Pulse

Organ **nie przenosi** Soul Furnace, Hellfire Moat, Chains of Damnation, Brand of Ruin, Maw Beneath Gate ani pozostałych fortyfikacji. Wszystkie zachowują własne rzeczywiste lokalizacje i warunki.

W szczególności zabójstwo daleko od Wrót nie leczy ich automatycznie przez „teleportację strefy Pieca”. Jeśli istniejący test odległości dopuszcza leczenie w danej rzeczywistej pozycji, działa normalnie. Jeśli nie, projekcja nie zmienia wyniku.

### 10.4. Interakcje z buildem Lewiatana

Nowa mechanika korzysta z obecnych możliwości, nie dodając osobnych mnożników dla ścieżek. Kontrola tłumu może pomagać sprowadzać ofiary w potrzebne miejsce; walka bliska może szybciej domykać konkretną lukę; ataki zasięgowe i pomiot mogą zmieniać miejsce uzyskiwania zabójstw.

To są potencjalne interakcje do obserwacji. Nie zakładamy bez testów, że wszystkie trzy ścieżki skorzystają w równym stopniu. Warunkowe V1 musi zostać sprawdzone z każdą ścieżką, nie tylko presetem E0.

### 10.5. Meta-progresja i zapisy

Organ nie kosztuje Żaru, nie jest zakupem w Kuźni i nie odblokowuje osobnej drabiny statystyk. Nie zmieniamy cen, Paktów ani zdobytych wariantów.

E0 ma izolowany preset i **nie zapisuje Żaru, zwycięstw, odkryć, rekordów ani ukończenia prób do profilu produkcyjnego**. W V1 zwykły run rozlicza się jak wcześniej; organ nie dodaje osobnego mnożnika nagród.

### 10.6. Podsumowanie runu

E0 pokazuje wynik badania i dostęp do eksportu, nie udaje zwykłego zwycięstwa nad Gabrielem. V1 może dodać do obecnego wyniku jedną zwięzłą informację, np. „Impulsy z przedpola: 8; powroty obrony do Wrót: 4”.

Nie wprowadzamy wyniku punktowego nagradzającego spamowanie przełączeniami. Końcowy portret rzeczywistej anatomii należy do NEXT-A, a nie do wymagań mechanicznych E0.

---

<a id="sec-11"></a>

## 11. Krucjata, tłumienie i finał

### 11.1. Bieżący zakres przeciwników

E0 i V1 nie dodają nowych klas przeciwników. Nie zmieniają globalnego spawn rate, HP ani obrażeń w celu wymuszenia korzystania z organu.

Wykorzystywane jest to samo zapytanie o tłumienie, które istniejące systemy Corruption stosują w grze. Adapter ma odczytywać rzeczywistą aktywność i pozycję stref, nie zgadywać tłumienia na podstawie animacji.

### 11.2. Przerwanie połączenia jako kontrgra

Gracz może odzyskać organ przez wyeliminowanie źródła tłumienia, poczekanie na koniec czasowego efektu albo doprowadzenie skażenia alternatywną trasą. Nie wymagamy osobnego „naprawiacza” ani przytrzymywania przycisku nad żyłą.

Rozłączenie nie wyłącza zwykłego Pulse przy Wrotach. Jeżeli pozostał cooldown, Wrota czekają przez jego pozostałą część. Jeżeli cooldown wynosi zero i pod Wrotami są cele, normalny następny krok może od razu uruchomić atak z Wrót. To korzystanie z istniejącej gotowości, nie darmowa nagroda za zerwanie żyły.

### 11.3. Czytelność zagrożenia

Gdy przyczyna jest tłumieniem, UI mówi „Połączenie tłumione” i wskazuje rozpoznawalny obszar źródła. Gdy brakuje skażenia, mówi „Brak połączenia”. Nie używamy jednego komunikatu „Nie działa” dla obu sytuacji.

Nie dodajemy losowego pasywnego zanikania żył. Każde przerwanie musi wynikać z istniejącego usunięcia skażenia albo widocznego tłumienia.

### 11.4. Wydarzenia terenowe

Istniejące wydarzenia, ich kolizje, nagrody i harmonogram pozostają niezależne. Organ nie może zablokować dostępu do obiektu wydarzenia. Ponieważ nie ma kolizji, nie jest narzędziem budowania barykady przeciw AI.

Nie dopisujemy wymogu organu do ukończenia wydarzenia. Nie odwołujemy nagrody, gdy po zakończeniu wydarzenia sieć zostanie odłączona.

### 11.5. Gabriel

E0 nie obejmuje finału. V1 MUSI przejść test normalnej walki z Gabrielem: ten sam sposób kwalifikacji obrażeń Pulse, brak odepchnięcia bossa, brak obrażeń podwójnych w obszarze styku emitera i Wrót, brak regresji przejść faz oraz zakończenia runu.

Nie dodajemy specjalnego ataku Gabriela kasującego całą sieć. Rozwój finału jest późniejszym, oddzielnie testowanym kierunkiem.

---

<a id="sec-12"></a>

## 12. Przebieg runu oraz kolejność zdarzeń

### 12.1. Normalny run V1

| Moment | Działanie systemu | Doświadczenie gracza |
|---|---|---|
| Start | Funkcja czeka na posiadanie Pulse. | Zwykły start bez nowego obciążenia onboardingiem. |
| Zdobycie Pulse | Wybór karty i istniejące modale kończą się normalnie. Organ jest przygotowywany do ujawnienia. | Brak dodatkowego pytania lub opłaty. |
| Powrót do walki | Organ ujawnia się w legalnym punkcie; istniejące skażenie jest analizowane. | Jedna nowa możliwość na przedpolu. |
| Brak połączenia | Pokazywana jest czytelna luka. | Powód, by wybrać miejsce następnej walki. |
| Pierwsze połączenie | Aktualizacja stanu i krótki, jednokrotny feedback. | Potwierdzenie: „to zadziałało”. |
| Podejście | Routing po 150 ms wybiera organ. | Gracz widzi, skąd wyjdzie kolejny impuls. |
| Wyjście lub rozłączenie | Routing wraca do Wrót bez zmiany cooldownu. | Powrót do obrony serca. |
| Kolejne rangi / Ascension | Czytany jest aktualny profil tej samej fortyfikacji. | Organ rozwija się wraz z posiadaną funkcją, bez osobnego drzewka. |
| Koniec runu | Aktualizacja walki zatrzymuje się, stan jest finalizowany jednokrotnie. | Normalny wynik z opcjonalnym podsumowaniem użycia przedpola. |

Nie określamy sztywnego czasu pierwszego połączenia w zwykłym runie. Zależy on od zdobycia Pulse, buildu, walki i skażenia. E0 celowo ma przygotowane warunki do szybkiego sprawdzenia mechaniki.

### 12.2. Kolejka modali

Obowiązuje istniejąca kolejność: **Gate Draft → Corruption Choice → Transformation → Level Up → Notification**. [S10]

Nowy organ nie jest modalem. Krótkie wskazówki poczekają na zamknięcie obowiązkowych ekranów, nie otwierają osobnego `PauseReason` i nie wstrzymują ujawnienia ostrzeżenia o krytycznym stanie Wrót.

### 12.3. Priorytety prezentacji

1. Śmierć, koniec runu i krytyczne zagrożenie Wrót.
2. Ważny telegraph przeciwnika, bossa lub istniejącego natarcia.
3. Obowiązkowe wybory progresji według obecnej kolejki.
4. Stan emitera i tłumienie organu.
5. Tutorial, estetyczny komunikat połączenia i drobne statystyki.

Niższy priorytet nie może przykrywać ważniejszego sygnału pełnoekranową animacją.

### 12.4. Porządek rozliczania mechaniki

Bez przepisywania całego silnika należy wpiąć następujące zależności:

```text
Istniejąca aktualizacja świata i wejścia gracza
→ zatwierdzone zmiany siatki / stref tłumienia
→ odświeżenie połączenia, jeśli jest nieaktualne
→ wybór emitera na podstawie pozycji i dostępności
→ pojedyncze advance Pulse i ewentualny cast
→ istniejące rozliczenie trafień, śmierci i nagród
→ oznaczenie kolejnych zmian siatki do następnej oceny
→ publikacja snapshotu dla UI i telemetrii
```

Jeśli w tej samej aktualizacji zostało już zatwierdzone odłączenie, ma ono pierwszeństwo przed emisją z organu. Jeśli sam impuls dopiero powoduje powstanie połączenia, nie dostaje dodatkowego odpalenia w tej aktualizacji.

Wczesne wyjście po zakończeniu runu pozostaje nadrzędne. Funkcja nie może wykonać końcowego ataku „po śmierci”, którego nie wykonałaby bazowa gra.

---

<a id="sec-13"></a>

## 13. UX, onboarding i teksty

### 13.1. Hierarchia informacji

Gracz ma podczas walki rozpoznawać tylko trzy nowe rzeczy: **czy organ jest połączony, czy jest wybrany oraz czy wspólny impuls jest gotowy**. Szczegóły algorytmu, liczba komórek i metryki testu należą do diagnostyki, nie do głównego HUD-u.

Nie dodajemy stale widocznego panelu „sieci Piekła”. Status może być niewielkim elementem przy ikonie Pulse albo istniejącej informacji o Wrotach.

### 13.2. Wskaźniki na arenie

Połączenie jest czytelnym, organicznym przepływem od Wrót do organu. Przy alternatywnych ścieżkach pokazujemy jedną poprawną reprezentatywną trasę, a nie każdą krawędź siatki. Animacja nie musi podróżować przez każdą komórkę.

Przy organie widoczne są strefa wejścia i stan emitera. Szersza granica wyjścia może pojawiać się dopiero podczas selekcji, aby gracz nie widział dwóch konkurujących okręgów przez cały run.

Zasięg ataku i strefa wyboru to dwa różne obszary. Nie wolno rysować tylko większego zasięgu i oczekiwać, że gracz odgadnie, gdzie przełącza się emiter.

### 13.3. Komunikacja cooldownu

Pokazujemy jeden wspólny cykl. Mała kopia wskaźnika przy aktywnym emiterze może korzystać z tego samego stanu, ale nie może wyglądać jak drugi niezależny licznik.

Gdy cooldown jest gotowy, ale nie ma celu: spokojny stan gotowości i mały komunikat „Gotowy — czeka na cel”. Brak migającego alarmu i brak samoczynnego wyboru innego emitera.

### 13.4. Mikrocopy

| Sytuacja | Tekst PL | Odpowiednik EN do lokalizacji |
|---|---|---|
| Pierwsze ujawnienie | „Połącz skażenie z organem. Zabijaj w luce.” | “Connect the corrupted ground to the organ. Kill in the gap.” |
| Pierwsze połączenie | „Żyła połączona. Podejdź do organu.” | “Vein connected. Approach the organ.” |
| Pierwszy wybór organu | „Impuls działa tutaj zamiast przy Wrotach.” | “The pulse fires here instead of at the Gate.” |
| Wybrano Wrota | „Impuls: Wrota” | “Pulse: Gate” |
| Wybrano organ | „Impuls: przedpole” | “Pulse: outpost” |
| Brak skażonej drogi | „Brak połączenia” | “Disconnected” |
| Tłumienie | „Połączenie tłumione — impuls wraca do Wrót” | “Connection suppressed — pulse returns to the Gate” |
| Odzyskana dostępność | „Połączenie przywrócone” | “Connection restored” |
| Gotowość bez celów | „Gotowy — czeka na cel” | “Ready — waiting for a target” |
| Brak zapisu kolektora | „Dane są w tej sesji. Wyeksportuj je przed zamknięciem.” | “Data is stored in this session. Export it before closing.” |

Nazwy docelowe należy dopasować do istniejącego słownika lokalizacji. Nie kodujemy tekstów na stałe w runtime walki.

### 13.5. Onboarding

Maksymalnie trzy krótkie wskazówki zdarzeniowe na pierwszą ekspozycję: ujawnienie, połączenie, pierwszy wybór organu. Każda znika po około 4 s aktywnego czasu albo po spełnieniu wskazanego warunku. Nie tworzą kolejki zaległych dymków po otwarciu menu.

W E0 odnotowujemy, jakie podpowiedzi gracz zobaczył i czy moderator udzielił dodatkowej pomocy. Pamięć podpowiedzi jest rozdzielona od profilu produkcyjnego, aby wcześniejszy test nie ukrył nauki w następnym wariancie.

### 13.6. Informacja na karcie Pulse w V1

Karta zachowuje dotychczasową główną funkcję obrony Wrót. Jeden dodatkowy wiersz mówi: „Możesz skierować impuls do połączonego organu, podchodząc do niego”. Nie opisujemy całego algorytmu.

Przy przejściu na wyższą rangę UI czyta parametry z tego samego profilu co runtime. Dotyczy to również pozostałych korekt F0: teksty progresji nie mogą zawierać osobno wpisanych, sprzecznych progów.

### 13.7. Feedback skutku

Udane połączenie nie dostaje większej celebracji niż rzeczywiście skuteczny impuls. Najsilniejszy feedback ma towarzyszyć odczuwalnemu rezultatowi: odrzuceniu napastników i odzyskaniu przestrzeni.

Nie pokazujemy fikcyjnej liczby „ocalonego HP Wrót”. Bez wiarygodnego modelu kontrfaktycznego można pokazać tylko fakty: liczbę trafień, odrzuconych celów i miejsce emisji.

---

<a id="sec-14"></a>

## 14. Kierunek artystyczny i audio

### 14.1. Zasada wizualna

Nowa funkcja ma wyglądać jak rozwój organizmu Piekła, nie jak kabel elektryczny ani holograficzna sieć strategiczna. Żyła powinna wyrastać z istniejącej estetyki skażenia; organ powinien wyglądać na część Wrót obecną na przedpolu.

Nie zastępujemy podłoża lawą i nie przemalowujemy całej areny. Nowa prezentacja musi zachować rozróżnienie między skażeniem, realnym zagrożeniem przeciwnika i dekoracją.

### 14.2. Assety E0

E0 używa prostych, tymczasowych kształtów, istniejących efektów Pulse i dostępnych elementów skażenia. Tymczasowy organ może być czytelnym znakiem organicznym; nie wymaga produkcyjnego atlasu.

**Nie generować pełnej paczki grafik przed decyzją GO.** Zmiana animacji Lewiatana lub podmiana jego atlasów nie jest częścią eksperymentu.

### 14.3. Minimalny zakres oprawy V1

| Element | Potrzebne stany | Kryterium |
|---|---|---|
| Organ | uśpiony, połączony, wybrany, tłumiony | Stany rozpoznawalne także bez koloru. |
| Żyła | niepełna wskazówka, przepływ, chwilowo tłumiona | Nie przykrywa telegraphów i nie udaje połączenia, którego nie ma w siatce. |
| Pulse z organu | przygotowanie wynikające z istniejącego cooldownu, pojedyncza emisja | Ten sam język ataku co obrona Wrót, lecz prawidłowy promień. |
| Wskaźnik HUD | Wrota / organ, gotowy / cooldown | Jedno źródło danych i brak niezależnego zegara. |
| Wskazanie poza ekranem | organ oraz jego dostępność | Mniejszy priorytet niż alarm Wrót. |

Rozdzielczości atlasów, nazwy istniejących tekstur i szczegóły importu muszą wynikać z aktualnego pipeline’u assetów. PRD nie deklaruje nieobejrzanych nowych plików jako gotowych materiałów.

### 14.4. Audio i ograniczenie hałasu

Krótki impuls dźwiękowy potwierdza pierwsze połączenie i zmianę istotnego stanu. Drobne przejścia nie mogą zagłuszyć ataku bossa lub alarmu Wrót. Nie odtwarzamy dźwięku selekcji wielokrotnie przy drganiu na granicy.

Mute działa bez utraty informacji: każdy stan dźwiękowy ma odpowiednik wizualny. Przy ograniczonym ruchu animacji pulsująca żyła może stać się statyczną linią z oznaczeniem kierunku.

---

<a id="sec-15"></a>

## 15. Mobile i dostępność

### 15.1. Niezmienna mechanika

**MOB-01.** Desktop i telefon używają tych samych punktów świata, promieni, czasu wejścia i reguł połączenia. Nie tworzymy łatwiejszej sieci tylko dlatego, że ekran jest węższy.

**MOB-02.** Nowa mechanika nie dodaje przycisku do sterowania w czasie walki. Wirtualny joystick pozostaje podstawą ruchu. Strefa organu nie przechwytuje dotyku jako interaktywny panel.

### 15.2. Portrait

Nie wymagamy, by gracz stale widział jednocześnie Wrota i organ. Gdy jeden z nich jest poza ekranem, istniejący system ostrzeżeń i kompas musi zachować priorytet Wrót; znacznik organu jest podporządkowany.

Przy organie pokazujemy czytelny, mały stan emitera. Nie przesuwamy automatycznie kamery w stronę organu w momencie połączenia, gdy gracz unika ataku.

Nowe komunikaty nie zajmują dolnej części ekranu używanej przez kciuk i joystick. Dłuższe opisy są dostępne podczas pauzy, nie jako stale widoczne okno na arenie.

### 15.3. Landscape i zmiana orientacji

Zmiana orientacji przebudowuje układ UI, nie geometrię sieci. Nie resetuje cooldownu, seeda, runu ani 150 ms już naliczonego wejścia, o ile symulacja nie została zresetowana przez istniejący mechanizm gry.

Jeśli przejście wymaga krótkiej pauzy technicznej, aktywny czas nie płynie. Zwolnienie dotyku przy zamknięciu modala lub zmianie orientacji nie może zostać odczytane jako wybór innej karty albo „teleport” joysticka.

### 15.4. Wymagania prezentacyjne

Elementy interaktywne nowych ekranów diagnostycznych mają obszar dotyku co najmniej **44 × 44 CSS px** — jest to wymaganie tego produktu, nie deklaracja audytu zgodności ze standardem. Tekst ma skalować się z UI i nie być zakodowany w nowej teksturze.

Stany nie opierają się wyłącznie na kolorze. Tłumienie otrzymuje zmianę kształtu/rytmu lub ikonę, selekcja wyraźny znacznik, a odłączenie przerwę w przepływie.

### 15.5. Macierz odbioru

Automatyczny smoke test obejmuje co najmniej widoki 360×640, 390×844, 844×390 i 1280×720. Odbiór V1 wymaga także fizycznego telefonu z Safari iOS oraz fizycznego telefonu z Chrome Android, z wpisanym modelem i wersją systemu/przeglądarki.

Emulacja viewportu nie jest dowodem wydajności telefonu. Jeśli fizyczny sprzęt nie był dostępny, wynik należy oznaczyć **NIEZBADANE**. Codex może przygotować harness i raport, ale nie może zadeklarować pomiarów, których nie wykonał.

---

<a id="sec-16"></a>

## 16. Parametry startowe oraz polityka balansu

### 16.1. Centralna konfiguracja nowej funkcji

| Parametr | E0 | V1 | Status |
|---|---|---|---|
| Liczba organów | 1 | 1 | Twardy limit zakresu. |
| Projektowana fortyfikacja | Pulse I | Pulse I–III + Ascension | Twardy limit zakresu. |
| Stan początkowy cooldownu | 0, jak obecny runtime | Stan aktualnego Pulse | Zachować semantykę. |
| Promień kontaktu organu z siecią | 32 world units | 32 | DO TESTU. |
| Promień wejścia gracza | 72 | 72 | DO TESTU. |
| Promień wyjścia gracza | 96 | 96 | DO TESTU. |
| Czas wyboru organu | 150 ms | 150 ms | DO TESTU. |
| Maks. interwał odświeżania połączenia | 100 ms | 100 ms | Budżet, z aktualizacją przed castem. |
| Odległość od obrysu Wrót | Około 320 w fixture | Kandydaci 280–360 | DO TESTU. |
| Dodatkowe obrażenia organu | 0 | 0 | Zakaz darmowego mnożnika. |
| Dodatkowy cooldown organu | Brak | Brak | Zakaz drugiego ataku. |
| Dodatkowy koszt zasobów | 0 | 0 | Brak nowej ekonomii. |
| Samoczynny zanik żył | Brak | Brak | Zakaz pasywnego obowiązku napraw. |
| Czas segmentu E0 | 180 s aktywnej symulacji | Nie dotyczy | Fixture, nie nowy tryb gry. |

### 16.2. Kolejność strojenia

Najpierw poprawiamy czytelność, legalność połączeń i wygodę selekcji. Następnie sprawdzamy położenie organu, czas potrzebny na utworzenie drogi i geometrię projekcji. Dopiero potem oceniamy realne wyniki walki.

Nie zaczynamy od zwiększania obrażeń. Jeżeli mechanika jest interesująca wyłącznie po przyznaniu dużej premii statystycznej, eksperyment nie dowiódł wartości połączenia.

### 16.3. Kontrola dominującej pozycji

Przynajmniej dwa momenty każdego fixture’a powinny stawiać realny wybór między przedpolem a centrum, bez wymuszania go nieuniknionymi obrażeniami. Nie wolno jednak projektować całej presji specjalnie pod jedno prawidłowe rozwiązanie.

Długi pobyt w jednym miejscu nie jest automatycznie błędem gracza. Jest sygnałem do sprawdzenia: czy odpowiadał na sytuację, czy odkrył pozycję dominującą niezależnie od zagrożeń?

### 16.4. Rozdzielenie mocy i decyzji

Ta sama liczba możliwych impulsów i te same obrażenia nie oznaczają identycznego DPS w praktyce. Organ może zwiększyć czas kontaktu z celami, trafiać inną liczbę jednostek i inaczej rozkładać presję. Dlatego telemetria rozdziela liczbę castów, liczbę trafień, faktyczne obrażenia oraz czas oczekiwania bez celu.

Pozytywny wynik nie może opierać się wyłącznie na większej przeżywalności. Kluczowe jest rozumienie i wykorzystanie decyzji przestrzennych.

<a id="sec-17"></a>

## 17. Telemetria i eksport

### 17.1. Cel pomiaru

Telemetria ma odpowiedzieć, czy gracz korzysta z dwóch miejsc obrony, czy rozumie połączenie i czy nowa funkcja nie psuje obecnej gry. Nie budujemy ogólnego systemu analityki marketingowej.

Każda próbka MUSI umożliwiać rozróżnienie wariantu, commitu, seeda, konfiguracji i urządzenia testowego. Nie łączymy automatycznie runów o różnych presetach w jedną średnią.

### 17.2. Metadane próby

Wymagane pola: `schemaVersion`, `experimentId`, `attemptId`, pseudonimowy `participantId`, `condition`, `seed`, `fixtureRevision`, `balanceRevision`, `appVersion`, `gitCommit`, `presetHash`, `inputKind`, rozmiar viewportu, identyfikator sesji oraz informacja o pomocy moderatora.

`condition` przyjmuje `control`, `projection` albo `network`. W V1 używamy osobnego identyfikatora badania, aby nie pomylić krótkiego fixture’a z pełnym runem.

Nie zapisujemy maila, nazwy konta, treści czatu ani danych innych aplikacji. Etykieta fizycznego urządzenia może zostać wpisana dobrowolnie przez testera. Brak etykiety nie jest zastępowany zgadywanym modelem telefonu.

### 17.3. Zdarzenia

| Zdarzenie | Kiedy | Minimalne dodatkowe pola |
|---|---|---|
| `hell_roots_session_started` | Start segmentu lub pełnego runu V1. | Pełne metadane próby. |
| `organ_revealed` | Jednorazowe ujawnienie. | `organId`, pozycja, przyczyna. |
| `network_state_changed` | Faktyczna zmiana połączenia. | Stan przed/po, przyczyna, wersja siatki i tłumienia. |
| `emitter_changed` | Zmiana routingowa. | `from`, `to`, przyczyna, pozostały cooldown. |
| `pulse_cast` | Jedno rzeczywiste odpalenie. | `castId`, emiter, ranga, Ascension, liczba legalnych celów. |
| `pulse_resolved` | Po rozliczeniu castu. | `castId`, trafienia, obrażenia, odrzucone cele, zabójstwa. |
| `organ_unavailable` | Błąd rozmieszczenia lub kontrolowane wyłączenie. | Powód, bez wpływu na normalną kartę. |
| `hint_shown` | Wskazówka tutorialu. | ID wskazówki i aktywny czas. |
| `hell_roots_sample` | Raz na sekundę aktywnej walki. | Pozycja gracza, emiter, stan sieci, HP gracza i Wrót, liczba wrogów. |
| `hell_roots_session_ended` | Koniec, porażka albo przerwanie. | Powód zakończenia, kompletność danych, podsumowanie. |

Zdarzenia mają monotoniczny numer sekwencji i czas aktywnej symulacji. Nie emitujemy zmiany stanu w każdej klatce, gdy wynik pozostaje taki sam.

### 17.4. Metryki

**Czas pierwszego połączenia:** od początku dostępności organu do pierwszego `operationalConnected = true`.

**Uptime połączenia:** czas połączenia operacyjnego podzielony przez czas dostępności organu w aktywnym runie. Osobno liczymy tłumienie i fizyczny brak drogi.

**Użyteczna zmiana emitera:** para kolejnych skutecznych castów Pulse z różnych emiterów, z co najmniej jednym trafionym żywym celem w każdym. Samo chodzenie po granicy strefy nie zwiększa wyniku.

**Czas gotowości bez celu:** osobno dla Wrót i organu. Pomaga wykryć, czy gracz przypadkowo wyłącza sobie obronę.

**Efekt bojowy:** liczba castów, trafień, odrzuconych celów, faktyczne obrażenia i utrata HP Wrót. Nie nazywamy większych obrażeń automatycznie większą sprawczością.

**Czas przygotowania/naprawiania:** ocena obserwacyjna fragmentów, w których gracz celowo domyka połączenie. Telemetria pozycji jest pomocą, ale sama nie dowodzi intencji. Bez obserwacji ta metryka ma status `unobserved`, nie zero.

### 17.5. Przykład eksportu

```json
{
  "schemaVersion": 1,
  "experimentId": "hell-roots-e0",
  "attemptId": "example-attempt-001",
  "participantId": "P01",
  "condition": "network",
  "seed": 41001,
  "fixtureRevision": "e0.1",
  "balanceRevision": "hell-roots.1",
  "appVersion": "filled-from-build",
  "gitCommit": "filled-from-build",
  "presetHash": "filled-from-fixture",
  "inputKind": "touch",
  "events": [],
  "summary": {
    "completed": false,
    "endReason": "example-only",
    "dataComplete": true
  },
  "observation": {
    "extraHelpProvided": false,
    "preparationTimeMs": null,
    "preferenceOverProjection": null,
    "preferenceReason": null
  }
}
```

To wzór schematu, **nie rezultat przeprowadzonego testu**. W rzeczywistym eksporcie nie mogą zostać wartości `filled-from-*` ani sztuczne wyniki uczestników.

### 17.6. Gdzie trafiają dane

W E0 dostępny jest ekran **„Test Żywego Piekła” → „Eksport sesji”** oraz ten sam przycisk po zakończeniu segmentu. Jest to nowy element harnessu testowego, nie twierdzenie, że taki ekran już istnieje.

Domyślna ścieżka na statycznym hostingu to ograniczony bufor w pamięci przeglądarki i jawny eksport JSON do pliku. Proponowana nazwa: `hms-hell-roots-e0-<participant>-<session>.json`. Dla urządzenia, na którym zapis załącznika nie jest dostępny, trzeba umożliwić skopiowanie pełnego JSON oraz wyświetlić ostrzeżenie przed zamknięciem karty.

Collector `/__balance-telemetry` jest opcjonalny i wymaga jawnie włączonego trybu developerskiego z działającym endpointem. Nie wysyłamy danych w ciemno z publicznego builda do nieistniejącego API. Błąd collectora nie blokuje gry i nie usuwa kopii do eksportu. [S11]

Bufor sesji ma limit **2 MB**. Gdy zbliża się do limitu, harness prosi o eksport przed rozpoczęciem kolejnej próby. Nie wolno po cichu usuwać początku próby, a potem oznaczyć danych jako kompletne. Przepełniona lub niekompletna próba dostaje jawny status.

E0 nie wymaga nowej bazy danych, konta, backendu ani chmurowego dashboardu. Brak automatycznej trwałości pamięci przeglądarki jest wprost komunikowany testerowi.

---

<a id="sec-18"></a>

## 18. Eksperyment E0 i decyzja produktowa

### 18.1. Pytanie główne

**Czy warunek stworzenia żywego połączenia daje więcej ciekawych decyzji niż sama możliwość przeniesienia tego samego impulsu na przedpole?**

### 18.2. Warunki porównania

| Kod | Nazwa | Co działa |
|---|---|---|
| **C0** | `control` | Obecny Pulse działa wyłącznie przy Wrotach. Organ nie ma mechanicznego wpływu. |
| **P1** | `projection` | Pulse można skierować ruchem do organu bez wymogu skażonej drogi. Bezpośrednie tłumienie punktu organu nadal blokuje projekcję. |
| **N1** | `network` | Identyczna projekcja wymaga połączenia operacyjnego przez skażenie. |

Różnica N1–P1 to warunek drogi oraz związana z nim informacja, a nie wyższe obrażenia, inne nagrody lub szybszy cooldown. Różnica P1–C0 sprawdza samą użyteczność drugiego miejsca emisji.

### 18.3. Fixture

Segment trwa **180 s aktywnej symulacji** albo kończy się wcześniej wskutek zwykłej śmierci gracza lub Wrót. Nie nazywamy ukończenia segmentu zwycięstwem w normalnym runie.

Stały preset zawiera legalnie działający podstawowy atak, **Grasp of the Abyss I** oraz **Infernal Pulse I**. Pozostałe karty, hybrydy, synergie, Pakty, bonusy Kuźni i zmiany poziomów są wyłączone na potrzeby fixture’a. Dokładne ID karty należy odczytać z aktualnego katalogu, a jej parametry wziąć z runtime’u. Nie tworzymy specjalnej, silniejszej wersji ataku testowego.

HP gracza i Wrót zaczynają od tych samych pełnych wartości we wszystkich wariantach. Wszystkie różnice w stanie inicjalnym muszą zostać wykryte przez porównanie `presetHash`.

Stage Corruption jest w tym kontrolowanym eksperymencie przypięty do `blood-soil`, ze stałą specjalizacją Abyss. Nowe plamy nadal trafiają do rzeczywistej siatki, ale nie otwierają modali ani kolejnych etapów. **Celowo nie aktywujemy autonomicznego rozrostu etapu 20%, który mógłby sam domknąć testową lukę przed decyzją gracza.** Jest to izolacja zmiennej badawczej, nie nowa zasada normalnej gry. [S4] [S5] [S6]

Mapa ma tę samą początkową maskę skażenia w C0, P1 i N1. Luka powinna odpowiadać 2–4 zwykłym zabójstwom. Nie ustawiamy jej szerokości wyłącznie „na oko”: test fixture’a symuluje zwykłe plamy w oznaczonych pozycjach i sprawdza połączenie.

### 18.4. Rytm segmentu

| Czas aktywny | Sytuacja | Pytanie badawcze |
|---|---|---|
| 0–45 s | Prosty napór, możliwość rozpoznania organu i domknięcia luki. | Czy gracz rozumie zależność bez wykładu? |
| 45–90 s | Presja przechodzi między przedpolem a centrum. | Czy gracz używa ruchu do wyboru miejsca obrony? |
| 90–135 s | Powrót zagrożenia Wrót; około 110 s pojawia się jeden istniejący egzorcysta według wspólnego scenariusza. | Czy utrata dostępności jest czytelna i czy gracz potrafi odpowiedzieć? |
| 135–180 s | Ponowne okno wykorzystania przedpola przy utrzymaniu zwykłego warunku przetrwania. | Czy po nauczeniu się reguły gracz korzysta z niej intencjonalnie? |

Tabela określa rytm testu, nie nowe parametry normalnej krucjaty. Harmonogram prób spawnów, role i seedy zdolności są wspólne dla wariantów. Konkretne liczebności należy ustalić w krótkim pilotażu na C0 i zapisać w wersjonowanym fixture, zanim rozpocznie się właściwa seria.

Nie jest to nierozstrzygnięta decyzja produktu: Codex przygotowuje jeden konserwatywny fixture, wykonuje automatyczne smoke testy i oznacza go jako `pilot-required`. Bez pilotażu nie wolno twierdzić, że segment ma właściwy poziom trudności. Liczebności nie mogą zostać później osobno dostrojone pod N1.

Pojawienie się przeciwnika jest kontrolowane, ale jego faktyczne zachowanie pozostaje normalne. Nie teleportujemy tłumiącej strefy pod gracza, aby wymusić awarię żyły. Jeśli egzorcysta zginie wcześniej, jest to prawidłowy wynik działania gracza.

### 18.5. Seedy i porównywalność

Dwa fixture seedy: **41001** i **41002**. Każdy uczestnik przechodzi trzy warianty na tym samym przypisanym seedzie. Drugi seed różni się zatwierdzonym kierunkiem przedpola, nie poziomem mocy.

Generator punktu organu, spawnów, zdolności i ewentualnych losowań oprawy ma rozdzielone strumienie RNG. Dodanie VFX nie może przesuwać kolejnej oferty lub zmieniać harmonogramu krucjaty.

Ten sam seed nie oznacza identycznych rezultatów po różnych działaniach gracza. W raporcie porównujemy wspólny plan ekspozycji, a rzeczywistą liczbę spawnów, trafień i zgonów zapisujemy osobno.

### 18.6. Uczestnicy i kolejność

Pierwsza runda obejmuje **12 osób**, traktowanych jako próba eksploracyjna, nie dowód poprawy retencji całej populacji.

Używamy sześciu kolejności: C0–P1–N1, C0–N1–P1, P1–C0–N1, P1–N1–C0, N1–C0–P1, N1–P1–C0. Każda występuje dwukrotnie, po jednym razie na seed. Daje to **36 krótkich prób**.

W próbie powinny znaleźć się osoby znające obecną grę i nowe osoby; minimum cztery osoby powinny grać dotykiem. Jeden uczestnik używa tego samego urządzenia i sposobu sterowania we wszystkich swoich wariantach. Wyniki urządzeń raportujemy osobno opisowo, bez udawania mocnych wniosków statystycznych z małych podgrup.

### 18.7. Pytania po próbie

Gracz własnymi słowami wyjaśnia, co umożliwia działanie organu, jak wybiera miejsce emisji i co dzieje się po rozłączeniu. Następnie wybiera wariant preferowany do kolejnego runu, z możliwością odpowiedzi „bez różnicy”. Moderator zapisuje powód bez podsuwania słów „głębia”, „oryginalność” ani „sprawczość”.

Dodatkowo pytamy o konkretny moment: „Kiedy zdecydowałeś się wrócić do Wrót i dlaczego?”. Preferencja bez przykładu zachowania jest słabszym sygnałem niż preferencja połączona ze świadomą decyzją.

### 18.8. Kryteria GO dla N1

| Kryterium | Roboczy próg pierwszej rundy |
|---|---|
| Zrozumienie | Co najmniej 9/12 osób wyjaśnia i wykonuje połączenie oraz wybór emitera bez dodatkowego tłumaczenia ponad zaplanowane wskazówki. |
| Preferencja N1 nad P1 | Co najmniej 8/12 wybiera N1, wskazując decyzję przestrzenną, nie wyłącznie większą łatwość. Remis nie jest głosem za N1. |
| Wykorzystanie obu miejsc | Co najmniej 8/12 wykonuje minimum dwie użyteczne zmiany emitera, a obserwacja potwierdza świadome użycie. |
| Koszt przygotowania | Mediana obserwowanego czasu celowego przygotowania/naprawy wynosi nie więcej niż 15% aktywnego czasu N1. Brak obserwacji = wynik nieustalony. |
| Brak krytycznej regresji | Zero błędów dublowania ataku, utraty profilu, sterowania lub nieczytelnego softlocku. |
| Wydajność i UI | Spełnione cele regresji z rozdziału 21 na sprzęcie z raportu; niebadany telefon nie jest zaliczeniem. |

Wyniki utraty HP i czasu przetrwania są zabezpieczeniami interpretacji. Różnica median obrażeń Wrót większa niż 15 punktów procentowych maksymalnego HP względem P1 uruchamia analizę, czy preferencja nie wynika przede wszystkim ze zmiany trudności. Nie jest automatycznym dowodem porażki ani sukcesu.

### 18.9. Decyzja po badaniu

**GO-NETWORK:** kryteria są spełnione, a przykłady zachowania wskazują na wartość połączenia. Realizujemy V1 z tego PRD.

**GO-PROJECTION:** P1 daje dobre decyzje, ale N1 przegrywa przez obowiązek przygotowania. Nie wdrażamy żył jako wymagania. Przed V1 zapisujemy krótką korektę PRD utrzymującą prostą projekcję i usuwającą niepotrzebny warunek.

**REVISE:** pojedyncza, konkretna wada prezentacji lub ergonomii blokuje ocenę. Dopuszczalna jest jedna ograniczona rewizja, bez zwiększenia mocy, nowych systemów i zmiany hipotezy. Wynik musi mieć nową wersję fixture’a oraz osobny raport.

**STOP:** warianty nie poprawiają decyzji albo każda korzyść wymaga dużego bonusu statystycznego. Wyłączamy funkcję, zachowujemy przydatne testy/regresje i przechodzimy do dopracowania istniejących synergii.

Niewystarczająca liczba uczestników, brak danych albo nieprzeprowadzone testy to **HOLD**, nie domniemane GO. Agent nie może zastąpić ludzkiej preferencji własną oceną przebiegów automatycznych.

---

<a id="sec-19"></a>

## 19. Architektura i kontrakty danych

### 19.1. Rozdzielenie odpowiedzialności

| Moduł | Odpowiedzialność | Zakaz |
|---|---|---|
| Istniejący `CorruptionGrid` | Faktyczne skażenie i monotoniczna rewizja przy rzeczywistej zmianie. | Drugi, sprzeczny stan skażenia. |
| Nowy `HellRootsConnectivity` | Połączenie topologiczne/operacyjne i reprezentatywna ścieżka. | Zależność od Phaser, UI lub DOM. |
| Nowy `HellRootsRuntime` | Cykl organu, histereza wyboru, snapshot. | Własne obrażenia lub osobny cooldown Pulse. |
| Adapter emisji Pulse | Różna geometria emitera, jedna ścieżka ataku i prawdziwe kolizje Wrót. | Dublowanie runtime’u fortyfikacji. |
| Nowa prezentacja | Render snapshotu i sygnałów. | Zmienianie stanu mechaniki animacją. |
| Harness E0 | Preset, wariant, izolacja profilu, przebieg i eksport. | Zapis eksperymentalnych nagród do profilu. |
| Rozszerzenie telemetrii | Atrybucja i dane testu. | Uzależnienie działania walki od odpowiedzi sieciowej. |

Proponowane nazwy nie wymagają dokładnie takiej liczby plików. Ważne są granice odpowiedzialności i testowalność. Nie refaktorujemy całego `RunScene` przy okazji funkcji.

### 19.2. Minimalny kontrakt danych

```ts
// Schemat projektowy nowych danych; nazwy wymagają dopasowania do repo.
type HellRootsMode = "off" | "control" | "projection" | "network";
type PulseEmitterId = "gate" | "organ";
type OrganStatus =
  | "hidden"
  | "disconnected"
  | "suppressed"
  | "connected"
  | "selected";

interface HellRootsSnapshot {
  readonly mode: HellRootsMode;
  readonly organStatus: OrganStatus;
  readonly topologicalConnected: boolean;
  readonly operationalConnected: boolean;
  readonly projectionAvailable: boolean;
  readonly selectedEmitter: PulseEmitterId;
  readonly gridRevision: number;
  readonly suppressionRevision: number;
  readonly sharedPulseCooldownMs: number;
  readonly activeTimeMs: number;
  readonly organPosition?: Readonly<{ x: number; y: number }>;
}

interface PulseEmissionContext {
  readonly emitterId: PulseEmitterId;
  readonly origin: Readonly<{ x: number; y: number }>;
  readonly selectionGeometry:
    | Readonly<{ kind: "gate-outline" }>
    | Readonly<{ kind: "circle"; radius: number }>;
  // Rzeczywista fizyczna brama pozostaje w osobnym wejściu resolvera.
}
```

Cooldown w snapshotcie jest kopią do odczytu z jedynego właściciela. Nie jest drugim mutowalnym zegarem.

### 19.3. Wersjonowanie siatki i tłumienia

Obecna siatka nie wymaga od wywołującego ręcznego oznaczania zmiany. Jeśli do buforowania potrzebna jest rewizja, należy zwiększać ją wewnątrz wszystkich legalnych metod mutujących: `addCell`, `addCircle`, `removeCircle`, tylko kiedy faktycznie zmieniają zbiór. Nie można polegać wyłącznie na tym, że `RunScene` pamięta o każdej zmianie po zabójstwie. [S3]

Przemieszczenie lub zniknięcie źródła tłumienia unieważnia wynik operacyjny nawet przy niezmienionej siatce. Wersja topologii i wersja tłumienia pozostają rozdzielone.

Przeszukiwanie jest deterministyczne: ustalona kolejność źródeł, sąsiadów i rozstrzygania remisów. Zwracamy jedną stabilną reprezentatywną ścieżkę, aby oprawa nie przeskakiwała co klatkę między równoważnymi drogami.

### 19.4. Determinizm i czas

Testy jednostkowe używają jawnych delt aktywnego czasu. W logice nie ma `Date.now()` ani losowego oczekiwania zależnego od animacji. Czas kalendarzowy może wystąpić w nazwie eksportu, nie w decyzji o emisji.

Nie obiecujemy identycznego replaya całej obecnej gry bez audytu wszystkich jej źródeł losowości. Dla nowego modułu wymagamy deterministyczności przy identycznym wejściu; dla fixture’a — identycznego planu i izolowanych seedów.

### 19.5. Flagi i bezpieczeństwo profilu

Tryb jest wybierany przed startem runu i nie zmienia się w trakcie próby. Harness jest dostępny tylko w buildzie developerskim albo jawnie włączonym buildzie prywatnych testów. Samo dopisanie parametru URL w zwykłym buildzie nie może uruchomić presetu dającego produkcyjne nagrody.

Domyślne `off` nie alokuje organu, nie uruchamia przeszukiwania sieci i nie dodaje HUD-u. Powinno korzystać ze starej ścieżki emisji z minimalnym, testowanym adapterem.

E0 nie zmienia schematu profilu gracza. V1 nie wymaga nowego trwałego zasobu. Jeśli istniejący mechanizm zawieszania runu wymaga serializacji, trzeba zapisać tryb, punkt organu i wspólny cooldown albo jawnie nie dopuszczać wznowienia eksperymentu. Nie wolno odtworzyć organu z gotowym atakiem i wyzerowanym zegarem.

### 19.6. Polecenia odbiorowe

Istniejące polecenia bazowe: [S2]

```bash
npm run typecheck
npm test
npm run build
```

Codex może dodać oddzielny script uruchamiający testy fixture’a lub analizę E0, ale ma go opisać jako nowy. Nie zakładamy istnienia niezweryfikowanych poleceń `playtest:*`. Nie aktualizujemy zależności wyłącznie na potrzeby tego PRD.

---

<a id="sec-20"></a>

## 20. Testy i kryteria akceptacji

### 20.1. Testy mechaniczne

| ID | Scenariusz | Oczekiwany wynik |
|---|---|---|
| T01 | Dwie skażone komórki stykają się krawędzią. | Mogą przewodzić. |
| T02 | Komórki stykają się wyłącznie po przekątnej. | Nie przewodzą. |
| T03 | Skażenie dotyka wyłącznie ozdobnego marginesu grafiki Wrót. | Nie tworzy nieprawdziwego źródła. |
| T04 | Osiągalna komórka przecina krąg kontaktu organu. | Połączenie dochodzi do odbiornika. |
| T05 | Jest fizyczna ścieżka, lecz tłumiona jest jej jedyna odnoga. | Topologia true, operacyjność false, emiter Wrót. |
| T06 | Tłumiona jest jedna z dwóch dróg. | Druga legalna droga podtrzymuje organ. |
| T07 | Tłumiony jest środek organu, ale trasa nie. | Organ jest niedostępny. |
| T08 | Tłumienie znika bez usuwania skażenia. | Dostępność wraca bez nowej opłaty lub plamy. |
| T09 | Usunięto krytyczną komórkę. | Stan sieci i prezentacja aktualizują się; progresja nie jest cofana. |
| T10 | Wzrost dodał komórkę przez `addCell`, a nie `addCircle`. | Bufor jest prawidłowo unieważniony. |
| T11 | Lewiatan jest w promieniu 72 przez 149 ms. | Organ nie jest jeszcze wybrany. |
| T12 | Lewiatan spełnia warunek przez 150 ms. | Organ zostaje wybrany, bez resetu cooldownu. |
| T13 | Gracz oscyluje w paśmie 72–96. | Stan jest stabilny dzięki histerezie. |
| T14 | Gracz wychodzi poza 96. | Wraca emiter Wrót. |
| T15 | Połączenie znika podczas wyboru organu. | Routing wraca do Wrót, zachowując pozostały cooldown. |
| T16 | Gracz pozostaje przy organie po odzyskaniu sieci. | Warunek 150 ms nalicza się od nowa. |
| T17 | Gotowy Pulse, brak celów przy organie, cele przy Wrotach. | Brak automatycznej zmiany emitera i brak zużycia cooldownu. |
| T18 | Jednocześnie istnieją cele w obu obszarach. | Odpala tylko wybrany emiter. |
| T19 | Wielokrotne wejście/wyjście przed końcem cooldownu. | Nie powstaje żaden dodatkowy cast. |
| T20 | Przygotowany impuls zabija ofiarę i domyka sieć. | Powstaje jeden cast i jedno rozliczenie śmierci. |
| T21 | Kolejne rangi oraz Ascension. | Profile odpowiadają jedynemu katalogowi; cooldown nie ma kopii w organie. |
| T22 | Cel organu i Wrót mają identyczne modyfikatory obrony. | Raw damage oraz dalsza ścieżka mnożników są spójne. |
| T23 | Boss wewnątrz projekcji. | Dostaje legalne obrażenia, ale nie jest odrzucany. |
| T24 | Odepchnięcie przecina prawdziwe Wrota. | Zatrzymanie przed bryłą, brak przeniesienia na drugą stronę. |
| T25 | Odepchnięcie u brzegu mapy lub przeszkody. | Cel kończy ruch w legalnym punkcie. |
| T26 | Ofiara ginie daleko od Soul Furnace. | Nie otrzymuje fikcyjnej bliskości do Pieca. |
| T27 | Pochodzenie zabójstwa i wzrost Corruption. | Brak duplikacji plamy, Souls, on-kill i źródła rozrostu. |
| T28 | Corruption osiągnęło 70%, lecz nie ma rzeczywistej drogi. | Stare bonusy działają zgodnie z regułami; organ nie jest magicznie połączony. |
| T29 | Odłączenie po Ascension. | Ascension pozostaje zdobyte. |
| T30 | Brak Pulse albo flaga off. | Zachowanie obrony zgodne z bazą, brak ukrytego organu. |

### 20.2. Testy integracyjne i platformowe

| ID | Scenariusz | Oczekiwany wynik |
|---|---|---|
| T31 | Gate Draft i inne wybory wypadają razem z ujawnieniem organu. | Zachowana kolejność modali; nowy feedback czeka. |
| T32 | Pauza podczas 150 ms wejścia i cooldownu. | Żaden licznik nie postępuje od czasu ściennego. |
| T33 | Karta przeglądarki ukryta, następnie wznowiona. | Brak zaległej salwy, teleportu i skoku czasów. |
| T34 | Zmiana portrait/landscape z aktywnym dotykiem. | Brak zmiany geometrii świata, fantomowego wejścia i resetu ataku. |
| T35 | Eksport na desktopie i telefonie. | Plik lub pełna kopia JSON zawiera cały zakres sesji i poprawne metadane. |
| T36 | Endpoint collectora zwraca błąd lub nie istnieje. | Gra działa, dane pozostają dostępne lokalnie. |
| T37 | E0 kończy się wygraną segmentu, śmiercią lub przerwaniem. | Brak zmian produkcyjnego Żaru, odkryć i rekordów. |
| T38 | Ten sam fixture w C0, P1 i N1. | Identyczne bazowe statystyki, maska startowa, seed i plan spawnów. |
| T39 | Wielokrotne uruchomienie segmentu. | Brak narastających listenerów, duplikacji organu i dublowania eventów. |
| T40 | Brak legalnego punktu rozmieszczenia. | Zwykły Pulse nadal działa; zapisany kontrolowany fallback. |
| T41 | Utrata runu w tej samej aktualizacji co stan połączenia. | Koniec runu finalizuje się raz; brak dalszych ataków. |
| T42 | UI i dźwięk ograniczone/mute. | Stan sieci i emiter pozostają zrozumiałe. |
| T43 | Gotowy preset fixture’a: normalne zabójstwa w luce. | 2–4 zabójstwa domykają drogę bez losowego rozrostu. |
| T44 | Parametry spoza zakresu, NaN, punkt poza światem. | Bezpieczne odrzucenie lub kontrolowany fallback, bez crasha. |

### 20.3. Testy różnicowe

Dla wyłączonej funkcji porównujemy stary i nowy resolver Pulse na identycznych wejściach: cele, pozycje, rangi, Ascension, świat, gate bounds i delty. Wyniki trafień, przemieszczeń oraz momenty castów muszą być takie same, z tolerancją wyłącznie na uzasadnione zaokrąglenia numeryczne.

Osobno testujemy wybranego emitera `gate` przy włączonej sieci: sama obecność organu nie może osłabić lub wzmocnić lokalnego Pulse.

### 20.4. Odbiór UX

Odbiór obejmuje sytuację braku drogi, tłumienia, odzyskania dostępności, gotowości bez celu i wyjścia z zakresu. Osoba testująca musi rozpoznać różnicę między promieniem wyboru a zasięgiem ataku bez używania narzędzi developerskich.

Zrzuty ekranu potwierdzają układ, ale nie dowodzą zachowania w ruchu. Krótki przebieg na urządzeniu albo rzeczywisty test interaktywny jest wymagany dla sterowania i czytelności podczas walki.

---

<a id="sec-21"></a>

## 21. Wydajność, stabilność i publikacja

### 21.1. Budżety nowej funkcji

Cele DO TESTU na zarejestrowanym urządzeniu referencyjnym:

- przeliczenie połączenia: **p95 ≤ 1 ms**, **p99 ≤ 2 ms**;
- przyrost p95 czasu klatki względem tej samej kontroli: nie więcej niż **większa z wartości 2 ms lub 10% baseline**;
- dodatkowy stan sieci i oprawy: cel **≤ 4 MB**, bez bufora eksportu;
- brak trendu wzrostu liczby organów, listenerów i aktywnych animacji po 20 restartach testowego segmentu.

Są to wymagania do zmierzenia, nie deklaracja obecnej wydajności. W raporcie podajemy surowe wyniki i urządzenie. Jeśli narzędzie nie mierzy pamięci na danej platformie, nie podstawiamy zera: raportujemy ograniczenie i sprawdzamy liczniki zasobów oraz restartów.

### 21.2. Reguły implementacji

Nie uruchamiać pełnego BFS bez potrzeby w każdej klatce. Nie tworzyć osobnego GameObject dla każdej komórki sieci. Nie serializować całej siatki co sekundę do telemetrii. Nie wiązać odświeżania geometrii z każdym pulsowaniem animacji.

Najpierw użyć prostego, ograniczonego i mierzalnego algorytmu. Rozbudowane drzewa dynamicznej łączności, workery i migracja rendererów są poza zakresem, dopóki pomiar nie wykaże rzeczywistej potrzeby.

### 21.3. Flaga wyłączenia i rollback

Funkcja jest domyślnie wyłączona w zwykłym buildzie do czasu odbioru V1. E0 publikuje się wyłącznie jako prywatny build testowy, jeśli publikacja została osobno autoryzowana.

Wycofanie polega na wyłączeniu flagi i usunięciu wejścia do harnessu z udostępnianego builda. Żadna zakupiona zawartość, Żar ani historia runów nie może zależeć od tej flagi. Raport badania i testy ochronne zostają w repozytorium.

Sam PRD nie upoważnia do publikacji produkcyjnej, zmiany ustawień dostępu repozytorium ani nadpisania danych graczy.

<a id="sec-22"></a>

## 22. Milestony dla Codexa

Nie określamy czasu kalendarzowego. Milestone kończy się działającym rezultatem i dowodami odbioru, a nie samą obecnością plików. Każdy przechodzi implementację, przegląd, poprawki i ponowny przegląd przed przejściem dalej.

### M0 — Baza, kontrakty i bezpieczeństwo

**Zakres:** odczytać bieżące repo, potwierdzić mapę integracji, ustalić fixture bez wpływu na profil, sprawdzić opisy progów, dopisać brakujące testy charakterystyki Pulse, uruchomić istniejące polecenia odbiorowe.

**Rezultat:** krótki `preflight.md` z commitem, rzeczywistymi punktami integracji, wynikami baseline i listą stwierdzonych różnic względem PRD. Naprawa tekstu progu, jeśli rozjazd nadal występuje, jest małą osobną zmianą bez wpływu na balans.

**Warunek zamknięcia:** znana jest semantyka cooldownu, obrażeń, geometrii Wrót, tłumienia, pauzy i zapisu profilu. W raporcie nie ma fałszywego „wszystkie testy OK”, jeśli część nie została wykonana.

### M1 — Czysta logika sieci i routingu

**Zakres:** połączenie czterokierunkowe, rewizje, tłumienie, alternatywne drogi, stany organu i histereza wejścia/wyjścia.

**Rezultat:** moduły bez zależności od Phaser, testy T01–T16 oraz T44. Brak nowej oprawy produkcyjnej i brak zmian balansu przeciwników.

**Warunek zamknięcia:** deterministyczne wyniki, poprawne unieważnianie bufora i brak drugiego modelu skażenia.

### M2 — Bezpieczna projekcja Pulse

**Zakres:** adapter emitera, pojedynczy cooldown, geometria organu, rozdzielenie origin od realnej przeszkody Wrót, atrybucja i pojedyncze rozliczenie śmierci.

**Rezultat:** testy T17–T30, T41 oraz porównanie różnicowe zachowania `off` i `gate` z bazą. Testy rang i Ascension są automatyczne, choć E0 pokaże tylko rangę I.

**Warunek zamknięcia:** żadnych podwójnych castów, fałszywej bramy, teleportowania przez przeszkody i rozjazdu źródeł obrażeń.

### M3 — Harness E0, oprawa tymczasowa i eksport

**Zakres:** trzy warianty, dwa seedy, 180-sekundowy segment, izolacja progresji, wskazówki, desktop/touch, metadane, bufor i eksport.

**Rezultat:** działający prywatny ekran testowy, kompletne fixture’y, lista testów T31–T44, instrukcja przejścia trzech wariantów oraz automatycznie generowalny raport techniczny.

**Warunek zamknięcia:** można przeprowadzić badanie bez edytowania kodu, używania konsoli przez testera i ręcznego sklejania plików. Pilot pozostaje oznaczony jako wymagany, dopóki nie został wykonany.

### M4 — Pilot, badanie i bramka produktowa

**Zakres:** sprawdzić sensowność kontroli, zamrozić rewizję fixture’a, zebrać właściwe próby i przygotować porównanie bez mieszania warunków.

**Rezultat:** raport GO-NETWORK / GO-PROJECTION / REVISE / STOP / HOLD z surowymi liczebnościami, przykładami zachowania, ograniczeniami i dowodami technicznymi.

**Warunek zamknięcia:** istnieje jawna decyzja właściciela produktu oparta na rzeczywistych danych. Agent może przygotować cały proces i analizę, ale nie może wymyślić uczestników lub preferencji.

### M5 — Warunkowe V1

**Zakres:** tylko po GO-NETWORK. Normalne zdobywanie organu po Pulse, prawdziwa progresja skażenia, legalne rozmieszczenie, pełna obsługa rang i Ascension, istniejące wydarzenia, Gabriel, produkcyjna oprawa minimalna i odbiór fizycznych telefonów.

**Rezultat:** jeden organ w normalnym runie, zabezpieczony flagą, z pełnym zakresem testów i czytelnymi ograniczeniami.

**Warunek zamknięcia:** Definition of Done V1. Druga fortyfikacja, więcej organów i nowa krucjata NIE należą do M5.

### Dyscyplina pracy agentów

Główny agent orkiestruje i pilnuje zakresu. Implementer realizuje jeden milestone w spójnym kontekście; poprawki z review wracają do niego. Reviewer ocenia wymagania, testy i regresje, nie tylko styl kodu. Dla kolejnego milestone’u można użyć świeżego kontekstu z aktualnym raportem.

Nie wymagamy od właściciela produktu ręcznej edycji plików, konfiguracji importów lub sklejania assetów. Manualne granie i decyzja produktowa nie są pracą programistyczną, której można rzetelnie pozorować automatyzacją.

---

<a id="sec-23"></a>

## 23. Definition of Done

### 23.1. E0 gotowe do badania

E0 jest gotowe, gdy trzy warianty dają się uruchomić bez edytowania repo, wszystkie krytyczne testy przechodzą, kolejne próby nie modyfikują profilu, dane można wyeksportować, a kontrola ma zamrożony i oznaczony preset. Widoki mobilne muszą być czytelne, a ograniczenia urządzeń wpisane do raportu.

Gotowość techniczna nie oznacza pozytywnego wyniku eksperymentu. Do tego potrzebne są dane i decyzja M4.

### 23.2. E0 zakończone produktowo

Raport zawiera faktyczną liczbę uczestników i prób, kolejności, seedy, rewizje, nieważne technicznie próby, wszystkie kryteria GO, komentarze z ich kontekstem i status każdej brakującej informacji.

Nie usuwamy nieudanych prób tylko dlatego, że gracz nie zrozumiał reguły. To wynik. Próba może być wykluczona z porównania skuteczności przez awarię techniczną, ale awaria pozostaje w raporcie i liczniku regresji.

### 23.3. V1 gotowe do wydania

V1 wymaga spełnienia jednocześnie następujących warunków:

- pozytywna, jawna decyzja GO dla konkretnej reguły wdrażanej do gry;
- pełna obsługa życia runu, progresji, modali, pauzy, rang, Ascension i finału;
- testy bez regresji dla `off`, `gate` oraz projekcji;
- brak zmian ekonomii, nagród i wyglądu Lewiatana poza zatwierdzonym zakresem;
- prawdziwy odbiór sterowania oraz wydajności na docelowych urządzeniach;
- działający rollback i brak zależności profilu od włączenia funkcji;
- dokumentacja parametrów, ograniczeń i wyników pomiaru.

### 23.4. Co nie jest dowodem zakończenia

Sam screenshot, film z ustawionym debugowym zwycięstwem, obecność klas w repo, „brak błędów w konsoli”, przejście wyłącznie testów jednostkowych albo ocena agenta „wydaje się zabawne” nie wystarczają do uznania V1 za odebrane.

---

<a id="sec-24"></a>

## 24. Ryzyka i warianty wycofania

| Ryzyko | Wczesny sygnał | Odpowiedź |
|---|---|---|
| Obowiązkowe rzemiosło zamiast walki | Gracze opisują połączenie jako zadanie do odrobienia. | Porównać N1 z P1; usunąć wymóg drogi, jeśli nie wnosi wartości. |
| Jedna dominująca pozycja | Niezależnie od presji gracze pozostają przy organie. | Najpierw położenie i rytm ekspozycji, nie automatyczne osłabianie gracza. |
| Impuls stale czeka bez celu | Częste przypadkowe wyłączenie obrony po podejściu. | Lepszy wskaźnik emitera i selekcji; test ergonomii, nie ukryty autopilot. |
| Zbyt wielka przewaga bojowa | Preferencja koreluje wyłącznie z większą liczbą trafień. | Analiza geometrii i uptime; nie interpretować jako sukcesu sieci. |
| Odłączenie wygląda losowo | Gracz nie rozpoznaje źródła tłumienia. | Poprawa informacji i prezentacji działającej ścieżki. |
| Bug geometryczny | Wrogowie przelatują przez Wrota albo atak działa od złego obrysu. | Blokada wydania; poprawa resolvera oraz testy sweep. |
| Rozrost zjada własny sens | Sieć zawsze łączy się sama przed decyzją. | Przyjąć wynik; nie tworzyć sztucznego zanikania. Rozważyć P1. |
| Mobilne przeciążenie | Wskaźniki zakrywają walkę albo mechanika wymaga oglądania dwóch odległych miejsc. | Priorytet Wrót, czytelny compass i lokalny stan emitera. |
| Podwójne nagrody | Projekcja wywołuje dwa on-kill albo zapisuje E0 jako run. | Krytyczny blocker i osobne testy atrybucji/profilu. |
| Rozrost zakresu | Każda nowa fortyfikacja wymaga specjalnych wyjątków. | Pozostać przy Pulse; nowa funkcja wymaga nowej decyzji i testu. |

### 24.1. Co warto zachować nawet po STOP

Testy Pulse, poprawione źródło progów UI, eksport danych, izolację presetów i raport z badania. Nie każda linia prototypu musi trafić do gry, żeby eksperyment miał wartość.

### 24.2. Wariant awaryjny nie jest porażką produktu

Jeżeli prosta projekcja P1 daje lepszą grę niż N1, rekomendacją jest uproszczenie. Nie bronimy metafory „żył” kosztem doświadczenia. Jeśli również P1 nie daje wartości, wracamy do istniejących relacji między Wrotami i Lewiatanem, zamiast dodawać nowy zasób uzasadniający organ.

---

<a id="sec-25"></a>

## 25. Rozszerzenia warunkowe A i B

Ta sekcja zachowuje szerszy kierunek Council, ale **nie upoważnia do rozbudowy eksperymentu E0 ani milestone’u M5**. Przed implementacją poniższych elementów należy wydać mniejszą, osobną specyfikację po zebraniu danych.

### 25.1. NEXT-A — Synergie do zagrania

Problemem do rozwiązania jest różnica między „mam recepturę” a „umiem świadomie uzyskać jej efekt”. Pierwszy zakres obejmuje istniejące synergie, nie nowe kombinacje.

Dla każdej analizujemy trzy stany: posiadane składniki, spełniony warunek i rzeczywiste odpalenie. UI pokazuje praktyczny warunek w miejscu działania. Telemetria mierzy czas od skompletowania do pierwszego użycia oraz kolejne realne efekty.

Jeśli automatyczne cykle powodują przypadkową niedostępność połączenia, można przetestować mały bufor lub synchronizację. Nie wolno dodać ukrytego dodatkowego ataku i nazwać tego poprawą czytelności. Taka zmiana wymaga osobnego porównania.

Przykładowy kierunek po danych: połączenie przyciągania i pożarcia ma być intencjonalne dzięki pozycji, a nie wyłącznie szczęśliwemu zbiegowi timerów. Nie wiążemy go obowiązkowo z nowym organem.

### 25.2. NEXT-B — Krucjata z zamiarem

Pierwszy kandydat to **jedno natarcie „Utrzymać święte przejście”**, rozwijające istniejącą kompozycję eskorty i wsparcia. Gracz widzi rdzeń operacji i kierunek jej działania. Usunięcie rdzenia kończy specjalną koordynację, ale nie zabija magicznie całej eskorty.

Natarcie zastępuje część istniejącego naporu i respektuje konflikty z Gate Draftem, wydarzeniami i bossem. Nie może stać się dodatkową falą nałożoną na pełną presję. W danym momencie istnieje najwyżej jeden nowy główny zamiar.

Nagrodą ma być krótkie przejęcie inicjatywy w walce, nie nowa waluta. Sukces rozpoznajemy po tym, że gracz identyfikuje plan i świadomie wybiera przechwycenie albo obronę pozycyjną.

Nie określamy jeszcze nowych parametrów jednostek. Najpierw dane V1 pokażą, czy presja na przedpole w ogóle wymaga takiej interwencji. B nie jest narzędziem do ratowania niezrozumiałej sieci większą liczbą zagrożeń.

### 25.3. Trofeum własnego potwora

W istniejącym ekranie wyniku warto prezentować rzeczywiście zbudowaną końcową anatomię, wykorzystując aktualny pipeline Lewiatana. To praca nad wykorzystaniem gotowej tożsamości, nie redesign postaci.

Zakres powinien objąć poprawne odtworzenie końcowego wyglądu i jeden oparty na danych wyróżnik runu. Nie wymaga generowania rankingu online, konta ani sieci społecznościowej.

### 25.4. Druga funkcja organu

Może zostać rozważona dopiero po potwierdzeniu, że jeden organ nie tworzy dominującej strategii. Nie zakładamy, że każda fortyfikacja nadaje się do projekcji. Efekty ciągłe, leczenie i automatyczne miniony mają inne budżety niż pojedynczy Pulse; nie wolno przenieść ich przez ten sam adapter bez osobnego projektu balansu.

---

<a id="sec-26"></a>

## 26. Instrukcja wykonawcza dla Codexa

### 26.1. Pierwsza sesja

Najpierw odczytaj repozytorium, jego instrukcje i aktualne odpowiedniki wskazanych źródeł. Porównaj commit z bazą PRD. Przygotuj krótki preflight i wykonaj F0, a następnie E0 w kolejności M0–M3. Nie zaczynaj od assetów produkcyjnych.

Kwestie czysto implementacyjne, których nie narzuca kontrakt, rozwiąż zgodnie z istniejącą architekturą i zapisz w raporcie. Nie wymagaj od właściciela ręcznego poprawiania kodu. Rzeczywiste konflikty z bezpieczeństwem danych, nieznaną autoryzacją lub istotną decyzją produktu oznacz jawnie.

### 26.2. Zasady nadrzędne implementacji

**Nie zmieniaj Lewiatana. Nie dodawaj waluty. Nie twórz drugiego Pulse. Nie zapisuj eksperymentu do profilu. Nie wdrażaj V1 bez wyniku E0.**

Wszystkie nowe ustawienia mają jedno miejsce konfiguracji i wersję balansu. Kod wyłączonej funkcji ma zachowywać obecną grę. Testy i dokumentacja mają być częścią zmian, nie późniejszą obietnicą.

### 26.3. Oczekiwany raport po każdym milestone

Raport zawiera wykonany zakres, zmienione punkty integracji, uruchomione polecenia, wyniki testów, nieprzeprowadzone testy, świadome odstępstwa i stan następnej bramki. Nie używaj słowa „gotowe”, jeśli rezultat jest tylko szkieletem.

W przypadku M3 dostarcz także działającą instrukcję uruchomienia harnessu i eksportu. Instrukcja ma wykorzystywać rzeczywiście dodane polecenia lub ekran, a nie wymyślone URL-e.

### 26.4. Gotowy blok startowy

```text
Zaimplementuj F0 i E0 z dokumentu „Hell Must Survive — PRD Żywe Piekło v1.0”.

Najpierw zbadaj aktualne repozytorium i porównaj je z bazą wskazaną w PRD.
Utwórz preflight, potem realizuj M0–M3. Każdy milestone musi przejść
implementację, niezależny review, poprawki i testy przed następnym.

Zakres gameplayowy: jeden organ, jedna żyła, jeden współdzielony
Infernal Pulse I oraz warianty control / projection / network.
Zachowaj istniejący gameplay przy wyłączonej funkcji i odizoluj E0
od produkcyjnych nagród, rekordów oraz zapisów profilu.

Nie zmieniaj wyglądu Lewiatana, nie dodawaj walut, drugiego cooldownu,
nowych klas przeciwników ani katalogu organów. Nie realizuj V1 ani NEXT
bez jawnej decyzji po badaniu E0.

Wykonuj wszystkie prace programistyczne samodzielnie. Przygotuj harness,
testy, eksport i raport. Nie deklaruj wyników playtestów lub fizycznych
urządzeń, których nie sprawdziłeś. Gdy do dalszego etapu brakuje danych
od graczy, zakończ techniczny etap z jednoznacznym statusem HOLD.
```

---

<a id="sec-27"></a>

## 27. Źródła i rejestr decyzji

### 27.1. Źródła repozytorium

Stan odczytany 13 września 2026. Linki do kodu przypięto do konkretnego commitu, aby późniejsze zmiany `main` nie zmieniły znaczenia dokumentu. Podstawą nowych reguł produktowych jest również zatwierdzony przez użytkownika kierunek z poprzedniej analizy Council.

| Ref. | Źródło | Zakres wykorzystania |
|---|---|---|
| [S1] | Commit bazowy / odczyt `main` | Tożsamość snapshotu i wydanie po v0.21.1. |
| [S2] | `package.json` | Wersja, stack i istniejące polecenia testowe. |
| [S3] | `src/corruption/CorruptionGrid.ts` | Rzeczywiste komórki, mutacje, sąsiedztwo i geometria. |
| [S4] | `src/corruption/CorruptionGrowth.ts` | Rozrost, seedy, tłumienie i źródła wzrostu. |
| [S5] | `src/corruption/CorruptionBalance.ts` | Profile etapów i ograniczenia pochodzenia zabójstw. |
| [S6] | `src/corruption/CorruptionProgression.ts` | Progi, high-water mark i działanie `hell-claims-all`. |
| [S7] | `src/progression/GateUpgrades.ts` | Katalog fortyfikacji, rangi i parametry Pulse/Ascension. |
| [S8] | `src/combat/InfernalPulse.ts` | Faktyczny cooldown, selekcja, źródło obrażeń, odrzut i brak celów. |
| [S9] | `src/combat/GateGeometry.ts` | Wymiary prawdziwego obrysu i rozdzielenie geometrii gracza. |
| [S10] | `src/run/PhaseModalQueue.ts` | Granice Gate Draftów i kolejność wyborów. |
| [S11] | `src/telemetry/BalanceTelemetrySink.ts` | Lokalny collector, interfejs sinka i wariant Noop. |
| [S12] | `src/scenes/RunScene.ts`, odczyt importów i zależności | Mapa integracji runtime’ów, bez twierdzenia o ponownym audycie całej sceny. |

### 27.2. Rejestr kluczowych decyzji

| ID | Decyzja | Uzasadnienie |
|---|---|---|
| D01 | Rozwijamy istniejące HMS. | Zachowanie action-survival i wartości dotychczasowej pracy. |
| D02 | Najpierw E0, potem ewentualne V1. | Ograniczenie kosztu błędnej hipotezy. |
| D03 | Jeden organ i Pulse jako jedyna funkcja. | Mały, mierzalny wpływ i kontrolowany balans. |
| D04 | Jeden cooldown dla obu emiterów. | Realny kompromis zamiast darmowego podwojenia mocy. |
| D05 | Wybór ruchem z histerezą. | Prostota sterowania oraz wygoda dotyku. |
| D06 | Połączenie po prawdziwej siatce czterokierunkowej. | Spójność ze skażeniem i ograniczenie nowych systemów. |
| D07 | Rozłączenie nie cofa zdobytej progresji. | Sprawiedliwość i ochrona istniejącej nagrody za rozwój. |
| D08 | Nie projektujemy pozostałych fortyfikacji przez przypadek. | Kontrola interakcji z leczeniem, atrybucją i synergiami. |
| D09 | Porównanie C0/P1/N1. | Oddzielenie wartości projekcji od wartości samej żyły. |
| D10 | E0 nie zapisuje meta-nagród. | Bezpieczeństwo profilu i uczciwość testu. |
| D11 | Promień organu jest jawnie wyliczanym parametrem testowym. | Brak mylenia zasięgu od obrysu z promieniem od punktu. |
| D12 | A i B są późniejszymi, warunkowymi zakresami. | Brak ratowania prototypu przez dokładanie kolejnych mechanik. |

### 27.3. Powiązanie wymagań z odbiorem

| Obszar wymagania | Główne testy / dowód | Milestone |
|---|---|---|
| Organ, rozmieszczenie i brak nowego celu obrony | T30, T40, smoke sceny | M1, M3, M5 |
| Prawdziwa sieć i tłumienie | T01–T10 | M1 |
| Wybór emitera ruchem | T11–T19, odbiór dotyku | M1–M3 |
| Jeden impuls i prawdziwe kolizje | T18–T27, testy różnicowe | M2 |
| Zachowana progresja i profile | T21, T28–T30, T37 | M2, M3, M5 |
| Pauza, modale i cykl runu | T31–T34, T41 | M3, M5 |
| Eksport i wiarygodność próby | T35–T38, raport metadanych | M3, M4 |
| Wartość produktu | Kryteria rozdziału 18 i prawdziwe obserwacje | M4 |
| Stabilność i wydajność | T39, T44, pomiary rozdziału 21 | M3, M5 |
| Brak nieautoryzowanego rozszerzenia zakresu | Raport review oraz zgodność z D01–D12 | Każdy milestone |

### 27.4. Historia dokumentu

**v1.0 — 2026-09-13:** pierwsze szczegółowe PRD kierunku „Żywe Piekło”, oparte na rekomendacji Council i ponownym odczycie kluczowych punktów integracji. Zdefiniowano kontrakt sieci, projekcji, testów, eksperymentu, etapów i warunków wycofania. Nie zawiera wyników nieprzeprowadzonego badania ani deklaracji gotowej implementacji.

---

## Ostateczna decyzja

**Budujemy najpierw jedną żyłę, jeden organ i jeden współdzielony impuls. Sprawdzamy, czy świadomie przygotowane przedpole daje lepszą grę niż prostsza projekcja. Jeśli tak — rozwijamy Hell Must Survive w stronę żywego organizmu broniącego swojego serca. Jeśli nie — upraszczamy, zamiast finansować więcej elementów tylko po to, aby uzasadnić pierwotny pomysł.**

[S1]: https://github.com/growdelan/Hell-Must-Survive/commit/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0
[S2]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/package.json
[S3]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/corruption/CorruptionGrid.ts
[S4]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/corruption/CorruptionGrowth.ts
[S5]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/corruption/CorruptionBalance.ts
[S6]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/corruption/CorruptionProgression.ts
[S7]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/progression/GateUpgrades.ts
[S8]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/combat/InfernalPulse.ts
[S9]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/combat/GateGeometry.ts
[S10]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/run/PhaseModalQueue.ts
[S11]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/telemetry/BalanceTelemetrySink.ts
[S12]: https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/src/scenes/RunScene.ts
