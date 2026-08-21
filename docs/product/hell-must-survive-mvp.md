# Hell Must Survive — koncepcja pierwszego MVP

## Status dokumentu

- Rola: kanoniczny Game Design Document pierwszego MVP.
- Odbiorca wersji: wewnętrzny playtest.
- Zakres produktu: jeden kompletny run, bez meta-progresji.
- Powiązany PRD: [`prd/000-initial-prd.md`](../../prd/000-initial-prd.md).
- Specyfikacja techniczna: [`spec.md`](../../spec.md).

Dokument rozróżnia trzy poziomy pewności:

- **Decyzja** — uzgodniona część pierwszego MVP.
- **Hipoteza balansowa** — wartość startowa do sprawdzenia w playteście; może się zmienić bez zmiany koncepcji.
- **Pytanie odłożone** — temat do rozstrzygnięcia podczas planowania technicznego albo po pierwszych testach.

## 1. Cel MVP

Pierwsze MVP ma odpowiedzieć na jedno pytanie produktowe:

> Czy poruszanie się Lewiatanem, automatyczne niszczenie kolejnych krucjat, wybieranie mutacji i obserwowanie fizycznej przemiany demona tworzy pętlę na tyle satysfakcjonującą, że po zakończeniu runu gracz chce natychmiast rozpocząć następny?

MVP nie ma udowodnić kompletności przyszłej gry. Ma zweryfikować jej rdzeń:

1. prostotę wejścia,
2. satysfakcję z automatycznej walki z hordą,
3. czytelny wzrost mocy,
4. przyjemność budowania różnych wersji Lewiatana,
5. wartość fizycznej mutacji jako głównego wyróżnika,
6. napięcie wynikające z jednoczesnego przeżycia i obrony Wrót Piekła.

## 2. High concept

**Hell Must Survive** to minimalistyczny, widziany z góry action roguelite / survivors-like z lekką obroną celu. Klasyczna fantazja walki dobra ze złem zostaje odwrócona: ludzkość najechała Piekło, a gracz jako Lewiatan powstrzymuje coraz potężniejsze i coraz bardziej absurdalne krucjaty.

Fantasy gracza:

> Na początku jestem demonem. Pod koniec runu jestem katastrofą naturalną.

Obietnica gry:

> Nie tylko budujesz build — budujesz potwora.

## 3. Odbiorcy i pożądane doświadczenie

### Odbiorcy

- gracze lubiący krótkie, powtarzalne runy i automatyczną walkę znaną z survivors-like,
- gracze ceniący czytelną eskalację mocy i eksperymentowanie z buildami,
- odbiorcy akceptujący groteskową makabrę, demoniczną tematykę i czarny humor,
- użytkownicy desktopowych i mobilnych przeglądarek, którzy chcą rozpocząć grę bez instalacji.

### Ton

Oprawa łączy groteskę i czarny humor. Mutacje mogą być obrzydliwe i brutalne, lecz pozostają stylizowane, czytelne oraz przerysowane. Krucjaty zaczynają się od rozpoznawalnego fantasy, a kończą na absurdalnych świętych machinach i heroicznej przesadzie. MVP nie dąży do realistycznego horroru.

### Emocje w trakcie runu

1. **Start:** „To jest proste, mogę od razu grać”.
2. **Pierwsze minuty:** „Jeszcze jeden poziom, chcę zobaczyć kolejną zmianę”.
3. **Środek:** „Mój build zaczyna działać jako całość”.
4. **Końcówka:** „Stworzyłem absurdalnego potwora, ale krucjata nadal może przebić się do Wrót”.
5. **Koniec:** „Chcę spróbować innej mutacji”.

## 4. Filary projektowe

### 4.1. Sterowanie ograniczone do ruchu

Gracz regularnie podejmuje tylko dwie decyzje: gdzie się poruszać i jaki upgrade wybrać. Ataki, przywołania i efekty buildów działają automatycznie. W MVP nie ma ręcznego celowania, paska many, rotacji aktywnych zdolności ani kombinacji ataków.

### 4.2. Build widoczny na ciele

Każdy upgrade musi otrzymać czytelny ślad na Lewiatanie albo w świecie. Najważniejsze progi ścieżek zmieniają sylwetkę postaci, a mniejsze rangi korzystają z modułów ciała, animacji i VFX.

### 4.3. Horda czytelna mimo eskalacji

Liczba przeciwników ma rosnąć, ale gracz musi nadal rozpoznawać zagrożenie dla siebie, zagrożenie dla Wrót, Souls i własne efekty. Czytelność jest ważniejsza od maksymalnej liczby jednostek.

