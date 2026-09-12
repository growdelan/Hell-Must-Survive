# Kontrakt PRD 011 — Piekielna oprawa UI

## Status i źródło

Plan na podstawie [PRD 011](../../prd/011-piekielna-oprawa-ui.md) i przeglądu z 2026-09-05. M136/M137/M144 są wdrożone; pozostała część dokumentu opisuje także zaplanowane ekrany. Baza v0.9.0; realizacja M135–M146 w ROADMAP.md. Przegląd wizualny objął menu, poradnik, początkowy HUD oraz Kuźnię; pozostałe ekrany wymagają własnego stanu bazowego przed zmianą.

Doprecyzowanie ustawień, 2026-09-12: zębatka otwiera centralny dialog w tej samej oprawie sadzy, kości i miedzi. Zastępuje osobne dolne przyciski audio i fullscreen; zachowanie pauzy i wejścia opisuje [kontrakt ustawień](prd-009-start-screen.md#audio-i-warstwy-globalne).

## Aktualizacja „Przed oblężeniem” — 2026-09-11

Użytkownik zaakceptował [pierwszą makietę](../design/start-menu-concepts-2026-09-11/01-przed-oblezeniem.png) i zlecił dostosowanie całego istniejącego UI. Nowy kierunek zastępuje materiały, medaliony, łukowe karty i centralne menu „Serca Otchłani”; zachowuje poniższe wymagania funkcjonalne i obecne granice techniczne. Wdrożenie śledzi M181 w ROADMAP.

- Menu: jedna spójna malowana scena oblężenia z Lewiatanem i Wrotami osadzonymi we wspólnym świecie, osobny produkcyjny raster bez tekstu. Po lewej zwarty blok tytułu, głównej akcji, Kuźni, Księgi i krucjaty; linki informacyjne pod nim. Tytuł i przyciski są prawdziwym DOM-em. Szczegółowe sterowanie pozostaje w „Jak grać”.
- Materiały: niemal czarna sadza/żelazo (`#14110f`), kość (`#eee1c6`), przygaszona miedź (`#9d7251`) i karmin głównej akcji (`#65241f`). Georgia dla tytułów, system-ui dla danych. Cienkie proste ramy, oszczędne nacięcia narożników, prostokątne karty i jednoznaczny fokus. Żadnych nowych fontów ani zależności.
- Menu i ilustracja nie kołyszą się ani nie skalują w pętli. Subtelny lokalny żar może zmieniać jasność, z wyłączeniem przy reduced motion. Wysokie okno otrzymuje osobny kadr i zwarty blok akcji; mały landscape i mobile portrait zachowują dostępne treści oraz dotychczasową politykę obrotu przed runem.
- Kuźnia, doktryny, Księga, poradnik, audio/fullscreen i Build/Synergie używają tych samych materiałów, kontrastów, nagłówków i stanów. Wyposażenie, cena, blokada oraz warunki pozostają jawne. Zachować poprawki wyrównania akcji Księgi i dostęp do długiej treści.
- HUD i wynik korzystają z kanciastych opraw zamiast owalnych medalionów. HP, Souls, Corruption, ostrzeżenia i role ścieżek zachowują odrębne znaczenia kolorów. Kompas nadal pod lewym panelem; środek pozostaje dla komunikatów. Pauza i wszystkie wybory korzystają ze wspólnego modułu oprawy Phasera.
- Doprecyzowanie ze screenów użytkownika, 2026-09-12: stopka „Wybierz” pozostaje wewnątrz karty z wyraźnym dolnym marginesem, a opis kończy się przed stopką. Raport końcowy odróżnia mniejsze, pogrubione etykiety od jasnych wartości w wyrównanych kolumnach; stronicowanie zachowuje pełne długie wpisy i podpisuje ich ciąg dalszy.
- Nowy raster kontekstowy może służyć jako mocno przyciemnione tło kart fortyfikacji i wyniku. Nie zastępuje zasobów areny ani stworzeń podczas runu.
- Zachowujemy nawigację, blokady świeżego profilu, przygotowanie runu przez Kuźnię, replay, settlement, statystyki i obecne akcje. Odbiór: verify, krótki smoke istotnych ekranów oraz samoocena; bez ciężkich E2E i pełnych playtestów.

## Aktualizacja „Serce Otchłani” — 2026-09-11

Materiały i kompozycja opisane w tej sekcji zostały zastąpione przez [Przed oblężeniem](#aktualizacja-przed-oblężeniem--2026-09-11). Pozostałe reguły zachowania nadal obowiązują.

Makieta użytkownika „Serce Otchłani” zastępuje wcześniejszy kierunek ramek i akcentów opisany poniżej. Zakres obejmuje wszystkie istniejące powierzchnie UI: menu i poradnik, Kuźnię (Przebudzenia, Pakty, Mistrzostwo, Księga Prób, doktryny i reset), HUD, wybory ulepszeń/Corruption/fortyfikacji, pauzę, wynik, audio/fullscreen oraz przyciski i zawartość Build/Synergii.

- Czarne tła sanktuarium, burgundowe powierzchnie, cienkie ramki w kościanym złocie, owalne medaliony i łukowe karty. Georgia dla nazw, system-ui dla danych; istniejące rastry i pełna klatka idle Lewiatana. Bez nowych fontów, zależności lub zmian świata/rozgrywki.
- Menu: centralny portret, „Broń Wrót”, boczne wejścia do Kuźni i Księgi, pomoc pod główną akcją. Księga otwiera właściwą zakładkę, oba boczne wejścia respektują dotychczasowe odblokowanie Kuźni. Główna akcja zachowuje dotychczasową ścieżkę przygotowania runu.
- Kuźnia pokazuje wybraną doktrynę w rozwijanej sekcji; wybór zachowuje stan rozwinięcia i fokus. Sekcja jest dostępna z klawiatury oraz przez istniejącą nawigację gamepada.
- Karty Księgi mają wspólny poziom sekcji akcji w każdym rzędzie oraz pełną szerokość przycisków; opisy blokad znajdują się nad akcjami.
- HUD ma owalne portrety i cienkie paski HP z osobnymi liczbami. Kompas pod lewym portretem pozostawia środkowy pas dla komunikatów wydarzeń terenowych. Karty Phasera zachowują trzy obiekty na wybór, prostokątny obszar interakcji i dotychczasową politykę animacji; zaokrąglona powierzchnia jest częścią kontenera prezentacji. Kontrolki audio/fullscreen ukrywają się podczas wyboru, aby nie zasłaniać trzeciej karty na landscape.
- Wynik: portret, cztery główne statystyki oraz zakładki podsumowania, przebiegu/builda i Wrót/prób. Pełny raport jest stronicowany według zmierzonej wysokości tekstu, bez zmniejszania fontu; nawigacja ma osobną prawą kolumnę oddzieloną od tekstu; 1–3 wybiera zakładkę, strzałki zmieniają stronę, D-pad góra/dół zmienia zakładkę. Akcje nowego runu, replay i Kuźni zachowują reguły odblokowania.
- Osłona z wydarzenia terenowego: półprzezroczysta kopuła ze złoto-bordowym połyskiem obejmuje wizualnie Wrota i przechodzącego Lewiatana; mechanicznie nadal chroni wyłącznie Wrota. Tylny łuk podstawy jest osobną warstwą za Wrotami i Lewiatanem; przednia powłoka pozostaje przezroczysta. Tekstury powstają raz, delikatne pulsowanie respektuje reduced motion, końcowa sekunda wygasza powłokę.
- Fokus pozostaje osobnym jasnym obrysem. Blokady, wymagania, opisy, ceny, stan wyposażenia i nieodkryte składniki nadal są jawne. Małe ekrany korzystają z przewijania bez usuwania treści. Reduced motion obowiązuje dla animacji.
- Wspólna nakładka CSS: `src/abyss-ui.css`; tokeny Phasera: `InfernalUi.ts`. Test przewijania Gate Draft używa obu arkuszy. Przy nowej wysokości kart wymuszenie overflow wymaga np. 320×600 (320×740 może już pomieścić całą ofertę).

## Kierunek i bramka projektu

- Obsydian i nadpalone żelazo jako powierzchnie; kość jako jasny detal, żar jako akcent akcji. Corruption pozostaje organiczne. Bogatsze narożniki i emblematy zamiast ornamentu pod tekstem.
- Jeden zestaw ról koloru, typografii, odstępów, ramek, ikon oraz stanów: neutralny, hover, fokus, aktywny, wyposażony, zablokowany i zagrożenie. Fokus nie jest stanem wyposażenia.
- M135 dostarcza makiety HUD-u i jednej karty wraz z wariantami stanów oraz widokiem mobile. Użytkownik ocenia konkretny projekt przed M136 i dalszą implementacją. Samo zapisanie planu nie zatwierdza wyglądu niewidzianych makiet.
- M135: [makiety i propozycje decyzji](../design/m135/README.md) zaakceptowane przez użytkownika 2026-09-05 po wskazaniu poprawki portretu, którą wykonano. Georgia/system-ui, oszczędne narożniki i rombowe emblematy, istniejące rastry; zero nowych fontów i zależności. Lewiatan w emblemacie ma korzystać z pełnej klatki idle aktualnej animacji (256×320), nie ze starego rastra. M135 done; wdrożenie pozostaje zakresem M136 i dalszych.

## Granice techniczne

- TypeScript, Phaser 3 i Vite pozostają. Zachować obecny podział: HUD/wybory/wynik w Phaserze, nakładki menu/Kuźni/Gate Draft i audio w istniejących komponentach DOM. Bez migracji rendererów lub frameworka UI.
- Wspólne role wizualne odwzorować w CSS i ustawieniach Phasera. Ewentualny mały moduł stylu ma obsługiwać faktycznie używane elementy; nie budować ogólnego frameworka komponentów.
- Najpierw wykorzystać istniejące rastry i ikony. Nowe ramy/tekstury skalować bez rozciągania narożników. Assety w `public/assets/ui/`; kod w `src/`; żadnego `dist/` w Git.
- Plan nie wprowadza zależności. Jeśli potrzebny nowy font, sprawdzić licencję, polskie znaki, cyfry, lokalne ładowanie i fallback; decyzję oraz koszt zapisać w spec.md przed dodaniem.
- Nie zmieniać wejścia/wyjścia scen, progów, wartości, settlementu, seedów, profilu, loadoutu, resetu ani replayu. Dekoracja nie przechwytuje wejścia i nie rozszerza blokad modalnych.
- Zachować pauzę aktywnego czasu, blokady wielokrotnego wyboru, powrót fokusu, semantykę DOM i etykiety dostępności. Stan wyjaśniony także tekstem, ikoną lub obramowaniem.
- Brak nowego ciągłego renderowania nakładek DOM. Subtelne efekty bez migotania; respektować ograniczenie ruchu. Zasoby dekoracyjne nie mogą przykrywać przeciwników i ostrzeżeń.

## Mapa implementacji

- HUD, pauza i wybory: `src/scenes/HudScene.ts`, `src/presentation/HudPresentation.ts`, `UpgradeCardPresentation.ts`, `CorruptionChoicePresentation.ts`.
- Gate Draft: `src/presentation/GateDraftOverlay.ts`, `GateDraftPresentation.ts` i `src/style.css`.
- Kuźnia: `src/presentation/MetaOverlay.ts`, `LeviathanTrophyPreview.ts`, `MetaPactPresentation.ts` i `src/style.css`.
- Menu i poradnik: `src/presentation/StartScreenOverlay.ts`, `StartScreenContent.ts` i `src/style.css`.
- Audio: `src/audio/MusicController.ts` (część UI), `src/style.css` i istniejące punkty osadzenia; bez zmian syntezy i odtwarzania.
- Wynik: `src/scenes/ResultScene.ts` i `src/presentation/RunResultPresentation.ts`.

## Wspólna walidacja ekranów

- Dla zmienianego ekranu zebrać stan przed/po: 1280×720 i 1920×1080 oraz 844×390. Dla menu/nakładek obsługujących pion dodatkowo 390×844 i 320×740. Rozgrywka w pionie zachowuje komunikat obrotu i dotychczasową pauzę.
- Brak poziomego overflow, obciętych opisów, zasłoniętych przycisków i znikającego fokusu. Dłuższa legalna treść pozostaje dostępna przez przewijanie tam, gdzie jest ono obsługiwane.
- Tekst opisowy i wartości: kontrast co najmniej 4,5:1 względem powierzchni pod tekstem; duże nagłówki i istotne obramowania/fokus co najmniej 3:1. Przy ilustracji mierzyć najgorsze tło lub zastosować stabilną podkładkę.
- Kontrolki dotykowe mają obszar co najmniej 44×44 CSS px; zweryfikować rzeczywisty obszar po skalowaniu canvasa. Dekoracyjne ikony nie muszą mieć tego rozmiaru.
- Smoke myszą, klawiaturą i dotykiem; sprawdzić ścieżkę nawigacji gamepada, a brak fizycznego urządzenia jawnie zapisać. Nie utożsamiać emulacji z testem sprzętu.
- Dla zmian Phasera WebGL i Canvas; dla DOM sprawdzić współpracę z oboma rendererami. Brak nowych błędów konsoli i regresji pauzy, wyboru czy replayu.
- `./scripts/verify.sh` i `git diff --check` dla milestone’ów implementacyjnych. Nowe testy tylko dla konkretnego ryzyka regresji, nie dla kolorów, stałych i getterów. Po większej zmianie niezależne review zgodnie z AGENTS.md.
- M146 porównuje ten sam reprezentatywny scenariusz walki przed/po na tym samym urządzeniu, rendererze i rozmiarze; zapisuje czas klatki oraz wagę assetów. Cel: zachować około 60 FPS na dotychczasowym desktopie M1, bez nowych skoków czasu klatki od UI. Regresję powyżej 10% mediany lub p95 zbadać, zamiast uznać kosmetykę za automatycznie bezkosztową.

## Niezależne ryzyka

Balans M132/M133, fizyczne telefony/Safari/gamepad, diagnoza M112 i budżet istniejących assetów nie są rozwiązane zmianą oprawy. Smoke UI nie stanowi kwalifikacji ekonomii ani pełnego runu.

## Wdrożenie M136 / M137 / M144 — 2026-09-05

- Wspólne role w `src/presentation/InfernalUi.ts`: ramki rysowane prymitywami Phasera, bez skalowania narożników, nowych rastrów, fontów i zależności. HUD: pełna klatka idle Lewiatana, emblemat Wrót, HP na żelazie, panel czasu/Souls, Corruption na dole i lokalne ostrzeżenie Wrót bez pulsowania. Lista ulepszeń zachowuje pełne dane i zawijanie.
- Karty Phasera: większe proporcjonalne ilustracje, osobny tytuł Georgia, pełne opisy i rangi, obrys wyboru i numerowana akcja. Zachowano trzy obiekty na kartę (tło, kontener nagłówka, opis), więc wybór i grupowanie animacji pozostają zgodne z dotychczasowym kontraktem. Opis dopasowuje font do dostępnej wysokości; obrazy nie zasłaniają tekstu.
- Gate Draft: ta sama paleta i narożniki; pełne opisy są dostępne także w portrait i niskim landscape. Dłuższe treści przewijają się zamiast znikać. Wybór nadal zatwierdza cała karta, a blokada i animacja rozliczenia pozostają dotychczasowe.
- Pauza: statyczna ramka dopasowana do łącznej wysokości powodów, bez animacji wejścia/wyjścia. Przy dostępnej karcie panel pauzy jest ukryty; dodatkowa pauza przywraca komunikat i blokuje karty. Ustawienie ograniczenia ruchu wyłącza wejście/wyjście i rozbłysk kart Phasera oraz pulsowanie danych HUD-u. Nie zmieniono aktywnego czasu, progów, ofert ani reguł rozgrywki.
- `./scripts/verify.sh` PASS: 99 plików, 721 testów, oba typechecki i build. Rozszerzono istniejący test polityki pauzy o regresję nakładania ramki na karty; dostosowano istniejący test dostępności opisów Gate Draft. Dawny szacunek wysokości Corruption z liczby znaków zastąpiono kontrolą rzeczywistego tekstu w przeglądarce.
- Chromium: WebGL i Canvas, 1280×720 / 1920×1080 / 844×390 — HUD, niski HP obu celów, ostrzeżenie progu Wrót, snapshot 14:59 z 70% Corruption, level-up, Corruption, Gate Draft i pauza PASS. Zebrano porównawcze klatki HUD-u, trzech typów wyborów i pauzy z bazy `ee60cea`. To kontrolowane stany prezentacji, nie pełny naturalny run.
- Przegląd faktycznych opisów wszystkich 48 wariantów rang 18 ulepszeń: mieszczą się przed stopką (najniższy dół tekstu 592,62 przy limicie 604 jednostek canvasa). Trzy opisy Corruption mieszczą się; najniższy dół 597,69. Gate Draft 390×844 i 320×740: pełne opisy, przewijanie i brak overflow X PASS. Kontrolki kart mają co najmniej 44×44 CSS px w sprawdzonych rozmiarach.
- Smoke klawiatury (strzałki/Enter/1), myszy, emulowanego dotyku, obrotu, blur/focus i symulowanego gamepada PASS. Pauza zatrzymuje aktywny czas; wybór przy dodatkowej pauzie jest zablokowany, po wznowieniu działa. Ograniczenie ruchu PASS. Brak błędów `pageerror` w sprawdzonych sesjach Chromium.
- Kontrast tokenów: tekst 12,18:1, pomocniczy 7,63:1, ramka 4,15:1, fokus 12,23:1; cyfry HP na pełnym pasku 6,32:1 / 6,24:1 (bez uwzględniania dodatkowego ciemnego obrysu).
- Późniejsza samoocena na polecenie użytkownika (bez subagenta) wykazała P2 przewijania Gate Draft. Poprawiono przez natychmiastowe przewijanie aktywnej karty przy nawigacji klawiaturą/gamepadem; sam hover nie przewija. Ponowna samoocena: APPROVED; bez niezależnego review. Użytkownik następnie autoryzował commit i push bez kolejnego przeglądu. Fizyczne telefony/gamepad, Safari i pełny smoke końcowego runu pozostają ograniczeniami; na małym landscape tekst Phasera skaluje się z canvasem i wymaga jeszcze oceny sprzętowej. Ostrzeżenie dużego chunka Vite pozostaje (JS około 1,645 MB); pomiary czasu klatki należą do M146.

- Regresja P2: uruchom `npm run dev`, otwórz `/tools/playtest/gate-draft-scroll.html` przy viewportcie 320×740. Test używa produkcyjnego DOM/CSS i legalnej oferty z ustalonym seedem; wynik w `document.documentElement.dataset.result` oraz konsoli. Sprawdza widoczność trzeciej karty, powrót fokusu do pierwszej i brak przewijania przy hoverze. Potwierdzono FAIL po wyłączeniu poprawki w odpowiedzi serwera testowego, PASS z poprawką. Dodatkowo w działającej grze klawiatura i symulowany gamepad przewijają właściwą kartę; ponowne verify PASS — 721 testów, oba typechecki i build. Test przeglądarkowy uruchamia się osobno od verify, bez nowych zależności.

## Wdrożenie M138 / M139 / M140 — 2026-09-05

- Kuźnia używa obsydianowych powierzchni, żelaznych ramek i narożników z kości, zgodnie z M135. Georgia pozostaje dla nazw, system-ui dla danych. Większe ilustracje Przebudzeń i portret idle, podpisane ścieżki z osobnymi akcentami, czytelniejsze opisy, ceny i wymagania. Wyposażenie ma podpis oraz żarową ramkę; fokus niezależny jasny obrys.
- Pakty pokazują działanie rangi I i warunek pierwszego zwycięstwa jeszcze przed odblokowaniem. Widoczne są wszystkie rangi 0–3; zablokowane przyciski są nieaktywne i podpisane. Opis wybranego efektu, pieczęć aktywnego Paktu i następny warunek odblokowania nie zmieniają reguł ani Potępienia. Ranga 0 po odblokowaniu nadal pokazuje zerowy efekt.
- Kość/Ametyst/Żar mają karty z nazwą, barwą, symbolem korony i stanem zdobycia; wyposażona korona ma osobny podpis. Zachowano podgląd zablokowanej odmiany, porównanie bez zapisu, animację idle i ograniczenie ruchu. Panel resetu wyróżnia konsekwencje, zachowuje osobny dialog potwierdzenia.
- Bez nowych assetów, fontów, zależności i zmian w profilu, zakupach, cenach, settlementach lub progach odblokowań. Mapa kodu: `MetaOverlay.ts`, `MetaPactPresentation.ts`, `src/style.css`.
- Walidacja: verify PASS — 99 plików / 722 testy, oba typechecki i build. Rozszerzono test prezentacji o realne ryzyko ukrycia znaczenia zablokowanego Paktu; zachowano test zerowej rangi. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Chromium, produkcyjny MetaOverlay i kontroler z magazynem w pamięci: 1280×720, 1920×1080, 844×390, 390×844, 320×740. Zebrano klatki przed/po trzech działów; brak poziomego overflow i pageerror. Zakup bez automatycznego wyposażenia, wyposażenie, trzy ścieżki, rangi I–III wszystkich Paktów i Potępienie 9, trzy korony, porównanie, zdjęcie korony, anulowanie resetu oraz callbacki start/powrót PASS. Świeży profil pokazuje zablokowane zakupy i korony; odblokowany używa osobnego profilu testowego. Ograniczenie ruchu zatrzymuje klatkę podglądu; sprawdzone kontrolki Mistrzostwa mają co najmniej 44×44 CSS px.
- Późniejsze review na polecenie użytkownika wykonano w głównej rozmowie bez subagenta: samoocena autora APPROVED, bez problemów blokujących. Dodatkowo potwierdzono rozmiary kontrolek i brak obcięcia ich tekstu w trzech działach / pięciu viewportach oraz przewijanie fokusu używane przez gamepad w 320×740 i 844×390. Użytkownik autoryzował commit i push bez kolejnego review. Fizyczne telefony, Safari i gamepad nie były testowane; testy izolowanych profili nie kwalifikują balansu ani naturalnego pełnego runu.

- Integracja gry: Chromium WebGL/Canvas 1280×720, izolowany profil ze znacznikiem pierwszego formalnego wyniku; menu → Kuźnia → powrót → Kuźnia → run PASS. Przełączanie działów, emulowany dotyk, fokus klawiatury i anulowanie resetu PASS, brak pageerror.


## Wdrożenie M141 / M142 / M143 — 2026-09-05

- Menu i panele O grze/Twórcy: obsydian, kościane narożniki, żelazne obramowania i żar głównej akcji. Zachowane tło, trasy startu, treści i fokus.
- Poradnik: wszystkie cztery slajdy i całe dotychczasowe akapity zachowane. Podpisane ilustracje bezpośrednio przy odpowiednich opisach; cele, przeciwnicy, dusze, ścieżki i Gate Draft korzystają z istniejących assetów. Portrety to pełna pierwsza klatka idle 256×320, bez ciągłego renderowania DOM. Tekst i ilustracje przewijają się wspólnie, nawigacja pozostaje dostępna.
- Audio: ikona 44×44 we wszystkich dotychczasowych punktach osadzenia; procenty tylko w panelu, dostępna etykieta opisuje stan oraz otwieranie/zamykanie. Zachowane oba suwaki, mute, skrót M, zapis i start muzyki. Zamknięcie oddaje fokus, ukryty panel nie przechwytuje klawiszy.
- `./scripts/verify.sh` PASS: 99 plików / 722 testy, oba typechecki i build. Rozszerzony istniejący test audio chroni powrót fokusu i propagację strzałek po zamknięciu. Bez nowych zależności, fontów i rastrów.
- Chromium: menu przed/po, cztery slajdy, O grze/Twórcy/powrót oraz audio w 1280×720, 1920×1080, 844×390, 390×844, 320×740. Brak poziomego overflow treści; suwaki i Escape/fokus PASS. Kontrola wizualna ustabilizowanych klatek z ograniczeniem ruchu. Start świeżego profilu do runu WebGL PASS.
- Canvas: izolowany powracający profil, GRAJ → Kuźnia, dotyk, przewinięcie poradnika klawiaturą do końca, audio obok poradnika i zapis obu głośności po reload PASS. Brak pageerror. Harness musiał utworzyć kopię niemutowalnego profilu i odczekać na przewinięcie przeglądarki.
- Bezpośrednio po implementacji review pominięto na polecenie użytkownika; późniejsze samooceny opisano poniżej. Nie wykonano testu fizycznego gamepada/telefonu, Safari ani pełnego runu. Ostrzeżenie Vite o dużym chunku pozostaje.

- Poprawki po późniejszej samoocenie autora (bez subagenta, CHANGES_REQUIRED): P2 — wspólna rezerwacja miejsca na audio obejmuje także Twórców, panel audio ma pozycję względem viewportu, a treść Twórców może przewijać się przy braku wysokości. P3 — historia mocka fokusu czyszczona bezpośrednio przed Escape, aby inicjalizacja nie spełniała asercji. Obie poprawki w zakresie M141/M143, nic nie odłożono.
- Walidacja poprawek: 6 testów audio PASS; pełne verify 99 plików / 722 testy, oba typechecki i build PASS; diff-check PASS. Chromium, pięć viewportów: otwarte audio nie przecina panelu Jak grać/O grze/Twórcy, panele mieszczą się w ekranie; Escape przywraca fokus i Powrót działa. Brak pageerror; klatki Twórców sprawdzone wizualnie w 320×740 i 844×390. Bez ponownego review, commita i pusha.

- Ponowna samoocena autora całego diffu względem `dc5a9f1`, bez subagenta na polecenie użytkownika: APPROVED, brak nowych uwag; P2/P3 zamknięte. Użytkownik następnie autoryzował commit i push bez kolejnego review.

## Wdrożenie M145 i odbiór M146 — 2026-09-05

- Wynik używa wspólnych obsydianowych paneli, kościanych narożników i nagłówka Georgia. Oddzielne pola obejmują build/statystyki, fortyfikacje oraz paragon Żaru; wypłata i saldo mają większą typografię. Zwycięstwo i oba powody porażki pozostają jawne.
- Zachowane wszystkie wiersze danych, settlement, dostępność Kuźni, powrót i konfiguracja replayu. Przyciski mają 84 jednostki wysokości (45,5 CSS px przy 844×390), stan hover oraz widoczną legendę skrótów. Ograniczenie ruchu pomija animacje wejścia i wyjścia wyniku. Bez nowych zależności, rastrów i fontów.
- Review pominięto na jawne polecenie użytkownika dla M145–M146. Nie przypisuje się wyniku APPROVED ani niezależnego review. Bez commita i pusha.
- Szczegółowy odbiór i pomiary: [M145–M146](prd-011-m145-m146-validation.md).

- Późniejsza samoocena autora M145–M146 na polecenie użytkownika, bez subagenta: CHANGES_REQUIRED (P2 porównywalności pomiarów). P2 poprawiono: osiem prób ze stałym krokiem symulacji, przedział 5–15 s, identyczne checkpointy i zmiany mediany/p95 poniżej 10%. Harness, surowe próbki i ograniczenia zapisano w odbiorze. Bez ponownego review i bez zmian kodu gry.
