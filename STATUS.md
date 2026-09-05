# Aktualny stan projektu

## Aktualny zakres

- Zamknięty zakres wydania `v0.11.0`: M149 — jedna globalna ikona fullscreen obok głośnika w menu, runie, pauzie i panelach. Standardowy Fullscreen API i fallback WebKit, obsługa odmowy/niedostępności oraz skalowania po obrocie telefonu.
- P2 (fokus) i P3 (kolizja z tytułem) naprawione. Końcowa samoocena autora APPROVED; użytkownik zaakceptował finalny wygląd i zachowanie oraz autoryzował commit, push, PR/scalenie, usunięcie brancha i tag/release. Bez kolejnego review.
- M135–M148 pozostają zamknięte w `v0.10.0`.

## Ostatnia istotna walidacja

- 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; diff-check PASS.
- M149 Chromium WebGL/Canvas × desktop/profil Androida: cztery warianty smoke PASS, brak pageerror. Wejście/wyjście, kolejne przełączenia Enterem, fokus po odmowie, brak API, zachowanie pauzy, skalowanie portrait/landscape i jedna globalna instancja po zmianie sceny.
- Położenie przy audio, rozmiar 44 px i odstęp 8 px sprawdzone w smoke; screenshoty menu i pauzy sprawdzone wizualnie. [Harness i ograniczenia](docs/validation/m149/README.md).

## Aktywne ryzyka i blokery

- Użytkownik zgłosił niedziałający fullscreen w mobilnym Safari. Obsługa zależy od przeglądarki/urządzenia; fizyczny iOS i fallback WebKit nie są potwierdzone. Przy braku API przycisk jest nieaktywny.
- Przed demem potrzebny odbiór fizycznych telefonów, Safari i gamepada oraz wydajności na docelowym sprzęcie. Headless nie potwierdza 60 FPS. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Odbiór sprzętowy przed demem i sparowane playtesty balansu. M149 zaakceptowany i zamknięty; brak kolejnego zaplanowanego milestone'u.

## Handoff

- [ROADMAP.md](ROADMAP.md), [walidacja M149](docs/validation/m149/README.md), [spec.md](spec.md).