### 4.4. Obrona celu bez zarządzania bazą

Wrota Piekła tworzą drugi warunek porażki i wymuszają zmianę pozycji, lecz gra nie staje się tower defense. Gracz nie buduje wież, nie wydaje waluty podczas walki i nie dowodzi oddziałami.

### 4.5. Krótka droga od słabości do katastrofy

Run ma trwać około 15 minut. Pierwsza nagroda pojawia się w pierwszej minucie, pierwsza duża mutacja około piątej, a finał pokazuje skrajnie rozwiniętego Lewiatana przeciwko skrajnie rozwiniętej krucjacie.

## 5. Zakres pierwszego MVP

### W zakresie

- jedna arena,
- jedna grywalna postać: Leviathan,
- jeden kompletny run,
- Wrota Piekła jako broniony cel,
- automatyczna walka,
- Souls, level-up i wybór jednej z trzech kart,
- 18 upgrade'ów w trzech ścieżkach i trzech hybrydach,
- trzy przebudzenia i trzy końcowe transformacje,
- wspierający system Corruption,
- pięć faz krucjaty,
- osiem ról przeciwników i jeden finałowy boss,
- zwycięstwo, dwa warunki porażki i natychmiastowy restart,
- obsługa klawiatury, gamepada i dotyku,
- pełna grywalność na telefonie w orientacji poziomej,
- reprezentatywna, nieostateczna oprawa do wewnętrznego playtestu.

### Poza zakresem

- meta-progresja i permanentne ulepszenia,
- Pandemonium albo inny hub,
- inne grywalne demony,
- odblokowania, Bestiary i ekonomia poza runem,
- system `Crusade Adaptation`,
- więcej niż jedna mapa,
- tryb portrait na urządzeniach mobilnych,
- ręczne celowanie i aktywne umiejętności,
- rozbudowany tutorial,
- wrapper desktopowy, Steam i natywne wydanie macOS,
- poziom oprawy i kompletności wymagany od publicznego dema.

## 6. Platformy i sterowanie

### Desktop

- ruch: `WASD` albo klawisze strzałek,
- gamepad: lewy analog lub D-pad,
- wybór karty: mysz, klawiatura lub gamepad,
- pauza: `Escape` albo przycisk menu gamepada.

### Mobile web

- wspierana orientacja: wyłącznie landscape,
- ruch: wirtualny analog w dolnej lewej części ekranu,
- wybór karty: dotknięcie dużej karty,
- portrait: zatrzymanie rozgrywki i komunikat proszący o obrócenie urządzenia,
- HUD nie może nachodzić na obszar wirtualnego analoga ani systemowe safe areas.

### Wspólne zasady wejścia

- brak przycisku ataku,
- zmiana aktywnego urządzenia wejścia nie wymaga restartu,
- utrata fokusu karty przeglądarki automatycznie pauzuje grę,
- wybór upgrade'u zatrzymuje czas gry i zachowanie przeciwników.

## 7. Struktura runu

### 7.1. Start

Po wybraniu `Start Run` gracz trafia bezpośrednio na arenę. Lewiatan oraz Wrota mają pełne HP, a pierwsza fala pojawia się niemal natychmiast. Od uruchomienia runu do uzyskania kontroli nie powinno minąć więcej niż 10 sekund.

### 7.2. Pętla podstawowa

1. Krucjata wchodzi na arenę.
2. Gracz ustawia Lewiatana względem hordy i Wrót.
3. Automatyczne ataki zabijają przeciwników.
4. Przeciwnicy pozostawiają Souls i Corruption.
5. Gracz zbiera Souls.
6. Po zapełnieniu paska doświadczenia gra zatrzymuje się.
7. Gracz wybiera jedną z trzech kart.
8. Upgrade zmienia zachowanie buildu i daje widoczny efekt.
9. Rosną intensywność oraz złożoność krucjaty.
10. Około czternastej minuty pojawia się finałowy boss.
11. Pokonanie bossa kończy run zwycięstwem; śmierć Lewiatana albo upadek Wrót kończy go porażką.

### 7.3. Docelowe tempo

| Moment | Oczekiwane zdarzenie |
| --- | --- |
| 0:00 | Rozpoczęcie pierwszej krucjaty. |
| 0:30–1:00 | Pierwszy level-up. |
| Około 3:00 | Pierwsza czytelna specjalizacja buildu. |
| Około 5:00 | Pierwsze `Awakens` i znacząca zmiana sylwetki. |
| Około 10:00 | Build ma rozpoznawalną dominującą ścieżkę albo hybrydę. |
| 12:00 | Rozpoczyna się `The Last Crusade`. |
| Około 14:00 | Pojawia się `Sir Gabriel, the Unbroken`. |
| 14:30–15:30 | Oczekiwany koniec zwycięskiego runu. |

