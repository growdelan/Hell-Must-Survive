# PRD 006 — Milestone'y 81–84

Zarchiwizowane szczegóły ukończonego fundamentu lokalnej telemetrii balansu. Aktualny indeks znajduje się w [`ROADMAP.md`](../../../ROADMAP.md), a wiążący kontrakt danych w [`docs/spec/prd-006-local-balance-telemetry.md`](../../spec/prd-006-local-balance-telemetry.md).

## Milestone 81 — lokalny artefakt każdego runu

- **Status:** `done`.
- **Cel:** każdy zwykły interaktywny run uruchomiony lokalnie automatycznie tworzy odzyskiwalny, wersjonowany artefakt bez zmiany przebiegu gry.
- **Kryteria akceptacji:** start runu tworzy bezpieczny `runKey`, `metadata.json` i `events.jsonl` w `.playtest/balance-runs/`; metadane zawierają schema, seed, profil, wersję, rewizję źródeł, `balanceRevision`, status i checkpoint; zwycięstwo lub porażka finalizuje status, a pozostały `active` jest rozpoznawany jako `incomplete`; collector nie działa w produkcyjnym buildzie, nie przyjmuje ścieżek klienta, niczego automatycznie nie usuwa i nie blokuje gry po błędzie.
- **Zakres:** `BalanceRunTraceV1`, recorder i sink `Noop`/lokalny, batching, checkpoint, same-origin plugin Vite, katalog artefaktów i wpis `.gitignore`, typowanie narzędzi Node.
- **Poza zakresem:** źródła obrażeń, pełne snapshoty domenowe, summary, porównanie runów i zmiany balansu.
- **Walidacja:** testy lifecycle start/batch/finalizacja/przerwanie/obcięty JSONL, test bezpieczeństwa ścieżki i limitu partii, test fail-open, smoke collectora w katalogu tymczasowym oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zapis z przeglądarki zależy od lokalnego serwera Vite; `pagehide` jest tylko best-effort, dlatego checkpoint nie może zależeć wyłącznie od końca runu.

## Milestone 82 — atrybucja obrażeń i presji

- **Status:** `done`.
- **Cel:** artefakt pozwala jednoznacznie wskazać, kiedy, czym i w jakim kontekście Lewiatan albo Wrota tracą HP.
- **Kryteria akceptacji:** zwykłe ataki, siege impact, pociski, strefy i Gabriel zachowują rolę, attack/ability ID, fazę i provenance grupy od spawnu do trafienia; dodatnie obrażenia zmieniające HP nie mają `unknown`; zapis rozdziela wartość nominalną, skalowaną, zablokowaną, pochłoniętą i odjętą od HP; jednosekundowy snapshot zawiera oba HP, ward, dystans gracza od obrysu Wrót oraz populację według roli/klasy/przypisania/zasięgu/gotowości; bilans obu HP uzgadnia się do `0,01 HP`.
- **Zakres:** provenance `CrusadeSpawnRequest → EnemyEntity → attack/projectile/zone`, typowane zdarzenia damage/sustain, snapshot presji, jawny fallback limitu roli oraz neutralna wobec gameplayu agregacja atrybucji.
- **Poza zakresem:** zmiana kolejności rozstrzygania ataków, wartości mnożników, AI, limitów napastników i automatyczna diagnoza balansu.
- **Walidacja:** minimalne testy regresyjne zwykłego ataku, wielu źródeł w jednym ticku, ochrony Lewiatana, Soul Ward, siege, projectile i zone; test identycznych seedowanych decyzji z sinkiem `Noop` i rejestrującym; `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M81; obecny `EnemyAttack` i runtime pocisków/stref nie niosą pełnego provenance, a instrumentacja nie może zmienić obecnej semantyki obrażeń.

## Milestone 83 — kontekst progresji, Souls i fortyfikacji

- **Status:** `done`.
- **Cel:** trace łączy presję bojową ze stanem buildu, ekonomią Souls, Corruption i możliwościami Wrót.
- **Kryteria akceptacji:** zapis obejmuje pełne oferty i wybory upgrade'ów, Gate Draftów i Corruption, czasy level-upów/Awakens/Ascendant/hybrydy/progów, ledger Souls, provenance spawnów i usunięć oraz damage/healing/ward/control/devour każdej fortyfikacji; snapshot na granicy każdej fazy utrwala pełny stan progresji; końcowe sumy Souls, buildu, Corruption i Gate zgadzają się z `RunResult`.
- **Zakres:** zdarzenia decyzji i progów, snapshot ekonomii i progresji, rozszerzenie istniejących `SoulLedger`, `GateRunSummary` i typowanych granic sceny bez tworzenia drugiej prawdy domenowej.
- **Poza zakresem:** prezentacja wykresów, zmiana ofert, ekonomii, progów, rang i zachowania fortyfikacji.
- **Walidacja:** test jednej kolejkowanej serii decyzji, Gate Draftu przed opening wave, ledgeru z koalescencją, Corruption i Gate Ascension oraz uzgodnienie kompletnego `RunResult`; `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M82; część zdarzeń jest obecnie widoczna tylko w scenie, więc recorder musi obserwować wynik operacji zamiast duplikować reguły.

## Milestone 84 — walidacja i podsumowanie jednego runu

- **Status:** `done`.
- **Cel:** Codex otrzymuje mały, wiarygodny `summary.json` i nie musi czytać całego JSONL, aby znaleźć problemy jednego runu.
- **Kryteria akceptacji:** analyzer wykrywa złą wersję, nieciągłą sekwencję, obcięty rekord, `unknown` i rozbieżności HP/Souls/Gate; podsumowanie zawiera kompletność, wynik, agregaty per faza, źródła obrażeń, pięć największych jednosekundowych strat, okresy presji, populację, dystans gracza, Souls, progresję i wkład fortyfikacji; run nieukończony jest analizowany wyłącznie do checkpointu; komenda npm działa bez uruchomionej gry i zwraca kod błędu dla niewiarygodnego artefaktu.
- **Zakres:** czysty `BalanceRunAnalyzer`, runtime guardy, generowanie i odtwarzanie `summary.json`, narzędzie TypeScript uruchamiane przez `tsx`, osobny typecheck narzędzi.
- **Poza zakresem:** wykresy, natural-language diagnosis, porównanie serii i zmiana wartości balansu.
- **Walidacja:** fixture kompletnego oraz przerwanego runu, celowo uszkodzone schematy i sumy, snapshot podsumowania z kontrolowanymi danymi oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M83; agregacja nie może ukrywać krótkich skoków ani przedstawiać niekompletnego runu jako pełnego.
