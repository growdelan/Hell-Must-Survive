# PRD 003 — Uczciwy rebalans P0 dla v0.4.0

## Status dokumentu

- Typ: przyrostowy PRD istniejącego MVP.
- Zakres produktu: jeden spójny pakiet P0 poprawiający uczciwość ofert, rytm faz, ekonomię Souls, kontrgrę, finał runu oraz możliwość wiarygodnej walidacji balansu.
- Poprzedzające dokumenty: [`000-initial-prd.md`](000-initial-prd.md), [`001-rebalans-presji-i-progresji.md`](001-rebalans-presji-i-progresji.md) oraz [`002-corruption-hell-claims-the-arena.md`](002-corruption-hell-claims-the-arena.md).
- Docelowe wydanie: `v0.4.0`.

## Pakiet źródłowy i zasady interpretacji

Podstawą tego PRD jest pakiet analityczny [`Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](../docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md). Podczas późniejszego tworzenia specyfikacji i milestone'ów należy czytać ten PRD razem z pakietem źródłowym. Pakiet dostarcza diagnozę, dowody z repozytorium, komplet tabel wartości P0, oczekiwane doświadczenie w kolejnych przedziałach runu, plan danych oraz mapę obszarów implementacji.

Obowiązuje następująca hierarchia:

- Ten PRD określa wiążący cel produktu, granice P0, reguły strukturalne i kryteria akceptacji.
- Wszystkie elementy oznaczone w pakiecie jako P0 należą do zakresu `v0.4.0` i mają zostać dostarczone jako jeden spójny przyrost.
- Szczegółowe liczby balansowe z pakietu są wartościami startowymi do pierwszego kompletnego buildu P0. Mogą być dostrajane na podstawie symulacji i playtestów, o ile nie narusza to reguł strukturalnych ani wiążących kryteriów efektu z tego PRD.
- P1, P2 i warunkowy dalszy tuning nie należą do tego PRD.
- Późniejsze milestone'y nie mogą użyć pakietu źródłowego do rozszerzenia zakresu poza P0 bez osobnej decyzji produktowej.

## Kontekst i problem

Obecny build ma kompletną piętnastominutową pętlę, trzy główne ścieżki, Corruption i finał z Gabrielem, lecz istotna część trudności wynika z ukrytej struktury systemów, a nie z czytelnego sprawdzianu umiejętności. Audyt wskazuje na nakładanie się kilku problemów:

- pierwsze oferty mogą zawierać karty bez natychmiastowego efektu, ponieważ zależności od rdzeni nie są egzekwowane;
- normalne runy używają tego samego seeda, więc pozorna losowość powtarza ten sam ukryty egzamin;
- około 6:00 jednocześnie rosną liczebność, częstotliwość i jakość fal, pojawiają się role wsparcia oraz kontrola pola, a pierwsze zdolności mogą uruchamiać się synchronicznie;
- wartość Souls może zostać utracona po osiągnięciu limitu obiektów, co pogłębia run, który już traci tempo;
- Exorcism potrafi zbyt mocno wyłączyć inwestycję Hellspawn, a nakładające się strefy pogarszają czytelność kontrgry;
- fala z 13:50 nakłada się na wejście Gabriela, przez co boss może sprawdzać niesprzątnięty cap zamiast ukończonego buildu;
- obecne ślady progresji i scenariusze bossa nie symulują ciągłego runu, więc zielone testy nie dowodzą grywalności pełnej pętli.

Skutkiem jest ściana około 6:00, w której porażka może wynikać z martwego wyboru, seeda, spiętrzenia ról i utraconej ekonomii. Gracz nie zawsze rozumie, co zrobił źle, ani nie ma okazji zbudować wyrazistego potwora przed przegraną.

## Odbiorcy

- Nowi gracze obeznani z gatunkiem survivors-like, którzy powinni poznać środkową część runu i uczyć się na czytelnych porażkach.
- Gracze doświadczeni po około dziesięciu runach, dla których aktywny ruch, priorytetyzacja celów i obrona Wrót mają pozostać wymagające.
- Gracze desktopowi i mobilni; profil mobile ma kompensować mniejszą precyzję sterowania i viewport, a nie być wyłącznie limitem wydajnościowym.
- Zespół projektowy i testujący, który potrzebuje odtwarzalnych runów, ciągłej symulacji oraz danych pozwalających stroić balans bez zgadywania.

## Cele

- Usunąć przegrane wynikające z martwych ofert, stałego produkcyjnego seeda i utraty Souls przy limicie obiektów.
- Zapewnić działający rdzeń buildu od pierwszego wyboru i pierwsze `Awakens` przed wejściem albo bezpośrednio przed pełną presją The Inquisition.
- Spłaszczyć skumulowany próg około 6:00 bez usuwania ruchu, priorytetów, obrony Wrót i groźnych ról przeciwników.
- Zachować tożsamość Gluttony, Abyss i Hellspawn oraz pomocniczą rolę Corruption.
- Uczynić kontrgrę na zdolności obszarowe czytelną i ograniczyć sytuacje, w których jeden obszar całkowicie zeruje inwestycję buildu.
- Oddzielić apogeum hordy od wejścia Gabriela, aby boss sprawdzał ukończonego potwora i pozycjonowanie.
- Wyjaśniać przyczynę porażki i umożliwiać zarówno nowy losowy run, jak i powtórzenie znanego seeda.
- Zbudować wiarygodną podstawę danych: rzeczywistą symulację ciągłego runu, telemetrię zdarzeń oraz porównywalne playtesty baseline `v0.3.1` i P0.

## Oczekiwany rezultat produktu

Pierwszy sensowny build powstaje przed The Inquisition, a większość nowych graczy regularnie przekracza 6:00. Porażka wygląda jak konsekwencja decyzji, pozycjonowania, priorytetu celów albo zaniedbania Wrót, nie jak skutek przegranego losowania lub ukrytej utraty zasobów. Ekspert nadal musi aktywnie poruszać się, odczytywać telegrafy i bronić Wrót aż do Gabriela.

Docelowy funnel dla nowych graczy obeznanych z gatunkiem w pierwszych pięciu runach wynosi co najmniej 95% przy 3:00, co najmniej 80% przy 6:00, 45–60% przy 9:00, 25–40% przy 12:00, 15–25% dotarcia do Gabriela oraz 5–15% zwycięstw. Dla doświadczonych graczy po około dziesięciu runach wynosi odpowiednio co najmniej 99%, co najmniej 95%, co najmniej 75%, 55–70%, 40–55% i 25–40%. Wyniki mobile mają pozostawać w granicy 10 punktów procentowych od desktopu dla porównywalnych segmentów.

## Poza zakresem

- Elementy P1: dostrajanie rang 2–3, szeroki tuning wag ról, specjalizacji Corruption lub HP Gabriela po zebraniu danych P0.
- Elementy P2: profile `Standard`/`Torment`, suwaki dostępności, challenge seedy oraz kosmetyczna lub horyzontalna meta-progresja.
- Globalne zwiększanie HP Lewiatana, masowe obniżanie obrażeń przeciwników albo ogólny nerf całej gry bez danych.
- Nowe role, nowe buildy, czwarta główna ścieżka lub alternatywny warunek zwycięstwa oparty na Corruption.
- Leczenie Wrót podczas transformacji albo między fazami.
- Zmiana bazowych progów `Awakens`/`Ascendant` z 4/10 punktów.
- Ręczne celowanie, nowe przyciski bojowe, meta-grind i inne mechanizmy maskujące problemy podstawowej pętli.
- Muzyka finalna, wrapper desktopowy, Steam i publiczne demo.
- Tworzenie specyfikacji technicznej, roadmapy lub milestone'ów w ramach tego kroku PRD.

## Główne przepływy użytkownika

### Nowy losowy run

1. Gracz uruchamia zwykły run, który otrzymuje nowy losowy seed.
2. Pierwsza oferta zawsze przedstawia trzy natychmiast działające rdzenie: `Devouring Maw`, `Grasp of the Abyss` i `Infernal Spines`, w losowej kolejności.
3. Kolejne oferty nie pokazują kart bez działającego wymaganego rdzenia. Do pierwszego `Awakens` prowadzą gracza przez legalną kontynuację obranej ścieżki, kartę działającą natychmiast i wildcard, bez naruszania gwarancji hybryd.
4. Pierwsze wybory pozwalają zbudować co najmniej dwa niezależne źródła obrażeń przed pełnym wejściem The Inquisition.
5. `Awakens` daje czytelny moment transformacji i krótkiego odzyskania przestrzeni, ale nie zadaje obrażeń ani nie leczy Wrót.
6. The Inquisition wchodzi przez fazę przejściową. Role wsparcia i strefy pozostają groźne, lecz ich liczba, pierwsze cooldowny i nakładanie są kontrolowane.
7. Późne fale eskalują do apogeum kończącego się przed 14:00, po czym Gabriel wchodzi bez nakładania ostatniego peaku z 13:50.
8. Wynik wyjaśnia główne źródła obrażeń i presji, pokazuje rozwój buildu oraz seed.

### Powtórzenie seeda

1. Na ekranie wyniku gracz wybiera `Powtórz ten seed` zamiast zwykłego `Nowy run`.
2. Powtórzony run odtwarza losowe decyzje systemów sterowanych seedem, dzięki czemu gracz może sprawdzić inną decyzję buildową w porównywalnych warunkach.
3. Jawne podanie seeda przez URL pozostaje narzędziem deweloperskim, a nie standardowym przepływem produkcyjnym.

### Przepełnienie Souls

1. Pokonani przeciwnicy nadal produkują pełną należną wartość Souls.
2. Gdy liczba orbów zbliża się do limitu, pobliskie orby są koalescowane.
3. Gdy limit został osiągnięty, nowa wartość jest scalana z legalną orbą lub reprezentowana przez skondensowany Soul zamiast usunięcia.
4. Bilans po runie pozwala potwierdzić, że żadna wartość nie zniknęła wskutek limitu obiektów.

## Wiążące wymagania funkcjonalne

### Seed, oferty i progresja

- **FR-01:** Każdy zwykły run otrzymuje losowy seed; seed jest widoczny w wyniku i może zostać użyty do powtórzenia runu.
- **FR-02:** Ten sam jawny seed odtwarza wszystkie objęte nim decyzje losowe. Mechanizm losujący ma bezpieczny fallback, gdy preferowane źródło losowości jest niedostępne.
- **FR-03:** Pierwsza oferta składa się dokładnie z `Devouring Maw`, `Grasp of the Abyss` i `Infernal Spines`, w losowej kolejności.
- **FR-04:** Karta zależna nie pojawia się w ofercie przed zdobyciem działającego rdzenia. Kompendium komunikuje wymaganie karty.
- **FR-05:** Do pierwszego `Awakens` oferta gwarantuje legalną kontynuację prowadzącej ścieżki, kartę działającą natychmiast i wildcard, jeśli odpowiednie legalne karty istnieją.
- **FR-06:** Obecna gwarancja odblokowanej hybrydy w trzech kolejnych level-upach zostaje zachowana i nie zastępuje gwarantowanej karty funkcjonalnej.
- **FR-07:** Pierwsze rangi i krzywa kosztów level-upu startują od wartości P0 z sekcji 7.2, 7.3 i 10 pakietu źródłowego. Tuning nie może przywrócić martwych wyborów ani przyspieszyć pełnego buildu przed docelowe okno.

### Souls i transformacje

- **FR-08:** Wartość Souls nigdy nie jest tracona wskutek osiągnięcia limitu orbów. System koalescencji zachowuje sumę wartości przy jednoczesnym respektowaniu budżetu obiektów.
- **FR-09:** Zasięg zbierania, magnet, szybkość magnesu oraz koszty level-upu startują od wartości P0 z pakietu źródłowego.
- **FR-10:** Pierwsze `Awakens` i `Ascendant` usuwają spowolnienie, częściowo leczą Lewiatana, zapewniają krótką ochronę i bezobrażeniowe odepchnięcie zgodnie z wartościami startowymi P0.
- **FR-11:** Transformacje nie leczą Wrót, nie zadają obrażeń i nie odpychają Gabriela.

### Dyrektor naporu i presja na Wrota

- **FR-12:** Profile desktop i mobile używają osobnych tabel P0 z sekcji 8 pakietu źródłowego, w tym przejścia 6:00–6:30, opóźnienia pierwszej regularnej grupy i fazowych limitów ról.
- **FR-13:** Osiągnięcie limitu roli powoduje zastąpienie jej odpowiednią jednostką bazową, a nie usunięcie całego spawnu. Liczebność grupy i ekonomia pozostają stabilne.
- **FR-14:** Limit jednoczesnych atakujących Wrota rośnie fazowo i ma osobne wartości desktop/mobile zgodne z tabelą P0.
- **FR-15:** Późne fale szczytowe używają harmonogramu P0. Peak z 13:50 zostaje usunięty, a ostatni peak odbywa się o 13:35.

### Zdolności, strefy i kontrgra

- **FR-16:** Pierwsze cooldowny zdolności ról są deterministycznie jitterowane w ramach seeda, a starty zdolności tej samej roli respektują minimalne odstępy z pakietu źródłowego.
- **FR-17:** Wartości startowe telegrafów, zasięgów, czasu działania, obrażeń, spowolnień i cooldownów Longbowmana, Priesta, Consecration oraz Exorcism odpowiadają tabelom P0.
- **FR-18:** Liczba jednoczesnych Consecration i Exorcism ma osobne limity fazowe desktop/mobile. Nowa strefa ponad limit odświeża lub zastępuje najstarszą strefę tego samego typu.
- **FR-19:** Exorcism nadal zatrzymuje lokalny wzrost i bonusy Corruption oraz blokuje nowe narodziny pomiotu, ale istniejące Hellspawny zachowują 70% prędkości ruchu i ataku, a ich czas życia nadal płynie.
- **FR-20:** Wybór specjalizacji Corruption pokazuje krótki podgląd jej ewolucji na progach 20/40/70. Progi, specjalizacje i rola Corruption nie zmieniają się.

### Gabriel, wynik i dane

- **FR-21:** Gabriel zachowuje początkowo 3000 HP i obecne obrażenia. Jego wejście dąży do aktywnej populacji nieprzekraczającej 60% limitu, a eskorta może zostać krótko odroczona, gdy populacja jest wyższa.
- **FR-22:** Purge drugiej fazy Gabriela otrzymuje telegraf 1,2 s przed wyczyszczeniem Corruption w dotychczasowym promieniu.
- **FR-23:** Ekran wyniku pokazuje seed, przyczynę końca, główne źródło obrażeń Lewiatana, głównego agresora Wrót, obrażenia według źródła buildu, maksymalną populację wrogów, czas przy capie, bilans Souls oraz momenty `Awakens` i `Ascendant`.
- **FR-24:** Ekran wyniku pokazuje jedną kontekstową wskazówkę wynikającą z danych runu oraz osobne akcje `Nowy run` i `Powtórz ten seed`.
- **FR-25:** Telemetria rejestruje co najmniej seed, oferty, wybory, czasy level-upów, źródła obrażeń, liczbę i role aktywnych wrogów, osiągnięcia limitów, bilans Souls, HP Wrót, strefy oraz przyczynę końca. P0 nie wymaga zewnętrznego backendu ani prawdziwych sekretów.
- **FR-26:** Walidacja zawiera continuous-run harness używający rzeczywistego dyrektora, spawnów, modelu obrażeń i śmierci bez sztucznych nagród co stały interwał.

## Kryteria akceptacji

- **AC-01:** Każdy z trzech rdzeni pierwszej oferty daje widoczny efekt bojowy w ciągu najwyżej 7 sekund.
- **AC-02:** Żadna zaoferowana karta nie ma zerowego efektu przy aktualnym stanie buildu, a legalna kontynuacja wybranej ścieżki jest gwarantowana zgodnie z FR-05.
- **AC-03:** Co najmniej 18 z 20 restartów zwykłego runu daje różne seedy, a powtórzenie jednego jawnego seeda odtwarza objęte seedem zdarzenia.
- **AC-04:** Mediana pierwszego level-upu mieści się w 0:35–0:50, a pierwszego `Awakens` w 4:30–5:20. Reprezentatywny run ma co najmniej dwa niezależne źródła obrażeń o 5:30, zaś pełny czysty build nie powstaje przed 13:00.
- **AC-05:** Między 5:55 a 6:05 pojawia się najwyżej 18 nowych jednostek desktop i 15 mobile; w pierwszych pięciu sekundach The Inquisition odpowiednio najwyżej 13 i 11.
- **AC-06:** Żadna granica fazy nie zwiększa liczby aktywnych wrogów o więcej niż 30% w ciągu pięciu sekund.
- **AC-07:** Dla każdego kontrolowanego runu zachodzi bilans: wyprodukowana wartość Souls równa się wartości zebranej i pozostającej na arenie. Utrata wskutek limitu wynosi zero.
- **AC-08:** Okno 5:45–6:30 odpowiada za mniej niż 20% wszystkich zgonów, a żadne trzydziestosekundowe okno za więcej niż 25%.
- **AC-09:** Mediana ciągłych walk z Gabrielem mieści się w 45–80 sekundach. Zmiana jego HP nie należy do P0 i wymaga osobnej decyzji opartej na warunku opisanym w pakiecie źródłowym.
- **AC-10:** Różnica dotarcia do Gabriela i win rate między trzema czystymi ścieżkami nie przekracza 15 punktów procentowych po uzyskaniu uzgodnionej minimalnej próbki.
- **AC-11:** Funnel przeżycia desktop spełnia docelowe przedziały z sekcji „Oczekiwany rezultat produktu”, a mobile pozostaje w granicy 10 punktów procentowych dla porównywalnych segmentów.
- **AC-12:** Symulacja obejmuje co najmniej 100 seedów dla każdego z trzech czystych buildów i trzech hybryd, używa ciągłej walki i nie wstrzykuje sztucznych nagród co stały interwał.
- **AC-13:** Porównanie ręczne obejmuje najpierw baseline `v0.3.1`, a następnie jeden niezmieniany pomiędzy runami build P0: co najmniej 30 pełnych runów desktop w segmentach początkującym, średniozaawansowanym i eksperckim oraz co najmniej 10 pełnych runów na fizycznym telefonie.
- **AC-14:** Ręczne mobile QA potwierdza czytelność telegrafów i nakładających się stref oraz wykonalność aktywnego ruchu przy docelowej presji.
- **AC-15:** Wynik runu pozwala odtworzyć seed, wskazuje główne przyczyny porażki i raportuje zerową utratę Souls wskutek limitu.
- **AC-16:** P0 przechodzi repozytoryjną walidację automatyczną, kontrolowany smoke test desktop/mobile i pełną bramkę danych bez prawdziwych sekretów ani niestabilnych usług zewnętrznych.

## Ograniczenia

- TypeScript, Phaser 3, Vite i npm pozostają obowiązującym stosem.
- P0 ma zostać zwalidowane jako jeden spójny build. Nie wolno mieszać pojedynczych zmian pomiędzy runami należącymi do tej samej próby porównawczej.
- Seedowana losowość musi być odtwarzalna i testowalna bez zależności od renderera.
- Limity obiektów i stref pozostają jawne oraz osobne dla profili desktop/mobile tam, gdzie określa to pakiet źródłowy.
- Testy i telemetria nie mogą wymagać backendu, prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Corruption pozostaje systemem pomocniczym, Exorcism pozostaje kontrą, a zwycięstwo nadal wymaga zabicia Gabriela.
- Trudność ma wynikać z ruchu, priorytetyzacji celów, odczytywania telegrafów, decyzji buildowych i obrony Wrót.
- Szczegółowa architektura, podział modułów i milestone'y zostaną ustalone dopiero w osobnym planowaniu na podstawie tego PRD i pakietu źródłowego.

## Ryzyka

- Jednoczesna zmiana ofert, ekonomii i dyrektora może przesunąć balans mocniej, niż przewiduje audyt, dlatego niezbędne są baseline i ciągła symulacja.
- Gwarancje ofert mogą zmniejszyć różnorodność, jeżeli wildcard i gwarancja hybrydy nie zachowają realnych alternatyw.
- Po usunięciu martwych kart Abyss może dominować dzięki naturalnemu skalowaniu wielocelowości, a Gluttony może stać się najbezpieczniejszą ścieżką.
- Łagodniejsze Exorcism może nadmiernie wzmocnić Hellspawn lub Corruption w końcówce.
- Koalescencja Souls może zachować ekonomię, ale stworzyć nowe problemy wydajnościowe, zbierania lub czytelności.
- Limity ról i stref mogą przypadkowo spłaszczyć późną eskalację albo powodować monotonne zastępstwa jednostek.
- Funnel i różnice między buildami wymagają odpowiedniej liczby graczy; minimalne runy ręczne mogą nie wystarczyć do mocnych wniosków statystycznych.
- Rozbudowany ekran wyniku i telemetria mogą rozszerzyć koszt P0, jeśli zakres danych nie zostanie ograniczony do decyzji balansowych z tego PRD.
- Fizyczne mobile QA może ujawnić problemy wejścia, wydajności lub czytelności niewidoczne w emulacji.

## Założenia

- Diagnoza kodu i modelu systemowego z pakietu źródłowego jest wystarczającą podstawą do zdefiniowania pierwszego buildu P0, ale nie zastępuje baseline ani playtestu wykonawczego.
- Reguły strukturalne i kryteria efektu są wiążące; wartości balansowe oznaczone jako startowe mogą być dostrojone wyłącznie na podstawie danych.
- P0 jest naprawą uczciwości i czytelności istniejącej pętli, a nie obniżeniem docelowej trudności do pasywnego power fantasy.
- Wszystkie trzy czyste ścieżki i hybrydy mają pozostać wykonalne, ale nie muszą mieć identycznego profilu trudności.
- Mobile wymaga osobnego profilu dostępności i czytelności, nie tylko mniejszego budżetu obiektów.
- `v0.3.1` jest baseline'em porównawczym dla danych P0.

## Otwarte pytania do etapu planowania

- Ustalić minimalną próbkę wymaganą do wiążącej oceny różnicy 15 punktów procentowych między ścieżkami oraz funnelu obu segmentów graczy.
- Ustalić sposób lokalnego zapisu lub eksportu telemetrii P0 bez wprowadzania backendu i sekretów.
- Zdefiniować katalog zdarzeń losowych objętych powtórzeniem seeda oraz jednoznaczne granice odtwarzalności runu przy różnych decyzjach gracza.
- Ustalić mapowanie ról limitowanych na jednostki bazowe oraz zachowanie schedulera przy wielu zdolnościach oczekujących na minimalny odstęp.
- Doprecyzować regułę wyboru orby do scalenia i progi koalescencji tak, aby zachować wartość, wydajność i czytelność.
- Ustalić algorytm wyznaczania głównej przyczyny porażki i zestaw kontekstowych wskazówek na ekranie wyniku.
- Określić techniczny model continuous-run harness, aby mierzył rzeczywistą walkę wystarczająco wiernie bez wymagania pełnego renderowania sceny.

## Następny krok

Opcjonalnie użyć `$codex-flow-plan-from-prd` na tym PRD oraz podlinkowanym pakiecie źródłowym, aby zaktualizować `spec.md`, utworzyć mierzalne milestone'y w `ROADMAP.md`, rozwiązać pytania planistyczne i przypisać każdemu milestone'owi odpowiednie kryteria P0. Ten PRD nie tworzy milestone'ów samodzielnie.
