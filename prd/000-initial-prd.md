# PRD 000 — pierwsze MVP Hell Must Survive

## Status i źródła

- Status: gotowy do planowania.
- Typ: pierwszy PRD projektu.
- Kanoniczny opis koncepcji i mechanik: [`docs/product/hell-must-survive-mvp.md`](../docs/product/hell-must-survive-mvp.md).
- Odbiorca wersji: wewnętrzny playtest.

Niniejszy PRD określa problem, granice i mierzalny rezultat MVP. Szczegółowy przebieg runu, katalog upgrade'ów, role przeciwników oraz hipotezy balansowe znajdują się w powiązanym GDD.

## Kontekst i problem

Hell Must Survive odwraca klasyczną fantazję walki dobra ze złem: ludzkość najechała Piekło, a demon broni go przed coraz potężniejszymi krucjatami. Projekt potrzebuje pierwszej grywalnej wersji, która zweryfikuje atrakcyjność tego pomysłu bez inwestowania w szeroką zawartość, meta-progresję ani publiczny poziom oprawy.

Najważniejszą niewiadomą jest to, czy połączenie automatycznej walki, obrony Wrót Piekła, krótkich decyzji o upgrade'ach i fizycznej transformacji Lewiatana daje satysfakcjonującą oraz powtarzalną pętlę.

## Odbiorcy

- gracze lubiący survivors-like, krótkie runy i eskalację mocy,
- gracze zainteresowani eksperymentowaniem z buildami,
- odbiorcy akceptujący demoniczną groteskę i czarny humor,
- użytkownicy desktopowych oraz mobilnych przeglądarek.

Pierwszym odbiorcą artefaktu jest wewnętrzny tester. MVP nie jest publicznym demem ani wersją przeznaczoną do dystrybucji.

## Cel produktu

Dostarczyć jeden kompletny, około 15-minutowy run, który pozwala sprawdzić, czy gracz:

1. rozumie sterowanie i cel bez rozbudowanego tutoriala,
2. odczuwa szybki oraz czytelny wzrost mocy,
3. zauważa, że wybrane upgrade'y fizycznie budują innego Lewiatana,
4. podejmuje decyzje między farmieniem Souls a obroną Wrót,
5. chce rozpocząć kolejny run z innym buildem.

## Zakres

### W zakresie

- jedna arena i jedna postać: Leviathan,
- ruch jako jedyne regularne sterowanie i w pełni automatyczna walka,
- Wrota Piekła jako broniony cel,
- Souls, level-up i wybór jednej z trzech kart,
- 18 upgrade'ów, trzy archetypy, trzy hybrydy i trzy końcowe transformacje,
- warstwowe zmiany wyglądu Lewiatana,
- Corruption jako prosty system wspierający,
- pięć faz krucjaty, osiem ról przeciwników i finałowy boss,
- zwycięstwo, dwa warunki porażki i natychmiastowy restart,
- klawiatura, gamepad i dotyk,
- pełna grywalność mobile web w landscape.

### Poza zakresem

- meta-progresja, permanentne ulepszenia i dodatkowe waluty,
- Pandemonium, Bestiary, odblokowania i inne demony,
- `Crusade Adaptation`, wiele map i dodatkowi bossowie,
- portrait, ręczne celowanie i aktywne zdolności,
- desktopowy wrapper, Steam i natywne wydanie macOS,
- finalne assety i jakość publicznego dema.

## Główny przepływ użytkownika

1. Gracz uruchamia run z prostego ekranu startowego.
2. W ciągu 10 sekund przejmuje kontrolę nad Lewiatanem.
3. Porusza się, podczas gdy Lewiatan automatycznie atakuje.
4. Broni własnego HP i Wrót przed rolami o różnych priorytetach.
5. Zbiera Souls i przy level-upie wybiera jedną z trzech kart na zatrzymanym ekranie gry.
6. Rozwija Gluttony, Abyss, Hellspawn albo build hybrydowy.
7. Osiąga widoczne `Awakens`, a następnie maksymalnie jeden `Ascendant`.
8. Odpiera `The Last Crusade` i walczy z `Sir Gabriel, the Unbroken`.
9. Wygrywa przez pokonanie bossa albo przegrywa przez śmierć Lewiatana lub zniszczenie Wrót.
10. Ogląda podsumowanie buildu i może natychmiast rozpocząć kolejny run.

## Wymagania funkcjonalne

### Pętla i sterowanie

- **FR-01:** Aktywna walka rozpoczyna się w ciągu 10 sekund od wybrania startu.
- **FR-02:** Docelowy czas zwycięskiego runu wynosi około 15 minut.
- **FR-03:** Pokonanie finałowego bossa kończy run zwycięstwem.
- **FR-04:** Śmierć Lewiatana albo zniszczenie Wrót natychmiast kończy run porażką z podaniem przyczyny.
- **FR-05:** Ekran końcowy pokazuje wynik, czas, build i transformację oraz umożliwia restart.
- **FR-06:** Gracz steruje ruchem przez klawiaturę, lewy analog gamepada albo wirtualny joystick.
- **FR-07:** Wszystkie ataki, przywołania i efekty ofensywne działają automatycznie.
- **FR-08:** Utrata fokusu oraz obrót telefonu do portrait pauzują run.
- **FR-09:** Wersja mobilna zapewnia czytelny HUD i wybór kart w landscape.

### Progresja i mutacje

