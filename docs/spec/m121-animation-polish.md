# M121 — Animacje Wrót, Corruption i ataków Gabriela

Status: `done`, 2026-09-03. Branch: `codex/poprawki-animacji`, baza: `v0.8.4` (`cf61e13`), wydanie: `v0.8.5`. Implementacja A–E, walidacja, review i zaakceptowane poprawki są wykonane. Użytkownik potwierdził smoke i odbiór wyglądu.

Źródło zakresu: rozmowa i pięć głównych pozycji przeglądu animacji z 2026-09-03, bez nowego PRD. Dokument doprecyzowuje [kontrakt PRD 007](prd-007-animation-vfx-audio.md). Punkty odniesienia jakości to zaakceptowane [Hellfire Moat M117](m117-hellfire-moat-animation.md), [Infernal Spines M120](m120-infernal-spines-animation.md) oraz obecne animacje Gluttony/Abyss.

## Cel i stan wyjściowy

Zastąpić wybrane nieruchome lub wyłącznie skalowane efekty animacjami, w których zmieniają się kształt i materiał: szczęki gryzą, kolce wyrastają, płomienie falują, szczelina pracuje, a atak bossa ma czytelny kierunek i przebieg. Ruch ma być widoczny przy zwykłej prędkości gry już na pierwszej dostępnej randze lub progu.

Dotychczasowy przegląd obejmował kod i wybrane rastry, a nie nowe nagrania wszystkich efektów w ruchu. Przed implementacją zapisano porównywalny stan bazowy w kontrolowanej zwykłej scenie; nie traktować diagnozy struktury kodu jako zakończonego odbioru wizualnego.

| Punkt odbioru | Stan wyjściowy | Docelowy rezultat |
| --- | --- | --- |
| A — Maw Beneath the Gate | `maw_open.png` jest wyświetlany przez około 280 ms i przygasa; dodatkowe trafienia używają skalowanego obrazu. Brak ruchu szczęk; sam raster odstaje ostrością i płaskimi elementami. | Spójna z grą paszcza: rozdarcie podłoża, otwarcie, mocny zacisk szczęk i zapadnięcie. |
| B — Infernal Brood: ogień i kolce Corruption | `infernal-fire` i `infernal-spikes` są pojedynczymi klatkami atlasu; kolce mają dodatkowy skalowany impakt. To inny efekt niż Infernal Spines Lewiatana z M120. | Lokalnie animowane płomienie na aktywnych celach oraz wyrastanie, trafienie i kruszenie kolców z ziemi. |
| C — Flames of Retaliation i impakt Infernal Artillery | Odwet powiększa raster przez około 220 ms; impakt artylerii wygasza obraz przez około 180 ms. Osobne ścieżki trafień dodają skalowane rastry. | Dwa rozróżnialne wybuchy z zapłonem, maksimum płomienia i rozpadem w żar/dym. |
| D — Abyssal Dominion: szczelina i przyciągnięcie | Trzy nieruchome obrazy etapów w 360-ms oknie prezentacji; przyciągnięcie używa skalowanej klatki. | Rozdarcie, ruch wnętrza szczeliny i zamknięcie oraz krótki efekt skierowany do jej środka. |
| E — cztery ataki Gabriela | `charge`, `wide-strike`, `aura` i `beam` wykorzystują statyczne rastry z alpha/skalą. Przygotowanie promienia jest rozciągniętym obrazem, a rezultat osobnym obrazem na celu. | Smuga szarży, kierunkowe cięcie, żywa aura i promień ze źródłem przy bossie, przebiegiem wzdłuż osi ataku i wygaszeniem. |

M121 pozostaje jednym zamówionym milestone'em z pięcioma oddzielnie ocenianymi punktami A–E. Żaden punkt nie jest opcjonalny; `done` wymaga ukończenia całego zakresu. Efekty pomiotu wymienione w rozmowie jako dalszy kandydat nie wchodzą do M121.

## Kontrakt prezentacji

### A — paszcza Wrót

