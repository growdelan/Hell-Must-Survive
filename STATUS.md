# Aktualny stan projektu

## Aktualny zakres

- M134 ukończony w zakresie v0.9.0: Korona Zdobywcy (Kość/Ametyst/Żar) zastępuje profilowe aury. Trofeum podąża za klatkami postaci i zasłanianiem przez Wrota; Kuźnia ma animowany podgląd także zablokowanych odmian oraz porównanie bez zmiany wyposażenia. Dotychczasowe odblokowania i replay zachowane.

- M133 ukończony na `codex/meta-progresja-lewiatana`: sześć zaakceptowanych ulepszeń Awakens za 180/500 Żaru daje bonus od pierwszego przebudzenia do końca runu, także po Ascendant. Nowe nazwy i opisy w Kuźni; zapisane zakupy i salda zachowane. Trzy dodatkowe miejsca pomiotu oraz odtwarzanie Piekielnego Roju działają przy pełnej puli. Historyczny budżet sidegrade M130 nie obowiązuje; `variantBalanceQualified: false` do playtestów.

- M132 wdrożył zatwierdzone niższe wypłaty Żaru: baza 0/5/10/20 za porażkę i 100 za zwycięstwo; bonusy 5/10/15/20, Pakty bez zmian. Progi czasu 3:00 i 7:00; obecne salda, zakupy i odebrane bonusy zachowane. Dawne cele ekonomii M130 są historyczne.

- M131 przebudował oprawę Kuźni zgodnie z uwagami użytkownika: tło Wrót i portret Lewiatana, ilustrowane karty, działy Przebudzenia/Pakty/Mistrzostwo, wybór ścieżki oraz stałe podsumowanie loadoutu i Potępienia. Po uwagach użytkownika portret korzysta z pełnej klatki idle zamiast uciętego rastra, aura ma opis i własny podgląd, a reset osobny czerwony panel. Zakres M131–M132 zakończony na `codex/meta-progresja-lewiatana`; M131 nie zmienia mechanik runu, a aktualne wypłaty opisuje M132.