Czas pojawiania się bossa jest decyzją. Czas jego pokonania pozostaje hipotezą balansową — zwycięstwo wymaga jego śmierci i nie następuje automatycznie po upływie timera.

## 8. Arena i Wrota Piekła

Arena jest większa od pojedynczego ekranu, ale na tyle zwarta, aby powrót do Wrót nie stawał się długim marszem. Kamera śledzi Lewiatana. Wrota zajmują stałe, czytelne miejsce blisko środka mapy i pozostają punktem odniesienia całego runu.

### Wrota Piekła

- mają własny, stale widoczny pasek HP,
- nie regenerują się samoczynnie w MVP,
- nie można ich ulepszać ani naprawiać,
- są celem części przeciwników i wszystkich machin oblężniczych,
- ich zniszczenie natychmiast kończy run porażką,
- ostrzeżenie kierunkowe wskazuje Wrota, gdy są poza ekranem i otrzymują obrażenia,
- ostrzeżenia wzmacniają się po przekroczeniu progów 50% i 25% HP.

Dookoła Wrót musi istnieć wystarczająca przestrzeń, aby Lewiatan mógł przeciąć drogę napastnikom. Przeciwnicy nie mogą przenikać przez Wrota ani zadawać im obrażeń bez czytelnej animacji ataku.

## 9. Leviathan

### Archetyp

Leviathan jest duży, ciężki, wytrzymały i wolniejszy od typowego bohatera action game. Nie omija całej armii — przechodzi przez nią i kontroluje przestrzeń masą, paszczami, mackami oraz pomiotem.

### Zachowanie bazowe

- gracz kontroluje wyłącznie ruch,
- bazowy automatyczny atak trafia najbliższych przeciwników,
- kontakt z przeciwnikiem może zadawać Lewiatanowi obrażenia, ale nie blokuje go całkowicie,
- Lewiatan ma krótki okres ochronny po otrzymaniu trafienia, aby uniknąć nieczytelnego, wielokrotnego naliczania obrażeń,
- bossów nie można natychmiast pożreć ani usunąć efektem kontroli,
- śmierć Lewiatana natychmiast kończy run porażką.

Dokładne HP, prędkość, obrażenia, interwał ataku i okres ochronny są pytaniami balansowymi, a nie trwałymi decyzjami GDD.

## 10. Souls i level-up

### Souls

Każdy pokonany przeciwnik pozostawia Souls o wartości zależnej od jego roli. Souls są doświadczeniem wyłącznie w bieżącym runie; nie są walutą meta-progresji. Gracz zbiera je przez kontakt albo bazowy promień przyciągania.

### Level-up

- zapełnienie paska Souls podnosi poziom,
- czas gry, przeciwnicy i pociski zostają zatrzymane,
- gracz otrzymuje trzy różne, aktualnie dostępne karty,
- wybranie karty natychmiast stosuje efekt i wznawia grę,
- karta z maksymalną rangą znika z puli,
- w jednym wyborze nie może pojawić się ta sama karta więcej niż raz,
- MVP nie zawiera rerolli, banish, skip ani płatnych zmian oferty,
- docelowa liczba wyborów podczas zwycięskiego runu wynosi 18–24.

Po pierwszym wyborze przynajmniej jedna karta w kolejnej ofercie powinna pasować do już rozwijanej ścieżki, jeśli istnieje dostępna karta tej ścieżki. Odblokowana karta hybrydowa musi pojawić się przynajmniej raz w ciągu trzech następnych level-upów. Te zabezpieczenia ograniczają runy zniszczone wyłącznie przez losowość.

## 11. System ścieżek i transformacji

### 11.1. Reguły progresji

- istnieje 15 bazowych upgrade'ów: po 5 dla Gluttony, Abyss i Hellspawn,
- każdy bazowy upgrade ma trzy rangi,
- każda wybrana ranga daje jeden punkt swojej ścieżki,
- przy 4 punktach pierwsze osiągnięcie ścieżki automatycznie uruchamia jej `Awakens`,
- przy 10 punktach ścieżka automatycznie osiąga `Ascendant` i otrzymuje końcową transformację,
- pierwszy osiągnięty `Ascendant` jest jedyną końcową transformacją w danym runie; pozostałe ścieżki nadal mogą zdobywać rangi i hybrydy, ale nie drugi capstone,
- karta hybrydowa staje się dostępna przy 3 punktach w każdej z dwóch wymaganych ścieżek,
- każda z trzech hybryd ma jedną rangę i nie dodaje punktów ścieżki,
- `Awakens`, `Ascendant` i capstone'y są automatyczne oraz nie należą do puli 18 kart.

