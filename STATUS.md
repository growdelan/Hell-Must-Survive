# Aktualny stan projektu

## Aktualny zakres

- Brak aktywnych lub zaplanowanych milestone’ów. M112–M117 są `done`: poprawiono obrys i omijanie Wrót, oprawę Gate Draftu oraz animację Hellfire Moat. M112 zamknięto bez odtworzenia usterki i zmian runtime; M115 wycofano na prośbę użytkownika.
- Wydanie `v0.8.2` opublikowano 2026-09-02: `main`, commit `cd4425b` (merge PR #10), tag `v0.8.2`, wersja pakietu i lockfile `0.8.2`. [GitHub Release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.2) potwierdzono podczas resume. Publikacja nie jest już oczekującym krokiem.
- Publiczny adres gry: [Cloudflare Pages](https://hell-must-survive.pages.dev/). Produkcja automatycznie śledzi `main`; preview innych branchy i Cloudflare Access pozostają wyłączone. Bieżący resume nie obejmował ponownego smoke wdrożenia.

## Ostatnia istotna walidacja

- Kompakcja dokumentacji, 2026-09-02: `./scripts/verify.sh` przeszedł — 84 pliki / 631 testów, oba typechecki i build; zachowane ostrzeżenie o wielkości chunka. Sprawdzono 23 lokalne linki w zmienionych dokumentach, `git diff --check` i limity kontekstu — bez błędów. Kod i zachowanie gry bez zmian.

- M117 / kandydat `v0.8.2`, 2026-09-02: `./scripts/verify.sh` przeszedł — 84 pliki / 631 testów, oba typechecki i build. Smoke Chromium desktop/mobile objął rangi, Ascended, pauzy, uszkodzenia i trzy restarty/replay, bez błędów i narastania obiektów; showcase przeszedł.
- Chrome/Metal M1: fosa i maska osiągnęły 60 FPS desktop/emulowane mobile w scenariuszu końcówki. Review w bieżącym zadaniu bez subagenta bez uwag; użytkownik zaakceptował smoke i zamknięcie 2026-09-02. Nagranie 12 s oraz logi w `.playtest/m117/`, walidacja wydania w `release-0.8.2-verify.log`; warunki i ograniczenia w kontrakcie M117.

## Aktywne ryzyka i blokery

- Brak rozpoznanych blokerów. Smoke z przyspieszeniem sesji i emulacją mobile/gamepada nie zastępuje pełnego runu ani testów sprzętowych.
- M112: nowe odtwarzalne zgłoszenie ruchu po restarcie wymaga ponownej diagnozy. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującego zgodnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie.
- Użytkownik zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu, ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu. Poszczególne obszary mają wcześniejsze testy, smoke i review.
- Wdrożenie jest publiczne; każdy znający adres może pobrać grę i assety. Przed publicznym demem pozostaje ustalenie minimalnej macierzy fizycznych telefonów, przeglądarek i systemów.
- Znane ostrzeżenie Vite: główny chunk około 1,56 MB. Animowane rastry i VFX zajmują około 20 MB, audio około 5,7 MB.

## Następny krok

Ustalić z użytkownikiem kolejny zakres po M117. Opcjonalny wskaźnik zasięgu pozostaje pomysłem poza aktywnym planem.

## Handoff

- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks zakończonych prac.
- [spec.md](spec.md) — aktualne kontrakty, decyzje i indeks dokumentów szczegółowych.
- [Kontrakt M117](docs/spec/m117-hellfire-moat-animation.md) — animowana fosa, walidacja i ograniczenia.
- [Oprawa M116](docs/spec/m116-gate-draft-art.md) — zasoby i decyzje Gate Draftu.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa systemu.