- Wydanie `v0.9.0` obejmuje M122–M134 przez [PR #14](https://github.com/growdelan/Hell-Must-Survive/pull/14). Wersja aplikacji i lockfile to 0.9.0; Cloudflare Pages śledzi `main`. Poprzednią bazą było `v0.8.5` (`db6a136`).
- M119–M121 oraz poprawka startu muzyki są `done`; szczegóły zakończonych prac: [archiwum v0.8.4–v0.8.5](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).
- Wydanie `v0.9.0` realizuje przyrostowy [PRD 010](prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md): poziomą meta-progresję Lewiatana i fundament wielu Kręgów. Wszystkie milestone'y M122–M130 są ukończone.
- M122 dodał wersjonowany `MetaProfileV1`, fail-open adapter magazynu i kontroler, stabilne identyfikatory oraz niezmienny `RunMetaConfig` przekazywany przez start, wynik i replay. Bazowy run zachowuje dotychczasowe ustawienia, a replay dostaje nowy `settlementId`.
- M123 dodał czysty, idempotentny settlement Żaru, audyt formalnego wyniku, bonusy profilu, prawo Drugiego Kręgu i kompaktowy paragon na ekranie wyniku. Runy deweloperskie i nieukończone nie wypłacają nagrody.
- M124 dodał warianty Gluttony `Second Heart` i `Feeding Frenzy`, zachowując bazowy `Infernal Rebirth`; krótkie okno Devour używa aktywnego czasu i czyści się między runami.
- M125 dodał warianty Abyss `Void Shelter` i `Event Horizon`; przyciągnięcie respektuje granice i Wrota, nie przeciąga celu przez Lewiatana, a Gabriel pozostaje nieruchomy.
- M126 dodał warianty Hellspawn `Brood Bloom` i `Molting Brood` z provenance, limitami puli, selekcją najstarszych jednostek oraz niekumulującym boostem tempa opartym na aktywnym czasie.
- M127 dodał responsywną Kuźnię DOM, atomowe zakupy i loadout sześciu wariantów, przygotowanie runu, potwierdzany reset oraz nawigację Start/Wynik/Kuźnia z obsługą gamepada i zachowaniem konfiguracji replayu.
- M128 dodał trzy rangowane Pakty, Potępienie 0–9, łańcuch odblokowań po zwycięstwach, proporcjonalne osłabienie Wrót, rozdzielone mnożniki obrażeń Lewiatana i Gabriela oraz konfigurację i podsumowanie Paktów w UI.
- M129 dodał rekordy i mistrzostwo per demon/Krąg, aury i odznaki kosmetyczne, stabilny rejestr zawartości oraz przetestowane granice globalnego Żaru i Paktów względem loadoutu właściwego demonowi.
- M130 dodał wykonywalny kwalifikator ekonomii i balansu, wspólną produkcyjną inicjalizację runu, regresję 32 seedów oraz lekki harness Kuźni dla WebGL/Canvas. Startowe wartości PRD przeszły kontrolowany model bez korekty.
- Plan prowadzi przez profil i konfigurację runu, rozliczenie Żaru, trzy niezależne przyrosty wariantów Awakens, Kuźnię, Pakty, mistrzostwo/fundament wielu Kręgów oraz końcową kwalifikację ekonomii i balansu.

## Ostatnia istotna walidacja

- Wydanie v0.9.0, 2026-09-05: verify PASS (721 testów, oba typechecki, build), `meta:qualify` PASS; tempo ekonomii i siła ulepszeń nadal nie są zakwalifikowane dla rzeczywistych graczy. Wykorzystano wcześniejsze review; użytkownik wyłączył ponowny przegląd brancha.

- M134, 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 721 testów, oba typechecki i build; `git diff --check` PASS. Smoke Kuźni: wyposażenie, niezależny podgląd, porównanie, zdejmowanie i blokady nagród; 1280×720, 390×844, 320×740 i 844×390 bez overflow. Gra: osiem klatek i zasłanianie przez Wrota w WebGL/Canvas oraz trzy wizualne buildy Ascendant PASS, brak błędów konsoli. Rozszerzony test replayu zachowuje identyfikator dawnej aury. Niezależne review `sol_reviewer`: `APPROVED` w drugiej rundzie. Poprawiono kolory Canvas, raster (122 KB), koszt podglądu i podpis porównania; ponowne verify PASS. Smoke Ametyst/Żar Canvas i Ametyst WebGL oraz 3 FPS podglądu / brak ponownych rysowań przy ograniczeniu ruchu PASS. Fizyczny gamepad pozostaje do sprawdzenia.

- Publikacja M131–M132, 2026-09-05: niezależne review `sol_reviewer` zakończone w jednej rundzie `DECISION: APPROVED`, bez problemów blokujących i bez poprawek implementacyjnych. Ponowne `./scripts/verify.sh` PASS (99 plików / 729 testów, oba typechecki, build), `npm run meta:qualify` PASS, lokalne linki i `git diff --check` PASS. Użytkownik autoryzował commit i push na bieżący branch; produkcyjna baza pozostaje `v0.8.5`.

- M132, 2026-09-05: `./scripts/verify.sh` PASS — oba typechecki, 99 plików / 729 testów i build; `npm run meta:qualify` PASS dla bieżących wypłat, wariantów, Paktów i baseline. Istniejąca tabela regresji settlementu została dopasowana do mniejszej liczby progów; sprawdzono bonusy, idempotencję i zaokrąglenia Paktów. Raport zachowuje stare wskaźniki kohorty (0% pierwszy wariant w 2–3 runach, 0% katalog w 4–6 h, 90% rangi III), ale oznacza `cadenceQualified: false`; tempo rzeczywistych graczy nie jest ponownie zakwalifikowane. `git diff --check` PASS.

- M131, 2026-09-05 (także po poprawkach odbiorowych portretu, aury i resetu): `./scripts/verify.sh` PASS — oba typechecki, 99 plików / 737 testów i build Vite; `git diff --check` PASS; smoke Kuźni 1920×1080, 1280×720, 1280×800, 844×390, 390×844 i 320×740 bez poziomego overflow. Sprawdzono trzy ścieżki/działy, zakup→osobne wyposażenie, kolejne zakupy i brak Żaru, rangi Paktów, aury, anulowanie resetu, powrót fokusu oraz pomijanie ukrytych kontrolek w nawigacji wspólnej z gamepadem. Akcje profilu sprawdzono na izolowanym magazynie w pamięci; podgląd aury aktualizuje się razem z portretem, a nowe panele sprawdzono na 1280×800 i 390×844. Kuźnia uruchamia się w WebGL i Canvas bez błędów konsoli; start z Kuźni przechodzi do gry. Fizyczny gamepad pozostaje do sprawdzenia; niezależne review M131–M132 zatwierdzone przed publikacją.

- M130, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 99 plików / 737 testów i build Vite; `npm run meta:qualify` PASS (90% trzech kohort ekonomii, farma 18%, po 20 unikalnych seedów dla sześciu wariantów, 32 seedy baseline). Lekki smoke Kuźni WebGL/Canvas i szybki start→wynik przeszedł, a niezależne review po czterech rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M129, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 96 plików / 730 testów i build Vite; niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto; czytelność aury pozostaje do lekkiego smoke wizualnego.
- M128, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 94 pliki / 724 testy i build Vite; niezależne review po jednej rundzie poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M127, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 92 pliki / 703 testy i build Vite; lekkie uruchomienie planszy startowej nie zgłosiło błędów konsoli, a niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M126, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 695 testów i build Vite; niezależne review po jednej drobnej poprawce zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M125, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 687 testów i build Vite; niezależne review po jednej poprawce zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M124, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 682 testy i build Vite; niezależne review bez poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M123, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 89 plików / 675 testów i build Vite; niezależne review po jednej rundzie poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M122, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 88 plików / 648 testów i build Vite; niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E wymagające rozegrania pełnego meczu pominięto zgodnie z zakresem pracy.
- Plan PRD 010, 2026-09-04: `./scripts/verify.sh` PASS — limity kontekstu, oba typechecki, 85 plików / 638 testów i build Vite; lokalne odnośniki zmienionej dokumentacji istnieją, a `git diff --check` nie zgłasza błędów.
- `v0.8.5` / M121, 2026-09-03: `./scripts/verify.sh` PASS — 85 plików / 638 testów, oba typechecki i build.
- Smoke WebGL desktop `1280×720`, emulowane mobile `844×390` i Canvas objął animacje A–E, pauzę, restart/replay i pule; wynik PASS. Użytkownik potwierdził odbiór wyglądu.
- Pomiar 30 sekund reprezentatywnej końcówki na Apple M1 utrzymał około 60 FPS desktop/mobile. Nowe tekstury M121 zajmują 9,22 MB PNG / około 36 MiB RGBA.

## Aktywne ryzyka i blokery

- Brak blokera planowania PRD 010.
- Produkcja nie przechowuje trwałego sygnału wcześniejszego zwycięstwa; automatyczne prawo Drugiego Kręgu może obejmować dopiero zwycięstwa zapisane po wdrożeniu profilu meta.
- Startowe ceny, nagrody i siła wariantów przeszły kontrolowany model M130; proxy nie zastępuje normalnotempowej kohorty prawdziwych graczy przed publicznym demem.
- M112: zgłoszenie ruchu po restarcie pozostaje do ponownej diagnozy; próby Chromium przeszły, a WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Przed publicznym demem pozostaje sprzętowy smoke fizycznych telefonów, Safari i gamepada oraz ustalenie minimalnej macierzy wsparcia.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB; animowane rastry/VFX około 20 MB, audio około 5,7 MB.

## Następny krok

Rozegrać sparowane playtesty trwałych ulepszeń M133 i ocenić opłacalność cen 180/500 przy wypłatach M132. Przed publicznym demem wykonać sprzętowy smoke telefonu, Safari i fizycznego gamepada.

## Handoff

- [PRD 010](prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md) — wymagania produktu, ekonomia, warianty Awakens, Pakty i fundament wielu Kręgów.
- [Specyfikacja PRD 010](docs/spec/prd-010-meta-progression.md) — kontrakty danych, settlementu, mechanik, UI, replayu i walidacji.
- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks ukończonych prac.
- [spec.md](spec.md) — indeks aktualnych kontraktów i decyzji.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa istniejącego systemu.
