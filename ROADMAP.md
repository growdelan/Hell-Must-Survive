# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

M117 — Animowana płonąca fosa Hellfire Moat — ukończony w wydaniu poprawkowym `v0.8.2`. Review w bieżącym zadaniu bez subagenta zakończono bez uwag; użytkownik potwierdził smoke oraz autoryzował pełną publikację 2026-09-02. Brak kolejnych zaplanowanych milestone’ów.

Wydanie poprawkowe `v0.8.1` obejmuje zamknięte M112–M116. PR do `main`, usunięcie brancha roboczego i publikacja tagu oraz GitHub Release zostały autoryzowane przez użytkownika.

Wydanie `v0.8.0` zamknęło PRD 009 i Milestone'y 110–111. Publiczny build działa pod `hell-must-survive.pages.dev` przez Cloudflare Pages. Produkcja śledzi `main`, a automatyczne preview innych branchy i Cloudflare Access pozostają wyłączone. Sprzętowy smoke gamepada został świadomie pominięty przy publikacji; odpowiadającą politykę wejścia chronią testy automatyczne M110.

M112–M116 obejmują zaakceptowane poprawki po pierwszych publicznych playtestach, bez nowego PRD. Kolejność: M112 → M113 → M114 → M115 → M116. Bez nowych zależności, zmiany silnika, ogólnego rebalansu ani automatycznych commitów, pusha i publikacji. Każdy milestone wymaga `./scripts/verify.sh`, walidacji zachowania i review proporcjonalnego do ryzyka.

Zakończona paczka obejmuje M113–M114 na branchu `codex/playtest-fixes`. Użytkownik przejmuje ciężkie/długie E2E jako walidację ręczną oraz review bieżących poprawek; nie uruchamiać review automatycznie. M115 zamknięto decyzją użytkownika po wycofaniu wskaźnika; M116 ukończono; użytkownik potwierdził końcowy smoke test i polecił zamknięcie, commit oraz push 2026-09-02.

### M112 — Działający ruch po rozpoczęciu kolejnego runu

- Status: `done` — zamknięcie diagnozy na jawną decyzję użytkownika; zgłoszenie nieodtworzone, bez zmian runtime.
- Cel: usunąć konieczność odświeżania strony po wybraniu nowego runu.
- Zakres: odtworzenie błędu przede wszystkim na klawiaturze; naprawa rzeczywistej przyczyny w cyklu zakończenia i uruchomienia scen; obsługa `Nowy run` i `Powtórz ten seed`.
- Poza zakresem: zmiana polityki seedów, powrót do menu i reset globalnych ustawień audio.
- Akceptacja: po zwycięstwie, śmierci Lewiatana i zniszczeniu Wrót ponowne naciśnięcie WASD lub strzałek porusza postacią bez odświeżenia, dodatkowego kliknięcia ani przełączania pauzy; co najmniej trzy kolejne restarty działają poprawnie.
- Walidacja: minimalna regresja odtworzonego błędu, browser smoke cyklu scen oraz kontrola dotyku i gamepada.
- Ryzyka i zależności: brak zależności; nie zakładać przyczyny przed reprodukcją.
- Zamknięcie 2026-09-02: próby Chromium desktop/mobile i ich niezależne powtórzenie potwierdziły sprawny ruch po trzech rodzajach końca; review dowodów `APPROVED`, bez rund poprawek. Użytkownik również nie zaobserwował usterki i zaakceptował zamknięcie bez implementacji oraz dalszej reprodukcji. Nie jest to deklaracja naprawy błędu; nowe odtwarzalne zgłoszenie wymaga ponownej diagnozy. Ograniczenia walidacji pozostają w `STATUS.md`.

### M113 — Ciasny obrys Wrót i ataki wręcz przy ich powierzchni

