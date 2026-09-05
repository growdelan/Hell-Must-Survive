# PRD 010 — Meta-progresja Lewiatana i fundament wielu Kręgów

## Streszczenie decyzji produktowej

Gra otrzymuje lokalną, trwałą meta-progresję, która daje powód do kolejnych runów bez zwiększania bazowej siły Lewiatana. Pierwszy run pozostaje identyczny z obecnym doświadczeniem. Po pierwszym formalnie zakończonym runie gracz odblokowuje Kuźnię Dziedzictwa, zdobywa trwałą walutę `Żar` i może odblokowywać alternatywne, wzajemnie wykluczające się warianty pierwszego Awakens. Po pierwszym zwycięstwie odblokowuje trzy łączone Pakty trudności oraz trwałe prawo wejścia do przyszłego Drugiego Kręgu.

Meta-progresja jest pozioma:

- nie daje stałych bonusów do HP, obrażeń, Souls, szybkości ani startowego poziomu;
- nie zmienia bazowego runu przy domyślnym Awakens i Potępieniu 0;
- dodaje wybory z jawnym kosztem, dobrowolne utrudnienia, wyzwania i lekkie nagrody kosmetyczne;
- zachowuje obecne formy Ascendant bez wariantów;
- przygotowuje zapis i konfigurację runu na wielu demonów, aren oraz Kręgów, ale nie dodaje jeszcze drugiego demona ani areny.

## Kontekst i problem

Obecna gra oferuje kompletny, około piętnastominutowy run Lewiatana: trzy ścieżki rozwoju, hybrydy, Corruption, Gate Draft, obronę Wrót i finałową walkę z Gabrielem. Po zwycięstwie gracz może rozpocząć kolejny run, lecz gra nie pamięta długoterminowego postępu i nie otwiera nowych sposobów konfigurowania następnej próby.

Najważniejsze problemy:

- po poznaniu trzech ścieżek brakuje trwawego celu pomiędzy runami;
- obecne Awakens jest widowiskowym progiem, ale mechanicznie stanowi głównie jednorazowe leczenie, ochronę i odepchnięcie;
- zwiększenie regrywalności przez stałe premie statystyk zepsułoby ustalony balans i sprawiłoby, że porażka wyglądałaby jak brak grindu, a nie rezultat decyzji;
- przyszły drugi demon i arena wymagają trwałego profilu oraz stabilnego modelu wyboru Kręgu, zanim zaczną powstawać jako osobna zawartość;
- gra nie może polegać na kontach, backendzie ani publicznej telemetrii.

PRD wprowadza małą, kompletną pętlę:

`run → rozliczenie Żaru → odblokowanie → konfiguracja Awakens/Paktów → kolejny odmienny run`.

## Odbiorcy

- Nowi gracze, dla których pierwszy run musi pozostać prosty i zgodny z obecnym balansem.
- Powracający gracze, którzy ukończyli albo prawie ukończyli podstawowy run i potrzebują nowych celów.
- Gracze eksperymentujący z Gluttony, Abyss, Hellspawn i buildami hybrydowymi.
- Gracze szukający dobrowolnego wzrostu trudności po pierwszym zwycięstwie.
- Przyszli użytkownicy kolejnych demonów i Kręgów, którzy nie powinni powtarzać globalnego grindu od zera.

## Hipoteza produktowa

Jeżeli po każdym zakończonym runie gracz otrzyma czytelny postęp, a odblokowania zmienią sposób wykorzystania pierwszego Awakens zamiast zwiększać bazowe statystyki, kolejny run będzie miał konkretny cel bez osłabienia znaczenia decyzji podejmowanych na arenie.

Po zwycięstwie łączone Pakty powinny podtrzymać regrywalność przez samodzielnie wybierane ryzyko. Ich nagrody mają potwierdzać mistrzostwo, nie kompensować trudności trwałą siłą.

## Cele

- Dać graczowi widoczny i znaczący postęp także po przegranym, formalnie zakończonym runie.
- Zapewnić pierwszy funkcjonalny wybór meta najpóźniej po 2–3 reprezentatywnych runach.
- Udostępnić sześć poziomych wariantów Awakens, po dwa dla każdej ścieżki.
- Zachować domyślne Awakens jako zawsze dostępny, poprawny i konkurencyjny wybór.
- Odblokować po pierwszym zwycięstwie trzy łączone Pakty o trzech rangach i wspólny poziom `Potępienia`.
- Uczynić wszystkie funkcjonalne odblokowania Lewiatana osiągalnymi w około 4–6 godzin świadomej gry bez farmienia krótkich porażek.
- Zachować bez zmian bazowy balans, RNG, seedy, karty, obecne Ascendant, Corruption i Gate Fortifications dla Potępienia 0.
- Zapewnić bezpieczny lokalny zapis, migrację wersji profilu, czytelny reset i odporność runu na błąd zapisu.
- Zapisać trwałe prawo do przyszłego Drugiego Kręgu po pierwszym zwycięstwie Lewiatanem.
- Przygotować semantykę profilu i konfiguracji runu dla wielu demonów, aren i Kręgów bez implementowania ich zawartości.

## Mierniki sukcesu

Mierniki są oceniane w kontrolowanych playtestach i lokalnych raportach, bez publicznej telemetrii:

- Co najmniej 80% testerów, którzy osiągają Awakens, może odblokować pierwszy wariant w ciągu 2–3 formalnie zakończonych runów.
- Co najmniej 80% testerów regularnie dochodzących co najmniej do 9:00 odblokowuje sześć wariantów Awakens nie później niż po 6 godzinach gry; doświadczeni gracze mogą zrobić to szybciej.
- Testerzy zdolni do zwycięstwa przy Potępieniu 0 mogą w tym samym przedziale 4–6 godzin odblokować rangę III wszystkich trzech Paktów przez kolejne zwycięstwa, bez dodatkowego grindu waluty.
- Co najmniej 70% testerów po pierwszym zakupie świadomie zmienia loadout Awakens i rozpoczyna następny run.
- Tester rozumie z ekranu rozliczenia, za co otrzymał Żar, bez dokumentacji zewnętrznej.
- Żaden wariant Awakens nie poprawia jednocześnie przeżywalności i tempa rozwoju względem wariantu domyślnego bez istotnego kosztu.
- W sparowanych runach i reprezentatywnej kohorcie seedów żaden wariant nie zwiększa współczynnika zwycięstw o więcej niż 15 punktów procentowych względem domyślnego Awakens ani nie przyspiesza mediany Ascendant o więcej niż 60 sekund.
- Wyższa ranga tego samego Paktu nie zwiększa współczynnika zwycięstw przy tej samej pozostałej konfiguracji.
- Krótkie celowe porażki trwające co najmniej 30 sekund dają mniej niż 20% efektywnego Żaru na minutę reprezentatywnego runu dochodzącego co najmniej do 9:00.
- Świeży profil, domyślne Awakens i Potępienie 0 zachowują na tych samych seedach identyczny przebieg gameplayu jak wersja bazowa, poza polami meta i nawigacją UI.

