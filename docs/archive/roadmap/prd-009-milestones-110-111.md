# PRD 009 — Milestone 110–111

## Milestone 110 — Świadomy start runu i uproszczenie HUD-u

- **Status:** `done` — implementacja, smoke, poprawki po review i walidacja zakończone.
- **Cel:** dostarczyć przepływ `BootScene → StartScene → RunScene + HudScene`, w którym pierwszy run powstaje dopiero po świadomym `START`.
- **Zakres:** nowa `StartScene`, stany menu i credits, wejście pointer/klawiatura/gamepad, blokada mobile portrait, deterministyczne sprzątanie DOM i listenerów oraz usunięcie nadmiarowych instrukcji z HUD-u.
- **Walidacja:** testy polityki planszy i regresji wyniku, smoke desktop i telefonu, pełne `./scripts/verify.sh` oraz review bez problemów blokujących.

## Milestone 111 — Finalna oprawa i responsywność planszy startowej

- **Status:** `done` — finalna oprawa, responsywność, poprawka safe-area, walidacja i review zakończone; użytkownik zaakceptował publikację bez sprzętowego smoke gamepada.
- **Cel:** nadać planszy klimatyczny wygląd monumentalnych Wrót i zachować czytelność, audio oraz płynność we wszystkich docelowych profilach.
- **Zakres:** finalne warstwy wizualne i mikroanimacje CSS, focus/hover/selected, credits, breakpointy desktop/mobile, safe area, dostępny panel audio i `prefers-reduced-motion` bez nowego rastra ani zależności runtime.
- **Walidacja:** smoke `1280×720`, `844×390` i `360×640`, pointer i klawiatura, credits, ciągłość audio, czysta konsola, średnio `60,54 FPS` w profilach desktop i mobile, pełne `./scripts/verify.sh` oraz końcowe review bez problemów implementacyjnych. Sprzętowy smoke D-pad/drążek/A/B/Menu nie został wykonany; automatyczna regresja M110 chroni krawędzie wejścia, pierwszą próbkę i brak wielokrotnej akcji po przytrzymaniu.
