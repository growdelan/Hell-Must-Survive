# Aktualny stan projektu

## Aktualny zakres

- M117 `done`: animowana fosa `Hellfire Moat`, branch `codex/gate-upgrade-animation`. Implementacja i dowody: [`docs/spec/m117-hellfire-moat-animation.md`](docs/spec/m117-hellfire-moat-animation.md). 128 płomieni, atlas 16 klatek, żar i iskry; mechanika bez zmian. Review w bieżącym zadaniu bez subagenta bez uwag; użytkownik potwierdził smoke i zamknięcie 2026-09-02.
- Wydanie poprawkowe `v0.8.2` obejmuje M117 ponad `v0.8.1`; wersje w `package.json` i lockfile są zsynchronizowane. Użytkownik autoryzował PR, merge, usunięcie brancha roboczego oraz tag i GitHub Release.
- M112–M114 są `done`: M112 zamknięto bez odtworzonej usterki i zmian runtime; M113–M114 ukończono na `codex/playtest-fixes`. Użytkownik zaakceptował hitbox, potwierdził smoke test końcowej wersji omijania i polecił zamknięcie oraz commit/push 2026-09-02. M115 jest `done`: użytkownik zrezygnował ze wskaźnika i polecił zamknięcie milestone’u; całą implementację wycofano. M116 jest `done`: P2/P3 poprawiono i zweryfikowano, review zakończono bez problemów blokujących; użytkownik potwierdził końcowy smoke i polecił zamknięcie, commit oraz push 2026-09-02.
- M116: dziewięć nowych ikon `112×112`, oryginalne tło Wrót z ekranu startowego (zmiana na prośbę użytkownika), ramki i dekoracje CSS, runa SVG oraz efekty wyboru bez skalowania tekstu. Oryginalne tło menu i runa Ascension zachowane. Usunięto poszerzanie viewportu przez ukryty canvas po obrocie podczas draftu. Bazową implementację M116 zapisano w rewizji `29bc148`, a końcową korektę tła i zamknięcie w `0e255d8`.
- Publiczny build jest dostępny pod `https://hell-must-survive.pages.dev/`; produkcja Cloudflare Pages automatycznie śledzi `main`, a preview innych branchy jest wyłączone.
- PRD 009 dodaje świadomy przepływ `BootScene → StartScene → RunScene + HudScene`, wielowejściową planszę z pełnym sterowaniem i credits, blokadę mobile portrait, finalną oprawę monumentalnych Wrót oraz oczyszczony HUD.
- Plansza zachowuje globalne ustawienia audio, respektuje safe area i `prefers-reduced-motion`, a restart oraz replay z wyniku nadal omijają menu.
- Szczegóły M110–M111 przeniesiono do [`docs/archive/roadmap/prd-009-milestones-110-111.md`](docs/archive/roadmap/prd-009-milestones-110-111.md).

## Ostatnia istotna walidacja

- M117 / kandydat `v0.8.2`, 2026-09-02: po zmianie wersji `verify.sh` przeszedł (84 pliki / 631 testów, oba typechecki i build). Smoke Chromium desktop/mobile: rangi, Ascended, pauzy, uszkodzenia i trzy restarty/replay bez błędów i narastania obiektów; showcase przeszedł. Chrome/Metal M1: nowa fosa i maska 60 FPS desktop/emulowane mobile w scenariuszu końcówki. Nagranie 12 s i logi: `.playtest/m117/`; walidacja wydania: `release-0.8.2-verify.log`. Szczegóły i ograniczenia w kontrakcie M117.

- Kandydat `v0.8.1`, 2026-09-02: po synchronizacji wersji pakietu i lockfile pełne `./scripts/verify.sh` przeszło — 83 pliki / 630 testów, oba typechecki i build; log `.playtest/m116/release-0.8.1-verify.log`. Końcowy smoke użytkownika pozostaje aktualny; kod rozgrywki i prezentacji nie zmienił się od jego akceptacji.

- Zamknięcie M116, 2026-09-02: użytkownik potwierdził smoke końcowego wariantu z tłem menu oraz autoryzował commit i push na `codex/playtest-fixes`. Poniższa pełna walidacja dotyczy niezmienionego kodu końcowej wersji; przy zamknięciu aktualizowano tylko dokumentację.