## Zasady projektowe

### Pozioma progresja

- Odblokowanie ma tworzyć nową decyzję, nie obowiązkową premię.
- Każdy wariant musi mieć jawny koszt alternatywny.
- Zakup nie wyposaża wariantu automatycznie.
- Odblokowane wybory można swobodnie zmieniać pomiędzy runami bez dalszych opłat.
- Żar nie jest zużywany podczas runu i nie kupuje ratunku po porażce.

### Nienaruszalny baseline

- Pierwszy run świeżego profilu rozpoczyna się dokładnie jak obecnie.
- Domyślne Awakens zachowuje obecne leczenie, ochronę, zdjęcie slow i odepchnięcie.
- Potępienie 0 nie zmienia żadnej wartości przeciwników, Wrót, Gabriela, Souls, faz ani nagród runowych.
- Meta-progresja nie dodaje niczego do losowej puli kart i nie przesuwa RNG ofert, fal ani Gate Draftu.
- Nowy profil i profil z wszystkimi odblokowaniami są równie silne, jeżeli korzystają z tego samego domyślnego loadoutu i Potępienia 0.

### Czytelna sprawczość

- Gracz zna efekt, koszt i warunek odblokowania przed wydaniem Żaru.
- Ekran przygotowania pokazuje wyłącznie elementy wpływające na następny run.
- Wynik zapisuje pełną konfigurację, aby `Powtórz seed` odtwarzało ten sam seed i wybory; identyczny przebieg jest gwarantowany tylko w tej samej rewizji zawartości i balansu.

### Brak pozornego multiplayerowego bezpieczeństwa

- Profil jest lokalnym zapisem gry single-player.
- Gra waliduje, ogranicza i naprawia dane, ale nie próbuje chronić ich kryptograficznie przed właścicielem urządzenia.
- Ręczna edycja lokalnego profilu nie jest problemem bezpieczeństwa ani podstawą do rozbudowy backendu.

## Terminologia

- **Żar** — globalna, trwała waluta meta zdobywana za formalnie zakończone runy i pierwszorazowe kamienie milowe.
- **Kuźnia Dziedzictwa** — ekran osiągnięć, odblokowań, zakupów za Żar i lekkich nagród kosmetycznych.
- **Loadout Awakens** — wybór domyślnego albo alternatywnego efektu dla Gluttony, Abyss i Hellspawn przed runem.
- **Pakt** — dobrowolny, rangowany modyfikator zwiększający trudność runu.
- **Potępienie** — suma aktywnych rang wszystkich Paktów dla danego runu.
- **Krąg** — wybieralny rozdział zawartości łączący arenę, reguły celu, zestaw przeciwników i finał.
- **Demon** — grywalna postać z własnym loadoutem, mistrzostwem i przyszłymi wariantami transformacji.
- **Formalne zakończenie** — zwycięstwo albo porażka wywołana regułami runu; odświeżenie, zamknięcie strony i ręczne przerwanie są `incomplete`.

## Zakres pierwszego wydania

### Fundament

- Lokalny, wersjonowany profil meta.
- Globalny Żar i idempotentne rozliczenie runu.
- Kuźnia Dziedzictwa oraz ekran przygotowania następnego runu.
- Loadout pierwszego Awakens dla trzech ścieżek.
- Sześć alternatywnych wariantów Awakens.
- Trzy Pakty po trzy rangi i poziom Potępienia 0–9.
- Pierwszorazowe kamienie milowe, rekordy i trzy lekkie warianty kolorystyczne.
- Trwały zapis ukończenia Pierwszego Kręgu i prawa wejścia do Drugiego Kręgu.
- Stabilne identyfikatory demona, Kręgu i areny w konfiguracji oraz wyniku runu.

### Zawartość startowa

- Demon: Lewiatan.
- Krąg: Wrota Piekła.
- Arena: obecna arena Wrót.
- Domyślny loadout: obecne Awakens we wszystkich trzech ścieżkach.
- Domyślne Pakty: wszystkie wyłączone.
- Ascendant: trzy obecne formy i ich obecne zdolności bez zmian.

## Poza zakresem

- Drugi demon, druga arena, nowi przeciwnicy, nowy boss i faktyczna zawartość Drugiego Kręgu.
- Swobodne łączenie dowolnego demona z dowolną areną.
- Alternatywne warianty Ascendant.
- Nowe karty zwykłego level-upu, hybrydy, Corruption i Gate Fortifications.
- Stałe premie do HP, obrażeń, szybkości, cooldownów, Souls, Corruption, startowego poziomu albo Wrót.
- Materiały eksploatacyjne, jednorazowe boostery, płatne rerolle, skrzynki i losowe zakupy.
- Waluta premium, sklep zewnętrzny i monetyzacja.
- Konto gracza, logowanie, backend, synchronizacja między urządzeniami i publiczna tablica wyników.
- Import i eksport profilu w pierwszej wersji.
- Publiczna telemetria zachowania graczy.
- Pełne nowe zestawy sprite'ów kosmetycznych; kosmetyka wykorzystuje istniejące warstwy, tinty, aury i ikony.
- Zmiana długości faz, liczby spawnów, tabeli dropów Souls albo telegraphów przez Pakty.
- Aktualizacja `spec.md` i `ROADMAP.md` na etapie PRD.

## Główne przepływy użytkownika

### Pierwsze uruchomienie i pierwszy run

1. Gracz otwiera grę bez istniejącego profilu meta.
2. Widzi obecną planszę startową i rozpoczyna run bez dodatkowego ekranu konfiguracji.
3. Gra używa Lewiatana, Wrót Piekła, domyślnego Awakens i Potępienia 0.
4. Żaden element meta nie zmienia kart, seedów, przeciwników ani balansu.
5. Po zwycięstwie albo porażce run zostaje rozliczony dokładnie raz.
6. Ekran wyniku pokazuje zdobyty Żar, jego rozbicie i nowe kamienie milowe.
7. Kuźnia Dziedzictwa zostaje odblokowana niezależnie od wyniku.

