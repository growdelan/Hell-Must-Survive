# Aktualny stan projektu

## Aktualny zakres

- PRD 012 zaplanowany na branchu `codex/synergie-piekielne`, baza `d1d5aba` (gra v0.11.2). Trzy synergie: Rozżarzone Łańcuchy, Uczta Bastionu, Zarodniki Zagłady; M151–M158 planned. Bez implementacji kodu/assetów, bez commita/pusha.
- M135–M150 zakończone; szczegóły przeniesione do indeksowanego archiwum roadmapy podczas planowania.

## Ostatnia istotna walidacja

- 2026-09-06, plan PRD 012 i kompakcja: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; linki zmienionych dokumentów, limity kontekstu i diff-check PASS. Kod gry bez zmian; znane ostrzeżenie dużego chunka Vite. Walidacja nie potwierdza przyszłych synergii.

- 2026-09-06: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; diff-check PASS. Dla v0.11.1 niezależne review APPROVED; mała korekta v0.11.2 bez ponownego niezależnego review.
- M150: sześć pozycji wokół Wrót × Chromium WebGL/Canvas PASS, aura i fosa pod postacią, stała alpha Wrót = 1 w v0.11.2, brak pageerror. Zrzuty sprawdzone wizualnie. [Dowody i ograniczenia](docs/validation/m150/README.md).

## Aktywne ryzyka i blokery

- Użytkownik zgłosił niedziałający fullscreen w mobilnym Safari. Obsługa zależy od przeglądarki/urządzenia; fizyczny iOS i fallback WebKit nie są potwierdzone. Przy braku API przycisk jest nieaktywny.
- Przed demem potrzebny odbiór fizycznych telefonów, Safari i gamepada oraz wydajności na docelowym sprzęcie. Headless nie potwierdza 60 FPS. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Po zleceniu implementacji rozpocząć M151: storyboardy i próbki oprawy trzech synergii z odbiorem użytkownika. Wartości mechanik są startowe do kwalifikacji M157. Odbiór sprzętowy i sparowane playtesty pozostają wymagane przed demem.

## Handoff

- [PRD 012](prd/012-synergie-piekielne.md), [ROADMAP.md](ROADMAP.md), [mechaniki](docs/spec/prd-012-synergies.md), [oprawa](docs/spec/prd-012-synergies-presentation.md), [spec.md](spec.md).