- Status: `done` — implementacja i walidacja automatyczna ukończone; hitbox oraz smoke zaakceptowane przez użytkownika 2026-09-02.
- Cel: usunąć niewidzialną przeszkodę wokół Wrót i ataki wręcz z nadmiernej odległości.
- Implementacja: ilustracja `300×300`, korpus `246×228` przesunięty o 12 jednostek w dół; kontakt wręcz przy promieniu przeciwnika + 4 jednostki. Przydzielony punkt po drugiej stronie Wrót pozostaje osiągalny przez lokalne obejście podczas kontaktu.
- Zakres: rozdzielenie rozmiaru grafiki i statycznej geometrii materialnej sylwetki bez przezroczystych marginesów, poświaty oraz wystających płomieni; wspólny obrys kolizji, punktów napastników i efektów liczonych od Wrót; jeden obrys niezależny od stanu uszkodzenia.
- Zakres ataków: napastnik wręcz podchodzi do powierzchni; dystans środka uwzględnia promień jego kolizji i mały margines kontaktu zamiast dotychczasowego zasięgu 108 jednostek. Łucznicy i machiny zachowują ataki dystansowe.
- Poza zakresem: zmniejszenie ilustracji, zmiany HP, obrażeń, cooldownów i limitów napastników oraz dodatkowe strojenie balansu.
- Akceptacja: Lewiatan przechodzi przez puste marginesy, lecz nie przez bryłę; napastnik wręcz podchodzi do Wrót przed zadaniem obrażeń.
- Walidacja: regresje geometrii i granicy kontaktu; smoke czterech stron, narożników, fortyfikacji i reprezentatywnego oblężenia.
- Ryzyka i zależności: ciaśniejsza geometria zmienia presję i zasięgi efektów mierzone od obrysu; brak zależności funkcjonalnej.

### M114 — Łagodne omijanie Wrót

- Status: `done` — omijanie zgodne z aktualnym wejściem i bliższym narożnikiem; smoke oraz zamknięcie zaakceptowane przez użytkownika 2026-09-02. Końcowy odbiór przejął użytkownik, bez automatycznego review korekty.
- Cel: utrzymywanie kierunku ruchu nie blokuje Lewiatana na Wrotach.
- Zakres: ślizg wzdłuż ściany zgodny z aktualnym wejściem; przy ruchu prostopadłym wybór bliższego narożnika z bieżącego położenia. Pamięć rozstrzyga niemal remis, ale nie wymusza dalszego narożnika. Bez stałej mapy przekątnych; wspólna polityka klawiatury, joysticka i gamepada.
- Poza zakresem: nawigacja po całej mapie, przyspieszanie postaci, omijanie innych typów przeszkód.
- Akceptacja: jeden kierunek prosto na Wrota pozwala stopniowo je obejść; narożnik nie zatrzymuje ruchu; brak drgań, przenikania i ruchu po puszczeniu sterowania; wspomaganie kończy się po odsunięciu od Wrót.
- Walidacja: testy rozstrzygania ruchu oraz smoke podejść prostych i skośnych, uwzględniający puszczenie wejścia.
- Ryzyka i zależności: zależy od M113; zachować ręczną kontrolę kierunku i nie zwiększać prędkości.

### M115 — Stały, subtelny wskaźnik zasięgu autoataku

- Status: `done` — zamknięty decyzją użytkownika 2026-09-02 po rezygnacji z okręgu; cała implementacja została wycofana.
- Wynik: gra zachowuje dotychczasowy autoatak bez widocznego wskaźnika zasięgu i bez zmian runtime z M115.
- Walidacja wycofania: `RunScene.ts` identyczny z rewizją `1a5e085` sprzed M115; `git diff --check` bez błędów. Użytkownik potwierdził smoke test i zamknięcie 2026-09-02.
- Pomysł na przyszłość: opcjonalny wskaźnik włączany w ustawieniach, domyślnie wyłączony; nie jest zatwierdzonym zakresem implementacji ani częścią M116.

### M116 — Spójna pixel-artowa oprawa całego Gate Draftu

- Status: `done` — poprawki P2/P3 zweryfikowane, review bez problemów blokujących; końcowy wariant ze wspólnym tłem zaakceptowany przez użytkownika po smoke 2026-09-02.
- Cel: dopasować ekran rozwoju Wrót do zwykłych kart i niskorozdzielczej oprawy gry.
- Zakres: dziewięć ilustracji w skali odpowiadającej kartom `112×112`, ramki, tło, dekoracje i efekty wyboru; ostre skalowanie grafik bez rozmywania tekstu; oryginalne tło Wrót z menu startowego (decyzja użytkownika z 2026-09-02 zamiast pikselowego wariantu).
- Poza zakresem: zmiana planszy startowej, tematyki ilustracji, treści, wartości, układu i działania kart.
- Akceptacja: cały Gate Draft jest stylistycznie spójny; trzy karty mieszczą się bez przewijania w `360×640` z safe area i czytelnymi wartościami; menu zachowuje dotychczasowy wygląd.
- Walidacja: porównanie ze zwykłymi kartami; smoke `1280×720`, `844×390`, `360×640`, wszystkich sposobów wyboru, powrotu do gry i niezmienionego menu.
- Ryzyka i zależności: brak zależności; wspólne tło ładować raz, a style Gate Draftu zachować oddzielone od menu.
- Implementacja: dziewięć ikon `112×112`, oryginalne tło Wrót współdzielone z menu, ramki CSS i runa SVG; ostre skalowanie wyłącznie grafik oraz efekty wyboru bez skalowania tekstu. Naprawiono poszerzanie mobilnego viewportu przez ukryty canvas po obrocie podczas Gate Draftu.
- Wykonana walidacja: `./scripts/verify.sh` — 83 pliki / 630 testów, oba typechecki i build; krótki smoke Chromium trzech rozdzielczości, wszystkich 27 wariantów ikon/rang, safe area, myszy, klawiatury, dotyku i wirtualnego gamepada. Ciężkie E2E pominięto na polecenie użytkownika. Review wykonano na jego późniejsze żądanie, a końcowy smoke po korekcie tła potwierdził użytkownik.