### Przegrany run

1. Lewiatan ginie albo Wrota zostają zniszczone.
2. Gra wybiera najwyższy nieodwracalnie osiągnięty checkpoint nagrody.
3. Przyznaje mniejszą ilość Żaru niż za zwycięstwo, ale zachowuje widoczny postęp.
4. Pierwszorazowe Awakens albo Ascendant może dodatkowo otworzyć zakup wariantu właściwej ścieżki.
5. Gracz może przejść do Kuźni, przygotować kolejny run albo powtórzyć tę samą konfigurację i seed.

### Przerwany run

1. Gracz odświeża stronę, zamyka kartę albo ręcznie przerywa aktywny run.
2. Próba zostaje oznaczona jako `incomplete`.
3. Nie otrzymuje Żaru, kamieni milowych ani odblokowań wynikających z tej próby.
4. Ponowne wejście nie może wypłacić wcześniejszego, nierozliczonego wyniku.

### Pierwsza wizyta w Kuźni

1. Gracz otwiera Kuźnię z wyniku albo planszy startowej.
2. Widzi saldo Żaru, trzy ścieżki Lewiatana, Pakty, wyzwania i kosmetykę.
3. Zablokowany wariant pokazuje wymagane osiągnięcie oraz koszt.
4. Dostępny zakup wymaga pojedynczego potwierdzenia i trwale pomniejsza saldo.
5. Zakup nie zmienia aktywnego loadoutu.
6. Gracz może przejść do przygotowania runu i osobno wybrać odblokowany wariant.

### Konfiguracja Awakens

1. Ekran przygotowania pokazuje trzy kolumny: Gluttony, Abyss i Hellspawn.
2. W każdej kolumnie gracz wybiera jeden z odblokowanych wariantów.
3. Interfejs jasno informuje, że mechaniczny efekt uruchomi tylko ścieżka, która jako pierwsza osiągnie 4 punkty.
4. Kolejne ścieżki mogą wizualnie osiągnąć Awakens, ale nie wywołują drugiego efektu meta.
5. Gracz może przywrócić cały domyślny loadout jedną akcją.
6. Wybrany loadout jest zapamiętywany dla Lewiatana, lecz można go zmienić bez kosztu przed każdym runem.

### Pierwsze zwycięstwo

1. Gracz pokonuje Gabriela przy Potępieniu 0 albo wyższym.
2. Otrzymuje premię Żaru i zapis pierwszego zwycięstwa Lewiatanem w Pierwszym Kręgu.
3. Odblokowuje system Paktów oraz rangę I wszystkich trzech Paktów.
4. Otrzymuje trwałe prawo wejścia do przyszłego Drugiego Kręgu.
5. Jeżeli zawartość Drugiego Kręgu nie jest zainstalowana, gra nie pokazuje pustej, wybieralnej karty.
6. Gdy przyszła aktualizacja doda Drugi Krąg, zapisane prawo automatycznie udostępni jego kanoniczną parę demona i areny.

### Run z Paktami

1. Gracz otwiera przygotowanie runu po pierwszym zwycięstwie.
2. Ustawia osobno rangę każdego odblokowanego Paktu albo pozostawia 0.
3. Interfejs pokazuje wynikowe Potępienie, dokładne utrudnienia i premię Żaru.
4. Konfiguracja zostaje zamrożona w chwili startu.
5. Paktów nie można wyłączyć ani zmienić w trakcie runu.
6. Zwycięstwo z odpowiednią rangą może odblokować następną rangę Paktu.

### Powtórzenie seeda

1. Na ekranie wyniku gracz wybiera `Powtórz seed`.
2. Gra odtwarza demon, Krąg, arenę, seed, loadout Awakens i rangi Paktów zakończonego runu oraz zachowuje informację o użytej rewizji.
3. Późniejsza zmiana wyposażenia w Kuźni nie zmienia konfiguracji zapisanej w wyniku.
4. Powtórzony, formalnie zakończony run może normalnie zdobyć Żar, ale nie powtarza pierwszorazowych bonusów.

### Reset profilu

1. Gracz wybiera reset w ustawieniach meta.
2. Gra pokazuje jednoznaczne ostrzeżenie, saldo Żaru i zakres usuwanych danych.
3. Reset wymaga osobnego potwierdzenia, którego nie da się wywołać skrótem używanym do zwykłego startu.
4. Usunięte zostają wyłącznie meta-progresja, rekordy, loadouty i odblokowania.
5. Ustawienia audio, sterowania i inne niezależne preferencje pozostają bez zmian.
6. Po resecie następny run zachowuje się jak pierwszy run świeżego profilu.

## Wymagania funkcjonalne

### 1. Profil lokalny

- Profil jest automatycznie tworzony przy pierwszej potrzebie zapisu meta.
- Profil ma jawną wersję schematu i może być migrowany do nowszego formatu bez kasowania poprawnych danych.
- Zapis obejmuje co najmniej:
  - saldo oraz łączną historię zdobytego i wydanego Żaru;
  - odblokowania globalne;
  - mistrzostwo, warianty i loadout osobno dla każdego demona;
  - ukończenia, najwyższe Potępienie i rekordy osobno dla każdego Kręgu;
  - statystyki kanonicznej pary demon–Krąg–arena;
  - rangi Paktów;
  - zdobyte kosmetyki i wyzwania;
  - ukończenie Pierwszego Kręgu oraz prawo do przyszłego Drugiego Kręgu;
  - identyfikatory rozliczonych runów potrzebne do ochrony przed podwójną wypłatą.
- Żar i odblokowane Pakty są globalne dla przyszłych demonów.
- Warianty Awakens, loadout, mistrzostwo i część rekordów są przypisane do konkretnego demona.
- Potępienie i rekord zwycięstwa są raportowane dla konkretnego Kręgu oraz użytej konfiguracji.
- Błąd odczytu, zapisu, brak miejsca albo niedostępna pamięć przeglądarki nie może blokować rozpoczęcia ani ukończenia runu.
- Przy błędzie zapisu gra pokazuje czytelne ostrzeżenie, że postępu meta nie udało się zachować.
- Niepoprawne wartości są odrzucane albo ograniczane do legalnych zakresów; poprawna część profilu powinna zostać zachowana, jeżeli można ją jednoznacznie odzyskać.
- Gra nie wysyła profilu ani jego fragmentów do sieci.

