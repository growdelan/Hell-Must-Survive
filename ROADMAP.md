# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost, a M86 wykorzystuje jej wyniki do kontrolowanej korekty balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 oraz ukończoną rewizję startu M80. M81–M84 dostarczyły lokalne artefakty i analizę jednego runu, a M85 zamknął ręczną bramkę gotowości danych. M86 utrzymuje limit pięciu napastników Wrót; po częściowej poprawie v2 kandydat v3 ogranicza dominującą presję Longbowmanów na Wrota.

Źródło aktywnego planu: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md) wraz z pierwszą serią lokalnej telemetrii. Kontrakt M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

Szczegóły ukończonych M81–M84 przeniesiono do [`docs/archive/roadmap/prd-006-milestones-81-84.md`](docs/archive/roadmap/prd-006-milestones-81-84.md).

### Milestone 86 — kontrolowana korekta presji na Wrota

- **Status:** `in_progress` — v2 poprawił stan Wrót przy `6:00` i dał pierwsze zwycięstwo, lecz nie obniżył mediany DPS Inquisition ani udziału runów docierających do `9:00`; v3 przeszedł implementację, pełną walidację techniczną i niezależne review, a do ręcznej bramki pozostają cztery nowe runy.
- **Cel:** utrzymać `gateAttackers: 5` i mnożnik Wrót `0.18`, a następnie ograniczyć dominującą presję Longbowmanów bez osłabiania ich ataku na Lewiatana ani zmiany spawnów, progresji lub fortyfikacji.
- **Kryteria akceptacji:** `longbowman.gateDamage` wynosi `10` zamiast `13`, jego `leviathanDamage` pozostaje `13`, obrażenia Penitenta przeciw Wrotom pozostają `13`, `incomingGateDamageMultiplier` pozostaje `0.18`, a desktopowy `gateAttackers` od `6:00` do `9:00` pozostaje `5`; `balanceRevision` ma wartość `prd-005-m86-v3`. Testy kontraktowe potwierdzają te wartości i brak zmian w rozmiarach grup, interwałach, openingach, wagach oraz limitach ról. Cztery nowe ukończone runy desktop nie wymagają wskazanych ani powtarzanych seedów; ich `metadata.json` muszą potwierdzać jeden fingerprint oraz zgodne schema/profile/`balanceRevision`, a walidacja ma dać pełne uzgodnienie i zero `unknown`. Kandydat przechodzi ręczną bramkę, gdy mediana HP Wrót na wejściu do Inquisition jest wyższa niż v2 `307,74 HP`, maksimum `assignedToGate` w przedziale `360–540 s` wynosi `5`, mediana obrażeń Wrót na sekundę spada o `10–25%` względem v2 `3,439 HP/s`, żaden run nie kończy się przed `6:00`, co najmniej `2/4` dociera do `9:00` z żywymi Wrotami, a najwyżej `1/4` kończy się śmiercią Lewiatana przed `9:00`.
- **Zakres:** zachowany limit pięciu napastników i mnożnik `0.18`, jedna wartość obrażeń Longbowmana przeciw Wrotom, nowa rewizja balansu, minimalny test kontraktowy oraz ręcznie porównana czterorunowa seria.
- **Poza zakresem:** tempo i liczebność spawnów, opening Inquisition, wagi lub capy ról, obrażenia Penitentów, obrażenia Longbowmanów przeciw Lewiatanowi, HP Wrót, Gate Fortifications, ekonomia Souls, progresja, Corruption i buildy.
- **Walidacja:** celowane testy `Combat`, `BalanceProfile`, `CrusadeRoleLimits` i `CrusadeDirector`, `./scripts/verify.sh`, ręczne porównanie `summary.json`, `metadata.json` i fazowych snapshotów `events.jsonl` czterech nowych runów z kohortą v2 oraz niezależne review całego diffu.
- **Ryzyka i zależności:** cztery runy v2 mają jeden seed i różne wybory, więc potwierdzają wrażliwość na build, a nie odporność na rozrzut seedów. Korekta Longbowmana działa też po `9:00` i na mobile; statyczna projekcja nie zastępuje realnych runów. Niespełnienie bramki nie uruchamia automatycznie kolejnego tuningu.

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
