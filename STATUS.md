# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–105 są ukończone po implementacji, poprawkach z review, pełnej walidacji, review `APPROVED` i zaakceptowanym ręcznym smoke.
- M104 dodaje reakcje HUD na HP, Souls, poziom, fazę i Corruption, spójne wejścia oraz reakcje level-upu, wyboru Corruption, Gate Draftu, pauzy, transformacji, announcementu i ResultScene bez opóźniania dostępnego wejścia.
- M105 dodaje zależną od aktywnego czasu atmosferę areny, animowane Souls bez wpływu na pooling/ledger oraz płynnie odsłaniane i poruszane warstwy Living Hell, Infernal Growth i Hell Claims All. `presentationShowcase=world` pokazuje progi 5/20/40/70 i reprezentatywne rozmiary Souls.
- Osiem standardowych ról krucjaty ma rasterowe arkusze idle/move/attack/hit/death, wspólny priorytet stanów, reset poolingu i śmierć oddzieloną od logicznego rozliczenia jednostki.
- Longbowman, Priest, Exorcist, Paladin i Siege Engine używają rasterowych pocisków, stref, smug oraz impaktów zamiast produkcyjnych geometrycznych telegraphów; trzy rodziny proceduralnego audio są limitowane i grupowane.
- Deweloperski `presentationShowcase` przyjmuje `enemy-<role>` dla każdej standardowej roli; proceduralny fallback zachowuje dawne geometryczne efekty wyłącznie do diagnostyki.
- Larva, Parasite, Hellspawn i Imp mają osobne rasterowe arkusze oraz wspólny runtime idle/move/birth/attack/hit/death; rasterowe VFX rozróżniają kolce, infekcję, narodziny, atak, Living Carcass, Brood Feast i Tentacled Brood.
- `presentationShowcase=brood` pokazuje cztery typy i stany, a `presentationHybrid=1` rozszerza sekwencję o oba efekty hybrydowe. Rodzina proceduralnego audio Hellspawn grupuje birth/attack/impact.
- Sir Gabriel używa rasterowego arkusza entry/idle/move/attack/hit/death, odrębnych VFX charge/wide-strike/aura/beam/escort/purge oraz rodzinnego audio; `presentationShowcase=gabriel` pokazuje obie fazy. Geometryczne telegraphy bossa usunięto bez zmiany jego timingów i rozliczeń.
- M97–M99 są ukończone: Crimson, Abyssal i Infernal mają osobne ośmioklatkowe arkusze, limitowany runtime VFX i rodzinne audio. Raster zastępuje produkcyjne okręgi riftów i kolców, a proceduralny fallback pozostaje diagnostyczny.
- Showcase `presentationShowcase=crimson-dominion|abyssal-dominion|infernal-brood` prowadzi każdą rodzinę przez etykiety prezentacyjne 5/20/40/70 i jej efekty; log `[CORRUPTION_SHOWCASE]` wskazuje etykietę oraz wariant bez zmiany stanu sesji.
- M100–M103 są ukończone: dziewięć Gate Fortifications korzysta ze wspólnej limitowanej puli animowanych VFX, rangi I–III i Ascended zmieniają intensywność, Gate audio rozróżnia wykonanie/impakt/sustain, a Wrota reagują na trafienie, Ascension i zniszczenie przed przejściem do wyniku.
- Showcase `presentationShowcase=gate-fire|gate-artillery|gate-sustain|gate-maw-brand` przyjmuje `presentationRank=1|2|3` i `presentationAscended=1`; log `[GATE_SHOWCASE]` opisuje rodzinę, rangę, Ascended i wariant. Produkcyjny Maw zachowuje mechaniczne 650 ms, ale nie pokazuje dawnego obszarowego telegraphu przed zamknięciem.

## Ostatnia istotna walidacja

