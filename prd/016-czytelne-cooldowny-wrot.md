# PRD 016 — Czytelne cooldowny Wrót

Data: 2026-09-14. Status: zaplanowany i wdrożony lokalnie jako M210–M212; [kontrakt wykonawczy](../docs/spec/gate-cooldowns.md), walidacja i ograniczenia w [STATUS](../STATUS.md).

## Kontekst i problem

Fortyfikacje Wrót aktywują się automatycznie, ale podczas walki gracz nie widzi, ile czasu pozostało do kolejnego użycia poszczególnych efektów. Utrudnia to planowanie pozycji, obrony Wrót i wykorzystania nadchodzącej aktywacji. Problem dotyczy zwłaszcza efektów o długim czasie odnowienia, dla których brak informacji jest odczuwalny podczas pełnego runu.

Źródłem wymagania jest pełny playtest użytkownika po włączeniu Żywego Piekła. Nowy interfejs ma uzupełnić istniejący HUD, a nie zmieniać działania fortyfikacji.

## Odbiorcy

- Gracze wykonujący świadome decyzje pozycyjne podczas normalnego runu.
- Gracze budujący kilka fortyfikacji Wrót i chcący przewidywać ich kolejne automatyczne aktywacje.
- Użytkownicy desktopu i urządzeń mobilnych w obsługiwanym układzie landscape.

## Cel i oczekiwany rezultat

- Gracz rozpoznaje postęp długiego cooldownu bez odrywania uwagi od walki.
- Gracz może przewidzieć zbliżającą się aktywację i odpowiednio zaplanować pozycję lub priorytet obrony.
- Kilka równoległych cooldownów pozostaje czytelnych, stabilnych przestrzennie i nie zasłania ważniejszych elementów HUD-u.
- Wskaźnik jest informacyjny: nie zmienia cooldownów, momentów aktywacji, wyboru celów ani balansu.

## Ustalenia zaakceptowane przez użytkownika

- D01: wskaźniki znajdują się przy kompasie; docelowo po jego lewej stronie, a na małych ekranach wykorzystują bezpieczne dostępne miejsce przy tym samym punkcie zakotwiczenia.
- D02: pokazywane są wszystkie zdobyte ulepszenia Wrót z rzeczywistym cooldownem dłuższym niż 3 sekundy, także efekty reaktywne uruchamiane po trafieniu, zabójstwie lub innym zdarzeniu.
- D03: techniczne throttlingi i wewnętrzne limity, które nie są zdolnością gracza, nie otrzymują ikony.
- D04: kwalifikacja do wyświetlenia korzysta z cooldownu aktualnej rangi ulepszenia; nie utrzymujemy osobnej tabeli progów tylko dla HUD-u.
- D05: postęp pokazuje radialne zaciemnienie ikony, bez liczbowego odliczania sekund.
- D06: ikona jest widoczna tylko podczas trwającego cooldownu. Po osiągnięciu gotowości znika i pojawia się ponownie po następnej rzeczywistej aktywacji.
- D07: jeżeli zdolność po zakończeniu cooldownu natychmiast aktywuje się ponownie, ikona daje krótki rozbłysk, po czym rozpoczyna następne radialne odliczanie.
- D08: względna kolejność ikon jest stała według momentu pierwszego zdobycia ulepszenia; nie sortujemy ich dynamicznie według pozostałego czasu.
- D09: na szerokim ekranie ikony tworzą jeden rząd. Na małym ekranie mogą zawinąć się maksymalnie do dwóch rzędów.
- D10: najechanie, fokus albo dotknięcie ikony może pokazać nazwę ulepszenia.

## Główny przepływ użytkownika

1. Gracz zdobywa ulepszenie Wrót.
2. Jeżeli jego cooldown dla aktualnej rangi nie przekracza 3 sekund albo efekt nie ma publicznego cooldownu, HUD nie tworzy wskaźnika.
3. Pierwsza rzeczywista aktywacja kwalifikującego się efektu rozpoczyna cooldown i pokazuje jego ikonę przy kompasie.
4. Radialne zaciemnienie płynnie pokazuje stosunek czasu pozostałego do pełnego czasu odnowienia.
5. Pauza lub modal zatrzymują wskaźnik dokładnie razem z autorytatywnym cooldownem mechaniki.
6. Po zakończeniu cooldownu ikona znika. Jeśli efekt natychmiast aktywuje się ponownie, krótko sygnalizuje aktywację i zaczyna następny cykl.
7. Kolejne zdobyte efekty dołączają w stałej kolejności; znikające ikony nie zmieniają kolejności względnej pozostałych.

