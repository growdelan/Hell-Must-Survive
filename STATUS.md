# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.6.1` oraz Milestone'y 0–105 są ukończone po implementacji, pełnej walidacji, review `APPROVED` i zaakceptowanym ręcznym smoke.
- M106 pozostaje `in_progress`: domyka audyt macierzy, czytelność VFX, miks oraz budżety wydajności i preloadu PRD 007.
- M107–M108 są ukończone i zaakceptowane; szczegóły przeniesiono do [`docs/archive/roadmap/prd-007-milestones-107-108.md`](docs/archive/roadmap/prd-007-milestones-107-108.md).
- PRD 008 jest zaplanowany jako M109: pięć natychmiastowych, odwracalnych i wyłącznie wizualnych stanów uszkodzenia Wrót z zachowaniem warstw fortyfikacji.

## Ostatnia istotna walidacja

- 2026-09-01: po zaplanowaniu PRD 008 i kompakcji kontekstu `./scripts/verify.sh` przeszedł — 81 plików, 608 testów, oba typechecki i build produkcyjny; `git diff --check` oraz kontrola linków dokumentacji nie wykazały problemów.
- 2026-09-01: użytkownik zaakceptował odsłuch i działanie M108 po końcowym review `APPROVED`; `./scripts/verify.sh` przeszedł — 81 plików, 608 testów, oba typechecki i build produkcyjny.
- Smoke M108 przy `1280 × 720` i `640 × 360` potwierdził niezależne suwaki, trwałość po odświeżeniu i brak błędów konsoli; próbki osiągają około `-18 LUFS` bez przekroczenia `-2 dBTP`.
- Ostatnie poprawki warstw aur, ograniczonego miksu i czytelności `Infernal Pulse` mają końcowe review `APPROVED`; ciężkie E2E pominięto zgodnie z decyzją użytkownika.

## Aktywne ryzyka i blokery

- Brak aktywnego blokera.
- Dla M106 pozostaje ręczny smoke nakładania stref Kapłana/Egzorcysty i ograniczonego miksu w normalnym runie oraz końcowy audyt budżetów VFX, preloadu i polifonii na mobile.
- M109 dotyka wspólnych obszarów prezentacji Wrót i nie powinien być implementowany równolegle z poprawkami M106 w tych samych plikach.
- Warianty uszkodzeń M109 muszą pozostać czytelne przy `300×300`, nie zasłaniać fortyfikacji i nie zwiększyć preloadu ponad akceptowalny budżet mobile.

## Następny krok

Domknąć ręczne smoke i audyt M106, a następnie zaimplementować M109 na podstawie PRD 008 oraz jego kontraktu technicznego. Jeśli użytkownik jawnie zmieni priorytet, M109 można wykonać jako osobny przyrost przed powrotem do M106, bez łączenia zakresów.

## Handoff

- Aktywny plan: [`ROADMAP.md`](ROADMAP.md).
- Wymagania M109: [`prd/008-wizualne-uszkodzenia-wrot.md`](prd/008-wizualne-uszkodzenia-wrot.md).
- Kontrakt M109: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).
- Wymagania i macierz M106: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
