# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki ani ręcznych bramek; M80 ma osobną bramkę trzech runów użytkownika.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 i technicznie zweryfikowaną rewizję startu M80. Milestone 80 pozostaje `in_progress` wyłącznie do trzech runów manualnych użytkownika.

Źródło: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md). Kontrakt zakresu: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

### Milestone 80 — rzeczywiste ograniczenie wczesnego naporu

- Status: `in_progress` — rewizja i walidacja techniczna są zakończone po nieudanej ręcznej bramce samej rampy; ukończenie wymaga trzech nowych runów użytkownika.
- Cel: dać graczowi przestrzeń na rozwinięcie buildu i pierwszej fortyfikacji przez rzeczywiste rozdzielenie wczesnych grup, zachowując potrzebę ruchu, aktywną obronę Wrót i pełne tempo od Inquisition przy `6:00`.
- Kryteria akceptacji: First Crusade używa openingu `4/3`, grup `2–3/1–2` i interwałów `3,5–4,2/3,7–4,4 s` na desktop/mobile; Consecrated Host używa openingu `5/4`, grup `2–3` i interwałów `2,8–3,4/3,2–3,8 s`. Rampa `gateAttackers` pozostaje `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`, a od Inquisition wracają niezmienione profile.
- Zakres: istniejące dane `CrusadePhaseDefinition` dwóch pierwszych faz, dotychczasowa rampa napastników Wrót jako bezpiecznik, testy dokładnych profili, openingów, granic rampy i wzrostu tempa oraz kontrakt dokumentacyjny M80.
- Poza zakresem: nowe API lub typy, prędkość i wagi ról, wybór celu i ruch przeciwników, HP i obrażenia przeciwników, Lewiatana lub Wrót, Souls, upgrade'y, profile od `6:00` i automatyczna kolejna korekta.
- Walidacja techniczna: celowany `CrusadeDirector.test.ts`, test granic `CrusadeRoleLimits.test.ts`, `./scripts/verify.sh` oraz niezależne review potwierdzające dokładne wartości dwóch pierwszych faz i brak zmian od `6:00`.
- Walidacja manualna użytkownika: trzy runy desktop; co najmniej dwa docierają do `6:00`, pierwszy upgrade pojawia się w `0:25–0:45`, około `3:00` build ma zwykle 2–4 inwestycje, grupy są wizualnie rozdzielone i ekran okresowo można oczyścić, a Wrota nadal tracą HP i wymagają aktywnej obrony. Codex nie uruchamia manualnej rozgrywki ani ciężkich E2E.
- Ryzyka i zależności: skok tempa przy `6:00` musi być równoważony rozwiniętym buildem i drugim Gate Draftem; wynik `3/3` bez wyraźnego zagrożenia Wrót sygnalizuje możliwe przestrojenie w dół, ale nie uruchamia automatycznej korekty.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — Gate Draft, dziewięć fortyfikacji, Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentacja, gotowość techniczna i zaakceptowana bramka balansu.
- Milestone 61–79 (`done`) — klasy celów i Devour, balans ścieżek, Souls, Corruption, Gate Draft, końcowe fale, Gabriel i ataki przeciwników.