## Wymagania funkcjonalne

- FR-01: HUD tworzy jeden wskaźnik na każde zdobyte ulepszenie Wrót, którego efektywny cooldown aktualnej rangi jest większy niż 3 sekundy i które właśnie się odnawia.
- FR-02: źródłem czasu pozostałego, pełnej długości cyklu i momentu aktywacji jest ten sam runtime, który rozstrzyga efekt. Prezentacja nie posiada własnego zegara ani nie rekonstruuje cooldownu z opisów kart.
- FR-03: radialne zaciemnienie jednoznacznie zmniejsza się wraz z upływem cooldownu. Stan pełny odpowiada początkowi cyklu, a brak zaciemnienia — gotowości i zniknięciu ikony.
- FR-04: gotowy efekt bez legalnego celu nie pokazuje aktywnego cooldownu. Wskaźnik wraca dopiero po rzeczywistym uruchomieniu efektu.
- FR-05: reaktywne ulepszenia korzystają z tej samej reguły co okresowe ataki: ikona pojawia się dopiero po zdarzeniu, które faktycznie rozpoczęło publiczny cooldown.
- FR-06: zdobycie kolejnej rangi korzysta z aktualnego źródła parametrów. Zmiana rangi nie może sama udawać aktywacji ani resetować mechaniki wyłącznie na potrzeby HUD-u.
- FR-07: ikony zachowują kolejność pierwszego zdobycia. Ukrycie gotowej ikony może zamknąć lukę wizualną, ale nie odwraca względnej kolejności pozostałych efektów.
- FR-08: szeroki HUD pokazuje pojedynczy rząd; wariant o ograniczonej szerokości zawija wskaźniki do najwyżej dwóch rzędów. Układ nie zasłania kompasu, portretu, joysticka, alarmu Wrót, modali ani środkowego pasa telegraphów.
- FR-09: krótki rozbłysk sygnalizuje rzeczywistą aktywację. Przy reduced motion zastępuje go statyczne, krótkie wyróżnienie bez pulsowania i gwałtownego skalowania.
- FR-10: nazwa ulepszenia jest dostępna przez hover i fokus oraz odpowiednik dotykowy. Podpowiedź nie pauzuje gry, nie pozostaje na ekranie bez końca i nie przechwytuje sterowania ruchem.
- FR-11: ikona i nazwa pochodzą z istniejącego katalogu ulepszeń oraz lokalizacji EN/PL. Brak lub błąd zasobu ma bezpieczny fallback i nie blokuje walki.
- FR-12: rozpoczęcie nowego runu, replay, wyjście do menu i wyłączenie funkcji czyszczą wszystkie wskaźniki. HUD nie przenosi cooldownów między sesjami.

## Kryteria akceptacji

- AC-01: ulepszenie z cooldownem dokładnie 3 sekundy lub krótszym nie pojawia się; cooldown dłuższy niż 3 sekundy pojawia się dopiero po aktywacji.
- AC-02: radialny postęp odpowiada rzeczywistemu czasowi pozostałemu na początku, w środku i przy końcu cyklu oraz nie przesuwa się podczas pauzy i obowiązkowych modali.
- AC-03: po osiągnięciu gotowości ikona znika. Brak celu pozostawia ją ukrytą; rzeczywista kolejna aktywacja pokazuje rozbłysk i nowy pełny cykl.
- AC-04: co najmniej jeden regularny atak i jeden efekt reaktywny potwierdzają wspólne zachowanie bez dodawania osobnych zegarów prezentacji.
- AC-05: zmiana rangi korzysta z bieżących parametrów domenowych i nie zmienia samego momentu aktywacji, obrażeń, celu ani cooldownu runtime’u.
- AC-06: kilka jednoczesnych cooldownów zachowuje stałą kolejność. Układ przechodzi smoke szerokiego landscape oraz małego landscape z jednym i dwoma rzędami.
- AC-07: nazwy EN/PL są poprawne dla hover, fokusu i dotyku; ikony nie przechwytują joysticka, klawiatury ani gamepada i nie otwierają interaktywnego panelu.
- AC-08: reduced motion, restart, replay, powrót do menu i cleanup sceny nie pozostawiają animacji, elementów DOM ani starych cooldownów.
- AC-09: regresje potwierdzają niezmienione działanie wszystkich objętych fortyfikacji oraz brak wskaźników dla technicznych limitów wewnętrznych.
- AC-10: pełna walidacja projektu i krótki smoke przeglądarkowy przechodzą; pełny playtest oraz fizyczne urządzenia są raportowane zgodnie z aktualnymi zasadami projektu.

