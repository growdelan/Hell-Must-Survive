# Pełna anatomia Wrót — PRD 018

Źródło: [PRD 018](../../prd/018-pelna-anatomia-wrot.md), plan M221–M227 w [ROADMAP](../../ROADMAP.md). Stan wdrożenia: STATUS/kod. Parametry są startowym projektem agenta; pełny balans pozostaje do playtestu.

## Wspólne reguły (O18-D01)

To rozszerzenie [aktualnego kontraktu czterech organów](hell-roots-organs.md), nie przeniesienie bazowych ataków Wrót. Każdy z dziewięciu upgrade’ów ma jeden organ. Ranga 0/off/eksperyment nie aktywuje dodatku. Ascended pozostaje na bazowej fortyfikacji; pięć nowych organów skaluje się rangą I–III, bez drugiego ukrytego mnożnika Ascended. Brak nowych synergii/proców (nowe Ścięgno nie udaje przyciągnięcia Wrót). Obrażenia używają istniejących źródeł/ledgerów, boss scalara i jednokrotnych nagród.

Nowe typy `sinew`, `vessel`, `nerve`, `eye`, `tongue`; oddzielne seedowane strumienie. Nowe punkty 300–650 od obrysu Wrót, clearance bryły 88 i odstęp 48; strefy dalekich ataków mogą się przecinać. Stare cztery zachowują 250–450 i obecne rezerwacje. Kolejność wspólnego zdobycia: stare typy, potem powyższe pięć. Kandydaci skończeni, brak miejsca → terminalny fallback; już umieszczone organy nieruchome. Przy późnym Pulse zachować rezerwację i kontrolę legalności. Jedna współdzielona sieć/BFS, do dziewięciu odbiorników i scalone trasy, bez dodatkowych komórek skażenia.

Stan/cykle należą do czystej domeny RunSession, scena dostarcza cel/HP/pozycję i wykonuje efekty, prezentacja tylko snapshot. Pauza zamraża wszystko; ranga nie odnawia cooldownu; koniec/restart czyści stan. Odłączenie blokuje nowe aktywacje, zegary płyną. Już rozpoczęta pułapka/odwet domykają efekt w zamrożonym miejscu i profilu; Oko wymaga utrzymania połączenia aż do strzału. Brak nadrabiania wielu ataków po dużym delta.

## Pięć organów (O18-D02)

| Organ / karta | Warunek i efekt | Rangi I / II / III |
| --- | --- | --- |
| Ścięgno Kajdan / Chains of Damnation | Dwie zwykłe jednostki lub jedna elita/boss w pobliżu uruchamiają 450 ms zapowiedź; potem ograniczona grupa otrzymuje obrażenia i więzy na 2 s. Bez teleportacji/pull; boss bez slow. | promień 145/165/185; cele 2/3/4; damage 16/22/30; cooldown 12/10/8 s; prędkość regular 0,3 / elita 0,65 |
| Komora Dusz / Soul Furnace | Rzeczywista śmierć w lokalnym kole napełnia zbiornik. Podejście gracza <=75 uwalnia zasób i leczy Wrota. Bez dodatkowych Souls/Corruption ani Ward; przy pełnym HP zachowuje ładunek. | promień zbioru 170/195/220; pojemność 3/4/5; leczenie za ładunek 0,20/0,25/0,30% max HP; cooldown wypłaty 10 s |
| Nerw Odwetu / Flames of Retaliation | Realna strata HP Lewiatana <=240 od organu wyzwala 450 ms napięcie i ognisty wybuch wokół organu. Samo uderzenie w Ward/unik nie wystarcza. | promień 170/190/210; damage 24/34/44; maks. 8 celów; cooldown 10/9/8 s |
| Oko Czatujące / Demonic Battlements | Automatycznie namierza elitę, potem dalszy cel (remis ID), ładuje 800 ms i trafia pojedynczym promieniem. Cel musi żyć i pozostać w zasięgu; zerwanie sieci anuluje. | zasięg 360/390/420; damage 28/36/44; cooldown 3,5/3/2,5 s |
| Język Piętna / Brand of Ruin | F/X lub klik z <=150 oznacza najbliższych wrogów; piętno podąża za nimi poza zasięgiem. Brak celu nie zużywa cyklu. | zasięg 230/260/290; cele 2/3/4; piętno 6/8/10 s; cooldown 14/12/10 s; bonus Brand 7/10/13% |

