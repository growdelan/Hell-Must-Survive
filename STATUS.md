# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–99 są ukończone po implementacji, poprawkach z review, pełnej walidacji i zaakceptowanym ręcznym smoke.
- Osiem standardowych ról krucjaty ma rasterowe arkusze idle/move/attack/hit/death, wspólny priorytet stanów, reset poolingu i śmierć oddzieloną od logicznego rozliczenia jednostki.
- Longbowman, Priest, Exorcist, Paladin i Siege Engine używają rasterowych pocisków, stref, smug oraz impaktów zamiast produkcyjnych geometrycznych telegraphów; trzy rodziny proceduralnego audio są limitowane i grupowane.
- Deweloperski `presentationShowcase` przyjmuje `enemy-<role>` dla każdej standardowej roli; proceduralny fallback zachowuje dawne geometryczne efekty wyłącznie do diagnostyki.
- Larva, Parasite, Hellspawn i Imp mają osobne rasterowe arkusze oraz wspólny runtime idle/move/birth/attack/hit/death; rasterowe VFX rozróżniają kolce, infekcję, narodziny, atak, Living Carcass, Brood Feast i Tentacled Brood.
- `presentationShowcase=brood` pokazuje cztery typy i stany, a `presentationHybrid=1` rozszerza sekwencję o oba efekty hybrydowe. Rodzina proceduralnego audio Hellspawn grupuje birth/attack/impact.
- Sir Gabriel używa rasterowego arkusza entry/idle/move/attack/hit/death, odrębnych VFX charge/wide-strike/aura/beam/escort/purge oraz rodzinnego audio; `presentationShowcase=gabriel` pokazuje obie fazy. Geometryczne telegraphy bossa usunięto bez zmiany jego timingów i rozliczeń.
- M97–M99 są ukończone: Crimson, Abyssal i Infernal mają osobne ośmioklatkowe arkusze, limitowany runtime VFX i rodzinne audio. Raster zastępuje produkcyjne okręgi riftów i kolców, a proceduralny fallback pozostaje diagnostyczny.
- Showcase `presentationShowcase=crimson-dominion|abyssal-dominion|infernal-brood` prowadzi każdą rodzinę przez etykiety prezentacyjne 5/20/40/70 i jej efekty; log `[CORRUPTION_SHOWCASE]` wskazuje etykietę oraz wariant bez zmiany stanu sesji.

## Ostatnia istotna walidacja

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
- Zaakceptowane usunięcie czytelnych telegraphów może podnieść trudność bez zmiany wartości mechanicznych; ewentualny rebalans pozostaje poza PRD 007.
- Pełny zakres obejmuje wiele rodzin assetów, więc kompletność musi być prowadzona przez macierz, a VFX, preload i polifonia audio kontrolowane pod profilem mobile.
- Obecne ryzyka balansu M86 pozostają aktualne, lecz PRD 007 nie zmienia liczb ani zasad Gate Draftu.

## Następny krok

Rozpocząć M100 — Ogniste fortyfikacje Wrót — jako kolejny przyrost PRD 007.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