## Poza zakresem

- Ręczne aktywowanie lub celowanie zdolności Wrót.
- Zmiana wartości cooldownów, obrażeń, zasięgów, szans aktywacji albo balansu rang.
- Cooldowny Lewiatana, Corruption, synergii, wydarzeń, wrogów lub przedmiotów spoza Gate Fortifications.
- Liczbowe odliczanie sekund, rozbudowany panel umiejętności, historia aktywacji i konfiguracja kolejności przez gracza.
- Nowa telemetria publiczna, nagrody, meta-progresja, migracja profilu i nowe zależności.
- Osobne ikony dla wewnętrznych throttlingów, ticków, krótkich blokad lub efektów bez graczoczytelnego cooldownu.

## Ograniczenia i założenia do planowania

- Projekt pozostaje TypeScript + Phaser 3 + Vite i używa istniejącego systemu HUD, lokalizacji, ikon kart oraz czasu aktywnego runu.
- Dokładny rozmiar ikon, czas rozbłysku i kierunek rozwijania układu są parametrami prezentacji do dobrania podczas specyfikacji i smoke, bez zmiany decyzji D01–D10.
- Jeśli runtime nie udostępnia dziś pełnego snapshotu cooldownów, specyfikacja ma zaplanować minimalny, tylko do odczytu kontrakt domenowy. Nie wolno przenieść rozstrzygania aktywacji do sceny lub HUD-u.
- Jeśli ulepszenie ma kilka niezależnych wewnętrznych timerów, przed implementacją trzeba wskazać jeden graczoczytelny cooldown albo pozostawić je poza wskaźnikiem; nie łączymy arbitralnie kilku zegarów w jeden radialny postęp.

## Ryzyka

- Zbyt wiele równoległych ikon może zaśmiecić lewy HUD, szczególnie w małym landscape.
- Dynamiczne znikanie ikon może powodować trudne do śledzenia przesunięcia mimo zachowanej kolejności względnej.
- Niespójne źródła czasu poszczególnych fortyfikacji mogą prowadzić do rozjazdu wskaźnika z rzeczywistą aktywacją.
- Efekty natychmiast ponawiane przy dostępnym celu mogą nie dać widocznej chwili gotowości; rozbłysk musi sygnalizować aktywację bez tworzenia hałaśliwego VFX.
- Tooltip dotykowy może kolidować z ruchem, jeśli jego obszar lub czas życia będą zbyt duże.
- Aktualizacja rangi podczas aktywnego cooldownu może ujawnić różne semantyki runtime’ów; HUD musi odzwierciedlać domenę zamiast ją ujednolicać pozornie.

## Otwarte pytania

- Które istniejące fortyfikacje udostępniają jeden publiczny cooldown, a które mają wyłącznie techniczne limity lub wiele timerów? Odpowiedź wymaga audytu podczas tworzenia specyfikacji.
- Jakie minimalne wymiary ikon i czas wyróżnienia zapewnią czytelność bez zasłaniania HUD-u w rzeczywistych viewportach? Do ustalenia na podstawie istniejącego layoutu i smoke.
- Czy wszystkie potrzebne ikony kart mają wariant czytelny w małym rozmiarze, czy część wymaga istniejącego fallbacku prezentacyjnego? Do sprawdzenia bez rozszerzania zakresu o nowy pakiet assetów.
