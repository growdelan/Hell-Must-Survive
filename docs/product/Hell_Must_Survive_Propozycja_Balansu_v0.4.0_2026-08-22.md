# Hell Must Survive

**Audyt całej pętli rozgrywki i gotowa propozycja rebalansu**

**Typ dokumentu:** Systems Design / Balance Proposal  
**Wersja dokumentu:** 1.0  
**Rekomendowany patch:** v0.4.0  
**Data:** 22 sierpnia 2026

> **Główna diagnoza**
>
> Ściana około 6:00 nie jest jednym przeszacowanym parametrem. Powstaje z nałożenia martwych kart, stałego seeda, skoku liczby i jakości przeciwników, zsynchronizowanych zdolności obszarowych oraz utraty Souls przy limicie obiektów.

> **Cel rebalansu**
>
> Gra ma pozostać trudna i wymagać ruchu, priorytetyzacji celów oraz obrony Wrót, ale pierwszy sensowny build ma powstawać przed The Inquisition, a porażka ma wyglądać jak konsekwencja decyzji gracza - nie przegranego losowania.

> **Decyzja rekomendowana**
>
> Najpierw wdrożyć pakiet P0: zależności kart, zmienny seed, bezstratne Souls, łagodniejsze wejście 6:00, limity ról kontrolnych i rozszczepienie cooldownów. Nie zaczynać od globalnego zwiększania HP Lewiatana ani masowego obniżania obrażeń.

*Podstawa analizy: paczka Hell-Must-Survive-ChatGPT-Pro-review-2026-08-22, dokumentacja produktu, PRD oraz implementacja TypeScript/Phaser 3.*

## Jak czytać ten dokument

W dokumencie rozdzielono obserwacje potwierdzone w kodzie od wniosków systemowych i hipotez wymagających playtestu. Wszystkie rekomendowane liczby są gotowym punktem startowym do jednego spójnego patcha, a nie luźną listą pomysłów.

| **Oznaczenie**    | **Znaczenie**                                                                                        |
|-------------------|------------------------------------------------------------------------------------------------------|
| **FAKT Z KODU**   | Zachowanie lub wartość bezpośrednio potwierdzona w przekazanym repozytorium.                         |
| **SILNY WNIOSEK** | Konsekwencja kilku potwierdzonych systemów; bardzo prawdopodobna, ale wymaga danych z pełnych runów. |
| **HIPOTEZA**      | Parametr startowy do A/B testu lub ręcznego playtestu.                                               |
| **DECYZJA**       | Rekomendowany kierunek projektowy chroniący rdzeń gry.                                               |

### Spis treści

