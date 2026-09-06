# M119 — Przejście Lewiatana za Wrotami

Status: `done`, 2026-09-03 — implementacja, walidacja i review zakończone; użytkownik potwierdził wysokość przejścia oraz zamknięcie. Źródło: bezpośrednia prośba użytkownika i screen `codex-clipboard-8acce530-32fa-4ffc-9adf-dd49b4be3c0f.png` z żółtym prostokątem przy dolnej podstawie Wrót. Nie ma osobnego PRD. Implementacja `3137eab` jest wypchnięta na `codex/drobne-poprawki`, ale nie jest wydaniem i nie należy do opublikowanego `v0.8.3`.

## Aktualizacja M150 — v0.11.1

Korekta v0.11.2 na życzenie użytkownika przywraca pełne zasłanianie przez nieprzezroczyste Wrota; usunięto przygaszanie z v0.11.1. Detekcja nadal używa przecięcia obwiedni rastrów i położenia gracza za Wrotami. Efekty podłoża mają depth 0.55, grunt fosy 0.53, poniżej postaci również za Wrotami. Szeroki obszar z marginesem 160 nie jest już używany. Kolizje pozostają bez zmian. [Walidacja M150](../validation/m150/README.md).

## Efekt dla gracza

Lewiatan może przejść poziomo za górną częścią Wrót w obie strony. Żółty prostokąt interpretujemy jako nieprzechodnią podstawę dla gracza, a jego górną krawędź jako początek wolnego przejścia ponad podstawą, nie linię środka postaci. Na fragmentach wspólnych z ilustracją Wrota zasłaniają ciało Lewiatana. Przed dolną podstawą Lewiatan ponownie jest rysowany nad Wrotami.

Przeciwnicy nadal zderzają się z całą dotychczasową bryłą Wrót. Nie dodajemy im przejścia, zmiany targetowania ani innego sposobu obchodzenia przeszkody. Przebywanie za grafiką nie nadaje graczowi nietykalności i nie zmienia reguł trafień.

## Dwa niezależne obrysy

Współrzędne odnoszą się do środka ilustracji Wrót `300×300`; dodatnie Y wskazuje w dół. Oba obrysy są niezależne od HP i rozmiaru ekranu.

| Konsument | Obrys Wrót | Granice względem środka ilustracji |
| --- | --- | --- |
| Mobki, punkty ataku, dystanse efektów i fortyfikacje | Bez zmian: `246×228`, offset Y `+12` | X `−123…+123`, Y `−102…+126` |
| Wyłącznie kolizja i wspomaganie ruchu Lewiatana | Zaakceptowana podstawa `246×80`, offset Y `+86` | X `−123…+123`, Y `+46…+126` |

Wysokość `80` wyprowadzono z proporcji zaznaczenia (wysokość około jednej trzeciej szerokości), zachowując szerokość i dolną krawędź starego obrysu. Porównano ją z referencją na pomocniczym overlayu; użytkownik zaakceptował wynik 2026-09-03. Ostateczne wartości to `246×80`, offset Y `+86`.

Promień korpusu Lewiatana pozostaje `42`. Dla zaakceptowanej podstawy środek korpusu może przejść wzdłuż jej górnej krawędzi przy Y nie większym niż `+4`; smoke używa niewielkiego dodatniego odstępu od styku, aby sprawdzić wolne przejście bez wejścia w podstawę. Nie zmniejszać hitboxa postaci, aby dopasować grafikę do zaznaczenia.

## Granice implementacji

