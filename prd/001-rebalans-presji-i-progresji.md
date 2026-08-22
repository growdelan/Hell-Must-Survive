# PRD 001 — rebalans presji i progresji runu

## Status i źródła

- Status: gotowy do planowania.
- Typ: przyrostowy PRD po pierwszym ręcznym playteście kompletnego MVP.
- Odbiorca wersji: wewnętrzny tester.
- Zakres bazowy: [`PRD 000 — pierwsze MVP Hell Must Survive`](000-initial-prd.md).

Źródłem dokumentu są trzy pełne ręczne runy wykonane po Milestone 14. We wszystkich trzech `Awakens` następowało przed 4:00, około 10:00 build był już praktycznie ukończony, a od tego momentu tester mógł bezpiecznie stać przy Wrotach i wygrać bez dalszego aktywnego pozycjonowania.

## Kontekst i problem

Pierwsze MVP dostarcza kompletny około 15-minutowy run, lecz jego obecny balans nie realizuje oczekiwanej eskalacji survivors-like. Gracz rośnie szybciej niż krucjata, zasięg automatycznych efektów pozwala kontrolować wszystkie podejścia z jednego miejsca, a skład i zachowanie przeciwników nie przełamują statycznej obrony.

Fale pozostają zbyt małe i podobne w odbiorze, także w końcówce. Przeciwnicy dystansowi oraz obszarowi tworzą za mało presji, a różnice tempa pomiędzy rolami są niewystarczająco odczuwalne. W rezultacie run jest bardzo łatwy, nie wymaga wyboru między farmieniem Souls a obroną Wrót i nie osiąga oczekiwanego apogeum przed pojawieniem się Gabriela.

Dodatkowo Wrota mają obecnie około `150×150` jednostek świata i są zbliżone wielkością do Lewiatana, przez co nie wyglądają jak monumentalny, centralny cel obrony.

## Odbiorcy

- dotychczasowy wewnętrzny tester oceniający tempo, trudność i czytelność runu,
- gracze zaznajomieni z survivors-like, którzy oczekują aktywnego ruchu mimo automatycznej walki,
- użytkownicy desktopowych i mobilnych przeglądarek w landscape.

PRD nie rozszerza MVP do publicznego dema ani nie definiuje balansu dla szerokiej, zewnętrznej kohorty.

## Cele produktu

1. Przywrócić napięcie pomiędzy zbieraniem Souls, unikaniem zagrożeń i obroną Wrót.
2. Rozłożyć rozwój buildu na cały run, tak aby końcowa forma była nagrodą za przetrwanie późnej krucjaty, a nie stanem osiąganym w jej połowie.
3. Zapewnić czytelną, stopniową eskalację liczebności i jakości zagrożeń zakończoną prawdziwym apogeum.
4. Uniemożliwić zwycięstwo przez nieruchome stanie przy Wrotach.
5. Nadać Wrotom monumentalną skalę bez automatycznego zwiększania ich wytrzymałości.
6. Utrzymać grywalność i czytelność na desktopie oraz mobile.

## Zakres

### W zakresie

- spowolnienie zdobywania poziomów i dostrojenie rozkładu transformacji,
- przebudowa gęstości, rytmu i składu pięciu istniejących faz krucjaty,
- cykliczne fale szczytowe w `The Last Crusade`,
- zwiększenie udziału istniejących elit, jednostek dystansowych i zagrożeń AoE w późnych fazach,
- skrócenie zasięgów istniejących efektów ofensywnych Lewiatana,
- rozwinięcie zachowań bojowych istniejących ośmiu ról,
- czytelniejsze różnice prędkości ról i lekka eskalacja tempa w kolejnych fazach,
- dostrojenie Gabriela do trudniejszego finału i walki równolegle z hordą,
- powiększenie prezentacji, kolizji oraz miejsc ataku Wrót,
- osobne dostrojenie liczebności i składu hordy dla desktopu oraz mobile,
- deterministyczna i ręczna walidacja sześciu buildów.

### Poza zakresem

