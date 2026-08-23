# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Brak milestone'ów `planned`, `in_progress` lub `blocked`. Wydanie `v0.4.0` oraz PRD 003 są ukończone.

Następna decyzja produktowa nastąpi po ręcznym smoke teście zwycięstwa i obu rodzajów porażki oraz ocenie balansu przez użytkownika.

## Ukończone milestone'y

Pełne kryteria, zakresy, zależności i walidacje znajdują się w archiwach:

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)

### PRD 000 — pierwszy kompletny run

- Milestone 0: fundament projektu webowego (`done`) — TypeScript, Phaser 3, Vite i podstawowa walidacja.
- Milestone 1–4 (`done`) — arena wieloplatformowa, obrona Wrót, Souls, upgrade'y i pełna ścieżka Gluttony.
- Milestone 5–8 (`done`) — Corruption, ścieżki Abyss i Hellspawn oraz trzy buildy hybrydowe.
- Milestone 9–11 (`done`) — pięć faz krucjaty, osiem ról, Gabriel i kompletny wynik runu.
- Milestone 12–14 (`done`) — rasterowa oprawa, build playtestowy oraz korekty orientacji, skali i naporu.

### PRD 001 — rebalans presji i progresji

Źródło: [`prd/001-rebalans-presji-i-progresji.md`](prd/001-rebalans-presji-i-progresji.md). Kontrakty: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md).

- Milestone 15–18 (`done`) — monumentalne Wrota, groźniejsze role, eskalacja krucjaty i przełamanie campingu.
- Milestone 19–22 (`done`) — tempo Souls, trudniejszy Gabriel, automatyczna gotowość i zaakceptowana ręczna bramka balansu.

### PRD 002 — Corruption: Hell Claims the Arena

Źródło: [`prd/002-corruption-hell-claims-the-arena.md`](prd/002-corruption-hell-claims-the-arena.md). Kontrakty: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md).

- Milestone 23–27 (`done`) — mierzalny rdzeń Corruption, wybór specjalizacji, rozrost, teren ofensywny i globalizacja.
- Milestone 28–31 (`done`) — rasterowa przemiana, limity wydajności, automatyczna gotowość i zaakceptowana ręczna bramka.

### Korekty po `v0.3.0`

- Milestone 32: czytelność sterowania i skali postaci (`done`) — joystick dotykowy jest tworzony wyłącznie na rozpoznanym mobile, a siedem ludzkich ról ma bazową szerokość 56 px przy niezmienionych hitboxach i balansie. Walidacja: 39 plików testowych, 275 testów, TypeScript, build Vite, smoke test w zwykłym i wąskim viewportcie desktopowym oraz zaakceptowany ręczny playtest sterowania i czytelności postaci.

### PRD 003 — uczciwy rebalans P0 `v0.4.0`

Źródło: [`prd/003-uczciwy-rebalans-p0-v0-4-0.md`](prd/003-uczciwy-rebalans-p0-v0-4-0.md). Kontrakty: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md).

- Milestone 33–43 (`done`) — seed i replay, funkcjonalne oferty, bezstratne Souls, recovery transformacji, profile naporu, limity ról i stref, rozszczepione zdolności, handoff do Gabriela, podgląd Corruption oraz diagnoza wyniku.
- Walidacja końcowa: dwa review `APPROVED`; `./scripts/verify.sh` OK — 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite. Manualny smoke zwycięstwa i obu porażek pozostaje następnym krokiem użytkownika.
