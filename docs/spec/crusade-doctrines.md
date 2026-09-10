# Doktryny krucjaty — PRD 013

Źródło: [PRD 013](../../prd/013-doktryny-krucjaty.md), [M167–M172](../../ROADMAP.md#zakończony-plan--doktryny-krucjaty). Stan implementacji, odbioru i publikacji: STATUS.

## Decyzja po playteście — wyzwania v3

Użytkownik odrzucił subtelność v1 i wybrał trudniejsze wyzwania po pierwszym zwycięstwie, dla rozwiniętego Żarem profilu. `doctrines-v3` zastępuje v2 (zbyt mały napływ późnych fal) i parametry D03 v1: dwie późne okazje Oblężenia/trzy Procesji, wagi ±25%, wygasanie po 12 s i powrót do baseline po 12:00 nie są już obowiązującymi zasadami. Historyczny odbiór techniczny v1 nie dowodzi grywalności v3.

Cel: większy napór od pierwszej grupy, rosnący zarówno bezwzględnie, jak i względem baseline w każdej fazie, dla profilu rozwiniętego Żarem. Oblężenie wymaga wypraw do machin i obrony przed eskortą; Procesja wymaga eliminacji wsparcia. Doktryny są trudniejsze od baseline, nie obiecujemy równoważnej trudności między nimi. HP/obrażenia przeciwników, mechaniki Gabriela, arena i reguły nagród pozostają. Większa liczba zabójstw może dać więcej zwykłych nagród; nie dodajemy ich mnożnika.

## Konfiguracja i zgodność

Jedna zamrożona doktryna i rewizja na run. Stare dane bez doktryny uruchamiają baseline. Nieznana lub niedostępna rewizja (również v1/v2) wraca do aktualnego baseline z widocznym komunikatem, bez obietnicy wiernego replayu. Aktualną doktrynę można ponownie wybrać w Kuźni. Baseline zachowuje sekwencje v0.14.1; katalog manewrów korzysta z osobnego strumienia `crusade-doctrine` wyprowadzonego z root seed. RNG ofert, gate i wydarzeń nie zmienia swoich wejściowych seedów.

## D03 — Parametry startowe i harmonogram

### Zwykłe fale

Baseline pozostaje bez zmian. Dla alternatyw zachowujemy czasy faz i opening/peak waves. Etapy 0–5 zaczynają się w 0:00, 3:00, 6:00, 6:30, 9:00 i 12:00. Parametry:

| Parametr | Żelazne Oblężenie | Święta Procesja |
| --- | --- | --- |
| Liczebność regularnej grupy | max(4, bazowy rozmiar + 2 + etap) | max(4, bazowy rozmiar + 1 + floor(etap / 2)) |
| Interwał regularnych grup | skalowany do docelowego napływu poniżej | skalowany do docelowego napływu poniżej |
| Wagi ról obecnych w fazie | templariusz ×2, krzyżowiec ×1,5, łucznik ×0,5 | łucznik ×2, templariusz ×1,5 |
| Zarezerwowane role | machina wyłączona ze zwykłych losowań | kapłan i egzorcysta wyłączeni ze zwykłych losowań |

Pozostałe wagi ×1. Oblężenie ma większe, rzadsze grupy; Procesja mniejsze, częstsze. Obydwa profile mają ten sam docelowy wzrost napływu względem swojego baseline:

| Czas | Regularny napływ ponad baseline | Limit aktywnych machin w Oblężeniu | Limit każdej roli wsparcia w Procesji | Odstęp natarć Oblężenie / Procesja |
| --- | --- | --- | --- | --- |
| 0:00–3:00 | +40% | 1 | 1 | 90 / 75 s |
| 3:00–6:00 | +60% | 1 | 2 | 79,2 / 66 s |
| 6:00–6:30 | +80% | 2 | 3 | 68,4 / 57 s |
| 6:30–9:00 | +100% | 2 | 4 | 57,6 / 48 s |
| 9:00–12:00 | +120% | 3 | 5 | 46,8 / 39 s |
| 12:00–14:00 | +140% | 4 | 5 | 36 / 30 s |

Interwał = bazowy interwał × (średni rozmiar grupy doktryny / średni rozmiar bazowy) / mnożnik napływu. Średnia uwzględnia każdy możliwy rozmiar po clampie 4, dzięki czemu mobile nie dostaje przypadkowo znacznie większego mnożnika. Procent opisuje oczekiwany regularny napływ przy dostępnej populacji, nie obrażenia ani szansę przegranej. Losowanie, granice faz i bramka powodują odchylenia faktycznej emisji.

Opening/peak waves mnożymy przez mnożnik danego etapu i zaokrąglamy w górę; pierwsza grupa desktop rośnie z 4 do 6, mobile z 3 do 5. W alternatywach pula aktywnych wrogów wynosi 144 desktop / 90 mobile (baseline 96/60). Pula sprite’ów i zależne bufory korzystają z tego samego limitu przed utworzeniem sceny; pozostałe pule pozostają ograniczone dotychczasowymi wartościami. Po oknie fazowym backlog schodzi co 75% minimalnego interwału doktryny, najwyżej jedną grupą na krok i w granicach wolnych miejsc. Nie tłumimy zwykłych grup tylko dlatego, że manewr oczekuje na koniec backlogu.

### Natarcia

- Pierwsza zapowiedź: 60–68 s aktywnego czasu; emisja po pełnych 6 s, w najbliższej legalnej regularnej grupie. Przed pierwszym wydarzeniem terenowym, pod warunkiem wolnej populacji.
- Następna okazja dopiero po rzeczywistej emisji poprzedniej: według odstępu etapu w tabeli, z jitterem 0–8 s oraz kolejną zapowiedzią 6 s. Nie gromadzimy zaległych okazji.
- Po 12:00 natarcia nadal działają. Przy 14:00 kończymy oczekiwanie; Gabriel i jego eskorta używają istniejących mechanik. Koniec runu anuluje oczekiwanie, nie usuwa już żywych jednostek.
- Natarcie zastępuje jedną pełną regularną grupę, nie opening/peak wave. Oblężenie: 1 machina, reszta templariusz/łucznik naprzemiennie. Procesja: 1 kapłan + 1 egzorcysta, reszta templariusz/łucznik. Co najmniej cztery jednostki zapewniają eskortę również na mobile.
- Wczesny rdzeń jest jawnym wyjątkiem od fazowych limitów baseline: doktryna może wystawić swoją machinę lub parę wsparcia od pierwszego manewru, do limitu aktywnych jednostek każdej roli z tabeli. Kolejne natarcia mogą dołączać do żywego rdzenia, jeśli jego rola ma wolny slot. Pozostałe role zachowują limiter. Baseline nie otrzymuje wcześniejszych ról.
- Zwykłe grupy nie mogą zająć zarezerwowanego rdzenia. Przy pełnej populacji gotowy manewr czeka; zwykłe regularne grupy ustępują miejsca do czasu możliwej emisji. Nie despawnujemy żywych wrogów, nie przekraczamy puli i nie wysyłamy części manewru do backlogu.
- Aktywne wydarzenie terenowe lub niezatwierdzona zmiana fazy wstrzymuje okazję zamiast ją kasować. Po konflikcie rozpoczyna się pełna nowa zapowiedź. Pauza zamraża aktywny czas. Duży skok zegara także wymaga nowej zapowiedzi, bez natychmiastowego nadrabiania.
- Kierunek losowany z czterech krawędzi, z wykluczeniem poprzedniej. Środek 0,25–0,75, odstęp 0,035, clamp 0,05–0,95; istniejące marginesy areny. Eskorta oznacza wspólny spawn i zwykłe AI, nie utrzymywanie szyku.

Rzeczywista emisja zależy od działań gracza, populacji i konfliktów; seed odtwarza losowania przy tych samych wejściach. Przy osiągniętym limicie rdzenia zabicie jego jednostki umożliwia kolejne natarcie. Oczekiwanie nie oznacza, że aktywna machina lub wsparcie znikają.

## Właściciel logiki i prezentacja

Czysty `CrusadeDirector` posiada `DoctrineManeuvers`; scena przekazuje aktywny czas, stan konfliktu, żywe role i populację. Wspólna bramka emisji oraz zwykłe obrażenia/nagrody pozostają. Sprawdzenie całej grupy uwzględnia wcześniejsze emisje tej samej aktualizacji. Prezentacja nie inicjuje spawnu.

Kuźnia opisuje wybór jako wyzwanie i pokazuje emblemat każdej doktryny obok nazwy i opisu. Podstawowa krucjata: tarcza z mieczem; Oblężenie: wieża oblężnicza; Procesja: relikwiarz z aureolą. Emblematy mają wspólną oprawę postarzonego metalu i przezroczyste tło. HUD nad Corruption pokazuje sam emblemat zamiast stałej nazwy (nazwa pozostaje tekstem alternatywnym). Kierunek, odliczanie oraz oczekiwanie na konflikt lub poprzednią grupę pojawiają się jako osobny komunikat tylko w odpowiednim stanie; ostrzeżenie zgodności pozostaje czytelne. Zapowiedź ma wyraźną ramkę, jest statyczna i zrozumiała bez audio oraz w reduced motion. Pauza i modale ją ukrywają. Wynik i lokalny trace podają doktrynę, rewizję, rzeczywiste składy i stany manewrów. Produkcja nie wysyła nowej telemetrii.

## D04b — Progresja, rekordy i powrót do gry

Obie doktryny bez opłaty po pierwszej zapisanej wygranej baseline obecnego demona/Kręgu/areny; także historyczny `first-victory` tej jedynej wdrożonej pary jest dowodem. Nie wnioskujemy wygranej z Żaru. Wynik pierwszej wygranej informuje o odblokowaniu. Zablokowanego wyboru nie uruchomi restart/replay; brak zapisu nie blokuje baseline.

Żar, Pakty, warianty, kosmetyka i mistrzostwo są wspólne. Nie dodajemy mnożnika nagród ani ponownych premii pierwszorazowych. Dotychczasowe `circleRecords` pozostają baseline; opcjonalny `doctrineRecords` rozdziela alternatywy według pary i ID. Pola i semantyka rekordów pozostają; agregat `demon.record` jest opisany jako łączny. Zmiana rewizji nie zeruje rekordów i nie tworzy rankingu wersji.

Nowy run zachowuje doktrynę/Pakty/warianty z nowym seedem i settlementem; replay zachowuje też seed. Kuźnia pozwala zmienić konfigurację przed START, który dopiero tworzy seed i RunSession. Stare wyniki nadal są obsługiwane.

## D05 — Techniczny odbiór i późniejsze playtesty

Wymagane: verify, adekwatne regresje oraz krótki smoke obu doktryn na desktop/emulowanym mobile, wczesnego natarcia, pauzy, wydarzenia i wyniku. Testy chronią niezmieniony baseline, wczesną pełną grupę, powtarzalność do finału, priorytet populacji i brak utraty okazji. Samoocena łącznego zakresu musi być aktualna.

Pełne runy, ocena zabawy, globalny balans, p50/p95 oraz fizyczna macierz pozostają po stronie użytkownika i nie są PASS ani warunkiem technicznego `done`. Nie zmienia to sprzętowej bramki publicznego dema. Techniczne działanie nie potwierdza retencji ani uczciwości wyzwania; te oceni użytkownik po zmianie.

## Presety krótkiego smoke DEV

`doctrinePreset=iron-siege|holy-procession` rozpoczyna 1 s przed pierwszą zapowiedzią i pomija wcześniejsze spawny; nie daje trwałych nagród. `seed` ustala losowania. `synergyPreset=spores` daje Corruption. `terrainEvent=altar` razem z presetem uruchamia wydarzenie 0,5 s po starcie, by sprawdzić wstrzymanie i wznowienie. Sam preset wydarzenia nadal zaczyna po 1 s.

`doctrineProfile=fresh|old&metaSmoke=1` daje profil w RAM bez nadpisywania trwałego profilu; `old` zawiera historyczną wygraną. START bez `doctrinePreset` sprawdza faktyczny wybór. Log `[DOCTRINE_SMOKE]` pokazuje plan i faktyczną emisję.
