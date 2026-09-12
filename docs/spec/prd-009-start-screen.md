# PRD 009 — Kontrakt planszy startowej

## Cel i granica przyrostu

Plansza startowa oddziela załadowanie aplikacji od utworzenia pierwszego runu. Pokazuje tytuł, kompletne sterowanie i credits, a dopiero świadoma akcja `START` uruchamia świeży `RunScene` wraz z `HudScene`.

Przyrost nie zmienia modelu `RunSession`, seeda, gameplayu, restartu ani replay z `ResultScene`. Usuwa wyłącznie dwa nadmiarowe teksty z HUD-u po przeniesieniu instrukcji przed run.

## Przepływ scen

1. `BootScene` ładuje obecny manifest assetów i po jego zweryfikowaniu uruchamia `StartScene`.
2. `StartScene` montuje pełnoekranową warstwę planszy startowej w `#game`; `RunScene`, `HudScene` i lokalna telemetria runu jeszcze nie działają.
3. Prawidłowy `START` atomowo blokuje dalsze akcje, usuwa warstwę DOM, uruchamia świeży `RunScene` bez danych seeda i równolegle uruchamia `HudScene`.
4. Zakończony run nadal przechodzi do `ResultScene`.
5. `Nowy run` i `Powtórz ten seed` w `ResultScene` uruchamiają kolejne runy bez `StartScene`.

`StartScene` jest granicą prezentacji, nie nową fazą `RunSession`. Przed startem nie istnieje aktywny timer, seed ani artefakt telemetrii.

## Stan i wejście

Plansza ma następujące jawne stany prezentacji (rozszerzone przez M118):

- `main` — widoczne pionowe menu: `START`, `JAK GRAĆ`, `O GRZE`, `TWÓRCY`;
- `how-to` / `about` — widoczny poradnik lub opis gry, a akcje startu są zablokowane;
- `credits` — widoczny modal, a wszystkie akcje startu są zablokowane;
- `exiting` — przejście do runu zostało rozpoczęte i każde kolejne wejście jest ignorowane.

Na planszy głównej początkowo wybrany jest `START`. Klawiaturowe strzałki oraz D-pad lub lewy drążek gamepada zmieniają wybór między czterema pozycjami menu; wskazanie albo fokus przycisku synchronizuje widoczny wybór. Enter, Spacja i A gamepada aktywują wybraną akcję, dlatego bez wcześniejszej nawigacji uruchamiają run. Kliknięcie i tapnięcie aktywują wskazany przycisk bez dodatkowego potwierdzenia.

W credits aktywną akcją jest `POWRÓT`. Kliknięcie, tapnięcie, Enter, Spacja lub A na tym przycisku, a także globalne Esc albo B gamepada zamykają panel. Kliknięcie tła niczego nie zmienia. Powrót przywraca wybór `TWÓRCY`, aby zachować kontekst nawigacji.

Wejście gamepada używa detekcji krawędzi, aby przytrzymany kierunek lub przycisk nie powodował wielokrotnych akcji. Flaga `exiting` jest ustawiana przed rozpoczęciem przejścia scen i gwarantuje utworzenie dokładnie jednego runu.

Treści, slajdy, fokus, gesty i obsługę paneli informacyjnych określa [kontrakt M118](m118-start-screen-info.md). Wewnątrz rozwiniętego audio Esc najpierw zamyka jego ustawienia, zgodnie z dotychczasową obsługą audio.

## Mobile portrait

- Rozpoznanie urządzenia korzysta z istniejącej polityki `isRecognizedMobileDevice`/`shouldPauseForPortrait`; sam wąski desktop nie jest traktowany jak mobile.
- Warstwa startowa pozostaje dostępna i czytelna w portrait.
- `START` w rozpoznanym mobile portrait pokazuje komunikat `OBRÓĆ URZĄDZENIE DO LANDSCAPE`, nie ustawia stanu oczekującego i nie tworzy runu.
- Zmiana orientacji usuwa komunikat, gdy viewport jest już landscape, ale nie uruchamia runu. Wymagana jest nowa akcja `START`.
- Credits pozostają dostępne niezależnie od orientacji.

## Warstwa DOM i układ

`StartScene` zarządza dedykowanym komponentem DOM montowanym wewnątrz `#game`. Warstwa używa `100dvh`, zmiennych safe area oraz dwóch układów:

- landscape/desktop — tytuł i Wrota pozostają centralnym punktem, a panel treści grupuje instrukcję oraz akcje bez zasłaniania głównej sylwetki;
- mobile portrait — pojedyncza, zwarta kolumna mieści tytuł, instrukcję, akcje i komunikat obrotu w `360×640 CSS px` bez poziomego scrollowania.

Tło używa istniejącego `public/assets/ui/gate-draft/gate_draft_background.webp` z kadrowaniem `cover`, przyciemnieniem pod treścią i bez modyfikowania assetu Gate Draft. Subtelny ruch realizują ograniczone animacje transformacji/jasności tła oraz lekkie warstwy żaru i dymu; nie powstaje kosztowny system cząsteczek ani nowa zależność runtime.

Tytuł brzmi `HELL MUST SURVIVE`. Sekcja sterowania zawsze pokazuje:

- `WASD / STRZAŁKI — RUCH`;
- `LEWY DRĄŻEK / D-PAD — RUCH`;
- `JOYSTICK DOTYKOWY — MOBILE`;
- `ESC / MENU — PAUZA`;
- `ATAKI WYKONYWANE SĄ AUTOMATYCZNIE`.

Credits pokazują dokładnie:

- `Twórca — Daniel Wyrzyński`;
- `Projekt i realizacja gry — Daniel Wyrzyński`;
- `Stworzone przy użyciu TypeScript, Phaser 3 i Vite`.

## Audio i warstwy globalne

Globalny `MusicController`, `ProceduralAudioController` i panel audio pozostają montowane poza cyklem scen. Muzyka rozpoczyna się dopiero po zaakceptowaniu `START` uruchamiającego pierwszy run, z uwzględnieniem zapisanego wyciszenia. Pozostałe gesty na planszy, panele i ustawienia audio oraz zablokowany start w portrait nie uruchamiają muzyki. Po rozpoczęciu gry utwór zachowuje ciągłość między scenami i kolejnymi runami. Odblokowanie proceduralnych SFX pozostaje niezależne.

Doprecyzowanie pętli, 2026-09-12: odtwarzacz używa przygotowanego `ash-crown-march-loop.mp3`, bez ciszy końcowej i powtarzania cichego intro. Plik 222 s powstaje z oryginału zachowanego w Git (`aa534a0:public/assets/audio/music/ash-crown-march.mp3`): fragment 16–230 s, a następnie 8-sekundowy crossfade equal-power (`qsin`) fragmentów 230–238 s i 8–16 s. Koniec łączy się z dalszym ciągiem tej samej frazy na początku pętli. Miks ściszono o 1,5 dB dla zapasu przed przesterowaniem; eksport MP3 VBR q2 / 48 kHz stereo z metadanymi gapless Xing/LAME. Miks jest przygotowany w zasobie; runtime nadal używa jednej instancji audio i dotychczasowej regulacji głośności. Zmiana nazwy zasobu omija cache poprzedniej wersji.

Od 2026-09-12 dolne kontrolki audio/fullscreen zastępuje pojedyncza zębatka. Otwiera centralny modal „Ustawienia” z regulacją i wyciszeniem muzyki/SFX oraz stanem fullscreen ON/OFF. Dialog blokuje interakcje w tle, zatrzymuje run powodem `settings`, zamyka się przyciskiem lub Escape i oddaje fokus zębatce. Usunięcie tego powodu nie usuwa ręcznej pauzy, utraty fokusu, portrait ani wyborów. Zmiana fullscreen wewnątrz ustawień pozostaje pod pauzą dialogu; wyjście poza nim nadal wymusza ręczną pauzę. Menu/Kuźnia/wynik nie reagują na wejście gamepada przeznaczone dla otwartych ustawień. Małe okna zachowują dostęp do całego dialogu przez przewijanie. Plansza nie kopiuje ustawień audio; start muzyki i zapis preferencji pozostają dotychczasowe.

Korekta Safari, 2026-09-12: po `fullscreenchange` lub `webkitfullscreenchange` otwarte ustawienia ponownie zajmują wierzchnią pozycję warstwy modalnej. Techniczne ponowne otwarcie zachowuje zakładkę, fokus i powód pauzy `settings`, bez przejściowego wznowienia runu. Zdarzenie fullscreen po zamknięciu ustawień nie otwiera ich ponownie. Przycisk zamknięcia pozostaje widoczny i dostępny po wejściu i wyjściu z fullscreen.

## Uproszczenie HUD-u

`HudScene` przestaje tworzyć instrukcję `Ruch: ...` oraz wskaźnik `WEJŚCIE: ...`. Nie nasłuchuje już zdarzenia wyłącznie w celu aktualizacji tego wskaźnika. `GameInputController`, zdarzenie zmiany aktywnego źródła, joystick, pauza i oba paski HP zachowują działanie; usunięcie prezentacji nie zmienia modelu wejścia.

## Walidacja

- Testy jednostkowe czystej polityki planszy chronią przejścia `main → credits → main`, wybór akcji, blokadę startu w credits, blokadę portrait bez zapamiętania zamiaru oraz idempotentny `START`.
- Istniejący test polityki restartu chroni bezpośrednie `fresh` i `replay` z `ResultScene`.
- Smoke desktop `1280×720` sprawdza mysz, klawiaturę, credits, pojedynczy start, brak aktywnego runu przed startem i ciągłość muzyki.
- Smoke mobile landscape `844×390` sprawdza tap, czytelność, safe area i uruchomienie runu.
- Smoke mobile portrait `360×640` sprawdza pełną planszę, credits, komunikat obrotu, brak runu po próbie startu oraz wymaganie ponownego `START` po obrocie.
- Smoke gamepada sprawdza nawigację, A, B, Menu w runie i brak wielokrotnej akcji po przytrzymaniu.
- Końcowa walidacja używa `./scripts/verify.sh`, kontroli konsoli i przeglądu zrzutów trzech layoutów; animacja menu zachowuje 60 FPS desktop i minimum 30 FPS w profilu mobile.

## Ryzyka i zabezpieczenia

- Cykl życia DOM: warstwa jest usuwana przy shutdown sceny, aby nie przykryła runu ani nie pozostawiła listenerów.
- Podwójne wejście: stan `exiting` blokuje pointer, klawiaturę i gamepad przed zmianą scen.
- Portrait: próba startu nie zapisuje intencji, więc obrót nie może samodzielnie uruchomić runu.
- Współdzielony asset: ponowne użycie tła nie zmienia klucza, kadrowania ani działania Gate Draft.
- Audio: plansza korzysta z globalnego odblokowania gestem i nie tworzy drugiego kontrolera.

Dokument jest częścią aktualnej specyfikacji PRD 009. Nadrzędny zakres produktu pozostaje w [`../../prd/009-plansza-startowa.md`](../../prd/009-plansza-startowa.md).
