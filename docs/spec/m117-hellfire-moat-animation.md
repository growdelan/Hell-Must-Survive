# M117 — Animowana płonąca fosa Hellfire Moat

## Cel i stan

Plan z 2026-09-02, na podstawie screena oraz zgłoszenia użytkownika. Dotyczy ulepszenia `hellfire_moat` widocznego wokół Wrót podczas runu. Status implementacji określa `ROADMAP.md`; ten dokument opisuje docelową prezentację.

Przed M117 `RunScene.renderHellfireMoat` wyświetlał `hellfire_moat_mask.png`, zmieniał jego rozmiar sinusoidalnie i lekko obracał całość. M117 zastępuje ten efekt animacją ognia: lokalną zmianą kształtu płomieni, ich unoszeniem i wygaszaniem.

## Kontrakt wizualny

- Fosa jest ciągłym pasem rozżarzonego podłoża otaczającym Wrota, z ognistymi językami na wszystkich stronach i narożnikach. Zachowuje pixel-artowy styl gry, ciemnoczerwoną bazę, pomarańczowy ogień i jasne gorące rdzenie.
- Poszczególne płomienie mają przesunięte fazy i zróżnicowaną wysokość; pętla nie pokazuje wspólnego resetu ani jednolitego pulsowania całej fosy. Iskry są dodatkiem do czytelnej animacji płomieni.
- Podłoże pozostaje zakotwiczone w świecie, a środek nie przykrywa ilustracji Wrót. Zasoby mają przezroczyste tło, bez kwadratowej płachty terenu, szwów na segmentach ani rozciągniętych narożników.
- Geometrię wyznaczają istniejące `GateGeometry` i `getHellfireMoatProfile`: obrys Wrót powiększony o promień efektu, z zaokrąglonymi narożnikami. Dekoracyjne końcówki ognia mogą wychodzić ponad pas; nie przesuwają mechanicznej granicy obrażeń.
- Rangi I–III oraz Ascended zachowują swoje aktualne zasięgi; intensywność, wysokość i akcent koloru mogą podkreślać rozwój bez zasłaniania postaci. Podłoże leży pod jednostkami, płomienie nie zakrywają istotnej części sylwetki Wrót ani pobliskich przeciwników.
- Przy braku ulepszenia fosa nie jest widoczna. Zmiana stanu uszkodzenia Wrót nie przesuwa efektu. Wygląd bazowych Wrót, ikon kart i ekranu Gate Draftu pozostaje poza M117.

## Realizacja techniczna

- Preferowany wariant: niewielki atlas/sprite sheet z klatkami rzeczywistego płomienia, współdzielony przez ograniczoną liczbę segmentów wokół fosy. Rozżarzone podłoże stanowi osobną stabilną warstwę. Nie tworzyć pełnowymiarowej kopii Wrót w każdej klatce.
- Wydzielić prezentację fosy do `src/presentation/`, z wąską integracją w `RunScene.ts`. Statyczne zasoby umieścić w `public/assets/fx/gate/`, z preloadem przez istniejący manifest `GameArt.ts`. Phaser 3, TypeScript i Vite pozostają bez nowych zależności.
- Fazy animacji wyznaczać z czasu aktywnego runu, a dekoracyjne zróżnicowanie nie może zużywać RNG rozgrywki. Pauza, draft, utrata fokusu i blokada portrait zatrzymują animację razem ze światem. Wznowienie kontynuuje tę samą fazę.
- Segmenty i ewentualne iskry mają stały limit i są ponownie używane; brak alokowania nowych obiektów co klatkę. Restart/replay i zamknięcie sceny sprzątają wszystkie zasoby efektu.
- Normalny run i showcase `gate-fire` mają prezentować tę samą nową animację. Sprawdzić odwołania do starej maski w `GatePresentation.ts` i `GateActionVfx.ts`, zanim zostanie usunięta z preloadu. Zachować działanie deweloperskiego fallbacku proceduralnego.
- `HellfireMoatRuntime` pozostaje autorytetem ticków, obrażeń i burn. Klatki i iskry nie sterują mechaniką. Bez zmian dźwięku.

## Odbiór i ryzyka

Podstawą oceny wizualnej jest nagranie co najmniej 10 sekund w normalnym tempie, obejmujące kilka pełnych pętli, oraz akceptacja użytkownika. Pojedynczy screenshot nie potwierdza spełnienia celu. Smoke obejmuje rangi I–III, Ascended, brak ulepszenia, uszkodzone Wrota, pobliskich przeciwników i cykl pauzy/restartu na desktopie oraz mobile landscape.

Uruchomić `./scripts/verify.sh` z istniejącymi testami `HellfireMoat.test.ts`; nowe testy dodawać tylko dla wartościowego zachowania pozostającego bez ochrony. Sprawdzić konsolę, preload i brak narastania obiektów po restartach. W reprezentatywnym obciążeniu sprawdzić cele projektu 60 FPS desktop / 30 FPS emulowane mobile; porównanie z wersją bazową rozdziela koszt fosy od istniejących ograniczeń gry. Zapisać warunki pomiaru i ograniczenia emulacji.

Ryzyka: widoczny rytm powtarzalnych segmentów, szczeliny między nimi, nienaturalna perspektywa płomieni, zasłanianie jednostek i nadmierny koszt nakładających się przezroczystych warstw. Dobór liczby klatek, segmentów i iskier wymaga krótkiego podglądu w grze; nie jest osobnym rozszerzeniem zakresu.

