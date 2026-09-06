# Aktualny stan projektu

## Aktualny zakres

- M150: v0.11.1 opublikowane (PR #17). Korekta v0.11.2 zgodnie z doprecyzowaniem użytkownika usuwa przygaszanie Wrót; zachowuje warstwy aury i fosy oraz detekcję przecięcia rastrów. Wrota mogą zasłaniać gracza jak wcześniej. Bez zmian kolizji.
- M149 pozostaje zamknięty w v0.11.0; M135–M148 w v0.10.0.

## Ostatnia istotna walidacja

- 2026-09-06: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; diff-check PASS. Dla v0.11.1 niezależne review APPROVED; mała korekta v0.11.2 bez ponownego niezależnego review.
- M150: sześć pozycji wokół Wrót × Chromium WebGL/Canvas PASS, aura i fosa pod postacią, stała alpha Wrót = 1 w v0.11.2, brak pageerror. Zrzuty sprawdzone wizualnie. [Dowody i ograniczenia](docs/validation/m150/README.md).

## Aktywne ryzyka i blokery

- Użytkownik zgłosił niedziałający fullscreen w mobilnym Safari. Obsługa zależy od przeglądarki/urządzenia; fizyczny iOS i fallback WebKit nie są potwierdzone. Przy braku API przycisk jest nieaktywny.
- Przed demem potrzebny odbiór fizycznych telefonów, Safari i gamepada oraz wydajności na docelowym sprzęcie. Headless nie potwierdza 60 FPS. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Odbiór sprzętowy przed demem i sparowane playtesty balansu. M150 zaakceptowany przez niezależne review i zamknięty; brak kolejnego zaplanowanego milestone'u.

## Handoff

- [ROADMAP.md](ROADMAP.md), [walidacja M150](docs/validation/m150/README.md), [spec.md](spec.md).
