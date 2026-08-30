# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost, a M86 wykorzystuje jej wyniki do kontrolowanej korekty balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005, lokalną telemetrię M81–M85 oraz ukończone strojenie M86. Kandydat v4 przeszedł implementację, walidację, review i ręczną bramkę sześciu runów; `Soul Furnace` pozostaje losowe, a pierwszy Gate Draft zawsze oferuje dokładnie jedną z dwóch odpowiedzi defensywnych.

Nie ma aktywnego milestone'u `planned`, `in_progress` ani `blocked`. Następny przyrost wymaga osobnej decyzji produktowej lub nowego PRD.

Szczegóły M86 przeniesiono do [`docs/archive/roadmap/prd-005-milestone-86.md`](docs/archive/roadmap/prd-005-milestone-86.md), a pełny raport balansu pozostaje w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — Gate Draft, dziewięć fortyfikacji, Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentacja, gotowość techniczna i zaakceptowana bramka balansu.
- Milestone 61–79 (`done`) — klasy celów i Devour, balans ścieżek, Souls, Corruption, Gate Draft, końcowe fale, Gabriel i ataki przeciwników.
- Milestone 80 (`done`) — rozdzielenie wczesnych grup i zaakceptowana ręczna bramka czterech runów desktop.
- Milestone 81–85 (`done`) — lokalny lifecycle artefaktów, pełna atrybucja presji, kontekst progresji, analiza pojedynczego runu i zaakceptowana ręczna bramka serii.
- Milestone 86 (`done`) — cztery kontrolowane iteracje presji na Wrota, seedowana odpowiedź pierwszego Gate Draftu i zaakceptowana ręczna bramka v4.