Progi 4/10, trzy rangi i limit jednego `Ascendant` są hipotezami startowymi do playtestu. Zmiana tych wartości nie zmienia trzech archetypów ani katalogu 18 upgrade'ów.

### 11.2. Warstwowa reprezentacja wizualna

Leviathan korzysta z modułowych obszarów prezentacji: głowa i paszcza, korpus, plecy, skóra, oczy, macki, narośla, pomiot oraz aura.

- zwykła ranga zmienia rozmiar, liczbę elementów, animację albo VFX,
- `Awakens` wyraźnie zmienia sylwetkę w kierunku danej ścieżki,
- `Ascendant` uruchamia największą transformację i czytelny komunikat ekranowy,
- hybryda musi pokazać zależność obu połączonych systemów, a nie tylko bonus liczbowy,
- reprezentacja efektu nie może zasłaniać hitboxów, Souls, Wrót ani ostrzeżeń.

## 12. Katalog upgrade'ów

### 12.1. Gluttony

Motyw: pożeranie, regeneracja, masa i ogromne paszcze. Fantasy: Leviathan staje się żywym głodem.

#### `Devouring Maw`

Okresowo pożera zwykłych przeciwników w stożku przed Lewiatanem. Wyższe rangi zwiększają obszar, liczbę ofiar i częstotliwość. Elity otrzymują ciężkie obrażenia zamiast natychmiastowej śmierci; boss jest odporny na egzekucję. Paszcza powiększa się i zyskuje kolejne rzędy zębów.

#### `Feast of Flesh`

Każdy przeciwnik zabity przez Devour przywraca HP. Silniejsza ofiara leczy więcej, a kolejne rangi zwiększają skuteczność leczenia. Efekt pokazuje przepływ krwi lub duszy od paszczy do korpusu.

#### `Bottomless Stomach`

Pożeranie kolejnych progów liczby przeciwników zwiększa maksymalne HP do końca runu. Wyższe rangi poprawiają przyrost i częściowo uzupełniają nowo uzyskane HP. Korpus Lewiatana stopniowo rośnie.

#### `Ruptured Belly`

Pożarta ofiara wybucha krwią wewnątrz Lewiatana, zadając obrażenia wokół niego. Wyższe rangi zwiększają promień i siłę, a ostatnia powiększa plamę Corruption pozostawianą przez efekt. Na korpusie pojawiają się pulsujące pęknięcia.

#### `Second Mouth`

Na boku lub plecach wyrasta dodatkowa paszcza automatycznie atakująca przeciwników spoza przedniego stożka. Kolejne rangi poprawiają częstotliwość, zasięg i liczbę obsługiwanych kierunków.

#### `Gluttony Awakens`

Przy 4 punktach paszcza oraz korpus wyraźnie się powiększają, a komunikat przedstawia odkrytą dominującą ścieżkę. Jest to zmiana wizualna, nie dodatkowa karta.

#### `The Endless Maw`

Przy 10 punktach Devour okresowo zmienia się w wielki atak obszarowy, który połyka fragment hordy. Elity otrzymują bardzo duże obrażenia, a boss pozostaje odporny na natychmiastową egzekucję. Lewiatan otrzymuje zdeformowaną, dominującą nad sylwetką paszczę.

### 12.2. Abyss

Motyw: macki, zasięg, przyciąganie i kontrola przestrzeni. Fantasy: właściwa forma Lewiatana znajduje się poza światem.

#### `Grasp of the Abyss`

Pierwsza macka automatycznie uderza najbliższego przeciwnika. Kolejne rangi zwiększają obrażenia i częstotliwość. Na korpusie pojawia się widoczny punkt wyrastania macki.

#### `Many-Armed Horror`

Dodaje kolejne macki mogące atakować równolegle. Każda ranga jest widoczna jako nowy moduł ciała, a wybór celów unika bezsensownego skupiania wszystkich uderzeń na słabym przeciwniku.

#### `Drag Them Below`

Trafienia macek przyciągają zwykłych przeciwników do Lewiatana. Wyższe rangi zwiększają siłę i liczbę przyciąganych celów. Elity podlegają osłabionemu przesunięciu, a boss nie może zostać przemieszczony.

