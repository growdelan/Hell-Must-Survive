# Aktualny stan projektu

## Stan bieżący — v0.17.0 „Serce Otchłani”

- Wydanie opublikowane: `main`, `origin/main` i tag `v0.17.0` wskazują `1e413f4` po scaleniu [PR #24](https://github.com/growdelan/Hell-Must-Survive/pull/24); wersja pakietu to `0.17.0`.
- Zakres: oprawa z makiety obejmuje menu i poradnik, Kuźnię, HUD, wybory kart, pauzę, wynik, audio/fullscreen oraz Build/Synergie. Szczegóły i aktualny kontrakt są w [PRD 011](docs/spec/prd-011-infernal-ui.md#aktualizacja-serce-otchłani--2026-09-11).
- Reguły gry, RNG, profil, balans i assety świata pozostały bez zmian; zachowano istniejące blokady Kuźni, a wejście do Księgi dodano do istniejącej regresji nawigacji.
- Walidacja 2026-09-11: `./scripts/verify.sh` PASS — 812 testów / 113 plików, oba projekty TypeScript, build, diff-check i harness. Smoke Chromium obejmował menu, poradnik, Kuźnię, Księgę, doktrynę, HUD, Build/Synergie, wybór kart i wynik DEV w 1280×720 oraz emulowanym 844×390; konsola bez nowych błędów.
- Gate Draft: desktop/844×390/320×740 oraz regresja przewijania przy 320×600 PASS. Późniejsze poprawki wyrównały akcje Księgi, przeniosły kompas pod lewy portret i rozdzieliły go od komunikatów Ołtarza; pomiary DOM nie wykazały poziomego overflow.
- Samoocena: `APPROVED`, bez blokerów; niezależne review nie było zlecone. Ostatni `review_fingerprint`: `cc0256e7d41e9ec7a5ed1f1cd32bdbda7d3e601b5ea3892beca06014800f4ca7`.
- Ograniczenia: brak ciężkich E2E, pełnych runów, fizycznych urządzeń, Safari, gamepada i p50/p95; ręczna pauza Esc/P oraz osobny smoke wszystkich wariantów Corruption nie zostały potwierdzone. Ostrzeżenie dużego chunka Vite i bramka fizycznego iOS/fullscreen przed publicznym demem pozostają.

## Handoff

- Brak aktywnego milestone’u i nieopublikowanego checkpointu. Historyczny przebieg PRD 014 nie wymaga wznowienia; szczegóły M173–M180 są w [archiwum roadmapy](docs/archive/roadmap/prd-014-milestones-173-180.md), a bieżący plan i starsze wydania w [ROADMAP.md](ROADMAP.md).
- Następny krok wymaga nowego, jawnie uzgodnionego zakresu. Przed publicznym demem pozostają macierz fizycznych urządzeń/przeglądarek, sprzętowy smoke oraz pełniejsze playtesty balansu i wydajności.
