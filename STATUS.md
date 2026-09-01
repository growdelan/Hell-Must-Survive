# Aktualny stan projektu

## Aktualny zakres

- Wydanie `v0.7.0` oraz Milestone'y 0–109 są ukończone.
- PRD 007 dostarcza pełną oprawę animacji, VFX i limitowanego miksu dla postaci, akcji, Corruption, Wrót, HUD-u i areny; M107–M108 dodają zapętloną muzykę, nagrane SFX i niezależne ustawienia audio.
- PRD 008 dodaje pięć natychmiastowych, odwracalnych i wyłącznie wizualnych stanów uszkodzenia Wrót bez zmiany mechaniki.
- Brak aktywnego milestone'u.

## Ostatnia istotna walidacja

- 2026-09-01: kandydat `v0.7.0` — niezależne review pełnego diffu `main...codex/animation-assets` zakończone bez problemów blokujących; `npm audit --omit=dev` nie wykazał podatności.
- 2026-09-01: M106 — końcowy scenariusz z Gabrielem, ponad 90% Corruption i czterema aktywnymi fortyfikacjami osiągnął średnio 60 FPS na desktopie przy celu 60 FPS oraz 60 FPS w profilu mobile przy celu 30 FPS; oba raporty zachowały reprezentatywny stan i `meetsHypothesis: true`.
- 2026-09-01: kandydat `v0.7.0` — `./scripts/verify.sh` przeszedł: 81 plików, 620 testów, oba typechecki i build produkcyjny; `git diff --check` bez uwag.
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
- Użytkownik zaakceptował wydanie bez ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu ograniczonego miksu; poszczególne rodziny mają wcześniejsze smoke i review, ale ta końcowa skumulowana bramka nie została powtórzona.
- Build produkcyjny zachowuje ostrzeżenie Vite o głównym chunku około 1,56 MB; animowane rastry i VFX zajmują około 20 MB, a audio około 5,7 MB.

## Następny krok

Ustalić zakres kolejnego PRD lub milestone'u.

## Handoff

- Aktywny plan: [`ROADMAP.md`](ROADMAP.md).
- Kontrakt PRD 007: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).
- Kontrakt PRD 008: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).
- Architektura bazowa: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).
