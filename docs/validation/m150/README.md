# M150 — Widoczność Lewiatana przy Wrotach

2026-09-06: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build. Pierwszy przebieg wykrył pięć oczekiwań starej warstwy 1.85; zaktualizowane testy przechodzą. Znane ostrzeżenie dużego chunku Vite pozostaje.

Regresja z nagrania użytkownika: przy przejściu za Wrotami ciało trafiało pod aurę Abyss i fosę. Warstwy podłoża są teraz poniżej wszystkich części postaci. M150 zmienia kontrakt wizualny M119: podczas nakładania rastrów Wrota przygasają do alpha 0.3, zamiast całkowicie zakrywać Lewiatana. Geometria kolizji pozostaje bez zmian.

`smoke.cjs`: Chromium WebGL/Canvas, po sześć pozycji: przód, lewy bok, tył, prawy bok, poza zasięgiem Wrót i powrót przed Wrota. Sprawdza przygaszenie/przywrócenie Wrót, warstwę postaci oraz faktyczne warstwy aury z puli, gruntu i płomieni fosy. Wszystkie przypadki PASS, brak pageerror. Harness przechwytuje deweloperski main.ts, bez udostępniania gry w produkcji.

```sh
npm run dev -- --host 127.0.0.1 --port 5180
PLAYWRIGHT_MODULE=/ścieżka/do/playwright node docs/validation/m150/smoke.cjs
```

Zrzuty `/tmp/m150-{auto,canvas}-{front,left,behind,right,outside,return}.png`; wizualnie sprawdzone oba renderery za Wrotami. Test ustawia pozycję przy zatrzymanej fizyce, nie jest nową kwalifikacją kolizji ani pełnego runu. Fizyczne Safari/iOS pozostaje poza walidacją.

Niezależny reviewer: APPROVED; pełny diff, kontrola screenów i niezależny verify PASS, diff-check PASS.

## Korekta v0.11.2

2026-09-06: użytkownik doprecyzował, że Wrota mają pozostać nieprzezroczyste. Usunięto wyłącznie ustawianie alpha Wrót. Smoke wymaga teraz alpha = 1 we wszystkich sześciu pozycjach, zachowuje asercje warstw aury i fosy; WebGL/Canvas PASS, brak pageerror. Verify: 722 testy, oba typechecki i build PASS; diff-check PASS. Bez nowego niezależnego review tej małej korekty. Powyższy opis przygaszania dokumentuje wcześniejsze v0.11.1.
