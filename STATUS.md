# Aktualny stan projektu

## Aktualny zakres

- M120 jest `done`: nowa klatkowa animacja Infernal Spines jest zaimplementowana i zweryfikowana, z czytelnym kolcem od Lewiatana do celu, impaktem i rozpadem. Osobny arkusz/pula, bez zmian mechaniki i audio. [Kontrakt M120](docs/spec/m120-infernal-spines-animation.md). Osobno wywołane review w bieżącym zadaniu, bez subagenta, zakończono bez problemów. Użytkownik zaakceptował wygląd i zamknięcie 2026-09-03.
- M119 jest `done`: osobna niska podstawa kolizji dla Lewiatana umożliwia przejście za górną częścią Wrót. Użytkownik potwierdził wysokość `246×80`, offset Y `+86`, i zamknięcie 2026-09-03. Pełny hitbox mobków, punkty ataku i geometria fortyfikacji pozostają bez zmian. [Kontrakt M119](docs/spec/m119-leviathan-behind-gate.md) opisuje zaakceptowane zachowanie i odbiór.
- Branch: `codex/drobne-poprawki`. M119 zapisano w `3137eab`, odbiór w `d6ef30e`. Użytkownik autoryzował commit i push implementacji oraz zamknięcia M120 na ten branch. PR, merge i wydanie nie należą do tego polecenia.
- Aktualne wydanie i wersja pakietu/lockfile: `0.8.3`, M118 `done`. [GitHub Release v0.8.3](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.3). Szczegóły ukończonego M118 przeniesiono do archiwum roadmapy; aktualny kontrakt pozostaje w `docs/spec/`.
- Publiczny adres gry: [Cloudflare Pages](https://hell-must-survive.pages.dev/). Produkcja automatycznie śledzi `main`; preview innych branchy i Cloudflare Access pozostają wyłączone. M119 i M120 sprawdzono lokalnie; zmiany na branchu nie należą do wydanego `v0.8.3`.

## Ostatnia istotna walidacja

- Review M120, 2026-09-03: read-only w bieżącym zadaniu, bez subagenta — brak problemów krytycznych, ważnych i drobnych wymagających poprawy. Dodatkowa próba runtime: 12 klatek, zbieżny/bliski/odległy cel, poprawna geometria, pauza i zakończenie animacji PASS; brak błędów konsoli. Po review zmieniono wyłącznie dokumentację odbioru.
- M120, 2026-09-03: `./scripts/verify.sh` PASS — 85 plików / 636 testów, oba typechecki i build; znane ostrzeżenie Vite o chunku ~1,58 MB. Dwa nowe testy geometrii chronią trafienie w obrócony/odległy cel i grubość przy bliskim trafieniu; zaktualizowano istniejący test katalogu assetów.
- Smoke M120 PASS: Chromium WebGL desktop `1280×720`, mobile landscape `844×390`, Canvas i showcase; obrażenia/cooldowny R1–R3, brak/pojedynczy cel, zabójczy hit, Gabriel, ruch, pauza, izolacja puli od pomiotu, powtarzany R3 bez wzrostu liczby obiektów, Corruption i mutacje/Ascendant, Wrota, restart/replay. Nagrania przed/po i referencje Gluttony/Abyss: `.playtest/m120/`; logi `smoke.log`, `boss-and-comparison.log`, `verify.log`. Zrzuty oceniono wizualnie, brak błędów konsoli. Kontrolowane próby nie zastępują pełnego runu ani fizycznego telefonu.
- M119, 2026-09-03: `./scripts/verify.sh` PASS — 84 pliki / 634 testy, oba typechecki i build; znane ostrzeżenie Vite o wielkości chunka. Rozszerzono istniejące testy ruchu zamiast dodawać testy stałych lub mocków collidera.
- Smoke Chromium desktop `1280×720` i mobile landscape `844×390`: przejście w obie strony, podstawa/narożniki, klawiatura, rzeczywiste zdarzenia dotyku joysticka i emulowany drążek/D-pad, mutacje/Awakens/Ascendant, fortyfikacje, uszkodzenie/leczenie oraz restart/replay PASS. Renderer Canvas PASS. Pełna bryła mobków i Gabriela zachowana; rzeczywiste ataki na Wrota i Lewiatana za nimi działają. Brak błędów konsoli. Dowody: `.playtest/m119/smoke.mjs`, `smoke.log`, `review-smoke.mjs`, `review-smoke.log`, PNG i `passage.webm`.
- Osobny read-only przegląd diffu względem `HEAD` w bieżącym zadaniu, bez subagenta: brak problemów blokujących. Zrzuty oceniono wizualnie. `git diff --check` i limity kontekstu — PASS; szczegóły w kontrakcie M119.

## Aktywne ryzyka i blokery

- M120: odbiór wyglądu i review zakończone, brak rozpoznanych blokerów. Asset wygenerowano przez `imagegen`; po jawnej zgodzie użytkownika skrypt usunął błędne tło i wyrównał klatki. Brak rozpoznanych blokerów technicznych po wykonanej walidacji.
- Brak rozpoznanych blokerów M119; wysokość została zaakceptowana przez użytkownika. Nowa dostępna przestrzeń może ograniczać presję wręcz w niektórych pozycjach; smoke potwierdza brak dodanej nietykalności, ale nie stanowi przekrojowego testu balansu ani pełnego runu. Bez zmian AI i rebalansu.
- Kontrola linków: 56 poprawnych, zero nowych błędnych; `docs/spec/system-architecture.md` ma 5 zastanych błędnych ścieżek względnych do PRD 001–005 (potwierdzone względem `HEAD`). Pozostawione poza zakresem M119, bez wpływu na runtime.
- M112: nowe odtwarzalne zgłoszenie ruchu po restarcie wymaga ponownej diagnozy. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującego zgodnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie.
- Użytkownik zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu, ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu. Poszczególne obszary mają wcześniejsze testy, smoke i review.
- Wdrożenie jest publiczne; każdy znający adres może pobrać grę i assety. Przed publicznym demem pozostaje ustalenie minimalnej macierzy fizycznych telefonów, przeglądarek i systemów.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB. Animowane rastry i VFX zajmują około 20 MB, audio około 5,7 MB.

## Następny krok

Ustalić następny zakres po ukończonym M120. PR, merge i wydanie wymagają osobnego polecenia. Opcjonalny wskaźnik zasięgu pozostaje poza aktywnym planem.

## Handoff

- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks zakończonych prac.
- [spec.md](spec.md) — aktualne kontrakty, decyzje i indeks dokumentów szczegółowych.
- [Kontrakt M120](docs/spec/m120-infernal-spines-animation.md) — docelowa animacja, kryteria, walidacja i pliki startowe.
- [Kontrakt M119](docs/spec/m119-leviathan-behind-gate.md) — obrysy, zasłanianie, walidacja i mapa plików do implementacji.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa systemu.