- Korekta tła M116, 2026-09-02: menu i Gate Draft używają oryginalnego `gate_draft_background.webp`, z pojedynczym preloadem i normalnym skalowaniem tła; ikony, ramki i runa pozostają bez zmian. Poprzednie review po poprawkach P2/P3 zakończono bez problemów blokujących.
- Walidacja korekty: pełne `./scripts/verify.sh` przeszło — 83 pliki / 630 testów, oba typechecki i build (`.playtest/m116/shared-background-verify.log`). Krótki smoke Chromium `1280×720` potwierdził identyczny asset menu i draftu, normalne skalowanie tła, pikselowe ikony, pojedynczy preload oraz wybór karty i powrót do gry bez błędów strony. Zrzut: `.playtest/m116/shared-background.png`. `git diff --check` bez błędów; bez ciężkich E2E, dodatkowego review, commita i pusha.

- 2026-09-02, poprawki M116 po review: P2 rozwiązano osobnym preloadem tła menu w `gameArtAssets`, P3 usunięciem nieużywanej ramki z katalogu i kluczy tekstur. Rozszerzono istniejący test katalogu o regresję preloadu oraz brak starej ramki; dostosowano bramkę M59 do 27 używanych zasobów fortyfikacji. Testy zmienionego zakresu: 23/23; pełne `./scripts/verify.sh`: 83 pliki / 630 testów, oba typechecki i build. Log: `.playtest/m116/address-review-verify.log`. Pozostaje znane ostrzeżenie Vite o rozmiarze głównego chunka.
- Celowany smoke po review w Chromium: wstrzymanie pobrania oryginalnego tła przez 700 ms nie pokazuje menu; po zakończeniu pobrania menu i run startują. Oba tła są w preloadzie, zero żądań starej ramki i zero błędów strony. Nie powtarzano ciężkich E2E ani review. `git diff --check` bez błędów; rozmiary kontekstu w limitach.
- M116, wcześniejszy krótki Chromium smoke: `1280×720`, `844×390` (safe area 0/44/21/44) i `360×640` (44/0/34/0); po 27 wariantów kart (dziewięć ikon × trzy rangi), wszystkie wartości mieszczą się bez overflow. Mysz, `1–3`, strzałki + Enter, tap i wirtualny gamepad przechodzą wybór oraz powrót do gry; ruch po zamknięciu potwierdzony. Tryb reduced motion wyłącza runę. Menu zachowuje oryginalny asset i style. Brak błędów konsoli.
- Regresja viewportu: przed poprawką obrót do portrait dawał layout 555 px i skalę około 0,65 przez ukryty canvas; po ograniczeniu jego szerokości tylko w Gate Draft viewport wynosi `360×640`, skala 1, bez scrolla. Lokalne dowody: `.playtest/m116/smoke.mjs`, `smoke.log`, `verify.log` i zrzuty trzech widoków oraz menu. Ciężkie/długie E2E i niezależne review pominięto na wyraźne polecenie użytkownika; nie wykonano commita ani pusha.

- 2026-09-02, zamknięcie M115: wycofano całą implementację okręgu na polecenie użytkownika. `RunScene.ts` jest identyczny z rewizją `1a5e085` sprzed M115; `git diff --check` bez błędów. Nie powtarzano testów po przywróceniu wcześniej zweryfikowanego kodu; aktualna walidacja runtime to poniższy wynik M114. Użytkownik potwierdził smoke test wersji bez okręgu oraz autoryzował zamknięcie, commit i push 2026-09-02.

- 2026-09-02, korekta M114: `./scripts/verify.sh` przeszedł — 83 pliki, 630 testów, oba typechecki i build. Regresje odtworzyły wymuszanie kierunku przeciw wejściu oraz wybór dalszego narożnika przez wcześniejszą pamięć strony. Po poprawce przechodzą ślizg na obu ścianach dla czterech przekątnych, zmiana kierunku w kontakcie oraz pełne obejście przy samej „górze” od dołu z prawej i lewej strony; dotychczasowe testy 30/60 kroków/s, prędkości, penetracji i puszczenia wejścia również przechodzą.
- 2026-09-02: użytkownik potwierdził smoke test końcowej wersji i zaakceptował zamknięcie M113–M114. Review przejął użytkownik; automatycznego review ostatniej korekty nie uruchamiano. `git diff --check` bez błędów. Wcześniejsze review M113 potwierdziło zgodność `StaticBody` z obrysem i dojście ośmiu napastników.
- Krótki smoke lokalny: plansza startowa → run, widoczna ilustracja Wrót, brak błędów i ostrzeżeń konsoli. Ciężkie/długie E2E pominięto na prośbę użytkownika; ręczny smoke został przez niego potwierdzony.

