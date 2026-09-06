# Aktualny stan projektu

## Aktualny zakres

- PRD 012: branch `codex/synergie-piekielne`, baza planu `65ab3be` / gra v0.11.2. M151 done: storyboardy desktop/mobile trzech synergii, próbki SFX i plan assetów w [pakiecie odbiorowym](docs/validation/m151/README.md). Odbiór użytkownika zapisany 2026-09-06; M152–M158 planned. Kod gry bez zmian. Review pominięte na polecenie użytkownika. Użytkownik zlecił commit i push M151 na `origin/codex/synergie-piekielne`.
- M135–M150 zakończone; szczegóły przeniesione do indeksowanego archiwum roadmapy podczas planowania.

## Ostatnia istotna walidacja

- 2026-09-06, M151: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; znane ostrzeżenie dużego chunka Vite. Capture areny Chromium WebGL desktop/mobile PASS; prezentacja 1440/390 px: obrazy/audio/overflow/pageerror PASS. Oględziny plansz i prezentacji wykonane. Kod gry bez zmian; brak niezależnego review na polecenie użytkownika. Odbiór użytkownika 2026-09-06: oprawa i SFX zaakceptowane z wyłączeniem błędnego połączenia łańcucha z Lewiatanem.
- M150/v0.11.2: WebGL/Canvas, sześć pozycji przy Wrotach PASS, alpha Wrót = 1. Fizyczny iOS niepotwierdzony. [Dowody](docs/validation/m150/README.md).

## Aktywne ryzyka i blokery

- M151: plansze generowane mają jawne uproszczenia (dodatkowy odcinek łańcucha, powiększone węzły/uproszczenie fosy). Są próbkami kierunku; dokładną geometrię określa kontrakt. Kierunek zaakceptowany; w implementacji łańcuch wyłącznie Wrota–ofiara.

- Użytkownik zgłosił niedziałający fullscreen w mobilnym Safari. Obsługa zależy od przeglądarki/urządzenia; fizyczny iOS i fallback WebKit nie są potwierdzone. Przy braku API przycisk jest nieaktywny.
- Przed demem potrzebny odbiór fizycznych telefonów, Safari i gamepada oraz wydajności na docelowym sprzęcie. Headless nie potwierdza 60 FPS. Znane ostrzeżenie Vite o dużym chunku pozostaje.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Po zleceniu rozpocząć M152 — Rozżarzone Łańcuchy w pełnej oprawie, zgodnie z odebranym kierunkiem i trasą Wrota–ofiara. Odbiór sprzętowy i sparowane playtesty pozostają wymagane przed demem.

## Handoff

- [PRD 012](prd/012-synergie-piekielne.md), [ROADMAP.md](ROADMAP.md), [mechaniki](docs/spec/prd-012-synergies.md), [oprawa](docs/spec/prd-012-synergies-presentation.md), [spec.md](spec.md).
