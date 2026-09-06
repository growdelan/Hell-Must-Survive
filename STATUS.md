# Aktualny stan projektu

## Aktualny zakres

- PRD 012: branch `codex/synergie-piekielne`, baza `7d0558d` (M151 odebrany i zapisany). M152–M154 done: trzy synergie z logiką, grafiką, SFX, powiadomieniami i licznikami. Niezależne review APPROVED; commit i push zlecone przez użytkownika. M155–M158 planned. [Raport paczki](docs/validation/m152/README.md).

- M135–M150 zakończone; szczegóły przeniesione do indeksowanego archiwum roadmapy podczas planowania.

## Ostatnia istotna walidacja

- 2026-09-06, M152–M154: `./scripts/verify.sh` PASS — 100 plików / 737 testów, oba typechecki, build. WebGL/Canvas × desktop/mobile oraz reduced motion/mute PASS: trzy proce każdego efektu, dokładne obrażenia, pauza i restart. Pełne pule i warstwy Wrót PASS; oględziny klatek wykonane. Niezależny reviewer: APPROVED, samodzielnie 73 testy i diff-check PASS; końcowa prezentacja również APPROVED. PNG 3,06 MiB / RGBA 10,81 MiB / OGG 67 KiB. Znane ostrzeżenie chunka Vite. Jednorazowy timeout starego testu atlasu przy równoległych nagraniach nie powtórzył się w samodzielnym pełnym verify; log zachowany.

- M150/v0.11.2: WebGL/Canvas, sześć pozycji przy Wrotach PASS, alpha Wrót = 1. Fizyczny iOS niepotwierdzony. [Dowody](docs/validation/m150/README.md).

## Aktywne ryzyka i blokery

- Użytkownik zgłosił niedziałający fullscreen w mobilnym Safari. Obsługa zależy od przeglądarki/urządzenia; fizyczny iOS i fallback WebKit nie są potwierdzone. Przy braku API przycisk jest nieaktywny.
- Przed demem potrzebny odbiór fizycznych telefonów, Safari i gamepada oraz wydajności na docelowym sprzęcie. Headless nie potwierdza 60 FPS. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Po zleceniu wykonać M155–M156 — receptury/wkład w UI i diagnostyka. Balans oraz odbiór użytkownika i sprzętu pozostają M157–M158.

## Handoff

- [PRD 012](prd/012-synergie-piekielne.md), [ROADMAP.md](ROADMAP.md), [mechaniki](docs/spec/prd-012-synergies.md), [oprawa](docs/spec/prd-012-synergies-presentation.md), [spec.md](spec.md).