### 2. Idempotentne rozliczenie runu

- Każdy rozpoczęty run otrzymuje niepowtarzalny identyfikator rozliczenia.
- Zwycięstwo albo porażka może wypłacić nagrodę dokładnie raz.
- Wielokrotne zdarzenie końca, ponowne utworzenie ekranu wyniku, szybki restart, replay albo odświeżenie nie może powielić Żaru ani osiągnięć.
- Run `incomplete` nie może później zostać rozliczony jako zakończony bez rzeczywistego wyniku.
- Narzędzia deweloperskie, przyspieszenie czasu, kontrolowane presety i scenariusze smoke nie przyznają trwałego Żaru do normalnego profilu.
- Używanie tego samego seeda w zwykłej grze jest legalne i nie obniża nagrody.

### 3. Ekonomia Żaru

Żar jest przyznawany z najwyższego osiągniętego checkpointu, a nie sumowany za każdy checkpoint. Większa denominacja zachowuje całe jednostki, a jednocześnie pozwala uczciwie ograniczyć opłacalność bardzo szybkich porażek. Wartości startowe do walidacji:

| Wynik runu | Bazowy Żar |
| --- | ---: |
| Formalna porażka między 0:30 a 3:00 | 1 Żar za każde pełne 30 s, maksymalnie 5 |
| Osiągnięcie 3:00 | 30 |
| Osiągnięcie 6:00 | 60 |
| Osiągnięcie 9:00 | 100 |
| Osiągnięcie 12:00 | 150 |
| Wejście do finałowej walki z Gabrielem | 180 |
| Zwycięstwo | 280 |

Pierwszorazowe, niemnożone bonusy startowe:

| Kamień milowy | Żar |
| --- | ---: |
| Pierwszy formalnie zakończony run | 50 |
| Pierwsze Awakens danej ścieżki | 50 |
| Pierwszy Ascendant danej ścieżki | 80 |
| Pierwsze zwycięstwo w Pierwszym Kręgu | 100 |

Reguły ekonomii:

- Bonus Potępienia mnoży wyłącznie bazowy Żar checkpointu.
- Pierwszorazowe bonusy, zwroty i nagrody kosmetyczne nie są mnożone.
- Bazowy mnożnik startowy wynosi `+8%` za punkt Potępienia, maksymalnie `+72%` przy Potępieniu 9.
- Rangi `Unbroken Champion` wchodzą do nagrodowego Potępienia dopiero po wejściu do walki z Gabrielem; przed tym checkpointem nie zwiększają wypłaty.
- Ekran przygotowania pokazuje maksymalny mnożnik konfiguracji, a wynik — Potępienie faktycznie uwzględnione w wypłacie.
- Wynik po mnożniku jest zaokrąglany w dół.
- Formalna porażka przed 0:30 nie daje bazowego Żaru, ale pierwszy taki wynik nadal może przyznać jednorazowy bonus pierwszego zakończonego runu. Chroni to normalny onboarding bez tworzenia opłacalnej pętli natychmiastowych śmierci.
- Kille, zdobyte Souls, poziom, powierzchnia Corruption i czas spędzony po wejściu Gabriela nie generują dodatkowego Żaru.
- Żar nie ma limitu salda i nie wygasa.
- Zakup jest trwały; gra nie ma refundów pojedynczych zakupów. Pełny reset profilu pozostaje dostępny.
- Wartości muszą zostać zasymulowane i skorygowane przed odbiorem tak, aby spełnić cele 2–3 runów do pierwszego wariantu oraz nie więcej niż 6 godzin do sześciu wariantów dla reprezentatywnej kohorty.
- Zmiana wartości podczas planowania nie może naruszyć modelu: przegrana daje postęp, zwycięstwo daje wyraźną premię, krótkie porażki są nieopłacalne.

### 4. Kuźnia Dziedzictwa

- Kuźnia odblokowuje się po pierwszym formalnie zakończonym runie.
- Jest dostępna z planszy startowej i ekranu wyniku.
- Pokazuje saldo Żaru, postęp ścieżek, warianty, Pakty, wyzwania i kosmetykę bez mieszania ich z ofertą kart podczas runu.
- Wszystkie sześć wariantów jest widocznych od pierwszego otwarcia Kuźni i ma stan: `widoczny z warunkiem`, `dostępny do zakupu` albo `odblokowany`.
- Warianty nie są losowane; ich kolejność i warunki są deterministyczne.
- Zakup wymaga spełnienia warunku mistrzostwa oraz posiadania wystarczającego Żaru.
- Po zakupie gracz otrzymuje krótkie potwierdzenie, ale loadout nie zmienia się automatycznie.
- Kuźnia pokazuje postęp 4–6 godzin jako skończony katalog funkcjonalny, a nie nieskończone drzewko procentowych premii.

### 5. Reguła pierwszego Awakens

- Każda ścieżka osiąga stan wizualnego Awakens przy obecnym progu 4 punktów.
- Tylko pierwsza ścieżka, która osiągnie próg w danym runie, uruchamia mechaniczny efekt Awakens.
- Używany jest wariant zapisany dla tej ścieżki w konfiguracji runu.
- Drugie i trzecie Awakens mogą zmienić wygląd Lewiatana, ale nie uruchamiają leczenia, ochrony, przemieszczenia, spawnu ani czasowego bonusu.
- Remis albo kilka progów obsłużonych w jednej kolejce rozstrzyga istniejąca kolejność zdarzeń progresji; meta-progresja nie może dodać losowania.
- Każdy wariant usuwa chwilowe slow, aby transformacja nie pozostawiała gracza w nieczytelnym stanie po zamknięciu modalu.
- Wrota nigdy nie otrzymują leczenia ani ochrony z wariantu Awakens.
- Gabriel pozostaje odporny na wymuszone przemieszczenie.

### 6. Katalog wariantów Awakens

Wartości są startowym kontraktem produktu do kontrolowanej walidacji. Każda alternatywa zastępuje domyślne recovery; efekty nie kumulują się.

#### Wariant domyślny — Infernal Rebirth

- Zawsze dostępny we wszystkich trzech ścieżkach.
- Leczy 12% maksymalnego HP Lewiatana.
- Zapewnia 900 ms ochrony.
- Odpycha zwykłych i elitarnych przeciwników zgodnie z obecnym profilem.
- Usuwa slow.
- Nie wymaga Żaru ani osiągnięcia.

