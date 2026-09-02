# M118 — „Jak grać” i „O grze”

Status: `done` — implementacja, walidacja i review w bieżącym zadaniu bez subagenta zakończone; użytkownik potwierdził smoke i zamknięcie. Źródło: polecenie użytkownika z 2026-09-02. Funkcja wchodzi w zakres wydania `v0.8.3`; jego pełną publikację autoryzowano 2026-09-02.

## Zakres i wejście z menu

Ekran startowy zawiera dwie nowe zakładki otwierane z pozycji menu. Przyciski tworzą jedną pionową kolumnę we wszystkich obsługiwanych układach: `START`, pod nim `JAK GRAĆ`, następnie `O GRZE`, a na dole `TWÓRCY`. Nowe pozycje znajdują się pomiędzy `START` i `TWÓRCY`. Początkowo wybrany pozostaje `START`. Nowe panele korzystają z tła, typografii i przycisków istniejącej planszy. Nie wymagają nowych grafik ani audio.

Otwarcie panelu blokuje akcje menu znajdującego się pod nim i nie tworzy runu. `POWRÓT`, Esc oraz B gamepada zamykają panel i przywracają fokus/wybór pozycji, która go otworzyła. Kliknięcie tła nie zamyka panelu. Panel `TWÓRCY`, widoczna instrukcja sterowania i globalne ustawienia audio zachowują działanie.

## „Jak grać” — cztery slajdy

Widoczny jest jeden slajd z tytułem i licznikiem `1/4`, `2/4`, `3/4` albo `4/4`. Każde otwarcie zaczyna od pierwszego slajdu. Przesuwanie jest ręczne: `POPRZEDNI`/`NASTĘPNY`, poziomy gest palcem oraz strzałki lewo/prawo klawiatury lub D-pad/lewy drążek gamepada. Na pierwszym slajdzie poprzedni kierunek jest nieaktywny, na ostatnim następny; karuzela nie zapętla się i nie przesuwa automatycznie.

Poniższe teksty są prezentowane w interfejsie, przy zachowaniu limitu czterech slajdów.

### 1/4 — Broń Wrót i Lewiatana

> Sterujesz ruchem Lewiatana — ataki wykonują się automatycznie. Pilnuj jego życia i życia Wrót: utrata któregokolwiek kończy run. Pokonaj Sir Gabriela, by zwyciężyć.
>
> **Na Wrota:** Pokutnicy i Machiny oblężnicze. Pokutnik zaatakuje cię, gdy podejdziesz blisko; machina zawsze celuje we Wrota, lecz jej uderzenie może zranić też ciebie w pobliżu.
>
> **Na Lewiatana:** Krzyżowcy, Templariusze, Kapłani, Egzorcyści i Paladyni.
>
> **Łucznicy:** ostrzeliwują Lewiatana, gdy jest w pobliżu; gdy się oddalisz, obierają za cel Wrota.

Lista opisuje priorytety, a nie wyłączność wszystkich efektów obszarowych. Źródłem jest aktualny `chooseEnemyObjective` i obsługa zdolności w `RunScene`, nie historyczna wzmianka GDD o Paladynie atakującym potem Wrota. Odpowiedniki ról: Pokutnik (`penitent`), Krzyżowiec (`crusader`), Łucznik (`longbowman`), Templariusz (`templar`), Kapłan (`priest`), Egzorcysta (`exorcist`), Paladyn (`paladin`), Machina oblężnicza (`siege-engine`). Ta mapa służy implementacji i nie jest tekstem interfejsu.

### 2/4 — Zbieraj dusze, rozwijaj umiejętności

> Zbieraj dusze pozostawione przez pokonanych wrogów. Wypełnienie paska dusz daje nowy poziom: gra się zatrzymuje, a ty wybierasz jedną z maksymalnie trzech kart umiejętności.
>
> Rozwijaj ścieżki Gluttony, Abyss i Hellspawn: zdobywaj nowe moce, podnoś ich rangi i łącz ścieżki w hybrydy. Kolejne wybory kształtują twój build Lewiatana.

Dusze są doświadczeniem prowadzącym do wyboru karty; nie przedstawiać ich jako waluty do swobodnego kupowania umiejętności w sklepie.

### 3/4 — Corruption: przejmij arenę

> Pokonani wrogowie pozostawiają Corruption, które pokrywa arenę i otwiera osobną drogę rozwoju.
>
> Przy 5% pokrycia wybierz jedną specjalizację: Crimson Dominion, Abyssal Dominion albo Infernal Brood. Przy 20%, 40% i 70% jej kolejne moce odblokowują się automatycznie.
>
> Ten rozwój jest niezależny od dusz. Samo pokrycie areny nie kończy runu zwycięstwem.

### 4/4 — Wzmacniaj Wrota

> Przy 3:00, 6:00, 9:00 i 12:00 gra zatrzymuje się na Gate Draft: wybierasz jedną z trzech kart fortyfikacji.
>
> Odblokuj nową fortyfikację albo podnieś rangę posiadanej, maksymalnie do III. Rozwój Wrót jest niezależny od umiejętności Lewiatana i nie kosztuje dusz.
>
> Pierwsze osiągnięcie 90% Corruption trwale nadaje obecnym i później zdobytym fortyfikacjom efekty Ascended.

## „O grze” — opis

Jeden krótki panel, bez osobnej karuzeli. Treść:

> Ludzkość zaatakowała piekło. Jej krucjata wkroczyła na infernalną arenę, by zniszczyć Wrota Piekła. Tym razem to piekło musi przetrwać.
>
> Hell Must Survive to gra akcji typu survivors-like z obroną Wrót. Wcielasz się w Lewiatana, walczysz z narastającymi falami ludzi i budujesz swoją potęgę przez umiejętności, Corruption oraz fortyfikacje. Sterujesz ruchem, a ataki wykonują się automatycznie. Przetrwaj około 15-minutowy run i pokonaj Sir Gabriela, chroniąc własne życie oraz Wrota.

## Obsługa i układ

- Nowe pozycje menu korzystają z dotychczasowej nawigacji myszą, dotykiem, klawiaturą i gamepadem. W panelu lewo/prawo zmienia slajd, a Tab/Shift+Tab lub góra/dół gamepada pozwalają wybrać dostępny przycisk; Enter/Spacja/A aktywują wybraną akcję. Przytrzymanie klawisza lub przycisku nie przeskakuje przez kilka slajdów.
- Góra/dół gamepada pozwala także wejść w przewijaną treść i przewijać ją do końca, a następnie przejść do przycisków.
- Esc w rozwiniętym panelu audio najpierw zamyka jego ustawienia, zgodnie z dotychczasową obsługą audio.
- Fokus pozostaje przy kontrolkach otwartego panelu i dostępnym globalnym audio; ukryte menu i niewidoczne slajdy nie przyjmują wejścia. Nawigacja poradnika nie wywołuje `START`.
- Oba panele można czytać także w mobile portrait. Dotychczasowa blokada `START` oraz wymóg ponownego potwierdzenia po obrocie do landscape nadal obowiązują.
- Układ respektuje `100dvh`, safe area oraz panel audio w `1280×720`, `844×390` i `360×640 CSS px`. Licznik i przyciski pozostają dostępne; dłuższa treść może przewijać się pionowo wewnątrz panelu, bez poziomego przewijania strony ani zmniejszania tekstu do nieczytelnego rozmiaru. Po zmianie slajdu widoczny jest początek jego treści.
- Poziomy swipe zmienia najwyżej jeden slajd na gest i nie przechwytuje pionowego przewijania treści. Czytelne etykiety przycisków oraz widoczny fokus uzupełniają gesty i klawisze.

## Granice techniczne i walidacja

Rozszerzenie obejmuje istniejące `src/scenes/StartScene.ts`, `src/presentation/StartScreenOverlay.ts`, `src/presentation/StartScreenPolicy.ts` oraz `src/style.css`. Statyczne treści znajdują się w `src/presentation/StartScreenContent.ts`. Stan aktywnego panelu i indeks slajdu pozostają lokalne dla planszy; nie powstają nowe sceny Phaser, zapis postępu ani zależności.

Rozszerzony `src/presentation/StartScreenPolicy.test.ts` chroni przed ryzykiem: przypadkowego startu z otwartego panelu, wyjścia poza granice karuzeli, pozostawienia starego indeksu po ponownym otwarciu oraz błędnego wyboru po powrocie. Testy nie kopiują tekstów ani prostych stałych. Walidacja obejmuje `./scripts/verify.sh` i smoke wejścia, layoutów, braku runu w panelach oraz świadomego startu po ich zamknięciu. Szczegółowe kryteria odbioru znajdują się w [M118 w roadmapie](../../ROADMAP.md).

Poza zakresem pozostają tutorial w trakcie runu, zmiana targetowania, mechanik, balansu, restartu, replay, reszty menu oraz nowe assety lub dźwięki. Podstawą pozostaje [kontrakt PRD 009](prd-009-start-screen.md); powyższy dokument rozszerza go wyłącznie o panele informacyjne.


## Walidacja lokalna — 2026-09-02

- `./scripts/verify.sh`: 84 pliki / 633 testy, oba typechecki i build — PASS; dotychczasowe ostrzeżenie o dużym chunku pozostaje.
- Chromium: mysz i klawiatura na desktopie `1280×720`; dotyk, poziomy swipe i pionowy scroll w `844×390` i `360×640`; reset/granice slajdów, oba panele, credits, blokada startu, obrót i świadomy start — PASS, bez błędów konsoli.
- Tab/Shift+Tab obejmują aktywny panel i audio także po rozwinięciu ustawień; suwak głośności nie zmienia slajdu. Kontrolki nie nakładają się, również z emulowanym safe area — PASS. Góra/dół, lewo/prawo, drążek, A/B i przytrzymanie sprawdzono na emulowanym gamepadzie.
- Dowody: `.playtest/m118/verify.log`, `.playtest/m118/smoke.log`, `.playtest/m118/smoke.mjs` i zrzuty PNG. Nie wykonano testu na fizycznym telefonie ani kontrolerze; emulacja Chromium nie potwierdza zachowania Safari/WebKit.
- Review względem `HEAD` bez subagenta wykrył dwa problemy w zakresie M118: ukośny ruch drążka pomijał pozycję menu, a audio w `640×360` zostawiało zbyt małe pole tekstu. Poprawiono scalanie osi w menu i układ w wąskim landscape; regresja jednostkowa oraz `.playtest/m118/review-smoke.mjs` / `review-smoke.log` potwierdziły naprawy. Dodatkowy smoke objął przewijanie treści gamepadem oraz audio w `640×360`, `844×390` i `360×640`. Ponowne read-only review: brak problemów blokujących, bez nierozwiązanych uwag.