- Nowy raster i klatki zachowują groteskowy, organiczny styl oraz perspektywę areny; usunąć rozmycie i płaskie trójkątne elementy starego obrazu. Zmiana rozmiaru całej otwartej paszczy nie zastępuje pracy szczęk.
- Przygotowanie może pokazać krótkie pękanie i otwieranie podłoża w istniejącym oknie przygotowania runtime'u. Nie dodaje czasu oczekiwania ani geometrycznego znacznika promienia. Zacisk jest uruchamiany przez istniejące `closure`, a nie przez callback końca animacji.
- Paszcza pozostaje w zatwierdzonym punkcie ataku, także gdy wróg odchodzi, zostaje przyciągnięty albo ginie. Nie śledzi celu po wyborze obszaru. Pozostałość Ascended zachowuje dotychczasowe położenie, czas, zasięg i spowolnienie smoły.
- Normalny run, rezultat trafienia per cel oraz showcase nie mogą nakładać starej otwartej paszczy na nową sekwencję ani ponownie uruchamiać pełnego ugryzienia dla każdej ofiary tego samego `closure`.

### B — ogień i kolce Infernal Brood

- Płomienie zmieniają kształt lokalnie i mają przesunięte fazy na różnych celach. Faza jest stabilna dla danego efektu/celu; nie resetuje się co klatkę. Ogień respektuje aktywność Corruption, Exorcism, śmierć i usunięcie jednostki, bez dodawania nowego statusu burn.
- Kolce wyrastają z miejsca zdarzenia na podłożu, mają wyraźny impakt i rozpadają się. Nie łączą Lewiatana z celem i nie używają jego poprawionego VFX jako zamiennika innej zdolności.
- Obecny proc kolców wybiera jeden legalny cel. Dekoracyjne odpryski nie sugerują kilku dodatkowych trafień ani nowego obszaru obrażeń. Próg 70% wzmacnia prezentację zgodnie z obecnym efektem, bez zmiany liczby celów.

### C — eksplozje Wrót

- Flames of Retaliation zachowuje punkt zatwierdzonego odwetu; ma charakter krótkiego wyrzutu płomieni. Infernal Artillery pokazuje uderzenie pocisku w punkt impaktu, rozbłysk i rozpad. Efekty różnią się sylwetką lub przebiegiem, a nie tylko tintem.
- Zakres obejmuje wybuch i jego bezpośrednie trafienia. Lot pocisków, wystrzeliwanie, targetowanie i burn zachowują obecne reguły. Rangi I–III oraz Ascended korzystają z prawdziwych parametrów zdarzenia.
- Ujednolicić tylko ścieżki prezentacji tych wybuchów: `showRetaliationBurst`, `showInfernalArtilleryImpact` i odpowiadające im warianty `GateActionVfx`. Uniknąć starego dużego obrazu pod nową sekwencją i multiplikowania pełnego wybuchu przez liczbę trafionych celów.

### D — szczelina Otchłani

- Szczelina ma płynny przebieg otwarcie → aktywność → zamknięcie z ruchem krawędzi lub wnętrza. Zachowuje paletę i materiał Abyssal Dominion. Trzy podmieniane nieruchome ilustracje nie spełniają celu.
- Efekt przyciągnięcia wskazuje środek konkretnego riftu. Mechaniczne obrażenia i przesunięcie pozostają jednorazowym skutkiem istniejącego zdarzenia; animacja nie dodaje kolejnych ticków, ciągłego zasysania ani opóźnienia przemieszczenia.
- Respektować brak przesunięcia bossa i istniejące reguły elit. Zanik nie pozostawia aktywnej plamy sugerującej dalsze zadawanie obrażeń.

### E — ataki Gabriela

- `beam`: przygotowanie i wykonanie tworzą spójną, kierunkową prezentację od pozycji bossa wzdłuż zatwierdzonej osi ataku. Krótki rozbłysk na celu nie zastępuje promienia. Długość i grubość wynikają z istniejącej geometrii ataku; efekt wygasa bez pozostawiania aktywnej strefy.
- `wide-strike`: widoczny ruch łuku cięcia w kierunku wybranym przez bossa; nie obraca się za poruszającym się graczem po zatwierdzeniu ataku.
- `charge`: dynamiczna smuga od pozycji sprzed szarży do jej zatwierdzonego końca i impakt. Zachować obecne natychmiastowe przemieszczenie ciała bossa; animacja smugi nie dodaje ruchomego collidera ani kolejnych trafień.
- `aura`: lokalny ruch energii i narastanie/zanik zgodne z przygotowaniem oraz wykonaniem. Aura pozostaje pod jednostkami zgodnie z `PresentationDepth`; nie zmienia czasu buffa ani zadawania obrażeń.
- Wszystkie cztery VFX zachowują złotą/świetlistą tożsamość Gabriela i współpracują z istniejącym animatorem sylwetki. Bez redesignu postaci, nowych ataków, zmian wejścia, eskorty, purge, przejścia fazy lub śmierci.