Cooldowny zaczynają się przy aktywacji; pierwsza gotowość natychmiastowa (Pęcherz zachowuje własne 18 s). Komora zbiera wyłącznie podczas połączenia; zebrane ładunki przetrwają odłączenie, ale bez sieci nie leczy. Wypłata liczona i atrybuowana przez istniejący Soul Furnace, ograniczona brakującym HP; brak leczenia martwych Wrót. Deduplikacja śmierci na wspólnej ścieżce rozliczenia i w runtime.

Więzy łączą się z pozostałym CC jako minimum, nie iloczyn; statusy mają ograniczenie do żywych ID. Piętno Języka, aura Brand i Głód Ruiny są jednym warunkiem Brand (nie trzema mnożnikami). Język nie generuje własnych eksplozji Ascended ani transferu Głodu. Odłączenie nie usuwa już nadanego piętna; TTL aktywnego czasu. F/X wybiera najbliższy połączony ręczny organ w zasięgu (także jeśli ładuje się), bez przypadkowego uruchamiania drugiego. Klik dotyczy wskazanego organu. Wejście podczas pauzy/modalów nie kolejkuje użycia.

## Oprawa i komunikacja (O18-D03)

- Pięć odrębnych atlasów 2×2: spoczynek / gotowość / aktywacja / recovery, wszystkie z tym samym pivotem. Malarskie pikselowe mięso, kość, korzenie jak obecne organy. Ścięgno: hakowate kostne palce i splecione ścięgna; Komora: pionowy ażurowy zbiornik z błędnymi duszami; Nerw: rozgałęziony rdzeń czerwonego żaru; Oko: pojedyncza źrenica między rogami; Język: zwinięty jęzor z runicznymi bliznami, nie druga paszcza.
- Atlas Języka ma szerszy prostokąt klatki ataku i odpowiednio węższy recovery (puste marginesy sąsiedniej komórki); adapter zachowuje skalę/pivot i nie obcina końcówki ani nie pokazuje fragmentu sąsiedniej klatki. Piętna korzystają z aktualnej siły rangi Brand, jak aura; liczba/czas piętnowania zamrożone przy aktywacji.
- Co najmniej odłączenie/przygotowanie/atak/odpoczynek czytelne w statycznej klatce. Animacje dopasowane do rzeczywistego efektu: zacisk/więzy, napełnienie/strumień dusz, napięcie/wybuch, otwieranie/wiązka, rozwinięcie/znaki nad celami. Bez obracania bryły, stałych ringów/napisów; maks. 8 wizualnych połączeń/organ, krótki sygnał na celu.
- Reduced motion wyłącza pulsowanie/skoki/ruch ozdobników, pozostawia klatki i krótkie statyczne sygnały. Mute nie usuwa informacji. Zasoby <=2048² każdy, pięć nowych atlasów łącznie <=12 MiB na dysku i <=40 MiB RGBA; istniejący rejestr assetów zawiera prompty/pochodzenie.
- Krótkie opisy PL/EN w kartach i kolekcji, pojedyncza czasowa wskazówka w istniejącej kolejce. Nie rozbudowywać HUD o pięć zegarów; ikony Wrót nadal opisują tylko Wrota.

## Odbiór (O18-D04)

Presety DEV `sinew`, `vessel`, `nerve`, `eye`, `tongue`, `all-organs`; `organs` również cały komplet. Panel testowy tworzy prawdziwe cele/połączenia, nie przestawia wyników mechaniki. Testy rang, limitów, czasu/pauzy/resetu, odłączenia, HP/śmierci i atrybucji. Krótki wyciszony smoke PL/EN, WebGL/Canvas 1280×720/844×390, reduced motion, restart/off i współistnienie. Pełne verify. Review read-only w tym oknie po implementacji; minimalne poprawki według address-review, powtórzenie aż brak uwag. Nie jest to niezależny reviewer. Pełny run/balans, ciężkie E2E, sprzęt i p50/p95 niezbadane, bez blokowania tego wewnętrznego przyrostu.