- Zachować obecne `gateBodyContract` i `getGateBounds` dla przeciwników i systemów walki. Dodać jawnie nazwany obrys przeznaczony tylko dla gracza, zamiast globalnie zmieniać znaczenie istniejącej geometrii.
- W `RunScene` rozdzielić rejestrację kolizji: Lewiatan z niską podstawą, pula przeciwników z dotychczasową pełną bryłą. Gracz nie może równocześnie pozostać podłączony do starego collidera; przeciwnicy nie mogą dostać nowego. Sprawdzić osobno rejestrację Gabriela, bez zmiany jego dotychczasowego zachowania.
- `resolvePlayerGateMovement` otrzymuje ten sam niski obrys co fizyka gracza. Zasady ślizgu i wyboru bliższego narożnika z M114 pozostają; obrys dla `resolveGateMovement` mobków nie zmienia się.
- Zasłanianie obejmuje sprite i związane z ciałem warstwy `LeviathanPresentation`, w tym mutacje oraz Awakens/Ascendant. Rozwiązać lokalnie relację gracz–Wrota; nie przenosić globalnie Wrót nad wszystkich aktorów i VFX ani nie wdrażać ogólnego sortowania świata po Y. Aury na podłożu i samodzielne efekty ataków zachowują obecne znaczenie i warstwy.
- Zmiana tekstury uszkodzenia, leczenie, wizualne reakcje Wrót i reset sceny nie mogą odtwarzać starego collidera dla Lewiatana ani pozostawiać nieaktualnej warstwy postaci. Dodatkowy obiekt fizyczny należy usuwać wraz ze sceną.
- Bez zmian w AI, punktach ataku, indywidualnych hitboxach jednostek, zasięgach, obrażeniach, Hellfire Moat i pozostałych fortyfikacjach, assetach, dźwięku i menu; bez nowych zależności.

## Walidacja i odbiór

1. Rozszerzyć `GateMovement.test.ts`: reprezentatywne przejście w obu kierunkach przez obszar blokowany wcześniej pełną bryłą oraz kontakt z niską podstawą bez penetracji i przyspieszenia. Te przypadki mają wykrywać realną pomyłkę podania starego obrysu lub utratę blokady podstawy; nie dodawać testów samych stałych/getterów. Zachować istniejące regresje ruchu i obejścia przeciwników, dostosowując tylko właściwe przypadki gracza.
2. Smoke z rzeczywistą fizyką Phaser, nie tylko wywołaniami resolvera: przejście lewo/prawo za Wrotami, podejście do podstawy z góry/dołu/boków, narożniki, zmiana kierunku i puszczenie wejścia; mobek próbujący wejść w stary pełny obrys oraz napastnik dochodzący do punktu ataku. Kontrola konfiguracji obejmuje także Gabriela. Nie opierać izolacji wyłącznie na teście mockującym rejestrację colliderów.
3. Desktop `1280×720` i mobile landscape `844×390`; klawiatura, joystick i emulowany gamepad. Zrzuty przód/tył/narożnik oraz fragment ruchu muszą potwierdzić zasłanianie bez migotania, także dla rozwiniętego buildu z mutacjami. Wspólny smoke z Hellfire Moat i widoczną warstwą fortyfikacji, zmiana uszkodzeń/leczenie i restart/replay mają wykrywać błędne współdzielenie geometrii oraz resztki stanu sceny.
4. Uruchomić `./scripts/verify.sh`, sprawdzić diff i wykonać review zmienionego zakresu. Zamknięcie wymaga odbioru wysokości przejścia przez użytkownika. Commit i publikacja wymagają osobnego polecenia.

## Ryzyka i pliki startowe

- Rozdzielenie samej fizyki bez resolvera nadal będzie odpychało postać przed starą bryłą. Niezależne warstwy mutacji mogą pozostawać nad Wrotami mimo schowania głównego sprite'a.
- Różne dostępne obszary ruchu gracza i mobków mogą tworzyć miejsce trudniej dostępne dla przeciwnika wręcz. Sprawdzić zachowanie w smoke; nie kompensować go samodzielnie zmianą AI lub balansu. Ewentualny problem wymaga osobnej decyzji użytkownika.
- Wysokość obrysu zaakceptowano bez zmiany hitboxa mobków. Testy emulowane nie zastępują fizycznego telefonu/gamepada.
- Główne pliki: `src/combat/GateGeometry.ts`, `src/combat/GateMovement.ts`, `src/combat/GateMovement.test.ts`, `src/scenes/RunScene.ts`, `src/presentation/LeviathanPresentation.ts` oraz `src/presentation/PresentationDepth.ts`.
- Kontekst izolacji: `src/combat/LateEnemyBehaviors.ts` i istniejące testy, `src/presentation/GameArt.ts` (reeksport pełnego kontraktu), `src/presentation/GatePresentation.ts` i [architektura](system-architecture.md).