- 2026-08-30: użytkownik potwierdził ręczny smoke M104–M105 po końcowym review `APPROVED`; oba milestone'y zostały zamknięte.
- 2026-08-30: po zamknięciu obu drobnych uwag końcowego review M104–M105 pełne `./scripts/verify.sh` przeszło — 80 plików, 596 testów, oba typechecki i build produkcyjny; celowane 12 testów objęło reakcje HUD, Gate Draft i animację Lewiatana. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: po implementacji M104–M105 pełne `./scripts/verify.sh` przeszło — 80 plików, 594 testy, oba typechecki i build produkcyjny; celowane 24 testy objęły reakcje HUD, zegar aktywnego czasu świata, warstwy Corruption, Souls i showcase. `git diff --check` przeszedł. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: użytkownik potwierdził ręczny smoke M100–M103 po obu seriach poprawek; końcowe review zakończyło się decyzją `APPROVED`, więc cztery milestone'y zostały zamknięte.
- 2026-08-30: po obu seriach poprawek z review M100–M103 pełne `./scripts/verify.sh` przeszło — 78 plików, 589 testów, oba typechecki i build produkcyjny; ostatnie 65 testów celowanych objęło prezentację Wrót, pulę VFX, Brand i sesję runu, a `git diff --check` przeszedł. Showcase artylerii i sustain uruchamia kontrolowane cele przez rzeczywiste runtime'y, Ascension wymaga `presentationAscended=1`, finalizacja pokazuje 700 ms reakcji także po smoke `G`, a Brand zachowuje proceduralny fallback diagnostyczny. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: po implementacji M100–M103 pełne `./scripts/verify.sh` przeszło — 77 plików, 586 testów, oba typechecki i build produkcyjny; celowane 131 testów runtime'ów Gate, VFX, manifestu i audio oraz `git diff --check` przeszły. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: użytkownik potwierdził ręczny smoke M97–M99 po korekcie warstw trwałych aur; review zakończyło się decyzją `APPROVED`, więc trzy milestone'y zostały zamknięte.
- 2026-08-30: po poprawkach z review i przeniesieniu trwałych aur pod postacie oraz doczepione mutacje w M97–M99 pełne `./scripts/verify.sh` przeszło — 76 plików, 581 testów, oba typechecki i build produkcyjny; celowany test puli, warstw VFX i `git diff --check` przeszły. Pula efektów trwałych obejmuje pełny limit profilu mobile/desktop wraz z bossami i strefami, a log showcase jawnie opisuje etykietę prezentacyjną. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: użytkownik potwierdził zaliczenie ręcznego smoke showcase i walki Sir Gabriela; M96 został zamknięty.
- 2026-08-30: po poprawkach z review M96 pełne `./scripts/verify.sh` przeszło — 75 plików, 575 testów, oba typechecki i build produkcyjny; celowane 23 testy potwierdzają odrębne sekwencje czterech ataków, jednorazową granicę wykonania telegraphu, purge i politykę opóźnionej śmierci.
- 2026-08-30: po implementacji M96 pełne `./scripts/verify.sh` przeszło — 75 plików, 570 testów, oba typechecki i build produkcyjny; `git diff --check`, celowane 42 testy oraz kontrola wymiarów i alfa dwóch nowych arkuszy również przeszły. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: użytkownik potwierdził zaliczenie ręcznego smoke showcase, czystego i hybrydowego buildu oraz profilu mobile dla M94–M95; oba milestone'y zostały zamknięte.
- 2026-08-30: po poprawkach z review M94–M95 pełne `./scripts/verify.sh` przeszło — 73 pliki, 564 testy, oba typechecki i build produkcyjny; regresje potwierdzają pauzę całej puli pomiotu, osobne cue wykonania/rezultatu oraz VFX Infernal Spines dla celu Gabriela.
- 2026-08-30: po implementacji M94–M95 pełne `./scripts/verify.sh` przeszło — 73 pliki, 561 testów, oba typechecki i build produkcyjny; `git diff --check` oraz kontrola wymiarów/alfa pięciu nowych arkuszy również przeszły. Ciężkie i ręczne E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-30: po poprawkach z review M90–M93 oraz usunięciu wyjątku teardown blokującego ekran wyniku pełne `./scripts/verify.sh` przeszło — 71 plików, 555 testów, oba typechecki i build produkcyjny; smoke w przeglądarce potwierdził przejście po `gate-destroyed` do `ResultScene`, brak błędów konsoli i poprawny start nowego runu.
- 2026-08-30: użytkownik potwierdził zaliczenie wszystkich ręcznych smoke M90–M93; milestone'y zostały zamknięte.
- 2026-08-30: po poprawkach z review M87–M89 i korekcie kadrowania Lewiatana pełne `./scripts/verify.sh` przeszło — 69 plików, 546 testów, oba typechecki i build produkcyjny; `git diff --check` również przeszedł.
- 2026-08-30: użytkownik zaakceptował ręczny smoke M87–M89 po korekcie kadrowania arkusza Lewiatana; milestone'y zostały zamknięte.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- `Infernal Pulse` ma działający runtime VFX, ale jego ciemna tekstura, krótki czas i silne wygaszenie ograniczają czytelność; strojenie efektu pozostaje do M106.
- Zaakceptowane usunięcie czytelnych telegraphów może podnieść trudność bez zmiany wartości mechanicznych; ewentualny rebalans pozostaje poza PRD 007.
- Pełny zakres obejmuje wiele rodzin assetów, więc kompletność musi być prowadzona przez macierz, a VFX, preload i polifonia audio kontrolowane pod profilem mobile.
- Obecne ryzyka balansu M86 pozostają aktualne, lecz PRD 007 nie zmienia liczb ani zasad Gate Draftu.

## Następny krok

Rozpocząć M106 — Pełne pokrycie i końcowy polish — od audytu macierzy oraz czytelności pozostałych VFX, w tym `Infernal Pulse`.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
