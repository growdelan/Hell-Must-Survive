# Aktualny stan projektu

## Aktualny zakres

- Zamknięty zakres wydania `v0.10.0`: PRD 011 / M135–M146 oraz korekty M147–M148. Użytkownik zaakceptował finalny wygląd i zachowanie oraz autoryzował commit, push, PR/scalenie, usunięcie brancha i tag/release.
- M145–M146: samoocena autora po poprawce P2 APPROVED. M147–M148: odbiór użytkownika; kolejne review pominięto na jego jawne polecenie.
- M147: organiczne macki Władcy Głębin zastępują fioletowe łamane; M148: stały HUD w skali 78% na dużym desktopowym canvasie (od 1100 CSS px), 100% w mniejszych widokach.

## Ostatnia istotna walidacja

- 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build; diff-check PASS.
- M148 Chromium WebGL/Canvas: desktop 1920×1080/1280×720, małe widoki 844×390/390×844 i powrót do desktopu — poprawna skala, wartości, pauza i wybór ulepszenia PASS; brak pageerror.
- M147 Chromium WebGL/Canvas: sześć stanów Przebudzeń, widoczność dwóch macek tylko dla event-horizon, głębokość za Wrotami, kołysanie/ograniczenie ruchu i zamknięcie sceny PASS; brak pageerror. Stan wymuszany w harnessie, kontrola wizualna w grze.
- Nowy asset PNG RGBA 1024×1536, 1 409 845 B; dwa sprite'y korzystają z jednej tekstury. [Kontrakt M147 i prompty](docs/spec/m147-awakens-tentacles.md).
- [Odbiór M145–M146](docs/spec/prd-011-m145-m146-validation.md) pozostaje historyczną walidacją oprawy UI przed dodaniem assetu M147; pomiary P2: zgodny przedział 5–15 s, maks. wzrost mediany/p95 +4,6%/+7,7%.

## Aktywne ryzyka i blokery

- Brak blokera lokalnej implementacji. Przed demem potrzebne fizyczne telefony, Safari i gamepad; mały tekst skalowanego canvasa wymaga oceny na sprzęcie.
- Pomiary Chromium headless są zmienne i nie potwierdzają 60 FPS. Potrzebny odbiór wydajności na docelowym urządzeniu z renderowaniem sprzętowym. Znane ostrzeżenie Vite o dużym chunku pozostaje (JS około 1,648 MB).
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.

## Następny krok

Odbiór sprzętowy przed demem i sparowane playtesty balansu. Zakres M135–M148 zaakceptowany i zamknięty; brak kolejnego zaplanowanego milestone'u.

## Handoff

- [ROADMAP.md](ROADMAP.md), [kontrakt UI](docs/spec/prd-011-infernal-ui.md), [odbiór i pomiary](docs/spec/prd-011-m145-m146-validation.md).
