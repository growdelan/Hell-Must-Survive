# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost bez strojenia wartości balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 oraz ukończoną rewizję startu M80. Następny przyrost realizuje PRD 006 jako Milestone'y 81–85 i przygotowuje dane do osobnego strojenia po `6:00`.

Źródło aktywnego planu: [`prd/006-lokalna-telemetria-balansu.md`](prd/006-lokalna-telemetria-balansu.md). Kontrakt zakresu: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).

### Milestone 81 — lokalny artefakt każdego runu

- **Status:** `done`.
- **Cel:** każdy zwykły interaktywny run uruchomiony lokalnie automatycznie tworzy odzyskiwalny, wersjonowany artefakt bez zmiany przebiegu gry.
- **Kryteria akceptacji:** start runu tworzy bezpieczny `runKey`, `metadata.json` i `events.jsonl` w `.playtest/balance-runs/`; metadane zawierają schema, seed, profil, wersję, rewizję źródeł, `balanceRevision`, status i checkpoint; zwycięstwo lub porażka finalizuje status, a pozostały `active` jest rozpoznawany jako `incomplete`; collector nie działa w produkcyjnym buildzie, nie przyjmuje ścieżek klienta, niczego automatycznie nie usuwa i nie blokuje gry po błędzie.
- **Zakres:** `BalanceRunTraceV1`, recorder i sink `Noop`/lokalny, batching, checkpoint, same-origin plugin Vite, katalog artefaktów i wpis `.gitignore`, typowanie narzędzi Node.
- **Poza zakresem:** źródła obrażeń, pełne snapshoty domenowe, summary, porównanie runów i zmiany balansu.
- **Walidacja:** testy lifecycle start/batch/finalizacja/przerwanie/obcięty JSONL, test bezpieczeństwa ścieżki i limitu partii, test fail-open, smoke collectora w katalogu tymczasowym oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zapis z przeglądarki zależy od lokalnego serwera Vite; `pagehide` jest tylko best-effort, dlatego checkpoint nie może zależeć wyłącznie od końca runu.

### Milestone 82 — atrybucja obrażeń i presji

- **Status:** `done`.
- **Cel:** artefakt pozwala jednoznacznie wskazać, kiedy, czym i w jakim kontekście Lewiatan albo Wrota tracą HP.
- **Kryteria akceptacji:** zwykłe ataki, siege impact, pociski, strefy i Gabriel zachowują rolę, attack/ability ID, fazę i provenance grupy od spawnu do trafienia; dodatnie obrażenia zmieniające HP nie mają `unknown`; zapis rozdziela wartość nominalną, skalowaną, zablokowaną, pochłoniętą i odjętą od HP; jednosekundowy snapshot zawiera oba HP, ward, dystans gracza od obrysu Wrót oraz populację według roli/klasy/przypisania/zasięgu/gotowości; bilans obu HP uzgadnia się do `0,01 HP`.
- **Zakres:** provenance `CrusadeSpawnRequest → EnemyEntity → attack/projectile/zone`, typowane zdarzenia damage/sustain, snapshot presji, jawny fallback limitu roli oraz neutralna wobec gameplayu agregacja atrybucji.
- **Poza zakresem:** zmiana kolejności rozstrzygania ataków, wartości mnożników, AI, limitów napastników i automatyczna diagnoza balansu.
- **Walidacja:** minimalne testy regresyjne zwykłego ataku, wielu źródeł w jednym ticku, ochrony Lewiatana, Soul Ward, siege, projectile i zone; test identycznych seedowanych decyzji z sinkiem `Noop` i rejestrującym; `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M81; obecny `EnemyAttack` i runtime pocisków/stref nie niosą pełnego provenance, a instrumentacja nie może zmienić obecnej semantyki obrażeń.

### Milestone 83 — kontekst progresji, Souls i fortyfikacji

- **Status:** `done`.
- **Cel:** trace łączy presję bojową ze stanem buildu, ekonomią Souls, Corruption i możliwościami Wrót.
- **Kryteria akceptacji:** zapis obejmuje pełne oferty i wybory upgrade'ów, Gate Draftów i Corruption, czasy level-upów/Awakens/Ascendant/hybrydy/progów, ledger Souls, provenance spawnów i usunięć oraz damage/healing/ward/control/devour każdej fortyfikacji; snapshot na granicy każdej fazy utrwala pełny stan progresji; końcowe sumy Souls, buildu, Corruption i Gate zgadzają się z `RunResult`.
- **Zakres:** zdarzenia decyzji i progów, snapshot ekonomii i progresji, rozszerzenie istniejących `SoulLedger`, `GateRunSummary` i typowanych granic sceny bez tworzenia drugiej prawdy domenowej.
- **Poza zakresem:** prezentacja wykresów, zmiana ofert, ekonomii, progów, rang i zachowania fortyfikacji.
- **Walidacja:** test jednej kolejkowanej serii decyzji, Gate Draftu przed opening wave, ledgeru z koalescencją, Corruption i Gate Ascension oraz uzgodnienie kompletnego `RunResult`; `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M82; część zdarzeń jest obecnie widoczna tylko w scenie, więc recorder musi obserwować wynik operacji zamiast duplikować reguły.