#### Gluttony

**Second Heart — wariant I**

- Warunek zakupu: pierwsze Gluttony Awakens.
- Koszt startowy: 180 Żaru.
- Leczy 24% maksymalnego HP.
- Zapewnia jedynie 250 ms ochrony prezentacyjnej.
- Nie odpycha przeciwników i nie daje bonusu ofensywnego.
- To wybór ratunkowy kosztem kontroli przestrzeni i bezpiecznego okna działania.

**Feeding Frenzy — wariant II**

- Warunek zakupu: pierwszy Gluttony Ascendant.
- Koszt startowy: 500 Żaru.
- Leczy 5% maksymalnego HP i daje 450 ms ochrony.
- Przez maksymalnie 8 sekund dwa następne udane użycia Devour otrzymują skrócenie cooldownu o 40%.
- Efekt ma twardy limit dwóch Devour, nie przechodzi między runami i nie zwiększa bezpośrednio wartości Souls.
- Nie odpycha przeciwników.
- To krótkie okno agresji kosztem leczenia, ochrony i kontroli przestrzeni.

#### Abyss

**Void Shelter — wariant I**

- Warunek zakupu: pierwsze Abyss Awakens.
- Koszt startowy: 180 Żaru.
- Nie leczy i nie przemieszcza przeciwników.
- Zapewnia 1800 ms ochrony Lewiatana.
- Nie skraca cooldownów ani nie zwiększa zasięgu macek.
- To czysta obrona czasowa kosztem odzyskania HP oraz kontroli hordy.

**Event Horizon — wariant II**

- Warunek zakupu: pierwszy Abyss Ascendant.
- Koszt startowy: 500 Żaru.
- Leczy 5% maksymalnego HP i zapewnia 600 ms ochrony.
- Zamiast odpychać, przyciąga zwykłych przeciwników o 90 px, a elity o 25 px w promieniu 240 px.
- Gabriel nie jest przyciągany.
- Efekt nie zadaje obrażeń i nie uruchamia dodatkowych trafień macek.
- To przygotowanie skupionej grupy kosztem bezpieczeństwa i mocnego recovery.

#### Hellspawn

**Brood Bloom — wariant I**

- Warunek zakupu: pierwsze Hellspawn Awakens.
- Koszt startowy: 180 Żaru.
- Leczy 5% maksymalnego HP i zapewnia 500 ms ochrony.
- Próbuje utworzyć do trzech larw wokół Lewiatana.
- Respektuje istniejący limit puli, tłumienie narodzin i zasady recyklingu; brak miejsca nie jest kompensowany innym bonusem.
- Jednostki pochodzące z tego efektu nie mogą rekurencyjnie generować kolejnej darmowej fali z samego źródła transformacji.
- Nie odpycha przeciwników.
- To inwestycja w przyszły rój kosztem natychmiastowego bezpieczeństwa.

**Molting Brood — wariant II**

- Warunek zakupu: pierwszy Hellspawn Ascendant.
- Koszt startowy: 500 Żaru.
- Nie tworzy nowych jednostek, nie leczy i zapewnia 500 ms ochrony Lewiatana.
- Odświeża pozostały czas życia maksymalnie czterech najstarszych, aktywnych jednostek pomiotu do ich zwykłego limitu.
- Te jednostki przez 8 sekund otrzymują ograniczone `+25%` tempa ruchu i ataku.
- Nie obejmuje pomiotu Corruption, nie podnosi limitu puli i nie kumuluje czasu ani mnożnika.
- Gdy gracz nie przygotował roju, wariant celowo daje bardzo małą wartość.
- To nagroda za przygotowanie pola kosztem uniwersalnego recovery.

### 7. Ochrona balansu wariantów

- Żaden wariant nie zmienia na stałe statystyk Lewiatana ani posiadanych kart.
- Czasowe efekty mają twardy czas, limit proców albo limit liczby obiektów.
- Wariant nie może zwiększać jednocześnie efektywnego HP i tempa zdobywania Souls bez wyraźnej redukcji innej części domyślnego recovery.
- Warianty nie mogą bezpośrednio przyznawać Souls, punktów ścieżek, Corruption ani rang kart.
- Efekt kończy się przy wyniku, restarcie i replayu; nie może przenosić timerów do następnego runu.
- Zakupiony wariant może zostać osłabiony albo wzmocniony w przyszłej korekcie balansu bez ponownego zakupu, ale jego rola i koszt alternatywny pozostają zgodne z PRD.
- Odbiór wymaga sparowanych prób domyślnego i alternatywnego Awakens na tych samych seedach oraz co najmniej jednego buildu czystego i hybrydowego dla każdej ścieżki.

### 8. Pakty i Potępienie

Pakty odblokowują się wyłącznie po pierwszym zwycięstwie. Wszystkie są domyślnie wyłączone. Potępienie jest sumą aktywnych rang i wynosi od 0 do 9.

#### Broken Bastion

Zmniejsza maksymalne i początkowe HP Wrót:

- ranga I: `-10%`;
- ranga II: `-20%`;
- ranga III: `-30%`.

Nie zmienia współczynników procentowego leczenia, Soul Ward ani zasad Gate Draftu; ich wartości absolutne korzystają z obniżonego maksimum i dlatego również są niższe.

#### Blood Price

Zwiększa obrażenia zadawane Lewiatanowi przez przeciwników i Gabriela:

- ranga I: `+10%`;
- ranga II: `+20%`;
- ranga III: `+30%`.

Nie zwiększa obrażeń Wrót, friendly fire ani obrażeń zadawanych samemu sobie przez ewentualne przyszłe mechaniki.

#### Unbroken Champion

Wzmacnia wyłącznie finałowego bossa:

- ranga I: `+15%` maksymalnego HP i `+8%` obrażeń Gabriela;
- ranga II: `+30%` maksymalnego HP i `+16%` obrażeń Gabriela;
- ranga III: `+45%` maksymalnego HP i `+24%` obrażeń Gabriela.

Nie zmienia czasu pojawienia się Gabriela, telegraphów, liczby ataków ani jego odporności.

Jeżeli `Blood Price` i `Unbroken Champion` są aktywne jednocześnie, ich premie do obrażeń Gabriela łączą się addytywnie względem wartości bazowej. Przy obu rangach III końcowa premia wynosi `+54%`, a nie wynik mnożenia dwóch modyfikatorów.