- Poprawki po review: zachowano preload tła menu i usunięto preload nieużywanej ramki. Po wyborze wspólnego tła menu i Gate Draft korzystają z jednego wpisu preloadu. Testy zakresu 23/23, pełne `verify.sh` 630/630; celowany smoke potwierdził oczekiwanie menu na pobranie tła, start runu i brak żądań starej ramki.

### M117 — Animowana płonąca fosa Hellfire Moat

- Status: `done` — review w bieżącym zadaniu bez subagenta zakończone bez uwag; smoke i zamknięcie zaakceptowane przez użytkownika 2026-09-02.
- Cel: zastąpić pulsujący raster ulepszenia `hellfire_moat` wiarygodną, stale płonącą fosą wokół Wrót w świecie gry.
- Zakres: dedykowana prezentacja fosy, animowane płomienie o różnych fazach, rozżarzone podłoże i ograniczone iskry; przezroczyste tło, dopasowanie do obrysu Wrót i zasięgu aktualnej rangi; integracja z normalnym runem i showcase `gate-fire`.
- Kierunek techniczny: mały zapętlony sprite sheet ognia rozmieszczony segmentami wokół fosy, ze wspólną teksturą i przesunięciami faz; nieruchome zakotwiczenie fosy, animacja według czasu aktywnej gry. Szczegóły: [`docs/spec/m117-hellfire-moat-animation.md`](docs/spec/m117-hellfire-moat-animation.md).
- Poza zakresem: obrażenia, ticki, burn, zasięgi, balans rang/Ascended, kolizje, inne fortyfikacje, bazowa ilustracja Wrót, karty i tło Gate Draftu, audio oraz nowe zależności.
- Akceptacja: płomienie lokalnie rosną, wyginają się i gasną przez całą pętlę; nie wystarcza puls skali/alpha ani obrót całego rastra. Ogień otacza wszystkie strony Wrót, bez prostokątnego tła, widocznych szwów i zsynchronizowanego „oddychania” całości. Wrota i pobliskie postacie pozostają czytelne. Rangi I–III i Ascended działają, brak ulepszenia oznacza brak fosy.
- Akceptacja cyklu życia: pauza i modale zatrzymują animację, wznowienie nie powoduje przeskoku; restart, replay i zakończenie runu nie zostawiają efektów ani nie zwiększają liczby obiektów.
- Walidacja: `./scripts/verify.sh`; istniejące regresje mechaniki fosy; krótki smoke desktop `1280×720` i mobile landscape `844×390`, wszystkich rang i Ascended oraz cyklu pauza/wznowienie/restart. Co najmniej 10-sekundowe nagranie kilku pętli w normalnym tempie do oceny użytkownika; kontrola czytelności przy przeciwnikach i uszkodzonych Wrotach oraz pomiar w reprezentatywnym obciążeniu względem celów 60/30 FPS. Nowy test tylko dla konkretnej luki lub odtworzonej regresji.
- Wykonana walidacja: `verify.sh` — 84 pliki / 631 testów, oba typechecki i build; smoke desktop/mobile rang, Ascended, pauz i trzech restartów/replay, bez błędów i narastania obiektów. Chrome/Metal M1: 60 FPS dla nowej fosy i maski na desktopie i w emulacji mobile. Nagranie 12 s: `.playtest/m117/hellfire-moat.mp4`. Warunki i ograniczenia w kontrakcie M117.
- Ryzyka i zależności: dziedziczy geometrię M113 i prezentację M100; największe ryzyka to sztuczne powtarzanie segmentów, szwy, zasłanianie jednostek i koszt przezroczystych warstw. Review zakończono bez problemów blokujących; użytkownik zaakceptował końcowy smoke i zamknięcie.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
- [PRD 009 — Milestone 110–111](docs/archive/roadmap/prd-009-milestones-110-111.md)
