# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–105 są ukończone po implementacji, pełnej walidacji, review `APPROVED` i zaakceptowanym ręcznym smoke.
- M106 pozostaje `in_progress`: domyka audyt macierzy, czytelność VFX, miks oraz budżety wydajności i preloadu PRD 007.
- M107–M108 są ukończone i zaakceptowane; szczegóły przeniesiono do [`docs/archive/roadmap/prd-007-milestones-107-108.md`](docs/archive/roadmap/prd-007-milestones-107-108.md).
- M109 jest ukończony po implementacji, walidacji, smoke i rozwiązaniu wszystkich uwag z review: pięć natychmiastowych, odwracalnych i wyłącznie wizualnych stanów uszkodzenia Wrót zachowuje warstwy fortyfikacji, końcowy VFX oraz tło porażki.

## Ostatnia istotna walidacja

- 2026-09-01: M106 — alarm `WROTA SĄ ATAKOWANE` został odsunięty pod pełny blok Corruption. Smoke rzeczywistego ataku z aktywnym bonusem przy `1280×720` i mobile landscape `844×390` potwierdził brak nakładania; brak błędów i ostrzeżeń konsoli. `./scripts/verify.sh` przeszedł — 81 plików, 620 testów, oba typechecki i build produkcyjny.
- 2026-09-01: po korekcie czytelności progu 75% zestawienie pięciu assetów potwierdziło spójną progresję: prawa wieża zaczyna gasnąć i łuk pęka przed zawaleniem tej części przy 50%; `./scripts/verify.sh` przeszedł — 81 plików, 620 testów, oba typechecki i build produkcyjny.
- 2026-09-01: M109 — poprawki po review potwierdziły pięć stanów na desktopie i mobile landscape `844×390` z aktywnym `presentationShowcase=gate-sustain`, Ascended Soul Furnace i Soul Ward. Rzeczywiste HP przeszło bez stanu pośredniego `100% → 22,6%`, a legalne leczenie Soul Furnace odwróciło prezentację `74,3% → 76,6%`; brak błędów i ostrzeżeń konsoli.
- 2026-09-01: M109 — `./scripts/verify.sh` przeszedł: 81 plików, 620 testów, oba typechecki i build produkcyjny. Rzeczywista porażka po dev-only `G` potwierdziła zniszczony wariant podczas VFX i jako tło `ResultScene`.
- Cztery nowe PNG `256×256` mają przezroczyste tło i łącznie 352 159 B; statyczny korpus Wrót pozostał `300×300`, bez zmian mechaniki, balansu i warunków końca.
- 2026-09-01: po zaplanowaniu PRD 008 i kompakcji kontekstu `./scripts/verify.sh` przeszedł — 81 plików, 608 testów, oba typechecki i build produkcyjny; `git diff --check` oraz kontrola linków dokumentacji nie wykazały problemów.
- 2026-09-01: użytkownik zaakceptował odsłuch i działanie M108 po końcowym review `APPROVED`; `./scripts/verify.sh` przeszedł — 81 plików, 608 testów, oba typechecki i build produkcyjny.
- Smoke M108 przy `1280 × 720` i `640 × 360` potwierdził niezależne suwaki, trwałość po odświeżeniu i brak błędów konsoli; próbki osiągają około `-18 LUFS` bez przekroczenia `-2 dBTP`.
- Ostatnie poprawki warstw aur, ograniczonego miksu i czytelności `Infernal Pulse` mają końcowe review `APPROVED`; ciężkie E2E pominięto zgodnie z decyzją użytkownika.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- Dla M106 pozostaje ręczny smoke nakładania stref Kapłana/Egzorcysty i ograniczonego miksu w normalnym runie oraz końcowy audyt budżetów VFX, preloadu i polifonii na mobile.

## Następny krok

Wrócić do ręcznego smoke i audytu M106.

## Handoff

- Aktywny plan: [`ROADMAP.md`](ROADMAP.md).
- Wymagania M109: [`prd/008-wizualne-uszkodzenia-wrot.md`](prd/008-wizualne-uszkodzenia-wrot.md).
- Kontrakt M109: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).
- Wymagania i macierz M106: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
