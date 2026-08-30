# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost, a M86 wykorzystuje jej wyniki do kontrolowanej korekty balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 oraz ukończoną rewizję startu M80. M81–M84 dostarczyły lokalne artefakty i analizę jednego runu, a M85 zamknął ręczną bramkę gotowości danych. M86 v3 kierunkowo ograniczył presję na Wrota, lecz pięć nowych runów nie dało zwycięstwa i ujawniło obowiązkowość wczesnego `Soul Furnace`; v4 wdraża losową alternatywę defensywną bez zmiany liczb, przeszło review i oczekuje na ręczną bramkę.

Źródło aktywnego planu: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md) wraz z pierwszą serią lokalnej telemetrii. Kontrakt M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

Szczegóły ukończonych M81–M84 przeniesiono do [`docs/archive/roadmap/prd-006-milestones-81-84.md`](docs/archive/roadmap/prd-006-milestones-81-84.md).

### Milestone 86 — kontrolowana korekta presji na Wrota

- **Status:** `in_progress` — v4 zostało zaimplementowane, przeszło walidację techniczną i review po poprawce dokumentacyjnej; do zamknięcia pozostaje ręczna bramka sześciu runów obejmująca wybór i odrzucenie odpowiedzi defensywnej.
- **Cel:** zachować losowość `Soul Furnace`, lecz zapewnić w pierwszym Gate Drafcie czytelną odpowiedź na presję bez zamieniania jej w obowiązkowy podatek za przeżycie. V4 ma porównać sustain przez `Soul Furnace`, przerywanie ataku przez `Infernal Pulse` oraz świadome odrzucenie oferowanej odpowiedzi na rzecz innej strategii, bez dalszego nerfienia obrażeń.
- **Kryteria akceptacji:** pierwszy Gate Draft zawiera jedną kartę `damage`, dokładnie jedną seedowaną kartę z zestawu `Soul Furnace`/`Infernal Pulse` oraz jeden różny wildcard, który nie może dodać drugiej karty z tego zestawu; oba warianty występują dla deterministycznych seedów, `Soul Furnace` nie jest gwarantowane, `Chains of Damnation` pozostaje legalnym wildcardem, a kolejne drafty zachowują owned/new/wildcard. V3 pozostawia `longbowman.gateDamage: 10`, `incomingGateDamageMultiplier: 0.18` i desktopowy `gateAttackers: 5` w `[360, 540 s)`; v4 używa `balanceRevision: prd-005-m86-v4`. Sześć ukończonych runów desktop obejmuje po dwa runy z wybranym `Soul Furnace` i `Infernal Pulse` oraz dwa runy kontrolne odrzucające oferowaną odpowiedź — jeden na rzecz karty `damage`, drugi wildcardu, po jednym dla każdego wariantu odpowiedzi. Seedy nie muszą być wskazane, unikalne ani powtarzane. Wszystkie artefakty mają jeden fingerprint, zgodne schema/profile/revision, pełne uzgodnienie i zero `unknown`; żaden run nie kończy się przed `6:00`, w każdej wybranej gałęzi co najmniej `1/2` dociera do `9:00` z żywymi Wrotami, a co najmniej `1/2` runów kontrolnych również osiąga ten próg. Raport porównuje HP Wrót przy `6:00` i `9:00`, DPS Inquisition, czas i przyczynę końca, maksimum napastników, wkład wybranej fortyfikacji, populację, Souls i build Lewiatana osobno dla Pulse, Furnace i odrzuconej odpowiedzi.
- **Zakres:** typowany marker odpowiedzi defensywnej pierwszego draftu, deterministyczny wybór dokładnie jednej z dwóch kart, wykluczenie drugiej z wildcardu tego draftu, nowa rewizja balansu, minimalne testy kontraktowe oraz sześciorunowa bramka obejmująca dwie gałęzie odpowiedzi i kontrolę ich odrzucenia.
- **Poza zakresem:** gwarantowanie albo zmiana parametrów `Soul Furnace`, tuning `Infernal Pulse`, zmiana kategorii lub zachowania `Chains of Damnation`, bazowa naprawa Wrót, parametry innych fortyfikacji, HP, spawny, role, obrażenia przeciwników, ekonomia Souls, Hellspawn, sustain Lewiatana, Corruption, późniejsze drafty i profil mobile.
- **Walidacja:** celowane testy `GateDraft`, definicji Gate i rewizji telemetrii potwierdzające deterministyczność, brak duplikatów, dokładnie jedną odpowiedź defensywną, zachowanie RNG późniejszych ofert i niezmienność wartości; `./scripts/verify.sh`; sześć ręcznych runów i porównanie `metadata.json`, `summary.json` oraz snapshotów i zdarzeń `events.jsonl`; niezależne review całego diffu.
- **Ryzyka i zależności:** obecny `Infernal Pulse` może nadal nie być konkurencyjny, a zwiększenie widoczności karty nie zastępuje jej skuteczności. Mała próbka miesza wpływ seeda, buildu i wykonania; kontrolowane wybory służą wykryciu obowiązkowego podatku defensywnego, nie estymacji naturalnego pick rate. Niespełnienie gałęzi Pulse albo obu runów odrzucających odpowiedź nie uruchamia automatycznie buffa, naprawy bazowej ani kolejnego nerfa obrażeń — zatrzymuje promocję v4 i wymaga osobnej decyzji na podstawie raportu.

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