- nowe role przeciwników, nowe postacie i nowe rasterowe assety jednostek,
- nowe karty, ścieżki, hybrydy albo transformacje,
- zmiana progów `Awakens` i `Ascendant` wynoszących odpowiednio 4 i 10 punktów,
- zmiana liczby lub długości pięciu faz i około 15-minutowego czasu runu,
- aktywne zdolności, ręczne celowanie i przebudowa podstawowego sterowania,
- nowe areny, meta-progresja, backend, telemetria i publiczne demo,
- finalna produkcja grafiki, muzyki albo dźwięku.

Czytelne efekty wizualne potrzebne do zapowiadania rozwiniętych ataków istniejących ról pozostają w zakresie i nie są traktowane jako nowy art pass.

## Główny przepływ użytkownika

1. Gracz rozpoczyna run i uzyskuje pierwszy level-up w pierwszej minucie.
2. W pierwszych fazach uczy się rozpoznawać różne tempa ról, pociski i zapowiadane obszary zagrożenia.
3. Około 5:00 osiąga pierwsze `Awakens`, nadal wymagające aktywnego rozwijania buildu.
4. W środkowych fazach opuszcza pozycję przy Wrotach, aby zbierać Souls, eliminować ważne cele i unikać ataków dystansowych oraz obszarowych.
5. Około 11:00–12:00 osiąga `Ascendant` podczas wyraźnie nasilonego naporu.
6. W `The Last Crusade` odpiera stały gęsty strumień oraz cykliczne fale szczytowe, których nie można pokonać przez stanie w miejscu.
7. Bezpośrednio przed bossem domyka praktycznie pełny build.
8. Walczy z Gabrielem równolegle z pozostałą presją krucjaty i wygrywa albo przegrywa na skutek swoich decyzji, ruchu oraz jakości buildu.

## Wymagania funkcjonalne

### Progresja

- **FR-01:** Bazowa wartość Souls przyznawana przez przeciwników używa mnożnika `0,65` względem balansu po Milestone 14.
- **FR-02:** Większa liczebność późnych fal nie może ponownie przesunąć progresji przed docelowe okna czasowe.
- **FR-03:** Pierwszy level-up pozostaje osiągalny nie później niż po 60 sekundach typowego runu.
- **FR-04:** `Awakens` przypada około 5:00, a `Ascendant` około 11:00–12:00.
- **FR-05:** Reprezentatywny build nie może zostać praktycznie ukończony przed 13:00.
- **FR-06:** Wszystkie trzy czyste ścieżki i trzy hybrydy pozostają osiągalne oraz zdolne do zwycięstwa.

### Horda i fazy

- **FR-07:** Średnia liczba aktywnych przeciwników i łączna presja bojowa rosną w każdej kolejnej fazie.
- **FR-08:** Każda faza zachowuje czytelną falę otwierającą i stały strumień regularnych grup.
- **FR-09:** `The Last Crusade` dodaje cykliczne, rozpoznawalne fale szczytowe ponad stały napór.
- **FR-10:** Szczytowa liczba jednocześnie aktywnych przeciwników w ostatniej fazie wynosi około dwukrotności szczytu `The Inquisition` dla tego samego profilu urządzenia.
- **FR-11:** Późne fazy zwiększają udział istniejących elit, jednostek dystansowych i ról tworzących zagrożenia obszarowe.
- **FR-12:** Gęstsze fale respektują twarde limity obiektów i nie usuwają aktywnych jednostek tylko w celu zwolnienia miejsca.
- **FR-13:** Profil mobile zachowuje ten sam rytm faz i rodzaje zagrożeń przy mniejszej liczebności oraz groźniejszym składzie niż desktop.

### Walka i wymuszanie ruchu

- **FR-14:** Zasięgi ofensywnych efektów Lewiatana maleją o 25–35%, zależnie od umiejętności i tożsamości ścieżki.
- **FR-15:** Żaden poprawny build nie może automatycznie kontrolować wszystkich podejść podczas nieruchomego stania przy Wrotach.
- **FR-16:** Co najmniej trzy istniejące role wywierają czytelną presję dystansową lub obszarową na pozycję Lewiatana.
- **FR-17:** Rozwinięte ataki łączą bezpośrednie obrażenia z kontrolą pola, taką jak spowolnienie, tłumienie pomiotu albo czasowe odcięcie bezpiecznej pozycji.
- **FR-18:** Pociski, szarże i obszary zagrożenia są zapowiadane na tyle wcześnie, aby gracz mógł uniknąć ich ruchem.
- **FR-19:** Role zachowują własne, odczuwalnie różne prędkości, a kolejne fazy lekko zwiększają tempo naporu bez zacierania tych różnic.
- **FR-20:** Nieruchomy Lewiatan pozostawiony przy Wrotach przegrywa przed 9:00 mimo automatycznych ataków i poprawnego presetu buildu.