## Implementacja i źródło zasobu

- `HellfireMoatPresentation.ts` zarządza 128 współdzielącymi teksturę obrazami płomieni, nieruchomym podłożem i 12 iskrami. `HellfireMoatGeometry.ts` wyznacza równomierne punkty obrysu z prostych i łuków narożników; rozmieszczenie płomieni dodaje deterministyczne odchylenia w obrębie pasa fosy.
- Atlas `public/assets/fx/gate/hellfire_moat_flames_v1.png`: 256×256, siatka 4×4, 16 klatek 64×64 z kanałem alfa. Klatka zmienia się co 70 ms (pętla 1120 ms); segmenty mają przesunięcia faz, różne rozmiary i odbicie. Brak tweena skali i obrotu całej fosy.
- Źródło: `imagegen`, 2026-09-02; wygenerowany od zera atlas 1254×1254, znormalizowany do 256×256 metodą nearest-neighbor z zachowaniem alfa. Brief: 16 kolejnych klatek zapętlonej kępy piekielnego ognia, ostre piksele, czerwień/pomarańcz/złoto, stała podstawa, lokalne unoszenie i wygaszanie płomieni, przezroczyste tło, bez Wrót, terenu i napisów. Oryginał lokalny: katalog `~/.codex/generated_images/01a06302-c982-7fd0-bcaa-f038be098329`, plik `exec-dd36f7dc-fbba-4395-b0c0-7af566f38522.png`.
- `GameArt.ts` ładuje atlas zamiast starej maski; nieużywaną maskę usunięto z zasobów. `GateActionVfx` używa pojedynczej klatki dla krótkiej reakcji trafienia fosą, aby nie pokazywać całej planszy atlasu. Showcase `gate-fire` korzysta z ciągłej prezentacji świata i nie dodaje starego rozrastającego się obrazu.
- Test geometrii chroni zgodność obrysu z odległością od korpusu M113, ciągłość narożników i zamknięcie pętli, również dla Ascended. Testy mechaniki fosy pozostały bez zmian.

## Walidacja implementacji

- `./scripts/verify.sh`: 84 pliki / 631 testów, oba typechecki i build; log `.playtest/m117/verify.log`. Pozostaje dotychczasowe ostrzeżenie Vite o rozmiarze chunka.
- Smoke Chromium desktop 1280×720 i emulowane mobile 844×390: brak efektu bez ulepszenia, rangi I–III, Ascended, zmiana klatek przy stałych pozycjach, zatrzymanie czasu i klatek przy `manual`, `gateDraft`, `blur` i mobilnym `portrait`, wznowienie, uszkodzone Wrota i pobliski przeciwnik. Pauzy ustawiano przez istniejącą politykę sceny; nie jest to ponowna walidacja całego UI modali.
- Trzy kolejne przejścia przez wynik do nowego runu/replay sprzątają poprzednie obrazy i zachowują stałą liczbę obiektów: desktop 723, mobile 559 w świeżym runie. Efekt ponownie pojawia się po zakupie ulepszenia. Brak błędów strony/konsoli i brak żądań starej maski; showcase `gate-fire` również przeszedł.
- Harness i dowody lokalne: `.playtest/m117/smoke.mjs`, `smoke.log`, zrzuty rang, Ascended i uszkodzenia, `hellfire-moat.webm` oraz `hellfire-moat.mp4` (12 sekund nagrania canvas przy normalnym czasie gry, bez przyspieszenia runu).
- M117 zamknięto 2026-09-02: review w bieżącym zadaniu, bez subagenta zgodnie z poleceniem użytkownika, zakończone bez uwag; użytkownik potwierdził końcowy smoke i zamknięcie. Brak rund poprawek po review. Emulacja nie zastępuje testu na fizycznym telefonie.

- Wydajność: Chrome z ANGLE Metal / Apple M1, seed 117, scenariusz `measureGatePerformance=1`, po 30 sekund aktywnych klatek z Gabrielem, ponad 90% Corruption i czterema fortyfikacjami. Zarówno odtworzony poprzedni renderer pojedynczej maski, jak i nowa fosa uzyskały 60,0 FPS oraz p95 16,67 ms na desktopie i w emulacji mobile; bramka 60/30 FPS przeszła. Raport: `.playtest/m117/performance-chrome.json`, harness: `performance-chrome.mjs`. Kamera była skierowana na Wrota. Liczba regularnych przeciwników na końcu próby wyniosła 0; obecny był Gabriel i pozostałe obciążenie scenariusza, więc wynik nie stanowi dowodu dla maksymalnego tłumu jednostek.
- Wstępna próba Chromium headless-shell korzystała ze SwiftShader: desktop 12,3 FPS dla maski i 11,2 dla fosy, mobile bazowy 13,0; próba nowej fosy mobile została przerwana przez przeładowanie deweloperskie podczas edycji i nie ma raportu. Te wyniki pozostają w `performance.json`; nie są potwierdzeniem wydajności sprzętowej. Ostateczny pomiar Chrome wykonano na niezmienianym kodzie i potwierdzono renderer GPU w raporcie. Wynik mobile dotyczy emulacji na M1, nie fizycznego telefonu.