#### `Abyssal Reach`

Zwiększa długość macek i obszar wyszukiwania celów. Kolejne rangi poprawiają zasięg oraz pozwalają sięgać przez większą część hordy. Macki stają się wyraźnie dłuższe i cieńsze.

#### `Eyes of the Deep`

Dodatkowe oczy pozwalają mackom wybierać więcej niezależnych celów oraz szybciej reagować na atak z różnych kierunków. Każda ranga dodaje oczy i poprawia koordynację ataków.

#### `Abyss Awakens`

Przy 4 punktach sylwetka rozszczepia się dodatkowymi oczami i mackami, a animacja sugeruje, że tylko część istoty mieści się na arenie.

#### `Beneath All Things`

Przy 10 punktach pod najgęstszą grupą przeciwników okresowo otwiera się otchłań. Wielkie macki chwytają, ranią i wciągają zwykłych wrogów; elity otrzymują ciężkie obrażenia, a boss jest odporny na egzekucję oraz przesunięcie.

### 12.3. Hellspawn

Motyw: pasożyty, larwy, kolce i małe demony. Fantasy: Leviathan staje się chodzącym ekosystemem Piekła.

#### `Brood Within`

Zabici przeciwnicy mają szansę pozostawić larwę, która po krótkiej chwili przeobraża się w Hellspawna. Wyższe rangi zwiększają szansę i limit aktywnego pomiotu. Na ciele pojawiają się pierwsze kokony.

#### `Parasitic Birth`

Przeciwnicy zabici blisko Lewiatana mogą eksplodować pasożytami, które wyszukują kolejne cele. Kolejne rangi zwiększają liczbę pasożytów i prawdopodobieństwo zakażenia.

#### `Infernal Spines`

Kolce na plecach automatycznie przebijają pobliskich wrogów. Wyższe rangi dodają kolce, zasięg i liczbę trafianych celów. Atak ma czytelny moment wysunięcia i schowania kolców.

#### `Living Carcass`

Śmierć Hellspawna wywołuje eksplozję zadającą obrażenia pobliskim przeciwnikom. Kolejne rangi zwiększają promień, obrażenia i ilość Corruption tworzonej przez eksplozję.

#### `Broodmother`

Kokony okresowo rodzą Hellspawny bez konieczności wcześniejszego zabicia przeciwnika. Wyższe rangi skracają interwał i zwiększają limit pomiotu. Kokony rosną oraz pulsują na ciele Lewiatana.

#### `Hellspawn Awakens`

Przy 4 punktach ciało zyskuje widoczne kokony, kolce i otwory, z których wychodzą małe demony. Pomiot staje się rozpoznawalną częścią sylwetki i ekranu.

#### `Father of Vermin`

Przy 10 punktach trupy ludzi zaczynają masowo rodzić larwy, pasożyty i Hellspawny. Efekt respektuje limit aktywnych jednostek, aby nie niszczyć wydajności ani czytelności. Leviathan staje się chodzącym gniazdem.

### 12.4. Hybrydy

#### `Feeding Tentacles` — Gluttony + Abyss

Macki wkładają schwytanych zwykłych przeciwników bezpośrednio do paszczy, uruchamiając efekty Devour. Elity są przyciągane i ranione, ale nie pożerane automatycznie. Animacja musi pokazać pełny przepływ od chwytu do paszczy.

#### `Brood Feast` — Gluttony + Hellspawn

Pożarta ofiara ma szansę zostać przetrawiona w Hellspawna, który po chwili wychodzi z ciała Lewiatana. Efekt uruchamia zarówno synergie pożerania, jak i pomiotu.

#### `Tentacled Brood` — Abyss + Hellspawn

Macki wszczepiają pasożyty trafionym przeciwnikom. Śmierć zakażonego celu tworzy Hellspawna, z zachowaniem wspólnego limitu pomiotu.

## 13. Corruption

Corruption jest systemem wspierającym i wizualnym zapisem dominacji Lewiatana, a nie czwartą ścieżką upgrade'ów.

### Zasady

- śmierć przeciwnika tworzy plamę skażenia zależną od jego wielkości,
- plamy łączą się wizualnie i pozostają do końca runu,
- Leviathan stojący na skażonym terenie otrzymuje bazowo +20% szybkości ataku,
- bonus nie kumuluje się od wielu nakładających się plam,
- Corruption nie leczy Wrót i nie jest osobnym warunkiem zwycięstwa,
- przeciwnicy nie otrzymują bazowego debuffu wyłącznie za wejście na skażenie,
- część upgrade'ów tworzy większe plamy albo wykorzystuje je do zwiększenia zasięgu i mobilności efektów.