Reguły Paktów:

- Pierwsze zwycięstwo odblokowuje rangę I wszystkich trzech Paktów bez kosztu Żaru.
- Ranga II danego Paktu odblokowuje się po zwycięstwie z jego rangą I aktywną.
- Ranga III odblokowuje się po zwycięstwie z jego rangą II aktywną.
- Jeden run może spełnić warunek kilku Paktów jednocześnie.
- Wyższe rangi zastępują niższe; wartości jednego Paktu nie sumują się między rangami.
- Gracz może łączyć dowolne odblokowane rangi trzech Paktów.
- Pakt nie wpływa na liczbę spawnów, długość faz, drop Souls, tempo level-upu, Corruption, telegraphy, pulę obiektów ani RNG.
- Bonus Żaru wynika z końcowego Potępienia, nie z liczby klikniętych Paktów.
- Rekord najwyższego zwycięskiego Potępienia jest zapisywany osobno dla Kręgu i demona.

### 9. Wyzwania, mistrzostwo i kosmetyka

Pierwsza wersja używa jawnych, skończonych wyzwań:

- pierwsze Awakens każdej ścieżki — otwiera zakup wariantu I;
- pierwszy Ascendant każdej ścieżki — otwiera zakup wariantu II;
- pierwsze zwycięstwo z Ascendant danej ścieżki — odblokowuje jej wariant kolorystyczny aury;
- zwycięstwo z rangą I albo II danego Paktu — otwiera następną rangę;
- zwycięstwa przy Potępieniu 3, 6 i 9 — odblokowują znaczniki mistrzostwa profilu wykorzystujące istniejące ikony.

Kosmetyka startowa:

- Gluttony — szkarłatny wariant aury;
- Abyss — głęboki fiolet wariantu aury;
- Hellspawn — żarzący pomarańcz wariantu aury.

Kosmetyka:

- nie zmienia rozmiaru hitboxa, czytelności zagrożeń ani intensywności wymaganej do zauważenia ataków;
- nie wymaga nowych pełnych sprite sheetów;
- jest wybierana osobno od wariantu Awakens;
- nie wpływa na seed, wynik, Żar ani konfigurację replayu poza prezentacją.

### 10. Nawigacja i przygotowanie runu

- Przed pierwszym zakończonym runem `START` zachowuje obecne bezpośrednie działanie.
- Po odblokowaniu Kuźni plansza udostępnia co najmniej `GRAJ`, `KUŹNIA` i istniejące pozostałe panele.
- `GRAJ` otwiera przygotowanie runu, gdy istnieje jakikolwiek odblokowany wybór meta; gracz może zaakceptować domyślną konfigurację jednym działaniem.
- Przygotowanie pokazuje:
  - kanoniczną parę Lewiatan + Wrota Piekła;
  - trzy wybrane warianty Awakens;
  - trzy Pakty i ich rangi;
  - wynikowe Potępienie oraz mnożnik Żaru;
  - akcję przywrócenia domyślnych ustawień;
  - jednoznaczne rozpoczęcie runu.
- Pierwsza wersja nie pokazuje sztucznego wyboru demona ani Kręgu, gdy dostępna jest tylko jedna para.
- Ekran wyboru Kręgów pojawia się dopiero, gdy co najmniej dwie kanoniczne pary są zainstalowane i odblokowane albo możliwe do odblokowania w aktualnej wersji zawartości.
- Wszystkie ekrany meta obsługują mysz, dotyk, klawiaturę i gamepad oraz pozostają czytelne na desktopie, mobile landscape i mobile portrait.
- Mobile portrait może obsługiwać menu meta; blokada dotyczy rozpoczęcia aktywnego runu zgodnie z obecną zasadą landscape.

### 11. Wynik i replay

- Ekran wyniku pokazuje bazowy Żar, bonus Potępienia, pierwszorazowe bonusy oraz końcową sumę.
- Nowe odblokowania są prezentowane po rozliczeniu i nie zasłaniają przyczyny zwycięstwa albo porażki.
- Wynik zachowuje co najmniej:
  - identyfikator i seed runu;
  - demona, Krąg i arenę;
  - loadout Awakens;
  - aktywne rangi Paktów oraz Potępienie;
  - rewizję balansu i zawartości potrzebną do interpretacji wyniku;
  - rozliczenie Żaru i informację, czy zostało już zapisane.
- `Powtórz seed` korzysta z konfiguracji wyniku, nie z aktualnie wybranego loadoutu. Gwarancja identycznego przebiegu obowiązuje tylko w tej samej rewizji gry.
- Jeżeli przyszła wersja nie potrafi wiernie odtworzyć starej rewizji, gra informuje o użyciu aktualnego balansu zamiast pozornie gwarantować identyczny replay.

### 12. Fundament wielu Kręgów

- Profil i wynik nie mogą zakładać, że jedynym demonem jest Lewiatan ani że jedyną areną są Wrota.
- Stabilne identyfikatory oddzielają:
  - demona i jego loadout;
  - Krąg i jego reguły celu;
  - arenę i jej układ;
  - kanoniczną parę udostępnioną graczowi.
- Globalny Żar oraz globalnie odblokowane Pakty przechodzą na przyszłe demony.
- Nowy demon ma własne mistrzostwo, warianty transformacji, loadout i rekordy.
- Każdy Krąg jawnie określa wspierane Pakty oraz ich wartości; odblokowanie Paktu nie gwarantuje automatycznie jego użycia w nieprzetestowanej przyszłej arenie.
- Pierwsze zwycięstwo Lewiatanem zapisuje trwałe prawo do Drugiego Kręgu.
- Prawo działa automatycznie dopiero, gdy aktualna wersja gry zawiera zarejestrowany Drugi Krąg.
- PRD nie wymaga budowy ogólnego edytora aren, wspólnego systemu wszystkich celów ani pustych placeholderów przyszłej zawartości.

## Przypadki brzegowe

