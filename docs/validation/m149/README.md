# M149 — pełny ekran

Wynik 2026-09-05: cztery warianty smoke PASS, brak pageerror. `./scripts/verify.sh`: 99 plików / 722 testy, oba typechecki i build PASS; `git diff --check` PASS. Kontrola wizualna screenshotów menu desktop/mobile/portrait i pauzy. Samoocena autora zgłosiła P2 (utrata fokusu) i P3 (kolizja z tytułem); obie uwagi naprawiono i zweryfikowano rozszerzonym smoke. Końcowa samoocena autora: APPROVED; finalny odbiór użytkownika zaakceptowany. Nie wykonywano niezależnego review przez subagenta na polecenie użytkownika.

Smoke uruchamia Chromium przez Playwright zainstalowany poza zależnościami gry:

```sh
npm run dev -- --host 127.0.0.1 --port 5180
PLAYWRIGHT_MODULE=/ścieżka/do/playwright node docs/validation/m149/smoke.cjs
```

`GAME_URL` pozwala wskazać inny serwer. Harness udostępnia instancję gry wyłącznie przez przechwycenie odpowiedzi deweloperskiego `main.ts`; kod produkcyjny nie zawiera globalnego dostępu do gry.

Zakres: WebGL (`auto`) i Canvas, desktop 1280×720/1920×1080, profil Android/dotyk 844×390 oraz 390×844. Rzeczywiste wywołania Fullscreen API: wejście klawiaturą, wyjście przyciskiem, zewnętrzne wyjście przez `document.exitFullscreen()`, aktualizacja etykiety i zachowanie pauzy. Kontrola poradnika DOM, zmiany sceny, zachowania jednej globalnej instancji przycisku, proporcji canvasa oraz powrotu do gry. Odmowa API i brak obu wariantów API są wymuszane w harnessie. Screenshots w `/tmp/m149-*.png` służą lokalnej kontroli wizualnej.

Regresja chroniona przez test: po wyjściu z fullscreen i obrocie telefonu poprzedni szeroki canvas rozszerzał viewport z 390 do 541 CSS px. `overflow: hidden` na kontenerze zapobiega tej pętli podczas przeliczania Phaser FIT. Test oczekuje rzeczywistego `innerWidth === 390`, kontroluje pauzę portrait i powrót do landscape, a następnie ponowne wejście w fullscreen. Nie próbuje zmieniać rozmiaru okna systemowego Chromium pozostającego w fullscreen, bo protokół przeglądarki tego zabrania.

Ograniczenia: emulacja nie zastępuje fizycznego Androida/iOS, Safari ani systemowego gestu wyjścia. Przycisk pozostaje obok audio w menu, runie, pauzie i panelach; przejścia scen nie tworzą dodatkowych instancji. Fallback WebKit wymaga odbioru na obsługującym go urządzeniu. Brak gwarancji Fullscreen API na każdym iPhonie; przy niedostępności przycisk jest nieaktywny. Nie dodano PWA ani blokady orientacji.

Poprawki po review: test wykonuje dwa kolejne przełączenia Enterem bez ponownego ustawiania fokusu i sprawdza, że pozostaje menu. Kontroluje również fokus po odmowie API. Profil mobilny obejmuje menu 667×375 z aktywnym fullscreen: po korekcie odbioru użytkownika pomiar przycisków potwierdza wyrównanie ikony fullscreen z głośnikiem, rozmiar 44 px i odstęp 8 px; kontrola obejmuje desktop, portrait i landscape. Lokalny screenshot: `/tmp/m149-auto-mobile-menu-landscape.png`. Wszystkie cztery warianty rozszerzonego smoke PASS.