### Interakcje ścieżek

- Gluttony zwiększa skażenie przez krew i eksplozje pożartych ofiar,
- Abyss może wykorzystywać skażony teren jako wizualne źródło dodatkowych macek,
- Hellspawn porusza się sprawniej po skażonym terenie, a jego eksplozje tworzą nowe plamy.

Wartość +20% jest hipotezą balansową. Trwałość skażenia i brak osobnego drzewka są decyzjami MVP.

## 14. Krucjaty i eskalacja

Run jest ciągłą walką podzieloną na pięć czytelnych faz. Przejście między fazami nie czyści areny i nie odbiera graczowi kontroli; krótki komunikat oraz zmiana muzyki zapowiadają nowy etap.

| Faza | Czas | Nowe zagrożenia | Funkcja |
| --- | --- | --- | --- |
| `The First Crusade` | 0:00–3:00 | Penitents, Crusaders | Nauka ruchu, zbierania Souls i obrony Wrót. |
| `The Consecrated Host` | 3:00–6:00 | Longbowmen, Templars | Presja dystansowa i pierwszy podział uwagi. |
| `The Inquisition` | 6:00–9:00 | Priests, Exorcists | Wsparcie, leczenie i zakłócanie efektów demonicznych. |
| `The Holy War Machine` | 9:00–12:00 | Paladins, Apostolic Siege Engines | Elity i bezpośrednie zagrożenie dla Wrót. |
| `The Last Crusade` | od 12:00 | Wszystkie role, zwiększona intensywność, boss od około 14:00 | Finałowa próba kompletnego buildu. |

Dokładne liczby spawnów, HP, obrażeń i tempo narastania pozostają hipotezami balansowymi. Każda faza musi jednak jakościowo wprowadzać nowy problem, a nie tylko większe worki HP.

## 15. Role przeciwników

| Rola | Zachowanie | Priorytet celu | Czytelny kontrast |
| --- | --- | --- | --- |
| `Penitent` | Słaba, liczna jednostka próbująca przemknąć do Wrót. | Wrota; walczy z Lewiatanem po zablokowaniu. | Mała sylwetka, jasna chorągiew. |
| `Crusader` | Bazowy wojownik wręcz wiążący Lewiatana walką. | Leviathan. | Miecz i tarcza, zwarta formacja. |
| `Longbowman` | Zatrzymuje się w dystansie i ostrzeliwuje cel. | Leviathan, a przy braku kontaktu Wrota. | Smukła sylwetka i czytelny tor strzały. |
| `Templar` | Opancerzony wojownik osłaniający słabsze jednostki. | Leviathan. | Duża tarcza i ciężki pancerz. |
| `Priest` | Leczy albo wzmacnia pobliskich ludzi; sam zadaje małe obrażenia. | Utrzymuje dystans od Lewiatana. | Jasna aura i widoczna wiązka wsparcia. |
| `Exorcist` | Okresowo tłumi pomiot i bonus Corruption na oznaczonym obszarze. | Leviathan lub skupisko Hellspawnów. | Zapowiadany krąg egzorcyzmu. |
| `Paladin` | Elitarna jednostka wręcz z szarżą i wysoką odpornością. | Leviathan, potem Wrota. | Duża sylwetka i złota aura. |
| `Apostolic Siege Engine` | Powolna machina przygotowująca silny, telegrafowany atak. | Zawsze Wrota. | Monumentalny krzyż lub mobilna kaplica. |

### Reguły wyboru celu

- role mają stały priorytet taktyczny zamiast wspólnej reguły „atakuj najbliższe”,
- jednostka próbująca dotrzeć do Wrót może zaatakować Lewiatana, gdy fizycznie blokuje drogę,
- wsparcie utrzymuje się za linią frontu i nie ignoruje zagrożenia bezpośredniego,
- liczba jednostek jednocześnie atakujących Wrota podlega limitowi balansowemu,
- atak oblężniczy musi być zapowiedziany wystarczająco wcześnie, aby gracz mógł zareagować.

## 16. Finałowy boss

### `Sir Gabriel, the Unbroken`

Gabriel jest legendarnym bohaterem ludzkości i kulminacją odwróconej fantazji boss fightu. Wchodzi na arenę około 14:00, podczas gdy pozostałości krucjaty nadal wywierają presję.

#### Faza pierwsza

