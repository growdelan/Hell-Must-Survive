# PRD 004 — ukończone Milestone'y 44–56

Źródło: [`../../../prd/prd-004-gate-fortifications.md`](../../../prd/prd-004-gate-fortifications.md). Kontrakty: [`../../spec/prd-004-gate-fortifications.md`](../../spec/prd-004-gate-fortifications.md).

## Milestone'y 44–47 — model, draft, fazy i UI

- **M44 — model progresji:** typowany katalog dziewięciu fortyfikacji, rangi I–III, resetowalny `GateFortificationState`, snapshot i blokada Rank IV/piątego draftu. Walidacja: `./scripts/verify.sh` — 47 plików testowych, 378 testów.
- **M45 — deterministyczny Gate Draft:** niezależny stream `gate`, trzy legalne karty, gwarancje new/owned/wildcard, replay czterech ofert i izolacja RNG. Walidacja: 1000 ofert bez naruszeń; 48 plików testowych, 384 testy.
- **M46 — draft przed opening wave:** granice 3/6/9/12 min, pauza aktywnego czasu, kolejka Gate Draft → Corruption → transformacje → level-up → powiadomienia oraz dokładnie jedna opening wave po opróżnieniu kolejki. Walidacja: 49 plików testowych, 399 testów; ciężkie i manualne E2E pominięto decyzją użytkownika.
- **M47 — pełnoekranowy UI:** rasterowy modal `100dvh`, pełne porównania liczb, pointer/klawiatura/gamepad, cele ≥48 px, rune flash i animacja 550 ms. Smoke desktop, `844 × 390` landscape i `360 × 640` portrait potwierdził brak scrollowania; walidacja: 50 plików testowych, 406 testów.

## Milestone'y 48–51 — fundament walki i pierwsze fortyfikacje

- **M48 — Hellfire Moat i pipeline Gate damage:** wspólne źródło `GateUpgrade`, `gate_moat`, faktycznie zadane obrażenia, tickowany runtime od obrysu Wrót, burn bez stackowania, legalny damage Gabriela oraz standardowa śmierć/Souls/Corruption. Walidacja: smoke rastra fosy; 52 pliki testowe, 416 testów.
- **M49 — Infernal Artillery:** priorytet gate attacker → elita → najbliższy cel, cooldown/zasięg, pool pocisków, direct/splash dedupe i drugi pocisk Ascended za 70%. Review skorygowało klasyfikację Templara; smoke pocisku i impactu; 53 pliki testowe, 429 testów.
- **M50 — Chains of Damnation:** deterministyczny multi-target pull, osłabiona kontrola elit, bezpieczne granice świata/Wrót, odświeżany slow Ascended i odporność Gabriela na kontrolę. Smoke potwierdził trzy cele; 54 pliki testowe, 439 testów.
- **M51 — Soul Furnace i Soul Ward:** deduplikowane zgony, rangowy heal z throttlem bez zmiany Souls, overheal do bariery 8%/15%, absorpcja przed HP, decay w aktywnym czasie i VFX. Walidacja obejmowała masowe zgony, cap, pauzę i reset; 55 plików testowych, 448 testów.

## Milestone'y 52–56 — komplet dziewięciu runtime'ów

- **M52 — Flames of Retaliation:** dokładnie jedna reakcja na zatwierdzone bezpośrednie trafienie także przy pełnej absorpcji Ward, cooldown 750 ms per attacker, direct/splash dedupe, ranged/Gabriel i burn Ascended bez stackowania. Smoke: 30 direct i 18 splash; 56 plików testowych, 458 testów.
- **M53 — Infernal Pulse:** rangowy radialny damage/knockback, deterministyczny środek, bezpieczne granice, osłabienie elit, odporność Gabriela oraz rider Ascended ×0,80/+20/+15. Smoke: dwa trafienia po 65 i dwa odepchnięcia; 57 plików testowych, 468 testów.
- **M54 — Demonic Battlements:** jeden/dwa niezniszczalne Hellwatchery, niezależne cooldowny, target split/fallback, geometryczny pierce 60% i pojedynczy splash Ascended. Smoke potwierdził dwa strażniki i oba rodzaje damage; 58 plików testowych, 481 testów.
- **M55 — Maw Beneath the Gate:** promień od obrysu, zamrożony telegraph 650 ms, egzekucja maks. 1/1/2 regularnych, bezpieczny damage elit/Gabriela i smoła Ascended 2,5 s bez statusu bossa. Smoke potwierdził dwa devoury i oba rastry; 59 plików testowych, 500 testów.
- **M56 — Brand of Ruin:** jawna macierz legalnych źródeł, promień 150/190/230 od obrysu, mnożnik 1,08/1,12/1,16 przed zatwierdzeniem damage, Gabriel oraz eksplozja Ascended 24/60 z globalnym capem 300 ms i blokadą rekursji. Niezależne review zaakceptowało poprawki; smoke potwierdził mark, wzmocniony kill i eksplozję; 60 plików testowych, 506 testów.

Każdy milestone przeszedł właściwe testy i `./scripts/verify.sh`. Lekkie smoke nie zgłosiły błędów ani ostrzeżeń konsoli; ciężkie i długie E2E pomijano zgodnie z decyzją użytkownika.
