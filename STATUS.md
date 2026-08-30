# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–95 są ukończone. M94–M95 zamknięto po implementacji, poprawkach z review, pełnej walidacji i zaakceptowanym ręcznym smoke.
- Osiem standardowych ról krucjaty ma rasterowe arkusze idle/move/attack/hit/death, wspólny priorytet stanów, reset poolingu i śmierć oddzieloną od logicznego rozliczenia jednostki.
- Longbowman, Priest, Exorcist, Paladin i Siege Engine używają rasterowych pocisków, stref, smug oraz impaktów zamiast produkcyjnych geometrycznych telegraphów; trzy rodziny proceduralnego audio są limitowane i grupowane.
- Deweloperski `presentationShowcase` przyjmuje `enemy-<role>` dla każdej standardowej roli; proceduralny fallback zachowuje dawne geometryczne efekty wyłącznie do diagnostyki.
- Larva, Parasite, Hellspawn i Imp mają osobne rasterowe arkusze oraz wspólny runtime idle/move/birth/attack/hit/death; rasterowe VFX rozróżniają kolce, infekcję, narodziny, atak, Living Carcass, Brood Feast i Tentacled Brood.
- `presentationShowcase=brood` pokazuje cztery typy i stany, a `presentationHybrid=1` rozszerza sekwencję o oba efekty hybrydowe. Rodzina proceduralnego audio Hellspawn grupuje birth/attack/impact.

## Ostatnia istotna walidacja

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

Rozpocząć M96 — Sir Gabriel — jako kolejny przyrost PRD 007.

## Handoff

- Plan i indeks ukończonych prac: [`ROADMAP.md`](ROADMAP.md).
- Wymagania PRD 007: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md).
- Macierz i kontrakt prezentacji: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