- szarża na Lewiatana z wyraźną linią ataku,
- szerokie uderzenie mieczem zmuszające do zmiany pozycji,
- święta aura wzmacniająca pobliskich ludzi,
- wysoka odporność na kontrolę i pełna odporność na natychmiastowe pożarcie.

#### Faza druga

Po utracie połowy HP Gabriel niszczy część Corruption wokół siebie, przywołuje małą eskortę Paladins i okresowo przygotowuje promień światła. Wszystkie ataki pozostają możliwe do uniknięcia samym ruchem.

#### Zakończenie

- śmierć Gabriela natychmiast zatrzymuje walkę i daje zwycięstwo,
- śmierć Lewiatana albo zniszczenie Wrót podczas walki nadal oznacza porażkę,
- boss nie ma limitu czasu wymuszającego automatyczne zwycięstwo lub porażkę,
- ekran zwycięstwa podsumowuje build i umożliwia natychmiastowy restart.

Dokładne wzorce, czasy przygotowania ataków i wartości HP są pytaniami balansowymi.

## 17. HUD i przepływy ekranów

### HUD podczas walki

- HP Lewiatana,
- HP Wrót Piekła,
- pasek Souls i aktualny poziom,
- timer oraz nazwa bieżącej krucjaty,
- kierunkowy wskaźnik Wrót, gdy są poza ekranem,
- ostrzeżenie o ataku oblężniczym lub krytycznym HP Wrót,
- ikony zdobytych upgrade'ów z rangami,
- wirtualny analog na urządzeniach dotykowych.

### Ekran level-up

Każda z trzech kart pokazuje nazwę, ścieżkę, aktualną i następną rangę, krótki opis zmiany zachowania oraz symbol elementu ciała lub efektu. Karta hybrydowa pokazuje obie wymagane ścieżki. Tekst musi być czytelny na telefonie w landscape bez przewijania.

### Ekran końca runu

- wynik: zwycięstwo albo jednoznaczna przyczyna porażki,
- czas runu,
- dominująca ścieżka i osiągnięta transformacja,
- wybrane upgrade'y oraz rangi,
- liczba pokonanych przeciwników,
- pozostałe HP Lewiatana i Wrót,
- główna akcja `Run Again`,
- dodatkowa akcja powrotu do prostego ekranu startowego.

## 18. Oprawa wewnętrznego playtestu

### Grafika

- perspektywa top-down 2D,
- modułowe warstwy Lewiatana zamiast osobnego sprite'a dla każdej kombinacji,
- wyraźny kontrast między demonicznymi efektami, ludźmi, Souls i elementami HUD,
- reprezentatywne, spójne assety mogą być uproszczone i nie muszą mieć jakości publicznego dema,
- Corruption stopniowo przekształca wizualnie arenę,
- przemoc jest stylizowana i podporządkowana czytelności.

### Dźwięk

MVP potrzebuje rozpoznawalnych sygnałów: zebrania Souls, level-upu, `Awakens`, `Ascendant`, otrzymywania obrażeń przez Wrota, wejścia nowej krucjaty, ataku oblężniczego, pojawienia się bossa, zwycięstwa i porażki. Muzyka może być jedną kompozycją zwiększającą intensywność wraz z fazami.

## 19. Kryteria akceptacji przyszłego MVP

MVP spełnia cel produktowy, gdy:

1. gracz uzyskuje kontrolę nad Lewiatanem w ciągu 10 sekund od rozpoczęcia runu,
2. bez tutoriala tekstowego rozumie ruch, automatyczne ataki, Souls i wybór kart,
3. pierwszy level-up występuje nie później niż po 60 sekundach typowej gry,
4. pierwsze `Awakens` jest osiągalne około piątej minuty,
5. około dziesiątej minuty wygląd i zachowanie buildu jednoznacznie pokazują dominującą ścieżkę albo hybrydę,
6. da się ukończyć run każdą czystą ścieżką i z każdą z trzech hybryd,
7. gracz może przegrać zarówno przez śmierć Lewiatana, jak i zniszczenie Wrót,
8. zagrożenie dla Wrót jest widoczne również wtedy, gdy znajdują się poza ekranem,
9. finałowy boss wymaga ruchu, ale nie wymaga ręcznego ataku ani celowania,
10. pełny run działa na desktopie oraz telefonie w landscape,
11. w reprezentatywnym późnym starciu wejście pozostaje responsywne, a ważne zagrożenia czytelne,
12. po zakończeniu runu tester potrafi opisać swój build i ma natychmiastową możliwość rozpoczęcia kolejnego.

