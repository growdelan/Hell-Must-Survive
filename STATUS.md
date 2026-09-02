# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.8.0` oraz Milestone'y 0–111 są ukończone.
- M112–M114 są `done`: M112 zamknięto bez odtworzonej usterki i zmian runtime; M113–M114 ukończono na `codex/playtest-fixes`. Użytkownik zaakceptował hitbox, potwierdził smoke test końcowej wersji omijania i polecił zamknięcie oraz commit/push 2026-09-02. M115 jest `done`: użytkownik zrezygnował ze wskaźnika i polecił zamknięcie milestone’u; całą implementację wycofano. M116 jest `in_progress`: implementacja lokalna gotowa; P2 i P3 z review poprawiono i zweryfikowano, pozostaje ręczna akceptacja.
- M116: dziewięć nowych ikon `112×112`, niezależne tło `320×180`, ramki i dekoracje CSS, runa SVG oraz efekty wyboru bez skalowania tekstu. Oryginalne tło menu i runa Ascension zachowane. Usunięto poszerzanie viewportu przez ukryty canvas po obrocie podczas draftu. Zmiany są niecommitowane na `codex/playtest-fixes`, bazą jest `c99c0f8`.
- Rewizja `33ff355` jest publicznie wdrożona w Cloudflare Pages pod `https://hell-must-survive.pages.dev/`; produkcja automatycznie śledzi `main`, a preview innych branchy jest wyłączone.
- PRD 009 dodaje świadomy przepływ `BootScene → StartScene → RunScene + HudScene`, wielowejściową planszę z pełnym sterowaniem i credits, blokadę mobile portrait, finalną oprawę monumentalnych Wrót oraz oczyszczony HUD.
- Plansza zachowuje globalne ustawienia audio, respektuje safe area i `prefers-reduced-motion`, a restart oraz replay z wyniku nadal omijają menu.
- Szczegóły M110–M111 przeniesiono do [`docs/archive/roadmap/prd-009-milestones-110-111.md`](docs/archive/roadmap/prd-009-milestones-110-111.md).

## Ostatnia istotna walidacja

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

- M116 nie ma rozpoznanego blokera implementacji; zgłoszone P2/P3 rozwiązano i zweryfikowano; przed oznaczeniem `done` pozostaje ręczna akceptacja wyglądu, a ewentualne ponowne review wyzwala użytkownik. Smoke korzysta z przyspieszenia sesji oraz emulacji mobile/gamepada, nie zastępuje pełnego runu ani testów sprzętowych.
- Brak aktywnego blokera M113–M114 po walidacji i potwierdzeniu smoke przez użytkownika.
- M112 zamknięto decyzją użytkownika bez potwierdzonej usterki. Próby Chromium przeszły; WebKit nie uruchomił się z powodu brakującej zgodnej wersji lokalnego silnika. Brak nowego testu na fizycznym telefonie/gamepadzie. Nowe odtwarzalne zgłoszenie wymaga ponownej diagnozy.
- Wdrożenie jest obecnie publiczne i nie używa Cloudflare Access; każdy znający adres może pobrać grę i assety.
- Użytkownik świadomie zaakceptował publikację bez sprzętowego smoke gamepada D-pad/drążek/A/B/Menu; zachowanie ma pokrycie automatyczne, ale nie zostało potwierdzone na fizycznym kontrolerze.
- Użytkownik wcześniej zaakceptował wydanie bez ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu; poszczególne rodziny mają wcześniejsze smoke i review.
- Build produkcyjny zachowuje ostrzeżenie Vite o głównym chunku około 1,56 MB; animowane rastry i VFX zajmują około 20 MB, a audio około 5,7 MB.

## Następny krok

Ręczna akceptacja M116 po poprawkach P2/P3 i zamknięcie milestone’u; ewentualne ponowne review wyzwala użytkownik. Nie uruchamiać automatycznie review ani ciężkich/długich E2E. Commit, push i publikacja M116 wymagają osobnego polecenia. Wskaźnik zasięgu włączany opcjonalnie w ustawieniach pozostaje pomysłem na przyszłość poza M116.

## Handoff

- Aktywny plan: [`ROADMAP.md`](ROADMAP.md).
- Zasoby, prompty i decyzje prezentacji M116: [`docs/spec/m116-gate-draft-art.md`](docs/spec/m116-gate-draft-art.md).
- Kontrakt PRD 007: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Kontrakt PRD 008: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).
- Kontrakt PRD 009: [`docs/spec/prd-009-start-screen.md`](docs/spec/prd-009-start-screen.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