- **Brak pamięci lokalnej:** run działa, lecz gra ostrzega, że Żar i odblokowania nie zostaną zapisane.
- **Uszkodzony profil:** gra zachowuje możliwą do odzyskania część, odrzuca nielegalne dane i nie blokuje menu ani runu.
- **Starszy profil:** migracja zachowuje saldo, odblokowania i rekordy; nieznane wpisy nie mogą aktywować nieistniejącej zawartości.
- **Wielokrotny wynik:** ten sam identyfikator runu nie wypłaca nagrody ponownie.
- **Zakup przy szybkim podwójnym wejściu:** saldo zmniejsza się i odblokowanie zapisuje dokładnie raz.
- **Utrata zapisu podczas zakupu:** profil nie może pozostać w stanie z odjętym Żarem i zablokowanym wariantem albo odwrotnie.
- **Awakens kilku ścieżek:** tylko pierwsza mechanicznie rozstrzygnięta ścieżka uruchamia wybrany wariant.
- **Brak miejsca w puli pomiotu:** Brood Bloom tworzy tyle legalnych jednostek, ile mieści pula, bez omijania limitów.
- **Brak aktywnego pomiotu:** Molting Brood może nie dać efektu poza krótką ochroną; jest to jawny koszt wyboru.
- **Pakt po aktualizacji:** nieobsługiwana albo usunięta ranga zostaje bezpiecznie obniżona do najwyższej legalnej wartości przed startem i wymaga potwierdzenia konfiguracji.
- **Replay po zakupie:** powtórka używa starego loadoutu zapisanego w wyniku.
- **Reset:** nie usuwa ustawień audio ani innych danych niezależnych od meta-progresji.
- **Zwycięstwo sprzed wdrożenia PRD:** jest uznawane tylko wtedy, gdy istnieje wiarygodny trwały sygnał w aktualnych danych; w przeciwnym razie prawo Drugiego Kręgu może zostać zapisane dopiero po zwycięstwie w wersji z profilem meta.

## Kryteria akceptacji

1. Pierwszy run świeżego profilu rozpoczyna się bez dodatkowej konfiguracji i zachowuje obecny balans.
2. Domyślny loadout i Potępienie 0 nie zmieniają RNG, ofert, fal, obrażeń, Souls, Corruption, Gate Draftu ani Ascendant względem wersji bazowej.
3. Formalne zwycięstwo albo porażka przyznaje Żar dokładnie raz i pokazuje zrozumiałe rozbicie nagrody.
4. Odświeżenie, zamknięcie albo ręczne przerwanie runu nie przyznaje Żaru.
5. Powtórne wyświetlenie wyniku, szybki restart i ten sam identyfikator runu nie mogą zduplikować wypłaty.
6. Pierwszy formalnie zakończony run odblokowuje Kuźnię niezależnie od wyniku.
7. Przegrany reprezentatywny run daje widoczny postęp, a zwycięstwo wyraźnie większą nagrodę.
8. Żar nie może kupić stałego bonusu statystyk, materiału eksploatacyjnego ani pomocy w aktywnym runie.
9. Każda ścieżka oferuje domyślne Awakens i dwa odblokowywane sidegrade'y z czytelnym kosztem alternatywnym.
10. Tylko pierwsze Awakens w runie uruchamia mechaniczny wariant; późniejsze przemiany pozostają wizualne.
11. Zakup wariantu nie wyposaża go automatycznie, a odblokowane warianty można zmieniać bez opłat przed runem.
12. Sześć wariantów jest osiągalnych w symulowanym i ręcznym profilu nie później niż po 6 godzinach dla reprezentatywnej kohorty, a pierwszy wariant po 2–3 runach, bez opłacalnego farmienia krótkich porażek.
13. Obecne trzy Ascendant i ich zdolności pozostają niezmienione.
14. Pierwsze zwycięstwo odblokowuje rangę I trzech Paktów oraz prawo przyszłego Drugiego Kręgu.
15. Pakty są dobrowolne, domyślnie wyłączone, łączą się w Potępienie 0–9 i nie zmieniają spawnów, Souls, faz, telegraphów ani RNG.
16. Kolejna ranga Paktu wymaga zwycięstwa z poprzednią rangą tego Paktu.
17. Bonus Żaru z Potępienia mnoży wyłącznie bazowy checkpoint i nigdy pierwszorazowe bonusy.
18. Profil przechowuje globalny Żar i Pakty, ale osobne loadouty oraz mistrzostwo demonów.
19. Błąd lub brak lokalnego zapisu nie blokuje runu i jest jasno komunikowany.
20. Reset usuwa wyłącznie meta-progresję po jednoznacznym potwierdzeniu.
21. `Powtórz seed` zachowuje demon, Krąg, arenę, warianty Awakens, Pakty i rewizję zakończonego runu.
22. Interfejs Kuźni, konfiguracji i wyniku działa myszą, dotykiem, klawiaturą i gamepadem na wspieranych układach desktop/mobile.
23. Gra nie pokazuje pustego wyboru Kręgów, dopóki druga zawartość nie istnieje.
24. Profil zapisany po pierwszym zwycięstwie automatycznie udostępnia Drugi Krąg, gdy przyszła wersja faktycznie go zawiera.
25. Pełna walidacja repozytorium i celowane smoke testy obejmują świeży profil, migrację, błędy zapisu, wszystkie warianty, wszystkie rangi Paktów, wynik, restart, replay i reset.

## Ograniczenia

- Obowiązuje obecny stos TypeScript, Phaser 3, Vite i npm.
- Pierwsza wersja działa całkowicie lokalnie i offline po załadowaniu gry.
- Nie wolno wprowadzić backendu ani nowej zależności runtime wyłącznie na potrzeby profilu.
- UI musi zachować obsługę desktopu, mobile landscape, menu w mobile portrait, safe area, klawiatury, dotyku i gamepada.
- Meta UI i kosmetyka nie mogą naruszyć celów wydajnościowych 60 FPS na desktopie i minimum 30 FPS w profilu mobile.
- Nowe efekty wykorzystują istniejące pule i limity; nie mogą tworzyć nieograniczonych obiektów.
- Wszystkie etykiety objaśniające system są polskie; nazwy własne zdolności mogą zachować angielski styl obecnych kart.
- Zapis nie może zawierać sekretów ani danych osobowych.

## Ryzyka i sposoby ograniczenia

### Jeden wariant staje się obowiązkowy

Ryzyko: gracz zawsze wybiera tę samą alternatywę, ponieważ jednocześnie poprawia przeżywalność i tempo progresji.

Ograniczenie: jawne budżety efektów, sparowane seedy, próg alarmowy 15 punktów procentowych win-rate, kontrola czasu Ascendant i możliwość korekty wartości przed odbiorem.

### Hybrydy otrzymują kilka recovery

Ryzyko: osobny wariant dla każdej ścieżki mógłby nieświadomie wzmacniać buildy szerokie trzema aktywacjami.

