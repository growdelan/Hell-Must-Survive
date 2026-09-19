# Organy Żywego Piekła — PRD 017

Rozszerzenie dla pozostałych pięciu ulepszeń: [PRD 018 / pełna anatomia](hell-roots-complete-anatomy.md). Jego reguły nowych odbiorników, tras i lokalnych efektów mają pierwszeństwo nad historycznymi limitami trzech/czterech organów poniżej; dotychczasowe cztery zachowują mechanikę.

Źródło: [PRD 017](../../prd/017-organy-zywego-piekla.md). Plan: [M213–M219](../../ROADMAP.md#aktywny-plan), zaimplementowany 2026-09-14; aktualna walidacja w [STATUS](../../STATUS.md). Decyzja użytkownika: wyraziste grafiki i cały ciąg wykonalny przez agenta bez zatwierdzania etapów, parametrów lub oprawy. Nie ma bramek pilota, storyboardu, GO ani niezależnego review. Publikacja/publiczne demo osobno; istniejące wymagania fizycznego sprzętu nie blokują tego przebiegu.

## Żółciowy Pęcherz — przyrost po M220

Uzgodnienie 2026-09-15: czwarty organ związany z Hellfire Moat, bez przenoszenia ani zatrzymywania fosy Wrót. Rangi I/II/III: promień kałuży 140/165/190, czas 5/6,5/8 s; spowolnienie 35%, podatność na ogień +25% w kałuży i przez 3 s po wyjściu. Spowolnienie tylko w kałuży, nie mnoży się z silniejszym CC; boss nie jest spowalniany. Ogień obejmuje fosę/burn, artylerię, odwet i Infernal Fire skażenia; nie obejmuje fizycznych macek, pożarć, Pulse ani obrażeń od samej żółci (kałuża ich nie zadaje). Bonus zachowuje istniejące źródło obrażeń i pojedyncze nagrody.

- Własne ładowanie 18 s aktywnego czasu, także przed pierwszym użyciem. Ranga nie resetuje zegara; profil kałuży zamrożony przy aktywacji. Odłączenie blokuje nowy atak, nie usuwa rozlanej kałuży; zegar odlicza dalej. Pauza zatrzymuje wszystko, nowy run zeruje stan. Jedna kałuża i ograniczona mapa żywych celów, bez kumulacji efektu i dodatkowych proców.
- Celowa aktywacja z odległości <=150: F, przycisk X pada albo klik/dotyk organu. Użycie jest uderzeniem Lewiatana z animacją; autoataki i samo stanie nie aktywują Pęcherza. Bez nowego wymaganego ulepszenia Lewiatana. Odrzucone uderzenie nie zużywa cooldownu; wejście z modala/pauzy nie jest kolejkowane.
- Oddzielny seed `hell-organs-bile`, zakres 250–450 od obrysu Wrót, stałe miejsce i terminalny fallback. Kolejność przy wspólnym zdobyciu: Pulse, Płuco, Gardziel, Pęcherz. Rezerwacja Pęcherza 190 + odstęp 48 chroni kałużę III; pozostałe organy zachowują pozycje. Brak miejsca nie wyłącza fosy.
- Produkcyjny raster: opróżniony/napełniony/wytrysk/kałuża, mięsisty worek, żebra, korzenie, żółtozielona ciecz. Animacja napełniania, bulgotanie, wgniecenie/rozbryzg i wysychanie. Reduced motion zachowuje stany bez cyklicznego falowania. Bez stałego podpisu i ringa; krótka wskazówka plus opis karty PL/EN. Atlas <=2048², nowy asset <=4 MiB; pochodzenie w istniejącym rejestrze.
- Walidacja: domenowe regresje rang, ręcznej aktywacji, cooldownu, odłączenia/pauzy/resetu, efektów i rozmieszczenia; pełne verify oraz krótki smoke z wyciszoną muzyką i SFX. Preset DEV `bile` i rozszerzone `organs`; bez nowych produkcyjnych draftów. Poza zakresem: smugi, reakcje łańcuchowe, pełny balans, ciężkie E2E, fizyczny sprzęt, commit/push i review.

## Pierwszeństwo i granice

Aktualne rozmieszczenie: Pulse, Płuco, Gardziel i Pęcherz losują kierunek wokół Wrót i odległość 250–450 jednostek od ich prostokątnego obrysu. Zastępuje osiem stałych punktów z odstępem 320 w starszych kontraktach. Każdy strumień seeda tworzy 64 kandydatów; wybierany jest pierwszy legalny po przetasowaniu. Zachowane: izolacja RNG, stały punkt do końca runu, rezerwacja Pulse i terminalny fallback przy braku miejsca. Kontrola granic/przeszkód używa promienia Pulse 96, Płuca 80, maksymalnej Gardzieli 130 i Pęcherza 190; między obszarami organów pozostaje co najmniej 48 jednostek. Dodanie Pęcherza nie przesuwa wcześniej umieszczonych organów. Starsze seedy nie zachowują dawnych pozycji, ale replay w tej wersji pozostaje powtarzalny.

**Aktualizacja 2026-09-15:** O17-D08 poniżej zastępuje w opisach M214–M219 i O17-D02–D07 wspólny cooldown, wybór jednego emitera i pierwszeństwo Wrót. Pozostałe reguły, geometria, obrażenia, assety i ograniczenia walidacji obowiązują. Opisy wcześniejszych milestone’ów dokumentują odbiór PRD 017 w `0fbfa1d`.

## O17-D08 — Niezależne cykle po playteście

### Doprecyzowanie Gardzieli po odbiorze M220

Decyzja użytkownika: organ przedpola pożera do 2/3/4 zwykłych przeciwników na rangach I/II/III, promień aktywacji i ugryzienia 110/120/130 zamiast 90. W czasie telegraphu zasysa najbliższych zwykłych wrogów z tego obszaru (najwyżej limit pożarć, 150 px/s); bez przyciągania elit/bossów, nowych proców synergii, przenikania przez Wrota i granice świata. Limit oraz promień zamrażane przy rozpoczęciu ugryzienia; zamknięcie nadal ocenia żywe cele w obszarze, bez gwarantowanego zabicia celu, który uciekł. Cooldowny, bazowa paszcza Wrót, obrażenia elit/bossów i tar pozostają bez zmian. Istniejąca grafika otwierającej się Gardzieli dostaje krótkie strużki zasysania, bez nowych assetów i redesignu rośliny. Reduced motion usuwa strużki, nie ruch mechaniczny przeciwników. Stała instrukcja Paszczy Otchłani znika z areny; opis i warunek pozostają w panelu synergii. Zastępuje wcześniejsze limity/geometrię organu oraz stały guide, nie pozostałe zasady D08.

- M220: Wrota zachowują własne bazowe ataki. Płuco i Gardziel mają niezależne cykle, każdy 150% cooldownu aktualnej rangi fortyfikacji (Płuco I 6750 ms, Gardziel I 27000 ms). Cykl zamraża długość przy aktywacji; ranga, odzyskanie połączenia i modale nie resetują zegara. Obrażenia, Ascension i warunki klas bez zmian. Dodatkowa siła ognia jest świadomą zmianą, nie neutralnym balansem.
- Płuco wymaga pełnego przejścia przez połączony organ; sektor/TTL 6000 ms pozostają. Strzał Wrót i pusty sektor nie zużywają przygotowania Płuca. Zużywa je wyłącznie udana salwa Płuca; po niej potrzeba następnego przejścia. Pełna pula nie rozpoczyna cyklu. Jedna wspólna, ograniczona pula pocisków i unikalne instanceId; przy jednoczesnej gotowości sloty najpierw dla Wrót, bez zwiększania pojemności.
- Gardziel rozpoczyna własne ugryzienie przy żywym celu nad organem, także podczas ataku Wrót. Maksymalnie dwa pending/obszary tar łącznie (po jednym na emiter). Po rozpoczęciu telegraph i pozycja pozostają ważne po odłączeniu; żadnych zaległych salw lub ugryzień. Cooldown odlicza aktywny czas również przy odłączeniu, ale bez połączenia nie wolno rozpocząć nowego ataku. Pauza zamraża wszystko, reset zeruje oba cykle.
- Paszcza Otchłani wybiera najbliższy kwalifikujący się telegraph dla trafionego przeciwnika (remis: Wrota), jeden pull i jeden proc na trafienie. Zamknięcia i damage przechodzą istniejący ledger, bez podwójnej nagrody. Jaja artylerii zachowują wspólne limity i unikalne ID impactów.
- Płuco: widoczny lokalny rasterowy wyrzut żaru przy wylocie dyszy, odrzut i powrót, kierunek zapamiętany po consume; bez wybuchu całego ekranu i nowych assetów. Reduced motion zachowuje krótki statyczny sygnał, bez odrzutu. Przygaszenie podczas ładowania odróżnia gotowość od cooldownu; brak stałych napisów/ringów. Ikony cooldownów Wrót nadal opisują wyłącznie Wrota, instrukcje kart i kolekcji PL/EN wyjaśniają niezależność i dłuższe cykle.
- Demo DEV ze wszystkimi trzema organami zachowuje normalne profile; udostępnia połączenie, cele i przejścia, w tym cel przy Wrotach do próby równoległych ataków. Nie wymusza draftów w produkcji. Poprawka CSS kart z rozmowy włączona w zakres. Pełny balans i fizyczne urządzenia pozostają niezbadane.

## Historyczny kontrakt M213–M219

O17-D01: niniejszy kontrakt zastępuje ograniczenie PRD 015 do jednego organu i projekcji tylko Pulse. Pozostała mechanika Pulse, rzeczywisty CorruptionGrid, brak HP/aggro/colliderów organów, rangi i ekonomia pozostają. Artyleria i Maw mogą działać z organu niezależnie od posiadania Pulse. NEXT-B i pozostałe LATER odroczone.

O17-D02: każdy z trzech typów ma najwyżej jeden organ i jeden runtime ataku fortyfikacji. Nie ma dodatkowych zegarów ataku, darmowego castu ani bonusu damage. TTL przygotowania Płuca jest czasem interakcji, nie drugim cooldownem. `VITE_HELL_ROOTS_ENABLED=0` wyłącza wszystkie organy i zachowuje bazowe fortyfikacje. Techniczne C0/P1 i izolacja starego harnessu nie zmieniają znaczenia.

O17-D03: wartości poniżej są startowymi decyzjami projektowymi agenta, nie wynikami playtestu. Agent może dostroić geometrię, TTL, odstępy i oprawę na podstawie smoke, zapisując przyczynę w tym kontrakcie. Nie zmienia liczby organów, modelu interakcji, bazowych profili obrażeń/cooldownów ani zakresu przez takie strojenie. Brak zadań oczekujących na decyzję użytkownika.

## M213 — rozmieszczenie i połączenie

- Typy `pulse`, `artillery`, `maw`, stabilne ID; stan należy do `RunSession` i `src/hellRoots/`, nie do sprite’ów. Snapshot każdego zawiera pozycję, własność, ujawnienie, połączenie topologiczne/operacyjne oraz właściwy stan interakcji.
- Rozszerzyć istniejące `HellRootsPlacement`, `HellRootsConnectivity`, `HellRootsRuntime`; nie tworzyć ogólnego frameworka budowania. Jeden wspólny cache osiągalnych komórek i najwyżej trzy oceny odbiorników. Trasy wyłącznie po rzeczywistym skażeniu, bez darmowych komórek.
- Zachować dotychczasowe źródła przy rzeczywistych GateBounds, 4-kierunkową sieć, kontakt odbiornika 32, rewizje grid/suppression, aktualizacje najwyżej co 100 ms i świeżą kontrolę przed rozpoczęciem ataku. Odłączenie jednego odbiornika nie zeruje dostępności pozostałych.
- Istniejąca pula kandydatów około 320 od obrysu Wrót pozostaje punktem wyjścia. Legalność obejmuje świat, przeszkody, ważne znaczniki oraz dojście; nie budować nowego pathfindingu. Oddzielne pochodne strumienie RNG dla nowych typów nie zużywają RNG draftu/walki ani starego Pulse.
- Rezerwować dotychczasowy legalny kandydat Pulse przed wyborem nowych miejsc, również gdy Pulse nie jest jeszcze posiadany; rezerwacja nie tworzy organu ani sieci. Przy jego późniejszym zdobyciu ponownie sprawdzić legalność według dotychczasowych reguł. Już umieszczone organy nigdy się nie przesuwają. Dla nowych typów odrzucać miejsca w odległości <= suma promieni stref interakcji + 48; dla Pulse rezerwować 96, Płuca 80, Gardzieli maksymalny biteRadius istniejącego profilu. Maksymalne promienie zapobiegają kolizji po awansie rangi.
- Jednoczesne zdobycie rozstrzyga kolejność pulse/artillery/maw. Brak legalnego punktu po skończonym przeglądzie kandydatów daje `placement_failed`, bez nieskończonych retry; fortyfikacja działa przy Wrotach. Ten sam seed, kolejność zdobywania i stan świata dają identyczne miejsca niezależnie od rozdzielczości.
- Organ ujawnia się po zdobyciu właściwego ulepszenia i zamknięciu obowiązkowych modali, do 1,2 s aktywnego czasu. Brak rangi oznacza brak widocznego organu. Kolejne rangi nie dodają organu ani nie odnawiają przygotowania.

## M214 — Płuco Oblężnicze / Siege Lung

O17-D04: wejście i wyjście, nie pobyt, przygotowują strzał. Startowe koło wejścia 56 jednostek, wyjścia 80. Zapamiętać punkt wejścia; uznać przejście po wyjściu, jeżeli tor przeciął wnętrze i wektor wejście→wyjście ma długość co najmniej 80. Kierunek to znormalizowany ten wektor. Uwzględnić przecięcie odcinka ruchu z kołem, aby szybki ruch nie gubił wejścia. Urodzenie/restart/resume z graczem wewnątrz nie uzbraja organu; potrzeba nowego pełnego przejścia. Powrót po tej samej stronie i drganie na granicy nie generują aktywacji. Nie łączyć toru przez teleport/reset lub modal.

- Tylko operacyjnie połączony organ zbiera przejście. Przygotowanie trwa 6000 ms aktywnego czasu. Kolejne poprawne przejście zastępuje kierunek i odnawia TTL, nigdy nie kumuluje salw. Utrata połączenia kasuje przygotowanie i częściowe przejście; powrót sieci ich nie odtwarza.
- Sektor ma 120° i promień `getInfernalArtilleryProfile(...).range`, mierzony od Płuca. Rozstrzyga tylko wybór celów nowej salwy. Zachować sortowanie gate attacker → elite → odległość → ID i istniejącą liczbę pocisków Ascended.
- W chwili gotowości wybierz organ, jeśli przygotowanie jest ważne i sektor ma legalny cel. W przeciwnym razie wybierz zwykłe Wrota, bez dodatkowego `advance`. Brak celów w obu miejscach nie zużywa cooldownu; przygotowanie może czekać do TTL. Rzeczywista salwa przy dowolnym emiterze zużywa przygotowanie. Pełna pula i `fired=0` nie zużywają go, TTL nadal płynie.
- Origin, sektor i cele salwy ustalane raz; częściowo dostępna pula zachowuje obecne reguły runtime’u, bez późniejszego dostrzeliwania brakujących pocisków. Cooldown/activation zmieniają się tylko przy `fired>0`.
- Po wystrzale pociski zachowują istniejące śledzenie celu, splash i limity. Odłączenie organu nie usuwa ani nie przenosi ich. Konieczne oddzielne wejście kandydatów nowej salwy od pełnej listy celów pocisków w locie: filtrowanie sektorem całej listy `advance` uszkodziłoby tracking i splash.

## M216 — Gardziel Przedpola / Forefield Maw

O17-D05: gotowy runtime najpierw sprawdza obecny selektor celu przy Wrotach. Jeśli ma legalny cel, wybiera Wrota. Inaczej sprawdza połączoną Gardziel: co najmniej jeden żywy cel dowolnej istniejącej klasy w kole o promieniu bieżącego `biteRadius` wokół organu. Nie wymaga grupy ani obecności gracza; grupy zwiększają okazję do wykorzystania istniejącego limitu pożarć.

- Organ rozpoczyna telegraph dokładnie w swoim stałym środku. Wrota zachowują dotychczasowy telegraph w pozycji wybranego celu. Nie udawać GateBounds wokół Gardzieli.
- Wybór emitera, środek, profil i Ascension są zamrożone przy rozpoczęciu telegraphu. Wtedy zaczyna się wspólny cooldown, jak obecnie. Późniejsze odłączenie, ruch celu lub zagrożenie Wrót nie przenoszą i nie anulują już rozpoczętego ugryzienia. To granica pierwszeństwa Wrót, nie obietnica ratunku w dowolnym momencie.
- Przy zamknięciu rozliczyć rzeczywistych żywych mieszkańców koła zgodnie z istniejącym resolverem: limit zwykłych pożarć, wybór elite/boss i ich obrażenia bez zmiany. Puste koło jest legalnym pudłem, bez refundu cyklu. Bez drugiego ataku na klatce zamknięcia.
- Ascended zachowuje istniejącą smołę/tar, czas, promień i spowolnienie oraz odporność bossa. Powstaje w rzeczywistym miejscu ugryzienia i nie wymaga późniejszego połączenia. Zakaz dodatkowego CC dotyczy nowych premii organu, nie usunięcia istniejącego efektu rangi.

## M215/M217 — produkcyjna oprawa

O17-D06: wyraziste nowe rastry są obowiązkowym wynikiem, nie placeholderem pozostawionym do ręcznej wymiany. Generowanie/opracowanie odbywa się podczas implementacji z dostępnym narzędziem obrazowym i istniejącymi assetami jako referencją. Agent sam wybiera i poprawia warianty, bez proszenia o storyboard lub akceptację. Brak produkcyjnych grafik nie jest PASS; rzeczywistą awarię narzędzi należy raportować, a nie nazywać bramką użytkownika.

| Cecha | Płuco | Gardziel |
| --- | --- | --- |
| Sylwetka | Asymetryczny worek z żebrami i jedną szeroką dyszą | Niska szeroka szczelina, dwie przeciwstawne szczęki |
| Materiał | Zwęglona tkanka, kostne żebra, bursztynowy żar wewnątrz | Ciemne mięso, jasne zęby, głęboka bordowa jama |
| Przygotowanie | Rozprężenie worka, ustawienie dyszy zgodnie z sektorem | Rozwarcie szczęk i napięcie tkanki w obszarze ugryzienia |
| Atak | Krótki skurcz i odrzut dyszy | Wyraźne zamknięcie, potem rozluźnienie |
| Brak połączenia | Zapadnięcie worka, wygaszony żar | Rozluźniona, przygaszona jama |

- Zachować malarski organiczny styl, perspektywę i oświetlenie obecnego `public/assets/hell-roots/organ-v1.png`. Pulse pozostaje wizualnie i mechanicznie rozpoznawalny. Nowych typów nie różnicować samym kolorem.
- Każdy nowy organ ma co najmniej stany idle, disconnected/suppressed, prepared/telegraph, attack i recovery; animacje klatkowe lub ograniczony ruch warstw rasterowych. Nie obracać całej bryły z cieniem w sposób łamiący perspektywę: kierunek Płuca reprezentuje warstwa dyszy/wersje kierunkowe. Przygotowanie odczytywalne ze statycznej klatki.
- Transparentne tło bez poświaty po wycięciu, wspólny pivot, brak obciętych klatek. Sprawdzić w grze na skażonej i nieskażonej ziemi przy normalnej skali, także w 844×390. Gardziel używa jednej reprezentacji zamknięcia; dotychczasowy ogólny VFX nie może dublować szczęk.
- Bez stałych ringów, podpisów i strzałek. Zapowiedź Gardzieli jest czasowym sygnałem realnego ataku i musi odpowiadać jego zasięgowi. Żyły podporządkowane telegraphom i jednostkom; najwyżej trzy trasy, wspólne odcinki nie rozjaśniane wielokrotnie.
- `HellRootsArt`, istniejący manifest/preload `GameArt` i `HellRootsPresentation` ładują rastry w `public/assets/hell-roots/`. Atlas najwyżej 2048×2048; nowa grafika łącznie <=4 MiB na dysku i <=32 MiB rozkodowanych tekstur. Unikać pełnego atlasu na każdy kierunek. Pochodzenie/prompty w istniejącym rejestrze assetów, bez nowego raportu walidacji.
- Reduced motion wyłącza cykliczne falowanie i gwałtowny odrzut, zachowuje kierunek, rozwarcie i końcowy stan ataku. Mute nie odbiera informacji; reuse istniejących SFX przez mikser, bez nowego pakietu audio. Brak migających pełnoekranowych efektów.

## M218 — synergie, HUD i atrybucja

O17-D07: `gate_artillery` i `gate_maw` oraz bazowa klasyfikacja damage pozostają. `emitterId` opisuje pochodzenie miejsca, nie nowe źródło nagród. Jeden ledger i jedna śmierć w prawdziwej pozycji, bez powielania Souls, Corruption i on-kill.

- Żywa Artyleria sprawdza skażenie/tłumienie w realnej pozycji impactu przed skutkami jego zabójstw, nie przy organie. Zachować instanceId, limity jaj i odstępy. Odłączenie Płuca po strzale nie blokuje poprawnego proca w legalnym impact.
- Paszcza Otchłani korzysta z rzeczywistego telegraphu jedynego runtime’u Maw, także przy Gardzieli. Zachować wymóg receptury, okno macki, promień +100, pull z profilu, brak przesuwania bossa i kolizje. Sam organ bez tej synergii niczego nie przyciąga.
- Moat, Chains, Brand i Soul Furnace nie przenoszą swoich aur do organów. Receptury i progi pozostają; nie rozszerzać pozostałych synergii.
- Zaktualizować anchor podpowiedzi NEXT-A do rzeczywistego telegraphu/emitera tam, gdzie stary anchor Wrót wprowadza w błąd. Nie tworzyć nowej kolejki porad ani panelu. Jedna krótka wskazówka organu naraz, niżej niż alarmy i obowiązkowe komunikaty.
- Teksty PL/EN: „Przebiegnij przez Płuco w stronę natarcia” / „Cross the Lung toward the incoming enemies”; „Zwab wrogów nad Gardziel” / „Lure enemies over the Maw”. Karty i kolekcja krótko opisują działanie oraz pierwszeństwo Wrót dla Maw.
- Cooldowny nadal jedna ikona/fortyfikacja według PRD 016. Stan przygotowania pokazuje organ, nie nowy zegar HUD. Istniejący odczyt emitera Pulse nie udaje globalnego wyboru dla wszystkich organów. Nie zmieniać Q/E i fokusu Tab.

## M219 — integracja i walidacja

- W każdej klatce: zatwierdzone wejście i grid/tłumienie → aktualna dostępność i przejście → pojedynczy wybór nowego ataku → pojedyncze advance danego runtime’u → trafienia/nagrody → snapshot. Paszcza Otchłani zachowuje granicę okna `getPullTelegraph(delta)` przed zamknięciem; nie dodawać drugiego advance w adapterze.
- Pauza zamraża TTL/cooldown/telegraph/lot; restart i koniec czyszczą stan przejścia, przygotowania, snapshoty, pule prezentacji i listenery. Utrata wejścia przez modal unieważnia tylko niedokończone przejście, nie resetuje już przygotowanej salwy. Replay tworzy świeży run z seedem; nie deklarować deterministyczności całej gry na podstawie nowego modułu.
- Rozszerzyć istniejący mechanizm presetów DEV o sam organ artillery, maw i wszystkie trzy z opcjonalnymi składnikami synergii. Produkcja ignoruje presety; normalne cztery Gate Drafty i RNG ofert pozostają.
- Regresje w najbliższych istniejących testach: Pulse-only/off, niezależność sieci, granice ruchu i TTL, pusty sektor, pełna pula, Ascension, odłączenie przed/po rozpoczęciu ataku, priorytet Wrót, klasy celów, realny impact/pull, pauza/reset i deduplikacja. Nie testować trywialnych przypisań ani pisać testów harnessu.
- Pełne `./scripts/verify.sh`; krótki smoke agenta EN/PL, WebGL/Canvas, 1280×720 i 844×390, uzyskanie/przygotowanie/atak/odłączenie każdego organu, współistnienie, modale, restart, mute/reduced motion. Dostępna emulacja ruchu/dotyku nie jest wynikiem z fizycznego urządzenia.
- Porównać kontrolowany scenariusz off/Pulse-only/całość, szukając duplikatów i regresji bazowych ataków; bez pełnego runu i pomiarów p50/p95. Zmierzyć rozmiar plików/tekstur; inspect konsoli i brak zasobów. Agent naprawia znalezione regresje zakresu przed zakończeniem.
- Brak bramek udziału użytkownika nie oznacza pomijania błędów technicznych. Wyniki i ograniczenia zapisać zwięźle w STATUS, bez nowych katalogów raportów. Pełne playtesty, fizyczne urządzenia, ciężkie E2E i globalny balans pozostają niezbadane.

## Rozstrzygnięcia i ryzyka

Realizacja: `RunSession` posiada `HellOrgans` i `SiegeLung`; istniejący Pulse pozostaje w dotychczasowym runtime. `HellRootsConnectivity` współdzieli drzewa osiągalności, a `HellOrgansPresentation` scala odcinki tras. Późny Pulse ponownie sprawdza znaczniki także względem już umieszczonych organów. Bazowe parametry D04/D05 bez strojenia obrażeń i cykli. Kierunek reprezentuje obracana dysza, Gardziel atlas rest/open/closed; przy disconnected skala Płuca 0,9 i alfa 0,5. [Pochodzenie, rozmiary i finalne prompty](../validation/hell-roots/README.md#rejestr-nowych-assetów-prd-017-2026-09-14).

Diagnostyka DEV: `?synergyPreset=artillery|maw|organs` korzysta z normalnej sceny; `organsSmoke=1` dodaje jawne przyciski przygotowania prawdziwej siatki, przejścia i celów oraz odłączenia. Output/log opisuje rzeczywiste przygotowanie, emiter i aktywacje; nie symuluje PASS. Presety nie występują w produkcyjnym wyborze ulepszeń. `renderer=canvas`, `hellRootsReducedMotion=1`, `hellRoots=off` są istniejącymi opcjami DEV.

Otwarte parametry PRD 017 rozstrzygnięto O17-D03–D07; nie pozostają produktowe TODO blokujące realizację. Najważniejsze ryzyka: kierunek przejścia na małym ekranie, wydajność trzech tras, priorytet paszczy w dynamicznym natarciu i wzrost skuteczności synergii. Ograniczenia: szeroki sektor, wspólny cache, zamrożony telegraph, realne miejsca efektów i niezmienione budżety ataków. Ocena frajdy po pełnym playteście nie jest kryterium `done` tego przebiegu.
