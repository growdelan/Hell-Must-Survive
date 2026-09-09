# Wydarzenia terenowe — przebudowa v2 i animacje v3

2026-09-08. Pierwsza wersja została odrzucona przez użytkownika za oprawę, powtarzalność, nieatrakcyjne nagrody i zawracanie przeciwników przy ołtarzu. Wcześniejsze oznaczenia `done` dotyczyły technicznego prototypu, nie odbioru produktu.

## Zmiana v2

- Spętany Grzesznik: osobny raster więźnia i kotew; trzy łańcuchy rozłożone wokół niego, rozpad kotew/łańcuchów, uwolnienie i przelot duszy. Naprawa 15% max HP Wrót; niewykorzystana część staje się osobną osłoną na 45 s. Nie dodaje Soul Ward i nie przypisuje leczenia Furnace.
- Relikwiarz: osobny niesiony transport, czteroklatkowy marsz tragarzy, dwa stopnie uszkodzeń z pęknięciami i iskrami. Eskorta: kapłan i dwóch templariuszy. 360 HP, nagroda 100 bazowych Souls przez normalny ledger/mnożnik i 20 s przyciągania dusz w promieniu 720 z prędkością 650.
- Ołtarz: osobna organiczna paszcza, czteroklatkowe otwieranie paszczy, krew z kwalifikowanych ofiar, trzy widoczne progi 4/9/15. Po progu można wyjść na 2 s, aby odebrać nagrodę; powrót przerywa odbiór. Progi dają +15/25/40% szybkości bezpośrednich ataków Lewiatana przez 30/40/50 s. Trzeci próg kończy rytuał automatycznie; timeout po 65 s rozlicza najlepszy zdobyty próg. Przy progach I/II przychodzi kolejna ograniczona grupa 6 penitentów.
- Usunięto kod nadpisujący prędkość eskorty w celu powrotu do kręgu. Żaden przeciwnik nie ma celu AI „granica ołtarza”. Wszyscy korzystają ze zwykłych ról/ataku, z globalnym limitem puli.
- HUD pokazuje konkretne korzyści, czas premii i sposób wcześniejszego odbioru. Premie oraz animacje liczą aktywny czas, zamrażają się podczas pauzy i są usuwane przy nowym runie.

## Assety i animacje

Trzy arkusze animacji v3 (2×2, klatka 627×627) zastępują ładowanie statycznych obiektów v2. Kotwa pozostaje osobnym PNG. Użyto wbudowanego image_gen, z grafikami v2 jako referencjami stylu Wrót i penitenta. Animowane są faktyczne pozy ramion/głowy, kroki tragarzy oraz szczęka/język. Brak pulsującej skali lub obrotu całych obiektów. Klipy mają 4 FPS (transport 6); reduced motion 2 FPS. Aktywny czas gwarantuje zatrzymanie klatki na pauzie. Efekty łańcuchów, krwi i nagród pozostają niezależne od klipów; prezentacja nie rozlicza obrażeń ani nagród.

Prompty i źródła: [PROVENANCE.json](../../../public/assets/events/PROVENANCE.json).

## Walidacja

- `./scripts/verify.sh`: 770 testów / 108 plików, oba typechecki i build PASS; ostrzeżenie dużego chunka Vite pozostaje. Kontrola rozmiaru dokumentów i diff-check zachowane.
- 9 testów wydarzeń, w tym wcześniejszy odbiór/progi, deduplikacja, timeout, pauza osłony, pełne HP, brak wskrzeszania, jednokrotne nagrody i rozpoznanie źródła obrażeń w analyzerze.
- Lekki przegląd w przeglądarce: rzeczywisty preload i prezentacja na tle areny, bez ciężkiego E2E. Uruchomiono wszystkie trzy presety i porównano różne klatki paszczy; wszystkie trzy arkusze mają rzeczywiste alpha potwierdzone przez sips. Dwa lekkie testy sprawdzają kolejność/zapętlenie klatek i reduced motion.
- Nie wykonano pełnych runów on/off, kwalifikacji wszystkich buildów, pomiarów p50/p95 ani sprzętowych FPS. Użytkownik jawnie przejął te próby. Nie traktować technicznego PASS jako dowodu jakości zabawy lub globalnego balansu.

## Odbiór zamknięty — 2026-09-09

Użytkownik jawnie potwierdził odbiór zaimplementowanej wersji v2/v3 w v0.14.0 i polecił zamknąć M163–M166. Wszystkie mają status `done`; obecne parametry przyjęto bez dalszej kwalifikacji jako warunku zamknięcia. Decyzja zastępuje wcześniejsze oczekiwanie na uwagi po odrzuceniu prototypu. Nie oznacza wykonania pełnych runów on/off, macierzy urządzeń ani pomiarów p50/p95. Te ograniczenia pozostają aktualne. Verify ponowione 2026-09-09: 770 testów / 108 plików, typechecki i build PASS. Brak kolejnego uzgodnionego zakresu; przyszłe uwagi będą osobnymi poprawkami.

## Niezależny review 2026-09-08

Subagent przejrzał cały diff wraz z nowymi plikami bez edycji. Potwierdzono i naprawiono trzy uwagi: P1 — StaticBody nie separował stojącego gracza przy przesuwaniu transportu/spawnie pod nim (jawna minimalna separacja podstawy); P2 — brak objective-healing dla faktycznej naprawy Wrót; P2 — brak enemy-removed przy sprzątaniu żywej eskorty. Cleanup nie daje nagród ani proców. Dwa testy regresji kolizji obejmują nasunięcie i głębokie nakładanie; test analizatora uzgadnia naprawę HP bez zaliczania osłony jako leczenia. Brak ciężkich E2E.

Ponowny przegląd poprawek wykrył użycie Body.reset przed World.postUpdate; zastąpiono je korektą body.position + updateCenter, aby zachować offset hitboxa, prędkość i ruch bieżącej klatki. Finalne verify: 770/108 PASS, oba typechecki, build, diff i rozmiary dokumentów. Krótkie uruchomienie presetu transportu w przeglądarce; nie jest to pełna macierz kolizji ani sprzętowy pomiar.