## Implementacja i walidacja — 2026-09-03

- `getPlayerGateBounds` jest jedynym obrysem dla niewidocznej statycznej podstawy i resolvera gracza; dotychczasowy `getGateBounds`, collider puli mobków i osobny collider Gabriela pozostają pełne. Geometria nie jest odtwarzana przy zmianie tekstury HP.
- W `POST_UPDATE` postać o środku korpusu powyżej środka podstawy (`Y +86`) i w lokalnym sąsiedztwie ilustracji otrzymuje warstwy pomiędzy terenem a Wrotami. Margines wizualny `160` obejmuje także obracającą się, pulsującą koronę. Po wyjściu z tego obszaru sprite i wszystkie warstwy ciała wracają do oryginalnych głębokości. Aury podłoża i samodzielne efekty nie są przestawiane; listener i dodatkowy korpus są usuwane przy zamknięciu sceny.
- `GateMovement.test.ts`: istniejące regresje gracza korzystają z niskiej podstawy; dodano jeden scenariusz przejścia przez dawniej blokowany obszar w obu kierunkach z równoczesną kontrolą obejścia pełnej bryły przez mobka. Test pustego górnego marginesu dla mobków nadal używa pełnego obrysu. Nie dodano testów samych stałych ani mocków collidera.
- `./scripts/verify.sh`: PASS — 84 pliki / 634 testy, oba typechecki i build, z dotychczasowym ostrzeżeniem Vite o wielkości chunka (~1,58 MB).
- `.playtest/m119/smoke.mjs` i `smoke.log`: PASS w Chromium desktop `1280×720` i mobile landscape `844×390` (UA telefonu). Ruch klawiaturą, rzeczywistymi zdarzeniami dotyku joysticka i emulowanym drążkiem; oba kierunki, podstawa z każdej strony, narożniki, puszczenie wejścia, pełna kolizja mobka, zasłanianie mutacji/Awakens/Ascendant, Hellfire Moat i Demonic Battlements, uszkodzenie i legalne leczenie Soul Furnace. Restart i replay nie mnożą colliderów ani korpusów, stary korpus jest usuwany, a głębokość postaci wraca do stanu początkowego. Dodatkowy smoke w Canvas PASS. Brak błędów konsoli.
- Zrzuty `desktop-geometry.png`, `desktop-behind.png`, `desktop-front.png` i odpowiedniki mobile dokumentują proporcje podstawy oraz przód/tył; `*-mutations.png`, `*-damaged.png` i `canvas-behind.png` dokumentują pozostałe warianty. Zrzuty oceniono wizualnie; użytkownik potwierdził końcową wysokość 2026-09-03.
- `.playtest/m119/review-smoke.mjs` i `review-smoke.log`: legalny Pokutnik dochodzi do punktu na pełnym obrysie i uszkadza Wrota; inny Pokutnik w zasięgu kontaktu zadaje obrażenia Lewiatanowi renderowanemu za Wrotami. Gabriel ma dokładnie jeden dotychczasowy collider do pełnej bryły, nie do podstawy gracza. D-pad oraz powrót klawiaturą działają. `passage.webm` przedstawia przejście w obu kierunkach i obejście podstawy.
- Osobny read-only przegląd diffu implementacji w bieżącym zadaniu, bez subagenta: brak problemów blokujących. Walidacja M119 nie obejmuje fizycznego telefonu/gamepada, pełnego 15-minutowego runu ani przekrojowej oceny balansu nowej dostępnej przestrzeni.
- Użytkownik potwierdził wysokość i zamknięcie M119 2026-09-03 oraz polecił commit i push dokumentacji odbioru na `codex/drobne-poprawki`. Nie obejmuje to PR-a, merge ani wydania.

- Publikacja 2026-09-03: po odbiorze poprawki muzyki użytkownik autoryzował wspólne wydanie `v0.8.4` obejmujące M119, M120 i muzykę po START, wraz z PR-em, merge i usunięciem brancha. Zastępuje to wcześniejsze ograniczenie publikacji do commit/push.
