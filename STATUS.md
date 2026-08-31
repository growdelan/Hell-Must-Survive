# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–105 są ukończone po implementacji, poprawkach z review, pełnej walidacji, review `APPROVED` i zaakceptowanym ręcznym smoke.
- PRD 007 zapewnia rasterowe animacje jednostek, Lewiatana i Gabriela, VFX akcji, Corruption i Gate Fortifications, proceduralne rodziny audio, animowany HUD oraz żywą arenę.
- Produkcyjna prezentacja zastępuje dawne geometryczne telegraphy bez zmiany timingów i rozliczeń; proceduralne odpowiedniki pozostają wyłącznie diagnostycznym fallbackiem.
- Deweloperskie showcase'y pokrywają rodziny postaci, Corruption, Wrót, UI i świata oraz korzystają z tych samych definicji prezentacji co normalny run.
- M106 jest rozpoczęty; aury i trwałe pola obszarowe Corruption, Lewiatana, przeciwników, Gabriela oraz Wrót korzystają ze wspólnej warstwy podłogowej poniżej wszystkich jednostek.
- `Infernal Pulse` szybciej osiąga pełny obrys, utrzymuje widoczną fazę końcową i używa addytywnego rozjaśniania bez zmiany mechaniki umiejętności.
- Miks walki zachowuje dźwięki trafienia Wrót, trafienia Lewiatana i wspólny dźwięk bezpośrednich ataków Lewiatana; częste cue Souls, pomiotu, Corruption i pozostałych akcji świata są wyciszone.
- Implementacja M107 dodaje globalnie zapętlony utwór `Ash Crown March` przy głośności 5%, animowaną ikonę w prawym dolnym rogu mapy, przekreślony stan wyłączenia i skrót `M`; M107 oczekuje tylko na ręczny odsłuch granicy pętli.

## Ostatnia istotna walidacja

- 2026-08-31: `./scripts/verify.sh` po ustawieniu muzyki M107 na 5%, zmianie przełącznika na ikonę i poprawce klawiaturowego wyłączenia bez krótkiego startu przeszedł — 81 plików, 603 testy, oba typechecki i build produkcyjny; smoke potwierdził oba stany ikony, prawy dolny róg mapy przy `1280 × 720` i `640 × 360`, dynamiczny resize, ukrycie w portrait oraz brak błędów konsoli.
- 2026-08-31: `./scripts/verify.sh` po poprawie czytelności `Infernal Pulse` przeszedł — 80 plików, 598 testów, oba typechecki i build produkcyjny; regresja chroni osiągnięcie pełnego obrysu przed wygaszeniem, a smoke `m53Smoke` potwierdził widoczną czerwono-złotą falę, obrażenia i odrzut.
- 2026-08-31: `./scripts/verify.sh` po ograniczeniu miksu przeszedł — 80 plików, 597 testów, oba typechecki i build produkcyjny; celowane testy potwierdziły filtr wyciszonych rodzin i grupowanie ataków Lewiatana, a końcowe review ma decyzję `APPROVED`.
- 2026-08-31: `./scripts/verify.sh` po poprawkach z review warstw aur przeszedł — 80 plików, 599 testów, oba typechecki i build produkcyjny; regresja ponownego użycia puli VFX jest chroniona, showcase potwierdził warstwy Gabriela i `Infernal Pulse`, a końcowe review ma decyzję `APPROVED`.
- 2026-08-30: użytkownik potwierdził ręczny smoke M104–M105 po końcowym review `APPROVED`; oba milestone'y zostały zamknięte.
- 2026-08-30: końcowe `./scripts/verify.sh` dla M104–M105 przeszło — 80 plików, 596 testów, oba typechecki i build produkcyjny; celowane 12 testów objęło reakcje HUD, Gate Draft i animację Lewiatana.
- Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika; wcześniejsze wyniki milestone'ów PRD 007 pozostają w historii Git i archiwum roadmapy.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- W normalnym runie pozostaje ręcznie potwierdzić nakładanie stref Kapłana/Egzorcysty na skupisko jednostek; pozostałe mapowania chronią testy, a Gabriel i `Infernal Pulse` przeszły showcase.
- Ograniczony miks wymaga ręcznego odsłuchu normalnego runu, aby potwierdzić brak ciągłego „pikania” i zachowanie trzech sygnałów bojowych.
- Zaakceptowane usunięcie czytelnych telegraphów może podnieść trudność bez zmiany wartości mechanicznych; ewentualny rebalans pozostaje poza PRD 007.
- Końcowy audyt musi potwierdzić kompletność macierzy oraz budżety VFX, preloadu i polifonii audio na profilu mobile.
- M107 wymaga ręcznego odsłuchu przejścia końca `Ash Crown March` do początku; kontroler używa natywnego zapętlenia przeglądarki, ale automatyczny smoke nie ocenia słyszalnego szwu.

## Następny krok

Odsłuchać granicę pętli `Ash Crown March`, wykonać ręczny smoke stref Kapłana/Egzorcysty i ograniczonego miksu w normalnym runie, a następnie kontynuować audyt macierzy i czytelności pozostałych VFX.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Szczegóły M87–M105: [`docs/archive/roadmap/prd-007-milestones-87-105.md`](docs/archive/roadmap/prd-007-milestones-87-105.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
- Kontroler muzyki M107: [`src/audio/MusicController.ts`](src/audio/MusicController.ts).