## Wspólne granice i decyzje techniczne

- To przyrost prezentacji w TypeScript i Phaser 3, bez nowych zależności. Niewielkie sprite sheety z prawdziwą przezroczystością i lokalne animowane warstwy są podstawą; tweens wspomagają ruch, lecz samo skalowanie/obrót/alpha całego rastra nie stanowi odbioru A–E.
- Nowe zasoby umieścić w `public/assets/fx/gate/`, `public/assets/fx/corruption/` i `public/assets/fx/enemies/`, a preload prowadzić przez `GameArt.ts`. Preferować osobne arkusze, jeśli podmiana klatek wspólnego atlasu zmieniałaby nieobjęte zakresem efekty. Nie usuwać współdzielonego rastra, dopóki potrzebuje go np. reakcja Wrót na trafienie lub smoła.
- Dokładne wymiary, liczba klatek, FPS i czasy czysto wizualnego wygaszania są parametrami implementacji dobieranymi na nagraniach. Źródło/prompty i faktyczne wymiary zapisano poniżej; sprawdzić brak namalowanego tła, uciętych klatek i drgania punktu zakotwiczenia.
- Rozliczenia domenowe pozostają autorytetem: bez zmian cooldownów, momentów i wartości obrażeń, RNG, celów, zasięgów, kolizji, pull, devour, burn, buffów, progów progresji oraz wyników runu. Prezentacja zachowuje pozycje potrzebne po przemieszczeniu lub usunięciu celu.
- Szczególna pułapka: `createCorruptionOffenseEffect` obecnie uzależnia wykonanie trafień od przyjęcia efektu przez istniejącą pulę. Nie wydłużać zajęcia tej puli ani nie zmieniać jej limitu w celu wydłużenia animacji, bo zmieniłoby to odrzucanie proców. Ewentualny dłuższy wizualny zanik musi mieć osobny, ograniczony cykl życia i nie wpływać na wynik przyjęcia zdarzenia.
- Pule są ograniczone i resetują klatkę, transformacje, tint, alpha oraz animację. Wyczerpanie dodatkowej puli dekoracji nie może zmieniać mechaniki ani nadpisywać własnej aktywnej animacji przez sąsiedni efekt. Bez alokowania nowych obiektów co klatkę i bez używania RNG rozgrywki do dekoracji.
- Animacje świata korzystają z aktywnego czasu runu i zatrzymują się przy pauzie, modalu, utracie fokusu oraz mobilnym portrait. Wznowienie kontynuuje przebieg; zakończenie runu, restart/replay i zamknięcie sceny sprzątają efekty oraz callbacki.
- Normalny run i istniejące showcase używają tej samej pełnej ścieżki prezentacji, z prawdziwymi punktami źródła/celu i etapami. Samo ulepszenie showcase nie spełnia zakresu.
- Poza zakresem: audio, screen shake i dodatkowe pełnoekranowe błyski, UI, nowe gameplayowe telegraphy geometryczne, ogólny refaktor VFX, postacie i efekty zwykłych przeciwników, Crimson Dominion, narodziny Impów, progi/wybór specjalizacji, Living Carcass/infekcja/narodziny i inne efekty pomiotu, pozostałe fortyfikacje oraz ponowna zmiana M117/M120. Numer kolejnego wydania, commit, push i publikacja pozostają osobnym poleceniem.

## Kolejność wykonania i odbiór

