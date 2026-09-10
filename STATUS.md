# Aktualny stan projektu

- Stan na 2026-09-10: przygotowanie wydania v0.15.0 z gałęzi `codex/doktryny-krucjaty`. Doktryny zapisano w `718f0cf`, emblematy w `ea57a03`, kompas i kolekcję w `1e1cf52`, kompakcję w `8632f49`. Użytkownik zlecił PR, scalenie, usunięcie gałęzi oraz tag i release; wykonanie publikacji potwierdza Git/GitHub.
- Ostatnia walidacja wydania 2026-09-10: `./scripts/verify.sh` PASS — 792 testy / 111 plików, oba typechecki, build i harness. Smoke wydania: wybór Oblężenia w profilu RAM, start, HUD, panel Build i numer v0.15.0 PASS; odczyt konsoli bez błędów. Wcześniejszy smoke 1280×720 oraz emulowane 844×390 potwierdził kompas pod zegarem, odstęp od HUD i sygnał ataku; Build/Synergie nie kolidują z panelem. Brak pełnych E2E, fizycznego mobile, rzeczywistych tłumaczeń i pomiarów wydajności.
- Bieżący kontrakt: [PRD 013](prd/013-doktryny-krucjaty.md), [M167–M172](ROADMAP.md#zakończony-plan--doktryny-krucjaty), [doktryny krucjaty](docs/spec/crusade-doctrines.md). Doktryny v3 są trudniejszymi wariantami od pierwszych minut; wybór następuje po pierwszej wygranej, progresja jest wspólna, a rekordy osobne.
- M167–M172 są zakończone technicznie; brak blokerów implementacji. Do późniejszej weryfikacji pozostają pełne playtesty, globalny balans, p50/p95 i fizyczny smoke iOS/fullscreen — ten ostatni jest bramką publicznego dema. Ostrzeżenie dużego chunka Vite pozostaje.
- Ostatnie wydanie przed tą publikacją: `v0.14.1`, commit `8dfaa71`; przygotowany pakiet: `v0.15.0`. Środowisko: Phaser 3 / TypeScript / Vite / npm, Node 24.13.1; DEV działa na `127.0.0.1:5173`; nowych zależności brak. Najbliższy krok po publikacji: PRD 014 — Księga Prób i plan od M173 na nowej gałęzi; przed demem — próby na fizycznym sprzęcie. Małe poprawki nadal nie wymagają PRD.

## Kontrola wydania v0.15.0

- Samoocena 2026-09-10: APPROVED, brak problemów blokujących; zakres to wszystkie ścieżki diffu wydania względem `8dfaa71`, poza operacyjnym STATUS. Obejmuje PRD 013, późniejsze emblematy/HUD, kompakcję i numer wersji.
- Baza: `8dfaa710ef5f0b0b097b0772dbc9f6f8f50f3d72`; fingerprint przed/po: `79216a9765d1b97adff3031f6c91bbd0fe6017b5340e90ee6e12beb042b8090c`. Pełną listę ścieżek wyznacza diff tej bazy do commita przygotowania wydania, z wyłączeniem STATUS; nie zastępuje historycznej oceny checkpointu poniżej.

## Checkpoint run-roadmap

- ID: `prd013-20260909`; workflow: `run-roadmap`; faza: `complete`; rundy poprawek: `2`.
- Zakres: M167 → M168 → M169 → M170 → M171 → M172; wszystkie `done` po przebudowie v2 i zleconym strojeniu v3 dla silniejszego profilu. Rozszerzenie v3 było jawnym zleceniem zwiększenia trudności od początku, także ponad dawne liczby przeciwników.
- review_base / expected_head: `8dfaa710ef5f0b0b097b0772dbc9f6f8f50f3d72`; publication: `prepared`. Późniejsze małe zakresy (`ea57a03`, `1e1cf52`) są osobne i nie rozszerzają tego checkpointu.
- Końcowa walidacja v3: `./scripts/verify.sh` PASS — 792 testy / 111 plików, typechecki, build i harness; regresje 24 seedów, limity rdzenia, pool, kolejka, zgodność baseline oraz integracja z bramką PASS. Przy wolnym polu wyemitowano >98% planowanej populacji przed finałem i zachowano późne natarcia.
- Samoocena v3: `APPROVED`, fingerprint treści `ce2eb46c718418b1eed3c1c8b2a8f9c96a3da8d1c8da652306e6c5063982ba29`; końcowy `review_fingerprint` `caacd1c1153ca1dfafbae6309fb980aa041c5e95edc341bf33fed1c65d6ed9a1` (`status-only`, tylko sześć statusów ROADMAP). Wcześniejsze rundy v1/v2 i poprawka HUD były `APPROVED` (`beedaaeaf45d37cc974b998376f620a011857547ef7717765b748eb8b56041fb`, `f5527734920a4e48b1ad22f53cdd75e7015feafe1ff2ecd3ed18cdcea367d200`); brak nierozwiązanych uwag, licznik pozostaje `2`.
- Smoke v3: Oblężenie desktop seed 6 — 4 jednostki w 70,04 s; Procesja mobile 844×390 seed 15 + spores — kapłan, egzorcysta i 2 eskorty w 77,16 s. HUD, pauza, konflikt, wynik, replay i wydarzenia zachowują kontrakty; konsola bez błędów w odczytanych próbach, karty zamknięte, viewport przywrócony.
- Wyniki: M167 — baseline/fallback/replay; M168–M169 — wspólny runtime manewrów, osobny RNG, limity i lifecycle; M170–M171 — wybór, dostęp, rekordy, settlement i trace; M172 — integracja oraz techniczny odbiór D05. Stare dane wracają do baseline z ostrzeżeniem, a Żar i odblokowania pozostają.
- Własność: wcześniejsza dokumentacja planu PRD 013 włączona do zleconej realizacji; indeks pusty. Początkowe SHA-256:
  - `ROADMAP.md` (modified): `0ea53dabe26f5c70aa0d5e20915b8eb0647e5d9ceab76a10c7952717e6cbf7cb`.
  - `STATUS.md` (modified): `2bc299aa46537b17d262a32503de444f3e54d3b127c22f4c9165aad6971158b7`.
  - `docs/spec/prd-010-meta-progression.md` (modified): `81f2ef8e6f40fba3a7b6e0edbea6e8ff3b7295c179340c49597ac2e762288ee9`.
  - `spec.md` (modified): `a3a3295593310d111779ee049300a1eb4161ff7472d4973642d2c4d4b58d2fa9`.
  - `docs/spec/crusade-doctrines.md` (untracked): `ef9ad5063e0488b27e6944965df0f9abe080c50908a396c34b6c9bc1f2bccf1e`.
  - `prd/013-doktryny-krucjaty.md` (untracked): `7ea11c39813e73d0b49cc35e4ec3369ecb8904bed5f6eeaefc28e3ce51a0ad28`.

- Ograniczenia i decyzje D05: ciężkie E2E, pełne runy, globalny balans, p50/p95 i fizyczne urządzenia nie były wykonywane; są ograniczeniem, nie blokerem technicznego `done`. Fizyczny smoke iOS/fullscreen pozostaje bramką publicznego dema.

- Oceniane ścieżki (STATUS jako pamięć operacyjna poza fingerprintem):
  - `README.md`
  - `ROADMAP.md`
  - `docs/spec/crusade-doctrines.md`
  - `docs/spec/prd-010-meta-progression.md`
  - `prd/013-doktryny-krucjaty.md`
  - `spec.md`
  - `src/crusade/CrusadeDirector.ts`
  - `src/crusade/CrusadeDoctrines.test.ts`
  - `src/crusade/CrusadeDoctrines.ts`
  - `src/crusade/DoctrineManeuvers.test.ts`
  - `src/crusade/DoctrineManeuvers.ts`
  - `src/events/TerrainEvents.ts`
  - `src/main.ts`
  - `src/meta/DoctrineAccess.test.ts`
  - `src/meta/DoctrineAccess.ts`
  - `src/meta/MetaProfile.ts`
  - `src/meta/MetaProfileController.ts`
  - `src/meta/RunMetaConfig.ts`
  - `src/meta/Settlement.test.ts`
  - `src/meta/Settlement.ts`
  - `src/playtest/DoctrineSmoke.ts`
  - `src/presentation/DoctrinePresentation.ts`
  - `src/presentation/MetaOverlay.ts`
  - `src/presentation/RunRestartPolicy.test.ts`
  - `src/presentation/RunRestartPolicy.ts`
  - `src/presentation/RunResultPresentation.test.ts`
  - `src/presentation/RunResultPresentation.ts`
  - `src/presentation/StartScreenOverlay.ts`
  - `src/run/RunSession.ts`
  - `src/scenes/HudScene.ts`
  - `src/scenes/MetaScene.ts`
  - `src/scenes/ResultScene.ts`
  - `src/scenes/RunScene.ts`
  - `src/scenes/StartScene.ts`
  - `src/style.css`
  - `src/telemetry/BalanceRunTrace.ts`
  - `tools/balance/BalanceCollectorPlugin.test.ts`