1. [Decyzja wykonawcza](#1-decyzja-wykonawcza)
2. [Rdzeń gry, którego rebalans nie może naruszyć](#2-rdzeń-gry-którego-rebalans-nie-może-naruszyć)
3. [Metoda analizy i ograniczenia](#3-metoda-analizy-i-ograniczenia)
4. [Aktualny model trudności](#4-aktualny-model-trudności)
5. [Dlaczego run załamuje się około 6:00](#5-dlaczego-run-załamuje-się-około-600)
6. [Audyt kart, ofert i progresji](#6-audyt-kart-ofert-i-progresji)
7. [Gotowy pakiet zmian P0 - patch v0.4.0](#7-gotowy-pakiet-zmian-p0---patch-v040)
8. [Nowy profil faz i dyrektor naporu](#8-nowy-profil-faz-i-dyrektor-naporu)
9. [Zdolności wrogów i kontrola pola](#9-zdolności-wrogów-i-kontrola-pola)
10. [Ekonomia Souls, transformacje i krzywa mocy](#10-ekonomia-souls-transformacje-i-krzywa-mocy)
11. [Trzy ścieżki oraz Corruption](#11-trzy-ścieżki-oraz-corruption)
12. [Finał runu i Gabriel](#12-finał-runu-i-gabriel)
13. [Satysfakcja, czytelność porażki i powrót do gry](#13-satysfakcja-czytelność-porażki-i-powrót-do-gry)
14. [Telemetria, playtest i kryteria akceptacji](#14-telemetria-playtest-i-kryteria-akceptacji)
15. [Kolejność wdrożenia i mapa plików](#15-kolejność-wdrożenia-i-mapa-plików)
16. [Załączniki: macierz zmian i źródła](#16-załączniki)

## 1. Decyzja wykonawcza

**REKOMENDACJA**

Obecna trudność jest w dużej części pozorna: gra sprawdza, czy gracz dostał i rozpoznał aktywny rdzeń buildu, zanim o 6:00 narzuci mu jednocześnie większą hordę, leczenie wrogów, przyspieszenie ich ataków, strefy spowalniające i tłumienie dwóch systemów gracza. To nie jest jeszcze uczciwy test mastery.

| **33**<br>**nowe jednostki**<br>około 5:55-6:03 w seedzie 1 | **55,4%**<br>**ofert z przewagą kart uśpionych**<br>przy pierwszym wyborze bez zależności | **+66%**<br>**skok obciążenia bojowego**<br>eHP/s przy wejściu fazy 6:00 | **1**<br>**produkcyjny seed**<br>ten sam układ ofert i fal |
|---|---|---|---|

### Co należy zrobić

1. Zablokować karty zależne, dopóki gracz nie posiada ich rdzenia, i zagwarantować trzy działające rdzenie w pierwszej ofercie.

2. Losować seed każdego normalnego runu; stały seed pozostawić jako jawne narzędzie deweloperskie i zapis w ekranie wyniku.

3. Spłaszczyć próg 6:00: mniejsza fala otwierająca, 3,5 s przerwy do pierwszej grupy, 30-sekundowy etap przejściowy oraz limity Priestów i Exorcistów.

4. Rozsunąć pierwsze cooldowny zdolności i ograniczyć liczbę aktywnych stref tego samego typu.

5. Przestać usuwać wartość Souls po osiągnięciu limitu obiektów; scalać orby zamiast kasować progresję.

6. Nadać pierwszemu Awakens krótką funkcję odzyskania kontroli: częściowe leczenie, zdjęcie spowolnień, bardzo krótka ochrona i bezobrażeniowe odepchnięcie.

7. Nie ruszać jeszcze globalnie HP/obrażeń wszystkich wrogów ani bazowych mnożników obrażeń. Najpierw usunąć błędy strukturalne i zebrać dane z pełnych runów.

> **Oczekiwany efekt po P0**
>
> Początkujący nadal może przegrać przed Gabrielem, ale powinien regularnie przechodzić 6:00, rozumieć przyczynę porażki i zdążyć doświadczyć co najmniej jednego wyraźnego buildu. Doświadczony gracz nadal będzie karany za stanie w strefach, brak priorytetu na wsparcie i zaniedbanie Wrót.

## 2. Rdzeń gry, którego rebalans nie może naruszyć

**DECYZJA:** Rebalans ma poprawić uczciwość i czytelność, a nie zmienić Hell Must Survive w pasywny power fantasy.

- Lewiatan porusza się, atakuje automatycznie i broni jednocześnie siebie oraz Wrót Piekła.

- Gracz buduje potwora przez trzy wyraziste ścieżki: Gluttony, Abyss i Hellspawn; wybory mają zmieniać zachowanie i sylwetkę.

- Corruption jest systemem wsparcia i przejmowania areny, nie czwartą ścieżką ani alternatywnym warunkiem zwycięstwa.

- Run ma trwać około 15 minut i kończy się zwycięstwem wyłącznie po zabiciu Gabriela.

- Trudność powinna wynikać z ruchu, priorytetyzacji celów, odczytywania telegrafów, decyzji buildowych i obrony Wrót.

*Potwierdzenie w paczce:* `docs/product/hell-must-survive-mvp.md:42, 153-175, 230-246, 398-404; START_TUTAJ.md:50-56`

### Granice projektu dla patcha P0

| **Pozostaje**                                      | **Nie wprowadzamy w P0**                               |
|----------------------------------------------------|--------------------------------------------------------|
| 5 faz, Gabriel około 14:00, zwycięstwo przez bossa | Meta-progresji maskującej problem stałymi bonusami     |
| Presja na Wrota i osobne role przeciwników         | Automatycznego leczenia Wrót między fazami             |
| Ruch-only oraz automatyczne ataki                  | Ręcznego celowania lub dodatkowych przycisków bojowych |
| Progi Awakens/Ascendant 4/10                       | Czwartej głównej ścieżki z Corruption                  |
| Ostatnie 2-3 minuty jako apogeum                   | Ogólnego nerfa wszystkich obrażeń i HP bez danych      |

### Wnioski z gatunku - użyte jako wzorce, nie kopia

Dobre gry survivors-like pozwalają wcześnie uruchomić działające źródła obrażeń, a następnie budują trudność przez eskalację, synergie i nowe problemy. Vampire Survivors w oficjalnym opisie startowym sugeruje szybkie zebranie kilku ofensywnych broni, Brotato rozdziela presję krótkimi falami i oferuje regulację parametrów trudności, a 20 Minutes Till Dawn opiera satysfakcję na dynamicznych, przełamujących run kombinacjach. Hell Must Survive powinno zachować ciągły 15-minutowy napór, ale skorzystać z tej samej zasady: najpierw dać graczowi działającą maszynę, potem ją sprawdzać.

## 3. Metoda analizy i ograniczenia

- Przejrzano dokumentację produktu, PRD balansu i Corruption, STATUS, kod dyrektora fal, definicje wrogów, oferty kart, efekty trzech ścieżek, Souls, zdolności, zachowanie Wrót, scenariusze bossa i testy progresji.

- Odtworzono deterministyczny harmonogram produkcyjnego seeda 1, w tym sekwencję pierwszych ofert i zdarzenia wokół 6:00.

- Policzono średnie tempo spawnów, przybliżone obciążenie efektywnym HP, rozkład użyteczności pierwszej oferty oraz krzywą kosztów level-upów.

- Porównano strukturę trudności z utrwalonymi wzorcami gatunku na podstawie oficjalnych opisów wybranych gier.

> **Ważne ograniczenie**
>
> Ten dokument jest audytem źródeł i modelu systemowego. Nie udaje pełnego playtestu wykonawczego ani fizycznego QA mobile. Paczka raportuje 275 testów, lecz obecne ślady progresji wstrzykują nagrodę co 10 s bez symulowania walki, a scenariusze bossa startują z maksymalnymi buildami o 13:59,5. Te testy potwierdzają kontrakty, nie dowodzą grywalności ciągłego runu.

*Potwierdzenie w paczce:* `STATUS.md:10-20; src/playtest/ProgressionTrace.ts:148-179; src/playtest/PlaytestScenarios.ts:50-99`

## 4. Aktualny model trudności

### 4.1. Krzywa naporu - desktop

| **Czas**        | **Faza**             | **Grupa** | **Interwał** | **Otwarcie** | **Mnożnik szybkości** |
|-----------------|----------------------|-----------|--------------|--------------|-----------------------|
| **0:00-3:00**   | The First Crusade    | 3-4       | 2,00-2,40 s  | 6            | 1,00                  |
| **3:00-6:00**   | The Consecrated Host | 4-5       | 1,75-2,05 s  | 10           | 1,03                  |
| **6:00-9:00**   | The Inquisition      | 5-6       | 1,45-1,75 s  | 14           | 1,06                  |
| **9:00-12:00**  | The Holy War Machine | 6-8       | 1,15-1,40 s  | 20           | 1,09                  |
| **12:00-14:00** | The Last Crusade     | 8-10      | 0,90-1,10 s  | 28           | 1,12                  |

![Wykres słupkowy pokazujący wzrost obecnego tempa z 1,59 do 9,00 jednostek na sekundę oraz łagodniejszą proponowaną krzywą do 6,81.](Hell_Must_Survive_Propozycja_Balansu_v0.4.0_assets/rys-1-tempo-naporu-desktop.png)

*Rys. 1. Obecne i proponowane średnie tempo napływu grup na desktopie.*

*Potwierdzenie w paczce:* `src/crusade/CrusadeDirector.ts:45-125`

### 4.2. Dlaczego same mnożniki obrażeń nie opisują trudności

Lewiatan ma 420 HP, Wrota 650 HP, a przychodzące obrażenia są skalowane odpowiednio przez 0,16 i 0,22. Na papierze wartości wydają się łagodne. W praktyce o trudności decyduje liczba niezależnych źródeł trafień, kontrola ruchu, leczenie przeciwników, pancerz elit, presja dystansowa oraz równoległy obowiązek obrony Wrót.

| **Element**               | **Obecna wartość**                          | **Skutek systemowy**                                                                                         |
|---------------------------|---------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| **Bazowy atak Lewiatana** | 30 obrażeń / 560 ms / zasięg 200            | Około 53,6 surowego DPS na pojedynczy cel; bez działającego źródła obszarowego szybko przegrywa z gęstością. |
| **Templar**               | 180 HP, mnożnik obrażeń 0,65                | Około 277 efektywnego HP; pochłania wiele bazowych trafień.                                                  |
| **Priest**                | leczenie 28 + szybkość 1,18 + cooldown 0,78 | Wzmacnia całą lokalną grupę i wydłuża czas czyszczenia.                                                      |
| **Exorcist**              | strefa 220 / 4 s / slow 0,70                | Ogranicza ruch, Corruption i pomiot w tym samym momencie.                                                    |
| **Atakujący Wrota**       | limit 8 od początku                         | Wrota mogą przyjmować równoległy burst bez fazowego rampowania.                                              |

*Potwierdzenie w paczce:* `src/playtest/BalanceProfile.ts:9-15; src/combat/EnemyDefinitions.ts:21-138; src/scenes/RunScene.ts:1270-1313, 1728-1740`

### 4.3. Profil mobile nie jest wyraźnie łatwiejszy

**SILNY WNIOSEK:** Mobile zmniejsza liczbę obiektów, ale zwiększa udział droższych ról. W The Inquisition szacowane obciążenie efektywnym HP wynosi około 196 eHP/s na mobile wobec 205 eHP/s na desktopie. Różnica jest zbyt mała, by zrównoważyć mniej precyzyjne sterowanie dotykowe i mniejszy viewport.

Profil mobile powinien być traktowany jako osobny wariant dostępności i czytelności, a nie wyłącznie profil wydajnościowy.

## 5. Dlaczego run załamuje się około 6:00

### 5.1. Skumulowany próg, nie pojedynczy przeciwnik

O 6:00 faza The Inquisition zmienia równocześnie sześć osi: rozmiar grup, częstotliwość grup, falę otwierającą, szybkość, skład ról oraz kontrolę pola. Priest i Exorcist są wprowadzani jednocześnie, chociaż dokument produktu zakłada, że każda faza ma jakościowo wprowadzać nowy problem - nie pakiet kilku nowych problemów naraz.

| **Moment**   | **Zdarzenie w produkcyjnym seedzie 1**                        |
|--------------|---------------------------------------------------------------|
| **5:55,733** | Regularna grupa: 4 jednostki                                  |
| **5:57,565** | Regularna grupa: 4 jednostki                                  |
| **5:59,569** | Regularna grupa: 4 jednostki                                  |
| **6:00,000** | Fala otwierająca: 14 jednostek, m.in. 4 Priestów i 1 Exorcist |
| **6:01,512** | Regularna grupa: 5 jednostek, w tym 2 Exorcistów i 2 Priestów |
| **6:03,248** | Regularna grupa: 5 jednostek, w tym 2 Exorcistów              |

![Porównanie 33 nowych jednostek w około 5,4 sekundy z celem maksymalnie 13 jednostek w pierwszych 5 sekundach fazy.](Hell_Must_Survive_Propozycja_Balansu_v0.4.0_assets/rys-2-burst-fazy-6-00.png)

*Rys. 2. Obecny burst przy 6:00 wobec celu dla patcha P0.*

### 5.2. Skok obciążenia

| **+45%**<br>**tempo napływu**<br>3-6 min -> 6-9 min | **+14%**<br>**średnie eHP jednostki**<br>przez cięższy skład | **+66%**<br>**eHP na sekundę**<br>zanim policzymy leczenie i strefy |
|---|---|---|

**SILNY WNIOSEK:** Jeżeli gracz nie zbudował przed 6:00 co najmniej dwóch niezależnych źródeł obrażeń lub jednego silnego systemu obszarowego, nie ma czasu na odrobienie zaległości. Horda rośnie szybciej, niż bazowy atak może ją redukować.

### 5.3. Spirala bez możliwości odbicia

| **Krok** | **Co dzieje się obecnie**                                    | **Dlaczego gracz nie wraca do runu**                                                                   |
|----------|--------------------------------------------------------------|--------------------------------------------------------------------------------------------------------|
| **1**    | Słaba lub uśpiona karta nie zwiększa realnego DPS.           | Następna fala przychodzi według tego samego agresywnego harmonogramu.                                  |
| **2**    | Wróg dobija do limitu aktywnych jednostek.                   | Nowe zaplanowane spawny są pomijane; tempo może wyglądać losowo, ale zagrożenie pozostaje skumulowane. |
| **3**    | Na ziemi dobija limit Souls.                                 | Nowa orb jest pomijana, więc gracz traci dokładnie progresję potrzebną do odzyskania mocy.             |
| **4**    | Priest leczy, Exorcist ogranicza teren i wyłącza systemy.    | Czas zabicia kolejnych celów rośnie, a gracz traci miejsce na manewr.                                  |
| **5**    | Wrota nie regenerują się, a bazowy Lewiatan nie ma sustainu. | Błędy z pierwszych minut kumulują się aż do ściany.                                                    |

*Potwierdzenie w paczce:* `src/scenes/RunScene.ts:1940-2025, 2121-2162; src/playtest/PerformanceProfile.ts; src/combat/LateEnemyBehaviors.ts:3, 120-179`

## 6. Audyt kart, ofert i progresji

### 6.1. Osiem kart może nie zrobić nic po pierwszym wyborze

| **Ścieżka**   | **Karty zależne**                                                   | **Wymagany rdzeń**                                 |
|---------------|---------------------------------------------------------------------|----------------------------------------------------|
| **Gluttony**  | Feast of Flesh, Bottomless Stomach, Ruptured Belly                  | Devouring Maw                                      |
| **Abyss**     | Many-Armed Horror, Drag Them Below, Abyssal Reach, Eyes of the Deep | Grasp of the Abyss                                 |
| **Hellspawn** | Living Carcass                                                      | Brood Within lub Broodmother / inne źródło pomiotu |

Definicje kart nie zawierają zależności bazowych. Generator oferty filtruje rangi i wymagania punktowe hybryd, ale nie sprawdza, czy efekt ma aktywne źródło. W rezultacie karta może dodać punkt ścieżki i opis, lecz nie zmienić walki.

*Potwierdzenie w paczce:* `src/progression/Upgrades.ts:40-227, 267-335; src/progression/Abyss.ts; src/progression/Gluttony.ts; src/progression/Hellspawn.ts`

![Rozkład prawdopodobieństwa pokazuje 12,3 procent ofert bez żadnej natychmiast działającej karty i 43,1 procent ofert z tylko jedną działającą kartą.](Hell_Must_Survive_Propozycja_Balansu_v0.4.0_assets/rys-3-uzytecznosc-pierwszej-oferty.png)

*Rys. 3. Użyteczność losowej pierwszej oferty przy 7 kartach aktywnych i 8 uśpionych.*

> **Konsekwencja**
>
> 55,4% pierwszych ofert ma przewagę kart uśpionych, 12,3% nie ma żadnej karty działającej natychmiast, a tylko 7,7% składa się z trzech kart od razu wpływających na walkę. W grze, która eskaluje co kilka sekund, jest to zbyt duża kara za niewiedzę lub RNG.

### 6.2. Stały seed zamienia RNG w ukrytą pułapkę

Normalny produkcyjny run zawsze używa fallback seeda 1. Ten sam seed steruje ofertami i harmonogramem fal. Gracz nie otrzymuje różnorodności, lecz wciąż powtarza ten sam egzamin, którego prawidłowej odpowiedzi gra mu nie komunikuje.

| **Level-up** | **Pierwsza sekwencja ofert w seedzie 1**                  |
|--------------|-----------------------------------------------------------|
| **1**        | Grasp of the Abyss / Drag Them Below / Bottomless Stomach |
| **2**        | Many-Armed Horror / Abyssal Reach / Ruptured Belly        |
| **3**        | Second Mouth / Bottomless Stomach / Abyssal Reach         |
| **4**        | Brood Within / Eyes of the Deep / Feast of Flesh          |
| **5**        | Living Carcass / Brood Within / Drag Them Below           |
| **6**        | Feast of Flesh / Devouring Maw / Parasitic Birth          |

**FAKT Z KODU:** Jeżeli gracz w pierwszej ofercie wybierze Drag Them Below albo Bottomless Stomach, druga oferta składa się z trzech kart zależnych od nieposiadanego rdzenia. Devouring Maw pojawia się dopiero w szóstej ofercie.

*Potwierdzenie w paczce:* `src/progression/SeededRandom.ts:30-36; src/scenes/RunScene.ts:481-499; START_TUTAJ.md:47-49`

### 6.3. Niewdrożona obietnica produktu

GDD mówi, że po pierwszym wyborze co najmniej jedna karta w kolejnej ofercie powinna pasować do rozwijanej ścieżki. Implementacja pilnuje terminu pokazania odblokowanej hybrydy, lecz nie gwarantuje kontynuacji obranej ścieżki ani natychmiastowej funkcjonalności karty.

*Potwierdzenie w paczce:* `docs/product/hell-must-survive-mvp.md:213-230; src/run/RunSession.ts; src/progression/Upgrades.ts:267-335`

## 7. Gotowy pakiet zmian P0 - patch v0.4.0

> **Zasada patcha**
>
> P0 ma usunąć przegrane wynikające z ukrytej struktury systemu. Trudność pozostaje w sterowaniu, telegrafach, priorytetach i obronie Wrót. Każda zmiana poniżej powinna wejść razem, ponieważ elementy wzajemnie się stabilizują.

### 7.1. Oferta kart i seed

| **Obszar**               | **Obecnie**             | **Propozycja P0**                                                                                  | **Test akceptacyjny**                                                                          |
|--------------------------|-------------------------|----------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| **Seed normalnego runu** | Zawsze 1                | Losuj przez crypto.getRandomValues; fallback z czasu. Seed pokazuj w wyniku. URL seed tylko w DEV. | 20 restartów daje co najmniej 18 różnych seedów; ten sam jawny seed odtwarza run.              |
| **Pierwsza oferta**      | Dowolne 3 legalne karty | Dokładnie: Devouring Maw, Grasp of the Abyss i Infernal Spines. Kolejność losowa.                  | Każda karta zmienia walkę w ciągu maks. 7 s.                                                   |
| **Zależności**           | Brak dla kart bazowych  | Ukryj kartę zależną do czasu posiadania rdzenia; wymaganie pokaż w kompendium.                     | Żadna wybrana karta nie może mieć zerowego efektu bojowego.                                    |
| **Kontynuacja ścieżki**  | Brak gwarancji          | Do pierwszego Awakens: 1 slot z prowadzącej ścieżki, 1 karta działająca natychmiast, 1 wildcard.   | Po pierwszym wyborze następna oferta zawsze zawiera legalną kartę tej ścieżki, jeśli istnieje. |
| **Hybrydy**              | Termin do 3 ofert       | Zachowaj obecną gwarancję; hybryda nie zastępuje slotu funkcjonalnego.                             | Odblokowana hybryda nadal pojawia się w 3 kolejnych level-upach.                               |

### 7.2. Minimalne wzmocnienie pierwszych rang

Po naprawieniu oferty pierwsza karta powinna być wyraźnie odczuwalna, ale nie dominować późnego buildu. Rangi 2-3 pozostają bez zmian w pierwszym patchu.

| **Karta**              | **Obecnie ranga 1**  | **P0 ranga 1**       | **Intencja**                                                   |
|------------------------|----------------------|----------------------|----------------------------------------------------------------|
| **Devouring Maw**      | 5200 ms, zasięg 140  | 4800 ms, zasięg 155  | Pierwszy Devour pojawia się szybciej i łatwiej go zauważyć.    |
| **Grasp of the Abyss** | 34 dmg, 1900 ms      | 38 dmg, 1800 ms      | Pewne drugie źródło obrażeń bez skoku końcowej skali.          |
| **Infernal Spines**    | 34 dmg, zasięg 125   | 38 dmg, zasięg 145   | Działa na pierwszej ofercie i nie wymaga zwłok/pomiotu.        |
| **Second Mouth**       | 36 dmg, 3600 ms, 125 | 42 dmg, 3300 ms, 145 | Samodzielna karta Gluttony ma realnie wspierać czyszczenie.    |
| **Broodmother**        | interwał 7000 ms     | 6500 ms              | Pierwszy pomiot pojawia się szybciej, lecz limit pozostaje.    |
| **Brood Within**       | 22% szansy           | 28% szansy           | Mniej runów, w których karta długo nie daje żadnego feedbacku. |

**HIPOTEZA:** Jeżeli po P0 wszystkie trzy rdzenie osiągają 6:00 z podobnym wynikiem, te mikro-buffy można częściowo cofnąć. Priorytetem jest funkcjonalność oferty, nie trwała inflacja mocy.

### 7.3. Bezstratne Souls i krótki moment odzyskania kontroli

- Zmień próg pierwszego level-upu z 40 na 35 Souls, a wzrost kosztu z 30 na 31. Wczesne 4 wybory tanieją z 340 do 326 Souls, ale pełne 15 wyborów drożeje z 3750 do 3780 - początek łagodniejszy, koniec nie szybszy.

- Zasięg zebrania 42 → 48, magnet 190 → 230, prędkość magnesu 340 → 420.

- Po osiągnięciu limitu orbów nie usuwaj nowej wartości. Scal ją z najbliższą orbą lub twórz skondensowany Soul. Przy 80% limitu automatycznie koalescuj pobliskie orby.

- Pierwsze Awakens: +12% maks. HP, zdjęcie spowolnień, 900 ms ochrony oraz bezobrażeniowe odepchnięcie zwykłych wrogów w promieniu 200. Ascendant: +10% HP, 1200 ms ochrony i większe odepchnięcie.

- Transformacje nie leczą Wrót. Dzięki temu nadal istnieje koszt wcześniejszych zaniedbań i potrzeba obrony celu.

### 7.4. Wejście The Inquisition

- Fala otwierająca desktop 14 → 8; mobile 10 → 7.

- Po fali otwierającej zawsze 3,5 s bez nowej regularnej grupy.

- Od 6:00 do 6:30 zastosuj grupy przejściowe desktop 4-5 co 1,90-2,20 s; mobile 3-4 co 2,00-2,30 s.

- W pierwszych 30 s aktywnie najwyżej 2 Priestów i 2 Exorcistów na desktopie oraz po 1 na mobile. Po przekroczeniu limitu zastępuj rolę fodderem zamiast odrzucać cały spawn.

- Cel: w pierwszych 5 s fazy najwyżej 13 nowych jednostek desktop i 11 mobile, zamiast około 33 w obecnym seedzie 1.

## 8. Nowy profil faz i dyrektor naporu

### 8.1. Profil desktop - wartości docelowe P0

| **Czas**        | **Grupa** | **Interwał \[s\]** | **Otwarcie** | **Szybkość** | **Wagi**                                                 |
|-----------------|-----------|--------------------|--------------|--------------|----------------------------------------------------------|
| **0:00-3:00**   | 3-4       | 2,00-2,40          | 6            | 1,00         | Penitent 3 / Crusader 1                                  |
| **3:00-6:00**   | 4-5       | 1,85-2,15          | 8            | 1,02         | P 3 / C 2 / Longbow 2 / Templar 1                        |
| **6:00-6:30**   | 4-5       | 1,90-2,20          | 8            | 1,04         | P 3 / C 2 / Longbow 3 / T 1 / Priest 1 / Exo 1           |
| **6:30-9:00**   | 5-6       | 1,60-1,90          | \-           | 1,04         | P 2 / C 2 / Longbow 3 / T 1 / Priest 1 / Exo 2           |
| **9:00-12:00**  | 6-7       | 1,30-1,55          | 14           | 1,07         | C 1 / L 3 / T 2 / Priest 1 / Exo 2 / Paladin 2 / Siege 1 |
| **12:00-14:00** | 7-9       | 1,05-1,30          | 20           | 1,10         | C 1 / L 3 / T 2 / Priest 1 / Exo 2 / Paladin 3 / Siege 2 |

### 8.2. Profil mobile - wartości docelowe P0

| **Czas**        | **Grupa** | **Interwał \[s\]** | **Otwarcie** | **Szybkość** | **Wagi**                                                 |
|-----------------|-----------|--------------------|--------------|--------------|----------------------------------------------------------|
| **0:00-3:00**   | 2-3       | 2,10-2,50          | 6            | 1,00         | Penitent 3 / Crusader 1                                  |
| **3:00-6:00**   | 3-4       | 1,95-2,25          | 7            | 1,02         | P 2 / C 2 / Longbow 3 / Templar 1                        |
| **6:00-6:30**   | 3-4       | 2,00-2,30          | 7            | 1,04         | P 2 / C 2 / L 3 / T 1 / Priest 1 / Exo 1                 |
| **6:30-9:00**   | 4-5       | 1,75-2,05          | \-           | 1,04         | P 1 / C 1 / L 3 / T 1 / Priest 2 / Exo 1                 |
| **9:00-12:00**  | 5-6       | 1,45-1,75          | 11           | 1,07         | C 1 / L 3 / T 2 / Priest 1 / Exo 2 / Paladin 2 / Siege 1 |
| **12:00-14:00** | 6-7       | 1,20-1,45          | 15           | 1,10         | C 1 / L 3 / T 2 / Priest 1 / Exo 2 / Paladin 3 / Siege 2 |

### 8.3. Limity ról oraz presji na Wrota

| **Faza**       | **Desktop: Priest / Exo / Paladin / Siege** | **Mobile**    | **Limit atakujących Wrota desktop / mobile** |
|----------------|---------------------------------------------|---------------|----------------------------------------------|
| **0-3 min**    | 0 / 0 / 0 / 0                               | 0 / 0 / 0 / 0 | 4 / 4                                        |
| **3-6 min**    | 0 / 0 / 0 / 0                               | 0 / 0 / 0 / 0 | 5 / 4                                        |
| **6:00-6:30**  | 2 / 2 / 0 / 0                               | 1 / 1 / 0 / 0 | 6 / 5                                        |
| **6:30-9 min** | 3 / 3 / 0 / 0                               | 2 / 2 / 0 / 0 | 6 / 5                                        |
| **9-12 min**   | 3 / 3 / 3 / 1                               | 2 / 2 / 2 / 1 | 7 / 6                                        |
| **12-14 min**  | 4 / 4 / 4 / 2                               | 3 / 3 / 3 / 2 | 8 / 7                                        |

Limit jest kontrolą kompozycji, nie usuwaniem trudności. Gdy rola osiągnie limit, dyrektor zamienia ją na odpowiednią jednostkę bazową. Dzięki temu liczebność grupy i ekonomia pozostają stabilne, ale nie powstaje nieczytelny stos tych samych efektów.

### 8.4. Fale szczytowe i handoff do bossa

| **Czas**  | **Obecnie desktop / mobile** | **P0 desktop / mobile** | **Powód**                                                       |
|-----------|------------------------------|-------------------------|-----------------------------------------------------------------|
| **12:30** | 28 / 20                      | 16 / 12                 | Pierwszy sprawdzian kompletnego buildu, nie natychmiastowy cap. |
| **13:10** | 28 / 20                      | 18 / 14                 | Wyraźna eskalacja.                                              |
| **13:35** | brak                         | 20 / 16                 | Ostatni szczyt kończy się przed wejściem Gabriela.              |
| **13:50** | 28 / 20                      | usunąć                  | Obecna fala nakłada się na bossa po 10 s.                       |

## 9. Zdolności wrogów i kontrola pola

### 9.1. Rozszczepienie pierwszych cooldownów

Nowo powstałe jednostki tej samej roli otrzymują obecnie identyczny pierwszy cooldown. W fali otwierającej prowadzi to do niemal równoczesnych pulsów, stref i szarż. W P0 pierwszy cooldown powinien być deterministycznie jitterowany w ramach seeda, a starty zdolności tej samej roli rozsuwane przez scheduler.

| **Rola**         | **Pierwszy cooldown P0** | **Minimalny odstęp między startami tej samej roli** |
|------------------|--------------------------|-----------------------------------------------------|
| **Longbowman**   | 1,2-2,2 s                | 0,7 s                                               |
| **Priest**       | 2,4-4,2 s                | 1,2 s                                               |
| **Exorcist**     | 2,8-4,8 s                | 1,8 s                                               |
| **Paladin**      | 3,0-4,5 s                | 1,2 s                                               |
| **Siege Engine** | 2,5-4,0 s                | 1,5 s                                               |

*Potwierdzenie w paczce:* `src/scenes/RunScene.ts:1322-1425, 1992-2003`

### 9.2. Konkretne wartości zdolności

| **Zdolność**       | **Obecnie**                                             | **P0**                                                                    | **Intencja**                                                                |
|--------------------|---------------------------------------------------------|---------------------------------------------------------------------------|-----------------------------------------------------------------------------|
| **Longbow shot**   | telegraf 700 ms                                         | 850 ms                                                                    | Dystans pozostaje groźny, ale pierwszy strzał jest czytelniejszy na mobile. |
| **Priest support** | 1000 ms; r=230; heal 28; 4 s; speed 1,18; CD ataku 0,78 | 1200 ms; r=210; heal 20; 3,2 s; speed 1,10; CD ataku 0,88; cooldown 6,5 s | Nadal priorytetowy cel, bez multiplikatywnego przesterowania całej fali.    |
| **Consecration**   | 1000 ms; r=160; 3 s; tick 750; dmg 12; slow 0,75        | 1200 ms; r=150; 2,6 s; tick 850; dmg 10; slow 0,82; cooldown 6,5 s        | Czytelna kara za stanie, nie blokada ruchu.                                 |
| **Exorcism**       | 1200 ms; r=220; 4 s; tick 800; dmg 14; slow 0,70        | 1400 ms; r=190; 3,2 s; tick 900; dmg 11; slow 0,80; cooldown 8 s          | Kontra na teren i pomiot pozostaje, ale da się z niej wyjść.                |

### 9.3. Limity stref oraz zachowanie Exorcism

- The Inquisition: najwyżej 2 aktywne Consecration i 2 Exorcism na desktopie; 1+1 na mobile. Od 9:00: 3+3 desktop, 2+2 mobile.

- Po przekroczeniu limitu nowa strefa odświeża lub zastępuje najstarszą tego samego typu zamiast znikać bez komunikatu.

- Exorcism nadal zatrzymuje wzrost i bonusy Corruption oraz blokuje nowe narodziny pomiotu w strefie.

- Istniejące Hellspawny nie są całkowicie zamrażane. W strefie działają z 70% prędkości ruchu i ataku, a ich czas życia nadal płynie.

**DECYZJA:** Kontra ma osłabiać build i wymuszać zmianę pozycji, ale nie może zerować całej inwestycji Hellspawn jednym obszarem bez możliwości odpowiedzi.

*Potwierdzenie w paczce:* `src/progression/Hellspawn.ts:226-279; src/scenes/RunScene.ts:1540-1605; src/combat/EnemyAbilities.ts`

## 10. Ekonomia Souls, transformacje i krzywa mocy

### 10.1. Nowa funkcja kosztu level-up

| **Liczba wyborów** | **Kumulacyjnie obecnie** | **Kumulacyjnie P0** | **Różnica** |
|--------------------|--------------------------|---------------------|-------------|
| **1**              | 40                       | 35                  | -5          |
| **4**              | 340                      | 326                 | -14         |
| **10**             | 1750                     | 1745                | -5          |
| **14**             | 3290                     | 3311                | +21         |
| **15**             | 3750                     | 3780                | +30         |
| **16**             | 4240                     | 4280                | +40         |

Zmiana 40/30 → 35/31 poprawia pierwszy kontakt i termin Awakens bez przyspieszenia pełnego buildu. Przy 10 wyborach koszt praktycznie się nie zmienia (1750 → 1745), a po 15 wyborach jest nieznacznie wyższy.

### 10.2. Docelowe momenty mocy

| **Kamień milowy**                 | **Cel po P0**   | **Warunek jakościowy**                                              |
|-----------------------------------|-----------------|---------------------------------------------------------------------|
| **Pierwszy level-up**             | 0:35-0:50       | Karta natychmiast zmienia walkę.                                    |
| **4. wybór / pierwsze Awakens**   | 4:30-5:20       | Gracz wchodzi w The Inquisition po transformacji lub tuż przed nią. |
| **6. wybór**                      | do około 6:10   | Co najmniej 2 niezależne źródła obrażeń.                            |
| **Ascendant dla czystej ścieżki** | 11:00-12:00     | Mocny punkt przed The Last Crusade.                                 |
| **Pełny czysty build**            | nie przed 13:00 | Końcówka nadal wymaga rozgrywania pełnego zestawu zagrożeń.         |

### 10.3. Awakens jako moment satysfakcji i recovery

Transformacja jest jednym z najważniejszych obietnic produktu, ale nie powinna być wyłącznie zmianą modelu i odblokowaniem statystyki. Krótkie odzyskanie przestrzeni dokładnie przed 6:00 tworzy moment ulgi, podkreśla przemianę i nagradza decyzje buildowe bez trwałego obniżania trudności.

| **Efekt**        | **Pierwsze Awakens**                | **Ascendant**                           |
|------------------|-------------------------------------|-----------------------------------------|
| **Leczenie**     | 12% max HP                          | 10% max HP                              |
| **Ochrona**      | 900 ms                              | 1200 ms                                 |
| **Status**       | usuwa slow                          | usuwa slow                              |
| **Odepchnięcie** | regularni r=200, 80 px; elity 20 px | większy promień i dystans; boss odporny |
| **Obrażenia**    | 0                                   | 0                                       |
| **Wrota**        | bez leczenia                        | bez leczenia                            |

## 11. Trzy ścieżki oraz Corruption

### 11.1. Gluttony

- Siła: sustain, egzekucje i skalowanie maksymalnego HP dają wyraźną tożsamość oraz naturalną odporność na długi run.

- Problem: trzy z pięciu kart wymagają Devouring Maw, lecz oferta tego nie komunikuje ani nie wymusza.

- P0: rdzeń w pierwszej ofercie, blokada zależnych kart, szybszy pierwszy Devour oraz mocniejszy Second Mouth.

- Nie zwiększać jeszcze Feast ani Bottomless Stomach - po naprawie oferty Gluttony może stać się najbezpieczniejszą ścieżką.

### 11.2. Abyss

- Siła: stabilne obrażenia, zasięg i kontrola hordy; naturalnie dobrze odpowiada na gęstość.

- Problem: cztery rozszerzenia są martwe bez Grasp, więc pierwsza błędna decyzja może zepsuć kilka kolejnych level-upów.

- P0: Grasp w pierwszej ofercie i wszystkie dodatki legalne dopiero po rdzeniu; tylko niewielki buff pierwszej rangi.

- Monitorować, czy po naprawie Abyss nie dominuje, ponieważ wielocelowość dobrze skaluje się z każdą fazą.

### 11.3. Hellspawn

- Siła: autonomiczny rój, trupy jako zasób i najwyższy potencjał widowiskowy.

- Problem: start jest nierówny; Living Carcass nie działa bez źródła pomiotu, a Exorcism może całkowicie zamrozić istniejące jednostki.

- P0: Infernal Spines jako pewny aktywny rdzeń w pierwszej ofercie, Living Carcass po źródle pomiotu, szybsza Broodmother i łagodniejsza kontrgra Exorcism.

- Nie podnosić jeszcze limitów pomiotu - najpierw zmierzyć wpływ bez pełnego zamrożenia.

### 11.4. Corruption

> **Zachować obecną rolę**
>
> Progi 5/20/40/70 i trzy specjalizacje pozostają. Corruption nie staje się osobnym buildem ani warunkiem zwycięstwa. Główna zmiana dotyczy uczciwości kontrgry: strefa Exorcism tłumi, ale nie kasuje lub nie zamraża całej inwestycji.

- W kartach wyboru pokaż krótki podgląd ewolucji specjalizacji na progach 20/40/70, aby decyzja była planem, nie zgadywaniem.

- Nie nerfić szeroko Crimson, Abyssal ani Infernal w P0. Po wdrożeniu zbierać pick rate, reach rate do bossa i win rate osobno.

- Alarm: żadna specjalizacja nie powinna mieć pick rate poza 20-45% ani win rate różniącego się o ponad 15 punktów procentowych po odpowiedniej próbce.

## 12. Finał runu i Gabriel

### 12.1. Problem handoffu 13:50 → 14:00

Ostatnia fala szczytowa licząca 28 jednostek na desktopie pojawia się 10 sekund przed Gabrielem. Boss następnie wchodzi z eskortą, a jego druga faza natychmiast czyści Corruption w promieniu 360 i przywołuje kolejną eskortę. Scenariusze walidacyjne nie zaczynają od ciągłego runu, więc nie mierzą realnego nakładania się tych zdarzeń.

*Potwierdzenie w paczce:* `src/crusade/CrusadeDirector.ts:179-225; src/playtest/PlaytestScenarios.ts:50-99; src/combat/Gabriel.ts; src/scenes/RunScene.ts:1780-2065`

### 12.2. P0 dla bossa

| **Element**                 | **P0**                                                                                              |
|-----------------------------|-----------------------------------------------------------------------------------------------------|
| **HP i obrażenia Gabriela** | Pozostawić 3000 HP i obecne obrażenia w pierwszym patchu.                                           |
| **Ostatni peak**            | Przenieść z 13:50 na 13:35 i zmniejszyć do 20 desktop / 16 mobile.                                  |
| **Wejście bossa**           | Dążyć do aktywnej populacji ≤60% limitu; eskortę odroczyć o kilka sekund, jeżeli cap jest wyższy. |
| **Purge w fazie 2**         | Telegraf 1,2 s przed wyczyszczeniem promienia 360 zamiast natychmiastowej utraty terenu.            |
| **Cel czasu walki**         | Mediana 45-80 s dla runów dochodzących ciągle do bossa.                                             |
| **Warunkowy nerf**          | Jeśli po pełnych runach mediana >90 s i zgony wynikają z HP sponge, zmniejszyć HP 3000 → 2700.   |

**DECYZJA:** Gabriel powinien być egzaminem z ukończonego potwora i pozycji na arenie, a nie konsekwencją wejścia na niesprzątniętą falę z końca harmonogramu.

## 13. Satysfakcja, czytelność porażki i powrót do gry

### 13.1. Co ma odczuć gracz w jednym runie

| **Przedział**   | **Oczekiwane doświadczenie**                                                                                      |
|-----------------|-------------------------------------------------------------------------------------------------------------------|
| **0:00-1:00**   | Szybki pierwszy wybór, natychmiast widoczny nowy organ/atak, prosta nauka ruchu i zbierania Souls.                |
| **1:00-5:00**   | Budowanie jednej tożsamości, pierwsza decyzja o priorytecie celów, rosnące poczucie skuteczności.                 |
| **około 5:00**  | Awakens jako czytelny moment: sylwetka, dźwięk, odzyskanie przestrzeni i poczucie, że Lewiatan stał się potworem. |
| **6:00-9:00**   | Nowy test - wsparcie i kontrola pola - ale wprowadzony warstwowo i z możliwością odpowiedzi.                      |
| **9:00-12:00**  | Obrona Wrót, elity i oblężenie; build powinien już mieć wyraźny rytm oraz słabość.                                |
| **12:00-14:00** | Apogeum, w którym trzeba użyć całego buildu, a nie patrzeć na cap nieczytelnych efektów.                          |
| **14:00+**      | Gabriel jako osobisty finał, z czytelnym przejściem do drugiej fazy.                                              |

### 13.2. Ekran wyniku jako narzędzie retencji

Przycisk ponownego runu już istnieje, ale satysfakcję z powrotu zwiększy konkretna odpowiedź na pytanie „dlaczego przegrałem i co spróbuję inaczej”. P0 powinno dodać:

- główną przyczynę obrażeń Lewiatana oraz głównego agresora Wrót;

- obrażenia według źródła buildu, maksymalną liczbę aktywnych wrogów i czas spędzony przy capie;

- liczbę utraconych Souls - po P0 zawsze 0 - oraz moment Awakens/Ascendant;

- jedną kontekstową wskazówkę, np. „Priests utrzymywali hordę przy życiu przez 18 s” albo „Wrota przyjmowały 7 równoległych ataków”;

- seed runu i przycisk „Powtórz ten seed” obok zwykłego „Nowy run”.

**DECYZJA:** Nie dodawać jeszcze meta-progresji. Stały grind może zwiększyć przeżywalność, ale ukryje błędy ofert i dyrektora, zamiast naprawić satysfakcję z samej rozgrywki.

### 13.3. Opcjonalny etap P2

Po ustabilizowaniu standardowego runu można dodać jawny profil „Torment” oraz ustawienia dostępności modyfikujące HP, obrażenia i prędkość wrogów. Nie powinny one wpływać na podstawową tabelę wyników. To bezpieczniejsza droga do szerokiej grupy graczy niż jeden profil próbujący jednocześnie obsłużyć początkujących i ekspertów.

## 14. Telemetria, playtest i kryteria akceptacji

### 14.1. Docelowy funnel przeżycia

| **Segment**                                       | **3 min** | **6 min** | **9 min** | **12 min** | **Gabriel** | **Wygrana** |
|---------------------------------------------------|-----------|-----------|-----------|------------|-------------|-------------|
| **Nowy / obeznany z gatunkiem, pierwsze 5 runów** | ≥95%    | ≥80%    | 45-60%    | 25-40%     | 15-25%      | 5-15%       |
| **Doświadczony po około 10 runach**               | ≥99%    | ≥95%    | ≥75%    | 55-70%     | 40-55%      | 25-40%      |

Mobile powinno mieścić się w 10 punktach procentowych od desktopu dla tych samych segmentów. Nie jest celem, aby każdy pierwszy run kończył się zwycięstwem; celem jest, aby większość graczy zobaczyła środkową część gry i mogła nauczyć się na porażce.

### 14.2. Twarde kryteria P0

- Każdy z trzech rdzeni pierwszej oferty daje widoczny efekt w ciągu ≤7 s.

- W ofercie nie pojawia się karta, której efekt jest zerowy przy aktualnym stanie buildu.

- Pierwszy level-up: mediana 35-50 s; pierwsze Awakens: mediana 4:30-5:20.

- O 5:30 reprezentatywny run ma co najmniej dwa niezależne źródła obrażeń.

- Między 5:55 a 6:05 nie pojawia się więcej niż 18 nowych jednostek desktop ani 15 mobile; w pierwszych 5 s fazy odpowiednio ≤13 i ≤11.

- Żadna granica fazy nie zwiększa liczby aktywnych wrogów o więcej niż 30% w ciągu 5 s.

- Wartość Souls wyprodukowana = zebrana + pozostająca na arenie; utrata wskutek limitu wynosi 0.

- Okno 5:45-6:30 odpowiada za mniej niż 20% wszystkich zgonów, a żadne 30-sekundowe okno za więcej niż 25%.

- Boss fight ma medianę 45-80 s w pełnych runach dochodzących do 14:00.

- Różnica reach rate do Gabriela i win rate między trzema czystymi ścieżkami nie przekracza 15 pp po odpowiedniej próbce.

### 14.3. Minimalny plan danych

| **Warstwa**            | **Zakres**                                                                                                                        |
|------------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| **Symulacja**          | 100 seedów × 3 czyste buildy + 3 hybrydy; rzeczywisty dyrektor, spawny, DPS i śmierć, bez sztucznych nagród co 10 s.              |
| **Ręczny desktop**     | Min. 30 pełnych runów: początkujący, średniozaawansowani i eksperci.                                                              |
| **Ręczny mobile**      | Fizyczny telefon; min. 10 pełnych runów i weryfikacja telegrafów przy strefach.                                                   |
| **Telemetria zdarzeń** | seed, oferta, wybór, czas level-upu, źródła obrażeń, liczba/role aktywnych wrogów, capy, Souls, HP Wrót, strefy, przyczyna końca. |
| **Porównanie**         | Najpierw baseline v0.3.1, potem jeden spójny build P0. Nie mieszać zmian pomiędzy pojedynczymi runami.                            |

> **Kiedy uznać P0 za sukces**
>
> Nie wtedy, gdy test automatyczny jest zielony, lecz gdy nowy gracz regularnie przechodzi 6:00, rozpoznaje własny build, rozumie porażkę, a ekspert nadal musi aktywnie pozycjonować się i bronić Wrót do końca.

## 15. Kolejność wdrożenia i mapa plików

### 15.1. Pakiet P0 - wdrożyć jako jedną wersję

1. Seed produkcyjny i zapis seeda w wyniku.

2. Zależności kart, pierwsza oferta i sloty gwarancji.

3. Bezstratne Souls, zasięg/magnet i nowa krzywa kosztu level-up.

4. Recovery przy Awakens/Ascendant.

5. Nowe tabele faz, 30-sekundowe przejście 6:00, przerwa po fali otwierającej, role cap oraz fazowy gate attacker limit.

6. Jitter zdolności, limity stref, nowe wartości Priest/Exorcist i miękkie tłumienie Hellspawn.

7. Zmiana peaków i telegraph purge Gabriela.

8. Telemetria oraz prawdziwy continuous-run harness.

### 15.2. Mapa implementacji

| **Zmiana**                    | **Główne pliki**                                                                      |
|-------------------------------|---------------------------------------------------------------------------------------|
| **Seed**                      | src/progression/SeededRandom.ts; src/scenes/RunScene.ts; src/scenes/ResultScene.ts    |
| **Zależności i oferty**       | src/progression/Upgrades.ts; src/run/RunSession.ts; prezentacja kart                  |
| **Souls i transformacje**     | src/run/RunSession.ts; src/scenes/RunScene.ts                                         |
| **Fazy, przejścia, role cap** | src/crusade/CrusadeDirector.ts; testy CrusadeDirector                                 |
| **Zdolności i strefy**        | src/combat/EnemyAbilities.ts; src/scenes/RunScene.ts                                  |
| **Wrota**                     | src/combat/LateEnemyBehaviors.ts; integracja RunScene                                 |
| **Hellspawn pod Exorcism**    | src/progression/Hellspawn.ts; src/scenes/RunScene.ts                                  |
| **Boss i finał**              | src/combat/Gabriel.ts; src/crusade/CrusadeDirector.ts; src/scenes/RunScene.ts         |
| **Walidacja**                 | src/playtest/ProgressionTrace.ts; PlaytestScenarios.ts; nowy continuous-run simulator |

### 15.3. P1 i P2 dopiero po danych

| **Priorytet** | **Zakres**                                                                    | **Warunek wejścia**                                            |
|---------------|-------------------------------------------------------------------------------|----------------------------------------------------------------|
| **P1**        | Dostrojenie rang 2-3, wag ról, HP Gabriela i specjalizacji Corruption.        | Co najmniej 30 runów P0 i stabilna telemetria.                 |
| **P1**        | Lepsze wskazówki celu priorytetowego oraz czytelność nakładających się stref. | Mobile QA wykaże problemy z odczytem, nie tylko z liczbami.    |
| **P2**        | Standard/Torment, suwaki dostępności, challenge seedy.                        | Standardowy run spełnia funnel i nie ma dominującego buildu.   |
| **P2**        | Meta-progresja wyłącznie kosmetyczna lub horyzontalna.                        | Pętla pojedynczego runu jest już satysfakcjonująca bez grindu. |

## 16. Załączniki

### 16.1. Macierz najważniejszych zmian

| **Priorytet** | **Obszar**            | **Obecnie**             | **Propozycja**                         | **Wpływ**     |
|---------------|-----------------------|-------------------------|----------------------------------------|---------------|
| **P0**        | Pierwsza oferta       | losowe 3                | 3 aktywne rdzenie                      | Bardzo wysoki |
| **P0**        | Zależności kart       | brak                    | twarde prerekwizyty                    | Bardzo wysoki |
| **P0**        | Seed                  | 1                       | losowy + replay                        | Wysoki        |
| **P0**        | Souls przy capie      | utrata wartości         | scalanie bez strat                     | Bardzo wysoki |
| **P0**        | Fala 6:00 desktop     | 14 + grupa po ok. 1,5 s | 8 + grupa po 3,5 s                     | Bardzo wysoki |
| **P0**        | Priest/Exorcist       | brak aktywnych limitów  | role cap + stagger                     | Bardzo wysoki |
| **P0**        | Exorcism vs Hellspawn | pełne zamrożenie        | 70% działania, blokada nowych narodzin | Wysoki        |
| **P0**        | Awakens               | głównie transformacja   | recovery bez obrażeń                   | Wysoki        |
| **P0**        | Peak 13:50            | 28/20                   | usunąć; peak 13:35 20/16               | Wysoki        |
| **P1**        | HP Gabriela           | 3000                    | 2700 tylko jeśli mediana >90 s        | Warunkowy     |

### 16.2. Najważniejsze dowody z repozytorium

| **Ustalenie**                                | **Źródło**                                                 |
|----------------------------------------------|------------------------------------------------------------|
| **Stały seed 1 w produkcji**                 | src/progression/SeededRandom.ts:30-36; RunScene.ts:489-499 |
| **Brak prerekwizytów kart bazowych**         | src/progression/Upgrades.ts:40-227, 267-335                |
| **Parametry faz i peak 13:50**               | src/crusade/CrusadeDirector.ts:45-179                      |
| **Wspólny pierwszy cooldown 1800 ms**        | src/scenes/RunScene.ts:1992-2003                           |
| **Utrata Souls przy limicie**                | src/scenes/RunScene.ts:2121-2162                           |
| **Gate attacker limit 8**                    | src/combat/LateEnemyBehaviors.ts:3, 120-179                |
| **Sztuczna nagroda co 10 s w trace**         | src/playtest/ProgressionTrace.ts:148-179                   |
| **Scenariusze bossa od 839,5 s z rangami 3** | src/playtest/PlaytestScenarios.ts:50-99                    |
| **Zasada GDD o kontynuacji ścieżki**         | docs/product/hell-must-survive-mvp.md:213-230              |

### 16.3. Źródła referencyjne gatunku

[Vampire Survivors - oficjalna strona Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/)

> Wczesne ofensywne wybory i snowball jako punkt odniesienia dla funkcjonalnej pierwszej oferty.

[Brotato - oficjalna strona Steam](https://store.steampowered.com/app/1942280/Brotato/)

> Krótkie fale i jawne modyfikatory trudności jako inspiracja dla późniejszej dostępności, nie dla P0.

[20 Minutes Till Dawn - oficjalna strona Steam](https://store.steampowered.com/app/1966900/20_Minutes_Till_Dawn/)

> Dynamiczne synergie i odczuwalne przełamania buildu jako wzorzec satysfakcji transformacji.

### 16.4. Ostateczna rekomendacja

> **Wdrożyć P0 przed dalszym rozszerzaniem zawartości**
>
> Hell Must Survive ma już mocny rdzeń: obrona Piekła, trzy biologicznie różne buildy, przemiana Lewiatana i arena przejmowana przez Corruption. Problem nie wymaga nowej meta-warstwy ani większej liczby kart. Wymaga, aby istniejące wybory działały, fazy miały rytm, kontrgra była czytelna, a 6:00 sprawdzało zbudowanego potwora zamiast losowania z pierwszej minuty.

**KONIEC DOKUMENTU**