### Gabriel i finał

- **FR-21:** Gabriel pozostaje tym samym bossem i zachowuje dotychczasowe podstawowe zachowania oraz odporności.
- **FR-22:** Częstotliwość, obrażenia, przeżywalność lub współdziałanie ataków Gabriela z hordą zostają dostrojone tak, aby boss nie obniżał presji końcówki.
- **FR-23:** Ataki Gabriela nadal mają czytelne telegrafy i możliwe okno reakcji.
- **FR-24:** Pokonanie bossa pozostaje możliwe samym ruchem i automatycznym buildem dla każdej z sześciu ścieżek walidacyjnych.

### Wrota i prezentacja

- **FR-25:** Wrota mają około `300×300` jednostek świata, czyli dwukrotnie większą szerokość i wysokość niż obecnie.
- **FR-26:** Prezentacja, kolizja oraz rozmieszczenie napastników uwzględniają nowy obrys Wrót.
- **FR-27:** Powiększenie Wrót nie zwiększa automatycznie ich maksymalnego HP; wytrzymałość jest dostrajana niezależnie do docelowej trudności.
- **FR-28:** Większe Wrota nie blokują przejść, nie więżą jednostek i pozostawiają Lewiatanowi czytelną przestrzeń do przechwytywania napastników.

## Kryteria akceptacji

- **AC-01:** W deterministycznej macierzy sześciu buildów żaden run nie osiąga `Awakens` przed 4:00, a mediana przypada około 5:00.
- **AC-02:** `Ascendant` jest osiągany około 11:00–12:00, a praktycznie pełny build nie wcześniej niż po 13:00.
- **AC-03:** Pierwszy level-up w każdym reprezentatywnym scenariuszu następuje do 60 sekund.
- **AC-04:** Dla tego samego profilu urządzenia średnia presja rośnie pomiędzy kolejnymi fazami, a szczyt `The Last Crusade` osiąga około `1,8–2,2×` liczebności szczytu `The Inquisition`.
- **AC-05:** Końcówka zawiera co najmniej dwie fale szczytowe przed pojawieniem się Gabriela i pozostaje gęsta pomiędzy nimi.
- **AC-06:** Scenariusz bez ruchu, z Lewiatanem przy Wrotach i poprawnym presetem buildu, kończy się porażką przed 9:00.
- **AC-07:** Testy zasięgów potwierdzają redukcję każdego objętego efektu o 25–35% oraz brak pokrycia wszystkich głównych podejść z pozycji przy Wrotach.
- **AC-08:** Powiększone Wrota mają około `300×300` jednostek prezentacji i odpowiadający im kontrakt kolizji oraz legalne miejsca ataku wokół obrysu.
- **AC-09:** Wszystkie trzy czyste i trzy hybrydowe buildy mogą pokonać Gabriela w deterministycznych scenariuszach wymagających rzeczywistego otrzymywania oraz zadawania obrażeń.
- **AC-10:** Ręczny playtest obejmuje po jednym runie dla każdego z sześciu buildów; 3–4 z 6 runów kończą się zwycięstwem doświadczonego testera.
- **AC-11:** Porażki w ręcznym playteście wynikają z możliwych do wskazania błędów pozycyjnych, zignorowanych zagrożeń albo nieskutecznego priorytetu celów, a nie z nieczytelnych trafień.
- **AC-12:** Tester potwierdza, że od środkowej fazy musi regularnie zmieniać pozycję, a ostatnie 2–3 minuty stanowią wyraźne apogeum runu.
- **AC-13:** Reprezentatywna końcówka utrzymuje około 60 FPS na desktopie i minimum 30 FPS w emulowanym profilu mobile.
- **AC-14:** Pełna walidacja repozytorium przechodzi bez regresji sterowania, pauzy, wyboru kart, restartu i obu warunków porażki.

