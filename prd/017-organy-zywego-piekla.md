# PRD 017 — Organy Żywego Piekła

Status: zaimplementowano M213–M219 — [specyfikacja](../docs/spec/hell-roots-organs.md), [ROADMAP](../ROADMAP.md#aktywny-plan), [walidacja i ograniczenia](../STATUS.md). Wynik niecommitowany.
Data: 2026-09-14.
Źródło: propozycja dwóch nowych organów zaakceptowana przez użytkownika w rozmowie.

Doprecyzowanie użytkownika 2026-09-14: zakres obejmuje wyraziste, gotowe do gry grafiki. Wszystkie milestone’y mają być wykonywalne jednym ciągiem przez agenta, bez zatwierdzania oprawy, parametrów i etapów przez użytkownika. Agent przeprowadza techniczną walidację i samodzielnie poprawia wynik.

## Kontekst i problem

Hell Must Survive jest przeglądarkową grą TypeScript, Phaser 3 i Vite. Żywe Piekło ma obecnie jeden organ przedpola dla Infernal Pulse, połączony z Wrotami rzeczywistą siecią skażenia. Wybór emitera przez pobyt Lewiatana przy organie daje decyzję przestrzenną, ale pojedynczy organ nie rozwija dostatecznie obietnicy żywej areny.

Przyrost rozwija kierunek dalszych organów odłożony w [PRD 015](015-zywe-pieklo.md). Bazę stanowi [obecny kontrakt Żywego Piekła](../docs/spec/hell-roots.md). Nie obejmuje całego LATER ani NEXT-B. Dotychczasowe ograniczenie do jednego organu ma zostać rozszerzone w przyszłej specyfikacji wyłącznie o poniższy zakres; ten PRD nie oznacza wdrożenia.

## Odbiorcy i cel

Odbiorcą jest gracz normalnego runu, który rozwija fortyfikacje i potrafi wykorzystać ruch do obrony Wrót. Arena ma oferować krótkie okazje taktyczne wynikające z buildu, bez obowiązkowego zarządzania kolejnym systemem.

Docelowo istnieją trzy odmienne interakcje:

| Organ / ulepszenie | Działanie gracza | Rezultat |
| --- | --- | --- |
| Obecny organ Infernal Pulse | Zajęcie pozycji przy organie | Dotychczasowy wybór miejsca impulsu |
| Płuco Oblężnicze / Infernal Artillery | Przebiegnięcie przez organ w wybranym kierunku | Przygotowanie następnej salwy na odpowiednim przedpolu |
| Gardziel Przedpola / Maw Beneath Gate | Zwabienie przeciwników nad organ | Przygotowanie ugryzienia na trasie pościgu |

Nazwy nowych organów są robocze. Użytkownik zaakceptował scenariusz z przekierowaniem istniejących ataków, bez dodatkowych niezależnych dział i premii bojowych. Większa kontrola przestrzenna może jednak podnieść skuteczność buildu i wymaga oceny balansu.

## Zaakceptowany zakres

- Dwa nowe typy organów, najwyżej jeden każdego typu; razem z Pulse najwyżej trzy w runie.
- Organ wyrasta po zdobyciu odpowiadającego ulepszenia. Kolejne rangi nie tworzą dodatkowego organu.
- Każdy ma stałe miejsce do końca runu i wymaga rzeczywistego operacyjnego połączenia skażeniem z Wrotami.
- Organy korzystają z ataków i cykli odpowiadających fortyfikacji. Nie otrzymują niezależnych zegarów ataku ani dodatkowych salw.
- Zwykła obrona Wrót pozostaje pełnoprawnym sposobem gry. Brak użycia organu nie osłabia bazowej fortyfikacji.
- Kolejność realizacji: Płuco, Gardziel, integracja wszystkich trzech organów.

## Przepływ: Płuco Oblężnicze

1. Zdobycie Infernal Artillery udostępnia organ po zakończeniu obowiązkowych modali.
2. Gracz przechodzi przez połączony organ. Kierunek przejścia wybiera szeroki sektor ostrzału na jego przedpolu.
3. Organ krótko sygnalizuje kierunek ustawieniem paszczy i ruchem ciała. Gracz może natychmiast biec dalej.
4. Najbliższa dostępna salwa wybiera automatycznie legalny cel w przygotowanym sektorze, zgodnie z doprecyzowaną w specyfikacji selekcją artylerii.
5. Przygotowanie jest jednorazowe, nie kumuluje salw i wygasa po krótkim czasie. Ponowne przejście nie daje dodatkowego ataku ani nie skraca cooldownu.
6. Brak legalnego celu, utrata połączenia lub wygaśnięcie przygotowania pozostawiają zwykłe działanie artylerii przy Wrotach. Nie powstaje pusty strzał zużywający gotowość wyłącznie z powodu nieudanego przekierowania.

Przykładowa decyzja: podczas biegu między frontami gracz przecina Płuco w stronę północnego natarcia i przygotowuje ostrzał bez zatrzymywania się i ręcznego celowania.

## Przepływ: Gardziel Przedpola

1. Zdobycie Maw Beneath Gate udostępnia niską, częściowo zakopaną paszczę przedpola.
2. Gracz prowadzi ścigających przeciwników nad połączony organ. Nie musi stać na nim ani go dotykać.
3. Obecność kwalifikujących się przeciwników uruchamia przygotowanie ugryzienia, jeśli wspólny cykl na to pozwala. Zamknięcie szczęk jest czytelnie zapowiedziane.
4. Jeden atak następuje przy Wrotach albo przy Gardzieli. Jeżeli oba miejsca kwalifikują się w chwili wyboru ataku, Wrota mają pierwszeństwo.
5. Nieaktywny lub odłączony organ nie odbiera zwykłej paszczy możliwości działania przy Wrotach.

Gardziel nie dodaje przyciągania, ogłuszania ani premii do nagród. Gracz wykorzystuje ruch i zachowanie przeciwników, żeby uzyskać istniejące ugryzienie w dogodnym miejscu.

## Wspólny scenariusz runu

Gracz z Pulse i artylerią przebiega przez Płuco, przygotowując salwę na gęstniejące natarcie, i dalej zbiera Souls. Po zdobyciu paszczy prowadzi pościg przez Gardziel na innym podejściu. Później zajmuje pozycję przy organie Pulse, aby odeprzeć kolejną falę. Odcięcie części sieci przez egzorcystę czasowo odbiera lokalną okazję taktyczną; gracz może odzyskać połączenie albo bronić Wrót bezpośrednio.

Nie zakładamy zdobycia wszystkich trzech ulepszeń w każdym runie ani zmiany ofert Gate Draftu na potrzeby organów.

## Wymagania wspólne i prezentacja

- Rozstawienie musi zapewniać osiągalność i odróżnialność organów, bez nakładających się stref interakcji i konfliktów z ważnymi elementami areny.
- Brak legalnego miejsca pozostawia działającą fortyfikację przy Wrotach; szczegóły fallbacku należą do specyfikacji.
- Tłumienie i rzeczywista sieć skażenia sterują dostępnością organów. Nie tworzymy darmowych połączeń ani nowej ekonomii rozrostu.
- Każdy organ ma odrębną sylwetkę i czytelną reakcję na przygotowanie lub atak. Krótkie wskazówki pierwszego użycia są dostępne w EN/PL.
- Bez stałych podpisów, pierścieni i strzałek na ziemi. Oprawa nie zasłania telegraphów, alarmów Wrót ani sterowania.
- Interakcje działają przez ruch na klawiaturze, dotyku i gamepadzie, bez nowego przycisku. Reduced motion zachowuje czytelność stanu.
- Pauza zamraża przygotowania i cykle; nowy run oraz replay nie dziedziczą poprzedniego stanu.
- Dotychczasowe cooldowny HUD mają odzwierciedlać rzeczywisty wspólny cykl, a nie osobne cykle organów.
- Zachować poprawność rang, Ascension, synergii, obrażeń, zabójstw i nagród. Specyfikacja musi określić przestrzenne warunki istniejących synergii po przekierowaniu ataku.

## Poza zakresem

- Organy dla wszystkich ulepszeń, dodatkowe typy poza dwoma opisanymi.
- HP, naprawy, aggro, ręczne budowanie, przenoszenie i ulepszanie samych organów.
- Nowe waluty, karty, nagrody, przeciwnicy, arena lub sterowany bohater.
- Dodatkowe niezależne ataki, globalny rebalans, nowe efekty kontroli tłumu.
- NEXT-B, cały pozostały LATER, redesign Lewiatana i nowy stały panel zarządzania.
- Nowy backend, publiczna telemetria, zależności i zmiana stosu technologicznego.

## Kryteria akceptacji

1. Każdy z trzech organów ma odrębną, działającą interakcję; nowe organy nie wymagają postoju Lewiatana.
2. Płuco pozwala ruchem przygotować jeden kierunkowy ostrzał, po czym gracz może odejść. Brak celu, odłączenie i wygaśnięcie nie blokują bazowej artylerii.
3. Gardziel reaguje na zwabionych wrogów; przy jednoczesnej kwalifikacji obu miejsc paszcza Wrót ma pierwszeństwo.
4. Przekierowanie nie duplikuje ataku, cooldownu, zabójstwa ani nagrody. Nie daje darmowego castu przy pojawieniu się organu, zmianie rangi lub odzyskaniu połączenia.
5. Organy pojawiają się wyłącznie dla posiadanych ulepszeń, najwyżej po jednym na typ, w czytelnych i osiągalnych miejscach.
6. Odłączenie jednego organu nie odbiera pozostałym legalnych połączeń; fortyfikacje zachowują zwykłe działanie przy Wrotach.
7. Pauza, modale, restart i replay obsługują stan przygotowań bez opóźnionych lub podwójnych ataków.
8. Obecny Pulse zachowuje ustalone działanie, a wszystkie trzy organy mogą współistnieć bez konfliktów sterowania i nieczytelnego nakładania oprawy.
9. Walidacja obejmuje adekwatne regresje domenowe, `./scripts/verify.sh` oraz krótki smoke EN/PL, WebGL/Canvas i szeroki/mały landscape.

Pełne playtesty, ciężkie E2E, fizyczne urządzenia i pomiary p50/p95 pozostają po stronie użytkownika, poza automatyczną realizacją. Ich brak nie jest wynikiem PASS ani dowodem jakości balansu.

## Ryzyka

- Obowiązkowe bieganie między organami: ograniczyć korzyść do kontroli miejsca istniejących ataków i zachować pełne działanie bazowe.
- Nieczytelny kierunek Płuca: szeroki sektor i czytelne potwierdzenie przejścia zamiast precyzyjnego celowania.
- Nieprzewidywalny wybór paszczy: jawne pierwszeństwo Wrót i ustalenie miejsca przed rozpoczęciem telegraphu.
- Nakładanie sieci i efektów: mały limit organów, rozdzielne miejsca i podporządkowana walce oprawa.
- Wzrost skuteczności i zmiana synergii mimo braku dodatkowych salw: ocenić rzeczywiste miejsca trafień i interakcje, nie deklarować neutralności balansu.

## Założenia i otwarte pytania do specyfikacji

Rozstrzygnięte podczas planowania w [kontrakcie O17-D01–D07](../docs/spec/hell-roots-organs.md). Poniższa lista zachowuje pytania wejściowe; nie stanowi pozostałych bramek ani TODO. Parametry startowe podlegają technicznej weryfikacji i strojeniu przez agenta.

Poniższe parametry nie były osobnymi decyzjami użytkownika; należy dobrać je podczas planowania, a wartości balansowe traktować jako wymagające sprawdzenia:

- Geometria przejścia przez Płuco, szerokość i zasięg sektora, czas ważności przygotowania oraz reguła zastąpienia kierunku kolejnym przejściem.
- Dokładny warunek kwalifikacji Gardzieli: liczba/typ celów, geometria ugryzienia i zachowanie wobec elit oraz bossa.
- Atomowy wybór emitera i zachowanie ataku już zapowiedzianego przy utracie połączenia lub pojawieniu się zagrożenia przy Wrotach.
- Rozmieszczenie trzech organów, odstępy i deterministyczny fallback przy braku legalnego punktu.
- Przestrzenne reguły Żywej Artylerii i Paszczy Otchłani oraz adekwatna reprezentacja przygotowania w istniejącym HUD.
- Finalne nazwy EN/PL i zakres assetów zgodny z istniejącym stylem gry.

Implementację i jej stan potwierdzają kod, ROADMAP i STATUS. Commit i push wymagają osobnego zlecenia; pełny playtest i ocena balansu pozostają poza zakończoną kwalifikacją techniczną.