Ograniczenie: mechanicznie działa wyłącznie pierwsze Awakens w runie; pozostałe są wizualne.

### Meta staje się grindem

Ryzyko: podwójna bramka osiągnięcie + Żar może wymagać zbyt wielu powtórzeń.

Ograniczenie: mały katalog sześciu funkcjonalnych zakupów, suma startowych kosztów 2040 Żaru, pierwszy wariant w 2–3 runach i formalna symulacja górnego celu 6 godzin dla reprezentatywnej kohorty. Wyższa denominacja Żaru nie zmienia względnego tempa progresji.

### Opłaca się szybko przegrywać

Ryzyko: stała wypłata za każdą porażkę może nagradzać natychmiastową śmierć.

Ograniczenie: niekumulatywne checkpointy, proporcjonalna wypłata co pełne 30 sekund przed 3:00, brak bazowej nagrody przed 0:30, brak nagrody za incomplete i miernik efektywności krótkiej porażki poniżej 20% normalnego runu.

### Podwójna wypłata

Ryzyko: wynik, restart i reload mogą rozliczyć ten sam run kilka razy.

Ograniczenie: unikalny identyfikator, atomowe rozliczenie i trwały rejestr już rozliczonych wyników.

### Pakty psują wydajność albo tempo builda

Ryzyko: zwiększenie spawnów, skrócenie faz lub redukcja Souls zmienia koszt renderowania, RNG i dostęp do Ascendant.

Ograniczenie: trzy Pakty dotykają wyłącznie HP Wrót, obrażeń Lewiatana i parametrów Gabriela; brak zmian spawnów, Souls i czasu.

### Utrata lokalnego profilu

Ryzyko: czyszczenie danych przeglądarki, tryb prywatny albo quota usuwa postęp.

Ograniczenie: jasna informacja o lokalnym charakterze zapisu, bezpieczne błędy, migracje i reset. Synchronizacja oraz eksport pozostają świadomie poza pierwszym wydaniem.

### Fundament wielu Kręgów przeradza się w abstrakcyjny framework

Ryzyko: próba przewidzenia wszystkich przyszłych aren opóźnia działającą meta-progresję.

Ograniczenie: stabilne identyfikatory i rozdzielenie danych bez ogólnego edytora, placeholderów i implementacji nieistniejących reguł aren.

### Wcześniejsze zwycięstwa są niewykrywalne

Ryzyko: gracze, którzy wygrali przed powstaniem trwałego profilu, nie otrzymają automatycznego prawa Drugiego Kręgu.

Ograniczenie: podczas planowania sprawdzić istniejące trwałe dane. Jeżeli brak wiarygodnego sygnału, jasno zakomunikować, że automatyczne prawo obejmuje zwycięstwa zapisane od wdrożenia meta-progresji.

### Za dużo UI po pierwszym runie

Ryzyko: Kuźnia, loadout, Pakty i wyzwania mogą przytłoczyć nowego gracza.

Ograniczenie: stopniowe ujawnianie — Kuźnia po zakończeniu runu, warianty po osiągnięciach, Pakty dopiero po zwycięstwie, wybór Kręgów dopiero przy faktycznej drugiej zawartości.

## Ustalone decyzje z użytkownikiem

- Pierwszy run i obecny balans pozostają całkowicie niezmienione.
- Wszystkie warianty meta i Pakty są dobrowolne od kolejnych runów.
- Przegrane formalnie zakończone runy przyznają Żar, a zwycięstwo daje wyraźną premię.
- Trwałe bonusy do HP, obrażeń i Souls są wykluczone.
- Warianty Awakens wybiera się przed runem, po jednym dla każdej ścieżki, poza losową pulą kart.
- Obecne formy Ascendant pozostają bez wariantów w pierwszym wydaniu.
- Pakty odblokowują się po pierwszym zwycięstwie, są wyłącznie utrudnieniem i można je łączyć.
- Pierwsze zwycięstwo zapisuje prawo do przyszłego Drugiego Kręgu.
- Profil działa lokalnie bez kont, backendu i synchronizacji.
- Pierwsza wersja ma ręczny reset bez eksportu i importu.
- Wszystkie funkcjonalne odblokowania mają być osiągalne w około 4–6 godzin.
- Domyślne Awakens pozostaje zawsze dostępne.
- Żar służy wyłącznie trwałym odblokowaniom, bez jednorazowych zakupów i opłat za wyposażenie.
- Warianty wymagają osiągnięcia ścieżki i niewielkiej opłaty Żaru.
- Pierwsza wersja zawiera lekkie kosmetyczne nagrody bez pełnych nowych zestawów animacji.
- Kuźnia odblokowuje się po pierwszym zakończonym runie; Pakty i prawo Drugiego Kręgu po zwycięstwie.
- Run przerwany lub odświeżony nie przyznaje Żaru.
- Żar i Pakty są wspólne dla przyszłych demonów, a ich warianty, mistrzostwo i rekordy pozostają osobne.

## Założenia do zweryfikowania podczas planowania

- Aktualny build może nie przechowywać wiarygodnego sygnału zwycięstw sprzed wdrożenia profilu meta.
- Startowe wartości Żaru, kosztów i wariantów wymagają symulacji na obecnym balansie oraz sparowanych smoke testów.
- Lokalny mechanizm zapisu może zapewnić atomową aktualizację profilu i czytelne zachowanie przy błędzie quota bez nowej zależności.
- Obecna nawigacja plansza startowa–run–wynik może zostać rozszerzona o Kuźnię i przygotowanie bez regresji restartu oraz replayu.
- Trzy wybrane Pakty są wystarczająco niezależne, aby ich rangi dawały monotoniczny wzrost trudności również w połączeniu.
- Lekkie warianty aury zachowają czytelność istniejących animacji i telegraphów.
- Planowanie określi minimalny zestaw lokalnych danych diagnostycznych potrzebnych do oceny mierników bez tworzenia produkcyjnej telemetrii.

## Otwarte pytania

- Brak otwartych decyzji produktowych blokujących planowanie.
- Konkretna nazwa waluty, Kuźni, Paktów i wariantów może zostać dopracowana redakcyjnie bez zmiany ich zachowania.
- Dokładne wartości startowe mogą zostać skorygowane podczas planowania i walidacji, jeżeli zachowane zostaną role, koszty alternatywne, czas 4–6 godzin i nienaruszalny baseline.