1. Przed edycją kodu nagrać A–E w zwykłej scenie, przy 1× czasu, i zachować porównywalne ustawienia. Ustalić punkty zakotwiczenia, bieżące limity puli i wielokrotne ścieżki emitowania efektów. Materiały implementacji zapisywać lokalnie w `.playtest/m121/`.
2. Wykonać i sprawdzić A (paszcza), następnie B (ogień/kolce Corruption), D (rift), C (wybuchy Wrót), E (ataki Gabriela). Dla każdego punktu domknąć asset, integrację normalnego runu, showcase i celowany smoke przed przejściem dalej; nie budować z góry uniwersalnego frameworka.
3. Dla każdego punktu A–E przedstawić nagranie przed/po w normalnym tempie z co najmniej trzema pełnymi aktywacjami; dla ognia pokazać co najmniej 10 sekund ciągłej pracy. Nagrania mają pokazać zmianę kształtu/materiału i pełny koniec animacji. Użytkownik ocenia wygląd przed oznaczeniem M121 jako `done`.
4. Rangi I–III i Ascended sprawdzić dla trzech zmienianych fortyfikacji; brak ulepszenia nie uruchamia VFX. Dla Corruption sprawdzić legalną aktywację ognia i ofensywy na progach 5/20/40/70%, tłumienie oraz wyjście z aktywnego obszaru. Dla Gabriela sprawdzić wszystkie cztery ataki w obu fazach, trafienie/chybienie i ukośne kierunki.
5. Smoke produkcyjnych rastrów: Chromium WebGL desktop `1280×720` i emulowane mobile landscape `844×390`, spokojna scena i walka na Corruption z pomiotem przy Wrotach; cel regularny, elita i Gabriel, brak celu, śmierć celu, pauza/wznowienie i restart/replay. W Canvas wykonać reprezentatywny smoke każdej rodziny. Brak błędów preloadu, runtime/konsoli, widocznych szwów i ucinania kluczowych faz.
6. Sprawdzić wspólnie dotychczasowe M117/M120, Gluttony/Abyss i nowe VFX. Po ponownym użyciu puli oraz co najmniej trzech restartach liczba obiektów, listenerów i timerów wraca do stabilnego poziomu. Zachować warstwy M119 i ground auras; nowe efekty nie zasłaniają trwale Lewiatana, mobków ani Wrót.
7. Na porównywalnej bazie i nowej wersji zmierzyć co najmniej 30 sekund aktywnej, reprezentatywnej końcówki z rzeczywistymi mobkami, bossem i fortyfikacjami. Cel projektu: 60 FPS desktop / minimum 30 FPS emulowane mobile. Zapisać renderer, urządzenie, obsadę sceny, FPS/p95 czasu klatki oraz przyrost rozmiaru i pamięci tekstur; pomiar pustej areny nie zastępuje obciążenia. Niespełniony cel jest jawnym problemem, nie podstawą do zmiany balansu.
8. `./scripts/verify.sh`, `git diff --check` i niezależne read-only review implementacji. Wykorzystać istniejące testy domenowe; nowy lub rozszerzony test tylko dla wskazanej realnej regresji albo niechronionej logiki, np. wyrównania promienia po ruchu źródła czy wpływu zajętej puli na proce. Wyglądu nie testować asercjami indeksów klatek ani mocków Phasera. Zapisać wyniki i ograniczenia w `STATUS.md`.

Kontrolowane smoke i emulacja nie stanowią testu na fizycznym telefonie ani przekrojowej oceny balansu. Nie ma rozpoznanego blokera implementacji; odbiór został zakończony. Dobór klatek, FPS i pojemności dodatkowych puli rozstrzyga implementacja na podstawie powyższego odbioru, bez osobnej decyzji produktowej.

## Wykonana implementacja i walidacja — 2026-09-03

Wdrożono A–E w `GameArt`, `GateActionVfx`, `CorruptionActionVfx`, `GabrielActionVfx` i integracji `RunScene`. Pozostałe atlasy zachowano dla nieobjętych zakresem efektów. Pełne ugryzienie/wybuch pojawia się raz na zdarzenie, bez dodatkowego dużego rastra dla każdej ofiary. Źródło szarży jest kopiowane przed przemieszczeniem bossa. Nowe animacje korzystają z istniejących pul, a paszcza dodatkowo z jednego leniwie utworzonego obrazu przygotowania. Zajęcie mechanicznej puli Corruption nadal trwa 360 ms.

### Zasoby i odtwarzanie

Wszystkie sześć PNG pochodzi z narzędzia imagegen i ma faktycznie `1254×1254`, RGBA z prawdziwą przezroczystością. Phaser odczytuje siatkę `4×4`, klatki `313×313`; dwa końcowe piksele arkusza pozostają poza siatką. Odrzucono wariant paszczy z namalowaną szachownicą; przezroczystość poprawiono kolejną edycją imagegen. Po review próby korekty marginesów kolców i eksplozji przez imagegen odrzucono z powodu namalowanego tła lub zmienionego układu. Oryginalne arkusze z prawdziwą alfą przeskalowano i wycentrowano skryptem w środkowych 70% każdej komórki, bez zmiany kolejności i stylu klatek. Kontrola pikseli potwierdza zero alfa `>10` na granicach `313/626/939`. Pełne [prompty generowania i edycji](m121-imagegen-prompts.json) zachowano w repo; oczekiwany rozmiar zapisany w pierwszym prompcie nie jest faktycznym rozmiarem wyniku.