- 2026-09-02: diagnoza M112 na niezmienionym kodzie `v0.8.0` — `./scripts/verify.sh` przeszedł: 82 pliki, 626 testów, oba typechecki i build; `git diff --check` bez błędów. Reprezentatywne restarty w Chromium desktop i emulowanym mobile, także po Gate Draft i Corruption, zachowały ruch klawiatury, wirtualnego gamepada oraz joysticka touch. Zgłoszonego błędu nie odtworzono; nie wprowadzono poprawki runtime.
- 2026-09-02: niezależny reviewer powtórzył macierz Chromium desktop/mobile i sprawdził cykl scen oraz wejścia; `DECISION: APPROVED` dla ograniczonego review dowodów, bez potwierdzenia naprawy M112. Harness przyspiesza run, nie zawiera pełnej macierzy obu akcji po każdym zakończeniu ani asercji ustawień audio.
- 2026-09-01: publiczne wdrożenie Cloudflare Pages — `./scripts/verify.sh` przeszedł: 82 pliki, 626 testów, oba typechecki i build produkcyjny; produkcyjny HTML i główny asset JS zwróciły HTTP 200, browser smoke potwierdził planszę startową i czystą konsolę.
- 2026-09-01: kandydat `v0.8.0` — `./scripts/verify.sh` przeszedł: 82 pliki, 626 testów, oba typechecki i build produkcyjny; `npm audit --omit=dev` nie wykazał podatności, a `git diff --check`, kontrola linków i rozmiarów kontekstu nie wykazały problemów.
- 2026-09-01: końcowe review M111 po poprawce bocznego safe-area nie wykazało problemów implementacyjnych ani regresji; jedyna uwaga dokumentacyjna dotycząca zakresu `spec.md` została rozwiązana podczas przygotowania wydania.
- 2026-09-01: smoke `1280×720`, `844×390` i `360×640` potwierdził czytelność planszy i credits, brak kolizji z panelem audio, obsługę pointera i klawiatury, ciągłość ustawień audio po `START` oraz czystą konsolę. Pomiar mikroanimacji osiągnął średnio `60,54 FPS` na desktopie i `60,54 FPS` w profilu mobile przy celach 60/30 FPS.
- 2026-09-01: smoke M110 na rzeczywistym telefonie potwierdził blokadę `START` i komunikat obrotu w portrait, brak automatycznego runu po przejściu do landscape oraz uruchomienie gry dopiero po ponownym `START`.
- Automatyczna regresja M110 obejmuje nawigację i krawędzie gamepada, pierwszą próbkę, A/B oraz brak wielokrotnej akcji po przytrzymaniu.

## Aktywne ryzyka i blokery

- M116 zamknięty bez rozpoznanych blokerów; P2/P3 rozwiązano, review przeszło, a końcowy smoke i wygląd zaakceptował użytkownik. Smoke korzysta z przyspieszenia sesji oraz emulacji mobile/gamepada, nie zastępuje pełnego runu ani testów sprzętowych.
- Brak aktywnego blokera M113–M114 po walidacji i potwierdzeniu smoke przez użytkownika.
- M112 zamknięto decyzją użytkownika bez potwierdzonej usterki. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującej zgodnej wersji lokalnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie. Nowe odtwarzalne zgłoszenie wymaga ponownej diagnozy.
- Wdrożenie jest obecnie publiczne i nie używa Cloudflare Access; każdy znający adres może pobrać grę i assety.
- Użytkownik świadomie zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu; zachowanie ma pokrycie automatyczne, ale nie zostało potwierdzone na fizycznym kontrolerze.
- Użytkownik wcześniej zaakceptował wydanie bez ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu; poszczególne rodziny mają wcześniejsze smoke i review.
- Build produkcyjny zachowuje ostrzeżenie Vite o głównym chunku około 1,56 MB; animowane rastry i VFX zajmują około 20 MB, a audio około 5,7 MB.

## Następny krok

Brak kolejnego zaplanowanego milestone’u po M117; następny zakres ustalić z użytkownikiem. Publikacja `v0.8.2` (commit, push, PR, merge, usunięcie brancha, tag i Release) autoryzowana 2026-09-02. Opcjonalny wskaźnik zasięgu pozostaje poza aktywnym planem.

## Handoff

- Aktywny plan: [`ROADMAP.md`](ROADMAP.md).
- Zasoby, prompty i decyzje prezentacji M116: [`docs/spec/m116-gate-draft-art.md`](docs/spec/m116-gate-draft-art.md).
- Kontrakt PRD 007: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Kontrakt PRD 008: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).
- Kontrakt PRD 009: [`docs/spec/prd-009-start-screen.md`](docs/spec/prd-009-start-screen.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
