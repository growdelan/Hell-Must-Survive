# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost, a M86 wykorzystuje jej wyniki do kontrolowanej korekty balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 oraz ukończoną rewizję startu M80. M81–M84 dostarczyły lokalne artefakty i analizę jednego runu, a M85 zamknął ręczną bramkę gotowości danych. M86 utrzymuje limit pięciu napastników Wrót i po nieudanym kandydacie v1 koryguje rzeczywiste obrażenia Wrót w kandydacie v2.

Źródło aktywnego planu: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md) wraz z pierwszą serią lokalnej telemetrii. Kontrakt M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

Szczegóły ukończonych M81–M84 przeniesiono do [`docs/archive/roadmap/prd-006-milestones-81-84.md`](docs/archive/roadmap/prd-006-milestones-81-84.md).

### Milestone 86 — kontrolowana korekta presji na Wrota

- **Status:** `in_progress` — kandydat v1 nie poprawił wyniku; kandydat v2 przeszedł walidację techniczną i niezależne review bez findings, a do zamknięcia pozostała ręczna bramka czterech seedów.
- **Cel:** utrzymać bezpiecznik `gateAttackers: 5`, a następnie sprawdzić, czy obniżenie wspólnego mnożnika obrażeń Wrót usuwa nadmierną presję także przed `6:00`, bez zmiany spawnów, ról, progresji albo fortyfikacji.
- **Kryteria akceptacji:** `incomingGateDamageMultiplier` wynosi `0.18` zamiast `0.22`, `incomingLeviathanDamageMultiplier` pozostaje `0.16`, a desktopowy `gateAttackers` od `6:00` do `9:00` pozostaje `5`; `balanceRevision` ma wartość `prd-005-m86-v2`. Testy kontraktowe potwierdzają te wartości i brak zmian w rozmiarach grup, interwałach, openingach, wagach oraz limitach ról. Użytkownik powtarza bez przyspieszenia seedy `3022376404`, `3697492705`, `3447125177` i `29334417`, zachowując możliwie tę samą politykę wyborów; `metadata.json` czterech ukończonych artefaktów desktop potwierdzają jeden nowy fingerprint oraz zgodne schema/profile/`balanceRevision`, a walidacja daje pełne uzgodnienie i zero `unknown`. Raport A/B pokazuje per seed oraz jako medianę i zakres HP Wrót na wejściu do Inquisition, obrażenia Wrót na sekundę tej fazy i czas końca. Kandydat przechodzi ręczną bramkę, gdy mediana HP Wrót na wejściu do Inquisition jest wyższa niż baseline v1 `246,74 HP`, maksimum `assignedToGate` odczytane ze snapshotów `events.jsonl` w przedziale `360–540 s` wynosi `5`, mediana obrażeń Wrót na sekundę spada o `10–25%` względem baseline v1 `3,428 HP/s`, żaden run nie kończy się przed `6:00`, co najmniej `2/4` runów dociera do `9:00` z żywymi Wrotami, a najwyżej `1/4` kończy się śmiercią Lewiatana przed `9:00`.
- **Zakres:** zachowany limit pięciu napastników, jedna wartość `incomingGateDamageMultiplier`, nowa rewizja balansu, minimalne testy profilu oraz ręcznie porównana czteroseedowa seria.
- **Poza zakresem:** tempo i liczebność spawnów, opening Inquisition, wagi lub capy ról, bazowe obrażenia Penitentów i Longbowmanów, HP Wrót, Gate Fortifications, ekonomia Souls, progresja, Corruption, buildy i obrażenia Lewiatana.
- **Walidacja:** celowane testy `BalanceProfile` i `CrusadeRoleLimits`, deterministyczne potwierdzenie niezmienionego harmonogramu spawnów, `./scripts/verify.sh`, ręczne porównanie `summary.json`, `metadata.json` i fazowych snapshotów `events.jsonl` czterech nowych runów z odpowiadającym baseline v1 oraz niezależne review całego diffu.
- **Ryzyka i zależności:** mnożnik działa we wszystkich fazach i na obu profilach urządzeń; może przenieść część porażek z Wrót na Lewiatana albo nadmiernie ułatwić mobile. Cztery desktopowe seedy są eksperymentem kierunkowym, nie dowodem pełnego balansu. Niespełnienie bramki nie uruchamia automatycznie kolejnego tuningu.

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
