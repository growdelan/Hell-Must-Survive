# PRD 005 — Milestone 80

Zarchiwizowane szczegóły zakończonej korekty wczesnego naporu. Aktualny indeks znajduje się w [`ROADMAP.md`](../../../ROADMAP.md), a wiążący kontrakt balansu w [`docs/spec/prd-005-game-balance.md`](../../spec/prd-005-game-balance.md).

## Milestone 80 — rzeczywiste ograniczenie wczesnego naporu

- Status: `done` — walidacja techniczna oraz ręczna bramka użytkownika zakończone.
- Cel: dać graczowi przestrzeń na rozwinięcie buildu i pierwszej fortyfikacji przez rzeczywiste rozdzielenie wczesnych grup, zachowując potrzebę ruchu, aktywną obronę Wrót i pełne tempo od Inquisition przy `6:00`.
- Kryteria akceptacji: First Crusade używa openingu `4/3`, grup `2–3/1–2` i interwałów `3,5–4,2/3,7–4,4 s` na desktop/mobile; Consecrated Host używa openingu `5/4`, grup `2–3` i interwałów `2,8–3,4/3,2–3,8 s`. Rampa `gateAttackers` pozostaje `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`, a od Inquisition wracają niezmienione profile.
- Zakres: istniejące dane `CrusadePhaseDefinition` dwóch pierwszych faz, dotychczasowa rampa napastników Wrót jako bezpiecznik, testy dokładnych profili, openingów, granic rampy i wzrostu tempa oraz kontrakt dokumentacyjny M80.
- Poza zakresem: nowe API lub typy, prędkość i wagi ról, wybór celu i ruch przeciwników, HP i obrażenia przeciwników, Lewiatana lub Wrót, Souls, upgrade'y, profile od `6:00` i automatyczna kolejna korekta.
- Walidacja techniczna: celowany `CrusadeDirector.test.ts`, test granic `CrusadeRoleLimits.test.ts`, `./scripts/verify.sh` oraz niezależne review potwierdziły dokładne wartości dwóch pierwszych faz i brak zmian od `6:00`.
- Kryterium manualne: minimum dwa z trzech runów desktop docierają do `6:00`, pierwszy upgrade pojawia się w `0:25–0:45`, około `3:00` build ma 2–4 inwestycje, grupy są wizualnie rozdzielone i ekran okresowo można oczyścić, a Wrota nadal tracą HP i wymagają aktywnej obrony.
- Wynik bramki: 4/4 runy dotarły do `6:00`; wszystkie pozostałe kryteria manualne zostały potwierdzone. Po `6:00` trudność wyraźnie rośnie zgodnie z powrotem pełnych profili.
- Ryzyko końcowe: dalsze strojenie trudności po `6:00` wymaga osobnego zakresu i danych z playtestów; nie należy rozszerzać M80 automatycznie.
