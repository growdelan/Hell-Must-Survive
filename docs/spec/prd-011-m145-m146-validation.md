# Odbiór M145–M146 — 2026-09-05

Baza M145: `2a0c68f`. Baza porównania całej oprawy UI: `ee60cea` (zaakceptowane makiety M135, przed zmianą kodu UI). Bez zmiany zasad rozgrywki, rozliczeń i zależności. Po implementacji review pominięto na polecenie użytkownika. Późniejsza samoocena autora bez subagenta zgłosiła P2 porównywalności pomiarów; poniżej metoda po poprawce. Brak niezależnego review.

## Wynik i interakcje

- Chromium, WebGL i Canvas: zwycięstwo, upadek Wrót i pokonanie Lewiatana w 1280×720, 1920×1080, 844×390; zrzuty przed/po oraz kontrola granic tekstu. Długi build, komplet fortyfikacji i duże liczby pozostają w panelach.
- Wynik bez trwałej wypłaty oraz paragon z bazą, Paktami, bonusem, wypłatą, saldem i odblokowaniem; Kuźnia → powrót zachowuje saldo. Replay uruchamia run. Istniejące testy chronią pełną konfigurację replayu, duplikaty, brak kwalifikacji i błąd zapisu.
- Nagłówek identyfikuje zwycięstwo/porażkę, a tekst w panelu podaje dokładną przyczynę. Paragon ma osobną ramę i większy wiersz wypłaty. Ikona audio pozostaje dostępna.
- Przyciski wyniku: 84 jednostki canvasa, czyli 45,5 CSS px w 844×390. Hover zmienia ramkę, legenda podaje skróty klawiatury/gamepada. Ograniczenie ruchu pomija animacje wejścia i wyjścia.
- Kontrast tokenów sRGB: tekst/panel 14,65:1; żar/panel 11,38:1; tekst pomocniczy/tło 9,74:1; ramka/panel 4,15:1; biały tekst/główny przycisk 9,80:1; nagłówek porażki/tło 9,37:1. To kontrola użytych par, nie pełny audyt każdego piksela.

## Macierz UI

| Zakres | Środowisko i rozmiary | Wynik |
|---|---|---|
| Menu, cztery slajdy, O grze/Twórcy, audio i start | Chromium; 1280×720, 1920×1080, 844×390, 390×844, 320×740 | PASS; treść bez overflow X, nawigacja, suwaki, Escape/fokus |
| HUD, pauza, level-up, Corruption, ostrzeżenie, Gate Draft i przejścia do wyniku/Kuźni/replayu | WebGL i Canvas; 1280×720, 1920×1080, 844×390 | PASS; zamrożenie czasu, wybór i wznowienie, bez błędów konsoli |
| Dotyk, obrót i utrata/przywrócenie fokusu | Chromium, 844×390 ↔ 390×844 | PASS; blokada wyboru w pionie/bez fokusu, powrót interakcji |
| Symulowana nawigacja gamepada | Chromium | PASS; wybór karty, bez fizycznego kontrolera |
| Kuźnia, Pakty, Mistrzostwo, anulowanie resetu i start | WebGL/Canvas w 1280×720; osobna macierz nakładki w pięciu rozmiarach | PASS |

Stany wyborów, krytycznego HUD-u oraz końca runu wywołano kontrolowanym harness-em na izolowanym profilu. Nie jest to pełny naturalny mecz ani kwalifikacja balansu. Kod aplikacji nie zawiera hooków harnessu.

## Pomiary wydajności i zasobów

Pierwotne serie obejmujące 600 klatek przy zmiennym kroku symulacji wycofano jako podstawę odbioru M146 po uwadze P2. Różne wersje docierały do różnych momentów walki, więc odwrócenie kolejności prób nie zapewniało tego samego obciążenia.

Metoda po poprawce: Apple M1 / arm64, Chromium headless, lokalny Vite, viewport 1280×720; baza `ee60cea` i bieżący diff. Każda próba zaczyna się w świeżym kontekście przeglądarki, z domyślnym profilem, seedem 42 i bez wejścia gracza. Harness zatrzymuje automatyczną pętlę i wywołuje `game.step` z krokiem 1000/60 ms raz na `requestAnimationFrame`. Rozgrzewka obejmuje dokładnie klatki 1–300 (0–5 s symulacji), a pomiar 301–900 (5–15 s), po 600 odstępów rzeczywistego czasu na próbę. WebGL dodatkowo wykonuje `gl.finish()`, żeby odstęp uwzględniał ukończoną pracę GPU. Canvas i WebGL porównuje się wyłącznie z tym samym rendererem.

