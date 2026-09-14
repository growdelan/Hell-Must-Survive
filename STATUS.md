# Aktualny stan projektu

## Bieżący zakres

- PRD 016 — czytelne cooldowny Wrót: M210–M212 ukończone lokalnie.
- Kontrakt: [cooldowny Wrót](docs/spec/gate-cooldowns.md). Plan: [ROADMAP](ROADMAP.md#aktywny-plan).
- Kolejność snapshoty → radialny HUD → integracja. Wszystkie etapy bez bramek użytkownika.
- NEXT-B/LATER pozostają odroczone. Publikacja i ciężkie E2E poza zakresem.

## Checkpoint run-roadmap

- run_id: `gate-cooldowns-2026-09-14`; workflow: `run-roadmap`; phase: `complete`.
- review_base: `e9b728ba2397b802aaaf84c858a2f0ba43d7426d`; expected_head: `e9b728ba2397b802aaaf84c858a2f0ba43d7426d`.
- scope: M210–M212; publication: `prepared`; review_required: `true`; review_rounds: `2`; review_fingerprint: `63671a1c7b0677ab65f4c36b58b6a9369db03468bb5c6b57e6d804affe207793` (zakres własności bez operacyjnego STATUS). `docs-sync`: po PASS dla `bb70f81f7329f7e80c1695ff410d552951b2afcb56195d1b0fea26080f430ce8` usunięto wyłącznie dwie puste linie EOF w archiwum NEXT-A; kontrola diffu potwierdziła brak zmiany treści.
- Początkowy worktree i indeks czyste. Własność: ROADMAP.md, STATUS.md, spec.md, prd/016-czytelne-cooldowny-wrot.md, docs/spec/gate-cooldowns.md, docs/archive/roadmap/prd-015-next-a-m207-209.md; cztery runtime’y i ich testy w src/combat (InfernalArtillery, ChainsOfDamnation, InfernalPulse, MawBeneathGate); src/run/GateCooldowns.ts, src/run/RunSession.ts, src/run/GateCooldowns.test.ts, src/presentation/GateCooldownHud.ts, src/scenes/HudScene.ts, src/scenes/RunScene.ts, src/playtest/SynergyPresets.ts.
- Review P2 (fokus klawiatury): poprawione; Tab przechodzi między widocznymi ikonami bez pauzy. Na zlecenie użytkownika Build przeniesiony na Q, Synergie na E. Dodatkowy zakres: README.md, docs/spec/run-collection.md, src/presentation/RunCollectionPanel.ts, src/i18n/English.ts. Runda 2: PASS / No findings; brak blokerów. Synchronizacja checkpointu `status-only`, bez zmiany ocenionej treści. Commit i push autoryzowane przez użytkownika.
- Walidacja poprawki: verify PASS (885 testów); smoke przeglądarkowy potwierdził fokus kolejnych ikon przez Tab bez otwarcia buildu. Nie sprawdzono fizycznej klawiatury ani pełnego playtestu.

## Ostatnia walidacja

- Końcowe verify PRD 016 2026-09-14 PASS: 885 testów / 128 plików, oba typechecki, build, harness i diff-check.
- Smoke PASS: WebGL/Canvas, EN/PL, 1280×720 i 844×390; cztery ikony w jednym/dwóch rzędach, nazwa po kliknięciu/fokusie, brak celu, pauza i obowiązkowy modal, ponowne uruchomienia strony/runu. Konsola WebGL bez błędów; Canvas wizualnie poprawny. Reduced motion korzysta z tej samej statycznej obwódki (bez animacji); nie zmieniano systemowej preferencji. Replay i reset mechaniki chronią testy; nie wykonywano pełnego replaya w przeglądarce ani fizycznego dotyku.
- Pełny playtest, fizyczne iOS/Android/gamepad, ciężkie E2E i p50/p95 pozostają NIEZBADANE.
- STATUS, ROADMAP i spec mieszczą się w progach.

## Opublikowana baza

- NEXT-A M207–M209: commit `f006be2`, techniczne done; [plan i walidacja](docs/archive/roadmap/prd-015-next-a-m207-209.md). PRD 016 zapisano osobno w `e9b728b`.
- M186–M206 / produkcyjne V1 Żywego Piekła: `45a4eb5`; V1 domyślnie włączone, rollback `VITE_HELL_ROOTS_ENABLED=0`.
- Wersja produktu `v0.21.1`; duży chunk Vite pozostaje znanym ograniczeniem.