## Ograniczenia

- Projekt pozostaje aplikacją webową w TypeScript, Phaser 3 i Vite, używającą npm.
- Zachowane zostają pięć faz, osiem ról, 18 kart, progi transformacji 4/10 i około 15-minutowy run.
- Logika wpływająca na przebieg runu pozostaje seedowana i deterministycznie testowalna.
- Profile desktop i mobile mogą różnić się limitami oraz składem, lecz nie podstawowymi zasadami runu.
- Testy automatyczne nie wymagają prawdziwych sekretów ani niestabilnych usług zewnętrznych.

## Ryzyka

- Większa horda może częściowo zniwelować mnożnik Souls `0,65` i ponownie przyspieszyć progresję.
- Jednoczesne zwiększenie liczebności, zasięgu wrogów i efektów kontroli może stworzyć skoki trudności zamiast stopniowej eskalacji.
- Zbyt wiele nakładających się telegrafów może pogorszyć czytelność bardziej niż sama liczebność hordy.
- Niższe limity mobile mogą osłabić wrażenie apogeum, jeśli groźniejszy skład nie zrekompensuje liczebności.
- Dwukrotnie większy obrys Wrót może zaburzyć dojścia, kolizje i limit napastników.
- Skrócenie zasięgów może nierówno osłabić buildy i ujawnić dominującą ścieżkę.
- Równoczesna horda i Gabriel mogą stworzyć niesprawiedliwe kombinacje ataków bez wystarczającego okna reakcji.
- Sześć ręcznych runów daje użyteczną bramkę wewnętrzną, ale nie jest statystyczną estymacją trudności dla szerokiej grupy graczy.

## Ustalone fakty

- We wszystkich trzech dotychczasowych runach `Awakens` następowało przed 4:00.
- Około 10:00 tester miał praktycznie maksymalny build.
- Od około 10:00 można było stać przy Wrotach i wygrać bez dalszego aktywnego ruchu.
- Fale, presja dystansowa i presja obszarowa zostały ocenione jako zbyt małe.
- Odbierane tempo przeciwników było zbyt jednorodne, a ogólna trudność zbyt niska.
- Wrota zostały ocenione jako zbyt małe względem Lewiatana.
- Docelowa trudność ręcznej bramki to 3–4 zwycięstwa na 6 runów doświadczonego testera.

## Założenia i hipotezy do sprawdzenia

- Mnożnik Souls `0,65` wraz z nową gęstością fal pozwoli osiągnąć docelowe okna transformacji bez zmiany progów 4/10.
- Redukcja zasięgów o 25–35% zachowa odrębność buildów i jednocześnie usunie bezpieczną pozycję przy Wrotach.
- Rozwinięcie istniejących ról wystarczy do stworzenia różnorodnej presji bez powiększania rosteru.
- Fale szczytowe około dwukrotnie gęstsze od `The Inquisition` dadzą wrażenie apogeum bez utraty czytelności.
- Mniejsza, groźniejsza kompozycja mobile zachowa podobną trudność przy minimum 30 FPS.

## Otwarte pytania do etapu planowania

- TODO: zdefiniować techniczną miarę „praktycznie pełnego buildu” używaną w automatycznej macierzy progresji.
- TODO: ustalić dokładne składy, interwały, rozmiary fal szczytowych i limity aktywnych przeciwników dla desktopu oraz mobile.
- TODO: wskazać konkretne efekty ofensywne objęte redukcją 25–35% i docelową wartość dla każdego z nich.
- TODO: przypisać rozwinięte ataki dystansowe, obszarowe i kontrolne do istniejących ról oraz ustalić ich telegrafy.
- TODO: ustalić indywidualne prędkości ról i skalę lekkiego przyspieszenia kolejnych faz.
- TODO: wybrać parametry Gabriela wymagające dostrojenia bez dodawania nowej fazy bossa.
- TODO: zweryfikować, czy obecny limit napastników Wrót pozostaje właściwy po powiększeniu ich obrysu.

Pytania wymagają decyzji technicznych i wartości balansowych podczas `$codex-flow-plan-from-prd`; nie zmieniają ustalonego celu ani granic produktu.