### Milestone 84 — walidacja i podsumowanie jednego runu

- **Status:** `done`.
- **Cel:** Codex otrzymuje mały, wiarygodny `summary.json` i nie musi czytać całego JSONL, aby znaleźć problemy jednego runu.
- **Kryteria akceptacji:** analyzer wykrywa złą wersję, nieciągłą sekwencję, obcięty rekord, `unknown` i rozbieżności HP/Souls/Gate; podsumowanie zawiera kompletność, wynik, agregaty per faza, źródła obrażeń, pięć największych jednosekundowych strat, okresy presji, populację, dystans gracza, Souls, progresję i wkład fortyfikacji; run nieukończony jest analizowany wyłącznie do checkpointu; komenda npm działa bez uruchomionej gry i zwraca kod błędu dla niewiarygodnego artefaktu.
- **Zakres:** czysty `BalanceRunAnalyzer`, runtime guardy, generowanie i odtwarzanie `summary.json`, narzędzie TypeScript uruchamiane przez `tsx`, osobny typecheck narzędzi.
- **Poza zakresem:** wykresy, natural-language diagnosis, porównanie serii i zmiana wartości balansu.
- **Walidacja:** fixture kompletnego oraz przerwanego runu, celowo uszkodzone schematy i sumy, snapshot podsumowania z kontrolowanymi danymi oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M83; agregacja nie może ukrywać krótkich skoków ani przedstawiać niekompletnego runu jako pełnego.

### Milestone 85 — porównanie serii i ręczna bramka gotowości

- **Status:** `planned`.
- **Cel:** kilka lokalnych runów daje porównywalny materiał wystarczający do zaplanowania osobnego strojenia po `6:00`.
- **Kryteria akceptacji:** narzędzie porównuje co najmniej dwa zgodne runy i zwraca wartości indywidualne, `sampleSize`, medianę oraz zakres wyniku/czasu, HP na granicach faz, obrażeń, presji, dystansu gracza, Souls, progresji i Gate; domyślnie odrzuca mieszane schema/profile/`balanceRevision`; użytkownik rozgrywa trzy zwykłe runy desktop dochodzące co najmniej do `6:00`, wszystkie artefakty przechodzą walidację bez `unknown`, a Codex potrafi z ich summary wskazać dominujące źródła strat bez nagrania.
- **Zakres:** porównanie wielu artefaktów, jawna obsługa małej próby, instrukcja wskazania katalogu Codexowi, pomiar rozmiaru plików i ręczna bramka trzech runów.
- **Poza zakresem:** automatyczna retencja, notatki użytkownika, zmiana balansu i wymaganie określonego współczynnika zwycięstw.
- **Walidacja:** test zgodnej i mieszanej serii, trzy realne runy użytkownika, `./scripts/verify.sh` oraz niezależne review całego zakresu PRD 006.
- **Ryzyka i zależności:** zależy od M84 i czasu użytkownika na playtest; trzy runy wystarczają do wskazania hipotez, ale nie dowodzą balansu wszystkich seedów i buildów.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — Gate Draft, dziewięć fortyfikacji, Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentacja, gotowość techniczna i zaakceptowana bramka balansu.
- Milestone 61–79 (`done`) — klasy celów i Devour, balans ścieżek, Souls, Corruption, Gate Draft, końcowe fale, Gabriel i ataki przeciwników.
- Milestone 80 (`done`) — rozdzielenie wczesnych grup i zaakceptowana ręczna bramka czterech runów desktop.
- Milestone 81–84 (`done`) — lokalny lifecycle artefaktów, pełna atrybucja presji, kontekst progresji i analiza pojedynczego runu.