Pary uruchamiane są kolejno, bez równoległego smoke, w obu kolejnościach: przed → po oraz po → przed. Harness wymaga zgodności wszystkich zapisanych punktów kontrolnych po 5, 10 i 15 s: czasu aktywnego, fazy, HP Lewiatana/Wrót, liczby przeciwników oraz listy ich ról i HP. Wymaga też 600 próbek, dokładnego końca na 15 s i braku pageerror. Sama zgodność seeda nie wystarcza do zaliczenia.

| Renderer | Kolejność pary | Przed: mediana / p95 | Po: mediana / p95 | Zmiana mediany / p95 |
|---|---|---|---|---|
| WebGL | przed → po | 38,8 / 42,9 ms | 40,6 / 46,2 ms | 4,6% / 7,7% |
| WebGL | po → przed | 39,1 / 44,2 ms | 40,6 / 45,8 ms | 3,8% / 3,6% |
| Canvas | przed → po | 31,9 / 33,7 ms | 31,5 / 32,4 ms | -1,3% / -3,9% |
| Canvas | po → przed | 31,3 / 32,5 ms | 31,5 / 32,4 ms | 0,6% / -0,3% |

Wszystkie osiem prób przeszło asercje: 600 próbek z identycznego przedziału 5–15 s, zgodne punkty kontrolne we wszystkich powtórzeniach danego renderera, brak pageerror. Największy wzrost mediany wyniósł 4,6%, a p95 7,7%; żadna z czterech par nie przekroczyła progu 10%. P2 porównywalności pomiaru zamknięto przez poprawienie metody i wykonanie pomiarów, bez zmiany kodu gry.

Artefakty: [skrypt pomiarowy](../validation/m146/measure.cjs) i [surowe próbki oraz punkty kontrolne](../validation/m146/results.json). Zawierają łącznie 4800 próbek. Pomiar ze stałym krokiem symulacji i synchronizacją GPU służy porównaniu wersji w kontrolowanych warunkach; nie mierzy normalnej płynności rozgrywki ani produkcyjnego builda. Nie potwierdza 60 FPS na urządzeniu docelowym. Zakres scenariusza to początek walki, bez ruchu gracza i bez końcowego obciążenia runu; ograniczeń sprzętowych nie zamknięto.


Odtwarzanie: uruchomić lokalny Vite bazy `ee60cea` na porcie 5176 i wersji po zmianach na 5175, z tym samym istniejącym zestawem zależności. Uruchomić `node docs/validation/m146/measure.cjs /tmp/m146-performance.json`; jeśli Playwright pochodzi z zewnętrznego runtime, wskazać jego moduł przez `PLAYWRIGHT_MODULE`. Projekt nie dodaje zależności Playwright. Skrypt modyfikuje odpowiedź `main.ts` wyłącznie w izolowanej przeglądarce, aby uzyskać dostęp do instancji gry; nie zmienia kodu aplikacji ani profilu użytkownika.

- `public/assets`: 147 plików, **46 330 503 B** przed i po; zawartość identyczna bajtowo.
- Build Vite przed → po: JS 1 643,80 → 1 648,10 kB, gzip 439,67 → 441,45 kB; CSS 42,92 → 51,38 kB, gzip 9,14 → 10,69 kB. To koszt całego PRD 011 względem M135.
- Znane ostrzeżenie Vite o dużym chunku pozostaje.

## Walidacja repo i granice odbioru

`./scripts/verify.sh`: PASS — 99 plików, 722 testy, oba typechecki i build. `git diff --check`: PASS. Bez nowych testów jednostkowych dla kosmetyki; istniejące testy chronią treść, budżet długiego podsumowania, rozliczanie i replay. Zmiany interakcji sprawdzono w przeglądarce.

Brak fizycznych telefonów/gamepada, Safari i pełnego runu. Czytelność małych tekstów skalowanego canvasa oraz 60 FPS wymagają odbioru sprzętowego. Balans M132/M133 i diagnoza M112 pozostają osobnym zakresem. Późniejsza samoocena autora miała wynik CHANGES_REQUIRED (P2). Poprawkę pomiarów zweryfikowano; nie wykonano kolejnego review i nie przypisuje się wyniku APPROVED. Brak commita i pusha.

Walidacja poprawki P2: wykonanie ośmiu prób i zgodność checkpointów PASS; składnia skryptu (`node --check`), dane wynikowe, linki dokumentacji, limity kontekstu i `git diff --check` PASS. Nie powtarzano pełnego verify: poprawka dotyczy wyłącznie harnessu pomiarowego i dokumentacji, bez zmian kodu aplikacji i zależności. Powyższy wynik 722 testów pozostaje ostatnią walidacją kodu.
