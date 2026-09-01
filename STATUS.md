# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–105 są ukończone po implementacji, poprawkach z review, pełnej walidacji, review `APPROVED` i zaakceptowanym ręcznym smoke.
- PRD 007 zapewnia rasterowe animacje jednostek, Lewiatana i Gabriela, VFX akcji, Corruption i Gate Fortifications, proceduralne rodziny audio, animowany HUD oraz żywą arenę.
- Produkcyjna prezentacja zastępuje dawne geometryczne telegraphy bez zmiany timingów i rozliczeń; proceduralne odpowiedniki pozostają wyłącznie diagnostycznym fallbackiem.
- Deweloperskie showcase'y pokrywają rodziny postaci, Corruption, Wrót, UI i świata oraz korzystają z tych samych definicji prezentacji co normalny run.
- M106 jest rozpoczęty; aury i trwałe pola obszarowe Corruption, Lewiatana, przeciwników, Gabriela oraz Wrót korzystają ze wspólnej warstwy podłogowej poniżej wszystkich jednostek.
- `Infernal Pulse` szybciej osiąga pełny obrys, utrzymuje widoczną fazę końcową i używa addytywnego rozjaśniania bez zmiany mechaniki umiejętności.
- Miks walki zachowuje dźwięki trafienia Wrót, trafienia Lewiatana i wspólny dźwięk bezpośrednich ataków Lewiatana; częste cue Souls, pomiotu, Corruption i pozostałych akcji świata są wyciszone.
- M107 jest ukończony i zaakceptowany przez użytkownika; dodaje globalnie zapętlony utwór `Ash Crown March`, panel w stylistyce HUD-u z domyślną głośnością 5%, trwałym suwakiem `1–100%`, pełnym wyciszeniem i skrótem `M`.
- M108 jest ukończony i zaakceptowany przez użytkownika: po cztery wyrównane warianty OGG bezpośredniego ataku Lewiatana, trafienia Lewiatana i trafienia Wrót zastępują syntezę, która pozostaje fallbackiem; wspólny panel audio ma osobny, trwały suwak i wyciszenie SFX.

## Ostatnia istotna walidacja

- 2026-09-01: użytkownik zaakceptował odsłuch i działanie M108 po końcowym review `APPROVED`; `./scripts/verify.sh` przeszedł — 81 plików, 608 testów, oba typechecki i build produkcyjny. Smoke `1280 × 720` i `640 × 360` potwierdził niezależne suwaki, trwałość po odświeżeniu i brak błędów konsoli, a próbki osiągają docelowo około `-18 LUFS` bez przekroczenia `-2 dBTP`.
- 2026-08-31: użytkownik zaakceptował wygląd i działanie panelu muzyki oraz zamknięcie M107 po końcowym review `APPROVED`.
- 2026-08-31: `./scripts/verify.sh` po rozbudowie M107 o panel HUD, trwały suwak `1–100%`, pełne wyciszenie i izolację klawiatury panelu od sterowania Phasera przeszedł — 81 plików, 604 testy, oba typechecki i build produkcyjny; smoke potwierdził zmianę poziomu, skrót `M`, trwałość po odświeżeniu, układ desktop i `640 × 360`, ukrycie w portrait oraz brak błędów konsoli.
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

## Następny krok

Wykonać ręczny smoke stref Kapłana/Egzorcysty i ograniczonego miksu w normalnym runie, a następnie kontynuować końcowy audyt macierzy i czytelności pozostałych VFX w M106.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Szczegóły M87–M105: [`docs/archive/roadmap/prd-007-milestones-87-105.md`](docs/archive/roadmap/prd-007-milestones-87-105.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
- Kontroler muzyki M107: [`src/audio/MusicController.ts`](src/audio/MusicController.ts).