| Asset w `public/assets/fx/` | Klatki i czas |
| --- | --- |
| `gate/maw-bite-sheet-v2.png` | Otwarcie 0–6 w istniejącym przygotowaniu; zacisk/zapadanie 7–15 przez 500 ms po `closure`. |
| `corruption/fire-sheet-v2.png` | Pętla 16 klatek co 70 ms; stabilne przesunięcie fazy według ID celu. |
| `corruption/spikes-sheet-v2.png` | 16 klatek erupcji/kruszenia w 360 ms. |
| `corruption/rift-sheet-v2.png` | 16 klatek w 360 ms; spłaszczony obraz na podłożu, mała smuga pull porusza się do centrum przez 300 ms. |
| `gate/explosions-sheet-v2.png` | Dwie sekwencje po 8 klatek, po 480 ms: niski czerwony wyrzut odwetu i gorący wybuch artylerii. |
| `enemies/gabriel-attacks-sheet-v2.png` | Cztery sekwencje po 4 klatki; wykonanie 400 ms, aura 600 ms; przygotowanie respektuje dotychczasowe czasy ataków. |

Łącznie nowe PNG: **9 219 151 bajtów (9,22 MB)**. Sześć pełnych tekstur RGBA8 wymaga około **36 MiB** bez mipmap i narzutu sterownika. Pomiar obejmuje także zachowane, współdzielone stare zasoby; preload ładuje nowe arkusze raz.

### Wyniki i materiały

- `./scripts/verify.sh` PASS: 85 plików / 638 testów, oba typechecki i build. Pozostaje znane ostrzeżenie Vite o głównym chunku około 1,59 MB. Testy geometrii wykrywają utratę źródła/końca ukośnego promienia po ruchu bossa i niepełne ostrzeżenie strefy obrażeń szarży; test cyklu showcase chroni moment dźwięku wykonania. Regresja sześciu PNG dekoduje ich RGBA i sprawdza wymiary, 16 niepustych komórek oraz przezroczyste granice `313/626/939`. Rozszerzony test Wrót chroni pełną pulę i wznowienie animacji. Przebieg riftu jest sprawdzany w rzeczywistym `RunScene`, bez asercji indeksów klatek i mocków Phasera. Reguły rang I–III/Ascended oraz progi ofensywy są pokryte istniejącymi testami domenowymi.
- Kontrolowany smoke integracji rzeczywistego `RunScene`: wszystkie cztery ataki Gabriela w fazach 1/2, trafienie i chybienie, obrażenia 110/82/48/150, cooldowny 2200/1500 ms; ogień na progach 5/20/40/70% z przełączanym stanem podłoża i Exorcism; brak obrażeń przy odrzuconym procu i zwolnienie puli dokładnie po 360 ms PASS. W próbie ognia wejścia siatki/tłumienia były kontrolowane, a faktyczne obrażenia i widoczność sprawdzano w scenie.
- Smoke WebGL desktop `1280×720`, mobile `844×390` i Canvas PASS: dziewięć sekwencji (A–E z osobnymi atakami Gabriela), zatrzymanie klatki/pozycji/alpha przy pauzie, wznowienie i pełne wygaszenie. Trzy kolejne restarty w każdym trybie: stabilnie 748/584/748 obiektów, 36 listenerów i zero timerów testowej sceny, bez błędów konsoli. Próby restartu czekają na zakończenie `create`, żeby nie porównywać częściowo zbudowanej sceny.
- Showcase `gate-maw-brand` R1, `gate-fire` R2, `gate-artillery` R3 (Ascended), `infernal-brood`, `abyssal-dominion` i `gabriel` PASS, bez błędów i nieoczekiwanej pauzy. Pełny 19-sekundowy cykl Gabriela potwierdził przygotowanie i wszystkie cztery sekwencje; promienie obszarów w showcase pochodzą z tych samych stałych co normalne ataki. Logi: `showcase.log` i `showcase-gabriel.log`.
- Nagrania bazowe `before-*.webm` i końcowe `after-*.webm`: pięć rodzin, co najmniej trzy aktywacje w tempie 1×, 11 s na rodzinę oraz 18 s dla czterech ataków bossa. Ogień działa ciągle przez co najmniej 10 s. Materiały powstały w normalnym `RunScene` przy kontrolowanym wymuszaniu zdarzeń/cooldownów, bez pełnego rozgrywania progresji. Zrzuty `peak-*` pokazują fazy aktywne; ocena użytkownika pozostaje wymagana.
- Dowody lokalne: `.playtest/m121/` — `before.mjs`, `after.mjs`, `smoke.mjs`, `functional.mjs`, `performance.mjs`, logi, PNG i WEBM; pełna walidacja w `verify.log`. Nie są częścią repozytorium.