- **FR-10:** Pokonani przeciwnicy pozostawiają Souls będące doświadczeniem wyłącznie bieżącego runu.
- **FR-11:** Level-up zatrzymuje akcję i przedstawia trzy różne, dostępne karty.
- **FR-12:** MVP nie zawiera rerolli, banish, skip ani aktywnych zdolności.
- **FR-13:** Pula obejmuje 15 bazowych upgrade'ów i 3 jednorazowe hybrydy opisane w GDD.
- **FR-14:** Bazowe upgrade'y mają trzy rangi i dodają punkty odpowiedniej ścieżki.
- **FR-15:** `Awakens`, `Ascendant` i capstone uruchamiają się automatycznie po osiągnięciu progu.
- **FR-16:** Odblokowana hybryda pojawia się przynajmniej raz w ciągu trzech kolejnych level-upów.
- **FR-17:** Każdy upgrade ma czytelną reprezentację na Lewiatanie albo w świecie.
- **FR-18:** `Awakens` i `Ascendant` wyraźnie zmieniają sylwetkę Lewiatana.
- **FR-19:** Hybrydy pokazują interakcję dwóch systemów, a nie tylko premię liczbową.
- **FR-20:** W jednym runie można osiągnąć maksymalnie jeden końcowy `Ascendant`.

### Wrota, krucjaty i Corruption

- **FR-21:** HUD stale pokazuje HP Lewiatana i Wrót.
- **FR-22:** Atakowane Wrota poza ekranem otrzymują kierunkowe i progowe ostrzeżenia.
- **FR-23:** Role przeciwników rozdzielają presję między Lewiatana i Wrota; oblężenie zawsze priorytetyzuje Wrota.
- **FR-24:** Run eskaluje przez pięć faz jakościowo wprowadzających nowe zagrożenia.
- **FR-25:** Boss jest możliwy do pokonania samym ruchem i automatycznym buildem.
- **FR-26:** Śmierć przeciwnika tworzy Corruption pozostające do końca runu.
- **FR-27:** Corruption bazowo zwiększa szybkość ataku Lewiatana o 20%.
- **FR-28:** Corruption nie ma własnego drzewka ani osobnego warunku zwycięstwa.

## Kryteria akceptacji

- **AC-01:** Pierwszy level-up występuje w typowym runie nie później niż po 60 sekundach.
- **AC-02:** Pierwsze `Awakens` jest osiągalne około piątej minuty.
- **AC-03:** Około dziesiątej minuty tester rozpoznaje dominującą ścieżkę albo hybrydę po wyglądzie i zachowaniu postaci.
- **AC-04:** Da się wygrać czystym buildem Gluttony, Abyss i Hellspawn.
- **AC-05:** Da się utworzyć i przetestować każdą z trzech hybryd.
- **AC-06:** Można odtworzyć zwycięstwo oraz oba warunki porażki.
- **AC-07:** Zagrożenie dla Wrót jest czytelne również poza ekranem.
- **AC-08:** Pełny run można obsłużyć klawiaturą, gamepadem i dotykiem.
- **AC-09:** Obrót telefonu do portrait zatrzymuje grę, a powrót do landscape zachowuje run.
- **AC-10:** W późnej fazie wejście pozostaje responsywne, a boss, Wrota i główne zagrożenia są czytelne.
- **AC-11:** Po zakończeniu tester potrafi opisać swój build i rozpocząć kolejny run jednym działaniem.

## Ograniczenia

- Gra pozostaje aplikacją webową w TypeScript, Phaser 3 i Vite.
- npm jest jedynym menedżerem pakietów.
- Testy nie wymagają prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Projekt uwzględnia wydajność słabszych urządzeń mobilnych od początku.
- Assety mogą być uproszczone, ale muszą być spójne i wystarczająco czytelne do oceny pętli.

## Ryzyka

- kombinatoryka assetów mutacji,
- wydajność hord, pomiotu, pocisków i Corruption na telefonach,
- nieczytelność późnej fazy,
- losowość blokująca wybrany build,
- niesprawiedliwe poczucie utraty Wrót poza ekranem,
- zdominowanie survivors-like przez statyczną obronę celu,
- zbyt wolne tempo fizycznej transformacji.

Zabezpieczenia dla tych ryzyk opisano w kanonicznym GDD.

## Ustalone fakty

- jedna postać i jeden około 15-minutowy run bez meta-progresji,
- fizyczna mutacja jako główny wyróżnik,
- Gluttony, Abyss i Hellspawn jako trzy kierunki buildu,
- Corruption jako system wspierający,
- Wrota i Leviathan jako dwa warunki porażki,
- groteska z czarnym humorem,
- pełnoprawne mobile web w landscape.

## Założenia i hipotezy do sprawdzenia

- trzy rangi i progi 4/10 właściwie rozkładają transformacje,
- limit jednego `Ascendant` wzmacnia tożsamość buildu,
- +20% szybkości ataku czyni Corruption atrakcyjnym bez dominowania gry,
- osiem ról wystarcza do zbudowania pięciu odmiennych faz,
- boss około 14:00 domyka run w pobliżu piętnastej minuty.

## Otwarte pytania

- Jakie wartości statystyk i spawnów zapewnią właściwy balans?
- Jaka będzie minimalna wspierana macierz przeglądarek i urządzeń?
- Jak technicznie zorganizować moduły mutacji oraz ich hitboxy?
- Jakie limity obiektów utrzymają akceptowalną wydajność mobilną?
- Które nazwy robocze, grafiki i dźwięki pozostaną w dalszej produkcji?
- Jakie wyniki playtestu będą warunkiem przejścia do kolejnego zakresu?

Pytania nie blokują utworzenia specyfikacji i roadmapy. Należy je rozstrzygnąć przez decyzje techniczne albo mierzalne eksperymenty w odpowiednich milestone'ach.
