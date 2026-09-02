# Aktualny stan projektu

## Aktualny zakres

- M118 jest `done` w zakresie wydania `v0.8.3`: zakładki „Jak grać” (cztery slajdy) i „O grze” na planszy startowej. Zakres, treści i odbiór zapisano w [kontrakcie M118](docs/spec/m118-start-screen-info.md). Implementacja, walidacja i review w bieżącym zadaniu bez subagenta są zakończone; brak problemów blokujących. Użytkownik potwierdził smoke i zamknięcie 2026-09-02 oraz autoryzował commit, push, PR, merge, usunięcie brancha i publikację tagu/Release.
- Wersja pakietu i lockfile: `0.8.3`. Wydanie obejmuje M118 ponad `v0.8.2`; źródłem stanu publikacji jest [GitHub Release v0.8.3](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.3).
- Publiczny adres gry: [Cloudflare Pages](https://hell-must-survive.pages.dev/). Produkcja automatycznie śledzi `main`; preview innych branchy i Cloudflare Access pozostają wyłączone. Bieżący resume nie obejmował ponownego smoke wdrożenia.

## Ostatnia istotna walidacja

- M118, 2026-09-02: `./scripts/verify.sh` przeszedł — 84 pliki / 633 testy, oba typechecki i build; zachowane ostrzeżenie Vite o wielkości chunka. Walidacja kandydata wydania: `.playtest/m118/release-0.8.3-verify.log`; walidacja implementacji: `.playtest/m118/verify.log`.
- Smoke Chromium: desktop `1280×720`, mobile landscape `844×390`, portrait `360×640`, również z emulowanym safe area. Potwierdzono pionowe menu, cztery slajdy i ich granice/reset, powrót, blokadę startu w panelach i portrait, świadomy start po obrocie, swipe i pionowy scroll, Tab/Shift+Tab z rozwiniętym audio oraz regulację głośności bez zmiany slajdu. Emulowany gamepad: D-pad, drążek, A/B i przytrzymanie. Brak błędów konsoli; zrzuty oceniono wizualnie. Dowody: `.playtest/m118/smoke.mjs`, `smoke.log` i PNG w tym samym katalogu.
- Review względem `HEAD` bez subagenta: dwa wykryte problemy (ukośny drążek pomijający pozycję menu i zbyt małe pole tekstu przy audio w `640×360`) poprawiono. Regresja jednostkowa oraz `.playtest/m118/review-smoke.mjs` / `review-smoke.log` potwierdzają naprawy, przewijanie gamepadem i układ z audio w `640×360`, `844×390`, `360×640`. Ponowne read-only review: brak problemów blokujących. `git diff --check`, 55 lokalnych linków i limity kontekstu — PASS.

## Aktywne ryzyka i blokery

- Brak rozpoznanych blokerów. Smoke z przyspieszeniem sesji i emulacją mobile/gamepada nie zastępuje pełnego runu ani testów sprzętowych.
- M112: nowe odtwarzalne zgłoszenie ruchu po restarcie wymaga ponownej diagnozy. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującego zgodnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie.
- Użytkownik zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu, ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu. Poszczególne obszary mają wcześniejsze testy, smoke i review.
- Wdrożenie jest publiczne; każdy znający adres może pobrać grę i assety. Przed publicznym demem pozostaje ustalenie minimalnej macierzy fizycznych telefonów, przeglądarek i systemów.
- Znane ostrzeżenie Vite: główny chunk około 1,56 MB. Animowane rastry i VFX zajmują około 20 MB, audio około 5,7 MB.

## Następny krok

Ustalić kolejny zakres po M118. Opcjonalny wskaźnik zasięgu pozostaje pomysłem poza aktywnym planem.

## Handoff

- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks zakończonych prac.
- [spec.md](spec.md) — aktualne kontrakty, decyzje i indeks dokumentów szczegółowych.
- [Kontrakt M118](docs/spec/m118-start-screen-info.md) — kontrakt i treść zakładek „Jak grać” oraz „O grze”.
- [Kontrakt M117](docs/spec/m117-hellfire-moat-animation.md) — animowana fosa, walidacja i ograniczenia.
- [Oprawa M116](docs/spec/m116-gate-draft-art.md) — zasoby i decyzje Gate Draftu.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa systemu.
