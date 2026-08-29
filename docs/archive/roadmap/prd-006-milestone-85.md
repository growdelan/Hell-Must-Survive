# PRD 006 — Milestone 85

Zarchiwizowane zamknięcie ręcznej bramki gotowości danych. Aktualny indeks znajduje się w [`ROADMAP.md`](../../../ROADMAP.md), a kontrakt telemetrii w [`docs/spec/prd-006-local-balance-telemetry.md`](../../spec/prd-006-local-balance-telemetry.md).

## Milestone 85 — porównanie serii i ręczna bramka gotowości

- **Status:** `done` — zamknięty decyzją użytkownika po ręcznej analizie rzeczywistej serii.
- **Cel:** kilka lokalnych runów daje porównywalny materiał wystarczający do zaplanowania osobnego strojenia po `6:00`.
- **Zrealizowany wynik:** zebrano sześć ukończonych i poprawnie zwalidowanych runów desktop dochodzących poza `6:00` oraz jeden krótki artefakt `active`, pominięty w analizie wyniku. Codex odczytał wartości jednostkowe z `summary.json`, sprawdził schema/profile/`balanceRevision` i fingerprinty, podał mediany oraz zakresy i wskazał powtarzalną presję na Wrota bez użycia nagrania ani surowego `events.jsonl`.
- **Decyzja zakresowa:** planowany dedykowany comparator wielu artefaktów nie został zaimplementowany i nie jest wymagany po potwierdzeniu, że ręczna analiza `summary.json` spełnia potrzebę produktową. Repozytoryjne CLI nadal waliduje pojedynczy run; porównanie małej serii wykonuje Codex z jawnym rozdzieleniem niezgodnych kohort.
- **Dowód bramki:** wszystkie sześć ukończonych artefaktów ma `schemaVersion: 1`, profil `desktop`, `balanceRevision: prd-006-v1`, pełne uzgodnienie i zero `unknown`; dwa starsze runy mają fingerprint `bfa9604efc55ebda`, a cztery aktualne `93b5ad3ce6da32c3`, dlatego nie zostały bezkrytycznie scalone. Analiza wykazała `5/6` porażek przez Wrota i pozwoliła zaplanować precyzyjny M86.
- **Ryzyko końcowe:** ręczny workflow jest wystarczający dla obecnej małej serii, lecz mniej wygodny przy większej macierzy. Dedykowany comparator może wrócić wyłącznie jako osobny milestone, gdy koszt ręcznej analizy stanie się realnym problemem.