### Scenariusze obowiązkowego playtestu

- zwycięstwo przez pokonanie Gabriela,
- porażka przez śmierć Lewiatana,
- porażka przez zniszczenie Wrót,
- czysty build Gluttony z `The Endless Maw`,
- czysty build Abyss z `Beneath All Things`,
- czysty build Hellspawn z `Father of Vermin`,
- build z `Feeding Tentacles`,
- build z `Brood Feast`,
- build z `Tentacled Brood`,
- obrona Wrót przed kilkoma rolami o różnych priorytetach,
- pełny run klawiaturą, gamepadem i dotykiem,
- obrót telefonu do portrait i powrót do landscape bez utraty runu.

### Sygnały jakościowe z testu

Po runie należy sprawdzić, czy tester:

- rozumiał, dlaczego przegrał lub wygrał,
- zauważył fizyczną zmianę Lewiatana,
- potrafił nazwać dominującą mechanikę swojego buildu,
- czuł napięcie między farmieniem Souls a obroną Wrót,
- chciał rozpocząć kolejny run inną ścieżką.

## 20. Ryzyka i zabezpieczenia

| Ryzyko | Skutek | Zabezpieczenie MVP |
| --- | --- | --- |
| Kombinatoryka assetów mutacji | Zakres grafiki rośnie szybciej niż grywalna zawartość. | Modułowe warstwy i duże zmiany sylwetki tylko przy `Awakens` oraz `Ascendant`. |
| Spadki wydajności hord na telefonach | Run staje się niegrywalny w końcówce. | Limity jednostek, pooling, uproszczone VFX i ograniczenie pomiotu. |
| Nieczytelny ekran | Gracz nie widzi zagrożenia ani własnej pozycji. | Priorytety kontrastu, telegraphy, limity efektów i testy późnej fazy. |
| Losowość blokuje build | Tester nie może sprawdzić wybranej ścieżki lub hybrydy. | Ważenie ofert i gwarantowane pokazanie odblokowanej hybrydy. |
| Wrota giną poza ekranem | Porażka wydaje się przypadkowa i niesprawiedliwa. | Stały pasek HP, wskaźnik kierunku, progi alarmowe i telegrafowane oblężenie. |
| Obrona Wrót dominuje survivors-like | Gracz czuje się przywiązany do jednego punktu. | Zwarta arena, role atakujące głównie Lewiatana i limit napastników przy Wrotach. |
| Corruption staje się czwartym drzewkiem | Rdzeń mutacji traci czytelność. | Brak kart Corruption i jeden prosty bazowy bonus. |

## 21. Założenia i hipotezy balansowe

Poniższe wartości są punktem startowym, nie trwałą częścią koncepcji:

- 18–24 level-upy na zwycięski run,
- trzy rangi bazowych upgrade'ów,
- progi 4 punktów dla `Awakens` i 10 dla `Ascendant`,
- próg 3+3 punktów dla hybrydy,
- +20% szybkości ataku na Corruption,
- wejście bossa około 14:00 i zwycięstwo około 15:00,
- progi ostrzegawcze Wrót przy 50% i 25% HP,
- limity aktywnych przeciwników, pocisków, pasożytów i Hellspawnów,
- wszystkie bazowe statystyki oraz krzywe trudności.

Zmiana tych wartości wymaga wyniku playtestu, ale nie wymaga redefinicji celu MVP.

## 22. Pytania odłożone

Poniższe pytania nie blokują stworzenia specyfikacji i roadmapy:

- Jakie dokładnie wartości HP, obrażeń, szybkości i cooldownów tworzą właściwe tempo?
- Jaki minimalny zestaw przeglądarek i urządzeń mobilnych będzie wspierany?
- Jaki format i pipeline assetów najlepiej obsłuży modułowe mutacje?
- Jakie limity hordy i pomiotu utrzymają docelową wydajność na słabszych telefonach?
- Jak dokładnie rozdzielić hitbox wizualnie rosnącego Lewiatana od jego sylwetki?
- Które nazwy robocze przeciwników i komunikatów pozostaną w finalnej wersji?
- Jakie wyniki jakościowe i telemetryczne pierwszego playtestu uzasadnią dalszy rozwój?

## 23. Następny krok

Po akceptacji tego GDD i powiązanego PRD należy użyć `$codex-flow-plan-from-prd`, aby przenieść decyzje produktowe do aktualnej specyfikacji technicznej i podzielić implementację na mierzalne milestone'y. Ten dokument nie jest jeszcze planem implementacji ani źródłem technicznych kontraktów kodu.
