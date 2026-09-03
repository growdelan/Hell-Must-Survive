# Aktualny stan projektu

## Aktualny zakres

- M119 jest `in_progress`: osobna niska podstawa kolizji dla Lewiatana, umożliwiająca przejście za górną częścią Wrót zgodnie ze screenem użytkownika z 2026-09-03. Pełny hitbox mobków, punkty ataku i geometria fortyfikacji pozostają bez zmian. [Kontrakt M119](docs/spec/m119-leviathan-behind-gate.md) opisuje zakres, robocze wymiary i odbiór.
- Branch: `codex/drobne-poprawki`. Implementacja, walidacja i lokalne review M119 zakończone; do zamknięcia pozostaje odbiór wysokości podstawy `246×80`, offset Y `+86`, przez użytkownika. Użytkownik autoryzował commit i push 2026-09-03, bez PR-a, merge i wydania. Zakres commita obejmuje implementację oraz jej wcześniejszą dokumentację planistyczną.
- Aktualne wydanie i wersja pakietu/lockfile: `0.8.3`, M118 `done`. [GitHub Release v0.8.3](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.3). Szczegóły ukończonego M118 przeniesiono do archiwum roadmapy; aktualny kontrakt pozostaje w `docs/spec/`.
- Publiczny adres gry: [Cloudflare Pages](https://hell-must-survive.pages.dev/). Produkcja automatycznie śledzi `main`; preview innych branchy i Cloudflare Access pozostają wyłączone. M119 sprawdzono lokalnie; produkcja nadal zawiera `v0.8.3`.

## Ostatnia istotna walidacja

- M119, 2026-09-03: `./scripts/verify.sh` PASS — 84 pliki / 634 testy, oba typechecki i build; znane ostrzeżenie Vite o wielkości chunka. Rozszerzono istniejące testy ruchu zamiast dodawać testy stałych lub mocków collidera.
- Smoke Chromium desktop `1280×720` i mobile landscape `844×390`: przejście w obie strony, podstawa/narożniki, klawiatura, rzeczywiste zdarzenia dotyku joysticka i emulowany drążek/D-pad, mutacje/Awakens/Ascendant, fortyfikacje, uszkodzenie/leczenie oraz restart/replay PASS. Renderer Canvas PASS. Pełna bryła mobków i Gabriela zachowana; rzeczywiste ataki na Wrota i Lewiatana za nimi działają. Brak błędów konsoli. Dowody: `.playtest/m119/smoke.mjs`, `smoke.log`, `review-smoke.mjs`, `review-smoke.log`, PNG i `passage.webm`.
- Osobny read-only przegląd diffu względem `HEAD` w bieżącym zadaniu, bez subagenta: brak problemów blokujących. Zrzuty oceniono wizualnie. `git diff --check` i limity kontekstu — PASS; szczegóły w kontrakcie M119.

## Aktywne ryzyka i blokery

- Brak rozpoznanych blokerów technicznych M119. Wysokość podstawy `80` wymaga odbioru użytkownika względem screena. Nowa dostępna przestrzeń może ograniczać presję wręcz w niektórych pozycjach; smoke potwierdza brak dodanej nietykalności, ale nie stanowi przekrojowego testu balansu ani pełnego runu. Bez zmian AI i rebalansu.
- Kontrola linków: 56 poprawnych, zero nowych błędnych; `docs/spec/system-architecture.md` ma 5 zastanych błędnych ścieżek względnych do PRD 001–005 (potwierdzone względem `HEAD`). Pozostawione poza zakresem M119, bez wpływu na runtime.
- M112: nowe odtwarzalne zgłoszenie ruchu po restarcie wymaga ponownej diagnozy. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującego zgodnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie.
- Użytkownik zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu, ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu. Poszczególne obszary mają wcześniejsze testy, smoke i review.
- Wdrożenie jest publiczne; każdy znający adres może pobrać grę i assety. Przed publicznym demem pozostaje ustalenie minimalnej macierzy fizycznych telefonów, przeglądarek i systemów.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB. Animowane rastry i VFX zajmują około 20 MB, audio około 5,7 MB.

## Następny krok

Użytkownik sprawdza wysokość przejścia w lokalnym buildzie lub na `.playtest/m119/passage.webm` i `desktop-geometry.png`. Po jego akceptacji zamknąć M119 albo skorygować wyłącznie wysokość/offset podstawy gracza. PR, merge i wydanie wymagają osobnego polecenia; autoryzacja commita i pusha nie oznacza odbioru wizualnego. Opcjonalny wskaźnik zasięgu pozostaje poza aktywnym planem.

## Handoff

- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks zakończonych prac.
- [spec.md](spec.md) — aktualne kontrakty, decyzje i indeks dokumentów szczegółowych.
- [Kontrakt M119](docs/spec/m119-leviathan-behind-gate.md) — obrysy, zasłanianie, walidacja i mapa plików do implementacji.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa systemu.