Porównanie po 30 s aktywnej sceny: 48 początkowych jednostek, 42 po devour, Gabriel, cztery fortyfikacje R3/Ascended (w tym M117), Corruption 70%, rzeczywiste AI. Apple M1, Chromium, ANGLE Metal. Liczba obiektów nowej wersji jest o jeden większa przez obraz przygotowania paszczy.

| Widok | FPS przed → po | p95 klatki przed → po | Obiekty start/koniec przed → po |
| --- | --- | --- | --- |
| Desktop `1280×720` | 60,03 → 60,04 | 16,7 → 16,8 ms | 804/816 → 805/817 |
| Emulowane mobile `844×390` | 60,01 → 60,03 | 16,7 → 16,7 ms | 640/652 → 641/653 |

Brak błędów runtime w pomiarze. Wzrost w trakcie walki pochodzi z istniejących efektów/obiektów sceny i jest taki sam w bazie. To pomiar na M1, nie na fizycznym telefonie. Bez nowego pełnego runu, Safari ani sprzętowego gamepada. **Review nie wykazało problemów krytycznych ani ważnych. Poprawiono drobne problemy z pełnym zasięgiem ostrzeżenia szarży, momentem dźwięku showcase oraz pikselami przecinającymi granice komórek w atlasach kolców i eksplozji. Ponowne review wskazało martwy helper riftu i brak trwałej kontroli granic PNG; helper usunięto, a kontrolę atlasów dodano do `verify.sh`. Test indeksów klatek riftu usunięto jako sprzeczny z kontraktem; przebieg pozostaje objęty smoke rzeczywistej sceny. Ponowny smoke WebGL desktop/mobile i Canvas przeszedł bez błędów. Użytkownik potwierdził odbiór A–E; M121 jest `done` i stanowi zakres `v0.8.5`.**

## Pliki startowe i konkretne ryzyka

| Obszar | Pliki do implementacji/odczytu | Ryzyko do sprawdzenia |
| --- | --- | --- |
| Integracja | `src/scenes/RunScene.ts` — emitowanie A–E, istniejące `show*/advance*Visuals`, showcase, pauza i cleanup | Dublowanie starego i nowego efektu; utrata pozycji po śmierci lub przesunięciu celu. |
| Wrota | `src/presentation/GateActionVfx.ts`, `GatePresentation.ts`; `src/combat/MawBeneathGate.ts`, `FlamesOfRetaliation.ts`, `InfernalArtillery.ts` i ich testy | Zamknięcie paszczy sterowane prezentacją; pełny wybuch na każdej ofierze; współdzielony raster dla hitu Wrót/smoły. |
| Corruption | `src/presentation/CorruptionActionVfx.ts` i test; `src/corruption/CorruptionOffense.ts`, `CorruptionSpecializations.ts` i ich testy | Restartowanie pętli ognia, ignorowanie Exorcism, zmiana przyjęć puli lub fikcyjne wielocelowe kolce. |
| Gabriel | `src/presentation/GabrielActionVfx.ts`, `GabrielAnimation.ts`; `src/combat/Gabriel.ts` i istniejące testy | Promień na samym celu; obrót za graczem; smuga liczona dopiero po przemieszczeniu bossa; przesunięcie obrażeń na koniec VFX. |
| Zasoby i warstwy | `src/presentation/GameArt.ts`, `PresentationDepth.ts`, `src/scenes/BootScene.ts`, odpowiednie `public/assets/fx/` | Błędna przezroczystość, naruszenie indeksów obcego atlasu, koszt dużych rastrów i overdraw. |
| Wzorce | `src/presentation/HellfireMoatPresentation.ts`, `InfernalSpinesVfx.ts`, `LeviathanActionVfx.ts` | Wykorzystać doświadczenia M117/M120 bez zmiany ich zaakceptowanego wyglądu i bez niepotrzebnego wspólnego refaktoru. |
