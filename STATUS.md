# Aktualny stan projektu

## Aktualny zakres

- Produkcyjną bazą jest opublikowane `v0.8.5`: PR #13 scalony do `main` jako `db6a136`, tag i GitHub Release istnieją, a Cloudflare Pages śledzi `main`.
- M119–M121 oraz poprawka startu muzyki są `done`; szczegóły zakończonych prac: [archiwum v0.8.4–v0.8.5](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).
- Bieżący branch `codex/meta-progresja-lewiatana` kończy przyrostowy [PRD 010](prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md): poziomą meta-progresję Lewiatana i fundament wielu Kręgów. Wszystkie milestone'y M122–M130 są ukończone.
- M122 dodał wersjonowany `MetaProfileV1`, fail-open adapter magazynu i kontroler, stabilne identyfikatory oraz niezmienny `RunMetaConfig` przekazywany przez start, wynik i replay. Bazowy run zachowuje dotychczasowe ustawienia, a replay dostaje nowy `settlementId`.
- M123 dodał czysty, idempotentny settlement Żaru, audyt formalnego wyniku, bonusy profilu, prawo Drugiego Kręgu i kompaktowy paragon na ekranie wyniku. Runy deweloperskie i nieukończone nie wypłacają nagrody.
- M124 dodał warianty Gluttony `Second Heart` i `Feeding Frenzy`, zachowując bazowy `Infernal Rebirth`; krótkie okno Devour używa aktywnego czasu i czyści się między runami.
- M125 dodał warianty Abyss `Void Shelter` i `Event Horizon`; przyciągnięcie respektuje granice i Wrota, nie przeciąga celu przez Lewiatana, a Gabriel pozostaje nieruchomy.
- M126 dodał warianty Hellspawn `Brood Bloom` i `Molting Brood` z provenance, limitami puli, selekcją najstarszych jednostek oraz niekumulującym boostem tempa opartym na aktywnym czasie.
- M127 dodał responsywną Kuźnię DOM, atomowe zakupy i loadout sześciu wariantów, przygotowanie runu, potwierdzany reset oraz nawigację Start/Wynik/Kuźnia z obsługą gamepada i zachowaniem konfiguracji replayu.
- M128 dodał trzy rangowane Pakty, Potępienie 0–9, łańcuch odblokowań po zwycięstwach, proporcjonalne osłabienie Wrót, rozdzielone mnożniki obrażeń Lewiatana i Gabriela oraz konfigurację i podsumowanie Paktów w UI.
- M129 dodał rekordy i mistrzostwo per demon/Krąg, aury i odznaki kosmetyczne, stabilny rejestr zawartości oraz przetestowane granice globalnego Żaru i Paktów względem loadoutu właściwego demonowi.
- M130 dodał wykonywalny kwalifikator ekonomii i balansu, wspólną produkcyjną inicjalizację runu, regresję 32 seedów oraz lekki harness Kuźni dla WebGL/Canvas. Startowe wartości PRD przeszły kontrolowany model bez korekty.
- Plan prowadzi przez profil i konfigurację runu, rozliczenie Żaru, trzy niezależne przyrosty wariantów Awakens, Kuźnię, Pakty, mistrzostwo/fundament wielu Kręgów oraz końcową kwalifikację ekonomii i balansu.

## Ostatnia istotna walidacja

- M130, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 99 plików / 737 testów i build Vite; `npm run meta:qualify` PASS (90% trzech kohort ekonomii, farma 18%, po 20 unikalnych seedów dla sześciu wariantów, 32 seedy baseline). Lekki smoke Kuźni WebGL/Canvas i szybki start→wynik przeszedł, a niezależne review po czterech rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M129, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 96 plików / 730 testów i build Vite; niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto; czytelność aury pozostaje do lekkiego smoke wizualnego.
- M128, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 94 pliki / 724 testy i build Vite; niezależne review po jednej rundzie poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M127, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 92 pliki / 703 testy i build Vite; lekkie uruchomienie planszy startowej nie zgłosiło błędów konsoli, a niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M126, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 695 testów i build Vite; niezależne review po jednej drobnej poprawce zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M125, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 687 testów i build Vite; niezależne review po jednej poprawce zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M124, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 90 plików / 682 testy i build Vite; niezależne review bez poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M123, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 89 plików / 675 testów i build Vite; niezależne review po jednej rundzie poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E pełnego meczu pominięto.
- M122, 2026-09-04: `./scripts/verify.sh` PASS — oba typechecki, 88 plików / 648 testów i build Vite; niezależne review po dwóch rundach poprawek zakończone `DECISION: APPROVED`. Ciężkie E2E wymagające rozegrania pełnego meczu pominięto zgodnie z zakresem pracy.
- Plan PRD 010, 2026-09-04: `./scripts/verify.sh` PASS — limity kontekstu, oba typechecki, 85 plików / 638 testów i build Vite; lokalne odnośniki zmienionej dokumentacji istnieją, a `git diff --check` nie zgłasza błędów.
- `v0.8.5` / M121, 2026-09-03: `./scripts/verify.sh` PASS — 85 plików / 638 testów, oba typechecki i build.
- Smoke WebGL desktop `1280×720`, emulowane mobile `844×390` i Canvas objął animacje A–E, pauzę, restart/replay i pule; wynik PASS. Użytkownik potwierdził odbiór wyglądu.
- Pomiar 30 sekund reprezentatywnej końcówki na Apple M1 utrzymał około 60 FPS desktop/mobile. Nowe tekstury M121 zajmują 9,22 MB PNG / około 36 MiB RGBA.

## Aktywne ryzyka i blokery

- Brak blokera planowania PRD 010.
- Produkcja nie przechowuje trwałego sygnału wcześniejszego zwycięstwa; automatyczne prawo Drugiego Kręgu może obejmować dopiero zwycięstwa zapisane po wdrożeniu profilu meta.
- Startowe ceny, nagrody i siła wariantów przeszły kontrolowany model M130; proxy nie zastępuje normalnotempowej kohorty prawdziwych graczy przed publicznym demem.
- M112: zgłoszenie ruchu po restarcie pozostaje do ponownej diagnozy; próby Chromium przeszły, a WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Przed publicznym demem pozostaje sprzętowy smoke fizycznych telefonów, Safari i gamepada oraz ustalenie minimalnej macierzy wsparcia.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB; animowane rastry/VFX około 20 MB, audio około 5,7 MB.

## Następny krok

Przygotować zakończony zakres M122–M130 do publikacji dopiero na jawne polecenie użytkownika; przed publicznym demem wykonać normalnotempowe sparowane playtesty oraz sprzętowy smoke telefonu, Safari i fizycznego gamepada.

## Handoff

- [PRD 010](prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md) — wymagania produktu, ekonomia, warianty Awakens, Pakty i fundament wielu Kręgów.
- [Specyfikacja PRD 010](docs/spec/prd-010-meta-progression.md) — kontrakty danych, settlementu, mechanik, UI, replayu i walidacji.
- [ROADMAP.md](ROADMAP.md) — aktywny plan i indeks ukończonych prac.
- [spec.md](spec.md) — indeks aktualnych kontraktów i decyzji.
- [Architektura bazowa](docs/spec/system-architecture.md) — mapa istniejącego systemu.
