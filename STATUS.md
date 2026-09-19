# Aktualny stan projektu

## Bieżący wynik

- PRD 018 / M221–M227 `done`: pięć nowych organów dla pozostałych ulepszeń Wrót. Ścięgno Kajdan (Chains), Komora Dusz (Furnace), Nerw Odwetu (Retaliation), Oko Czatujące (Battlements), Język Piętna (Brand). Każdy ma raster RGBA, animację stanów, niezależną mechanikę i rangi I–III. Cztery starsze organy zachowane; razem dziewięć.
- Kontrakt: [pełna anatomia](docs/spec/hell-roots-complete-anatomy.md); [plan](ROADMAP.md). Demo DEV: `?synergyPreset=all-organs&organsSmoke=1&seed=4`, także presety indywidualne; instrukcja w README. Bez nowych kart, walut ani receptur.
- Implementacja, integracja i review ukończone. Brak otwartych uwag/blokerów. Użytkownik zlecił publikację v0.22.0: commit/push, PR do main, merge, usunięcie gałęzi roboczej, tag i GitHub Release. Ten checkpoint przygotowano przed commitem; wykonanie potwierdzają Git i GitHub.
- Baza: `2e21083e4e8f45f77311575b8ef7669b71854a63`, gałąź `codex/015-zywe-pieklo`. HEAD niezmieniony, początkowy worktree i indeks czyste. Wszystkie obecne zmiany należą do zadania.

## Ostatnia walidacja — 2026-09-19

- Pełne `./scripts/verify.sh` PASS: 942 testy / 140 plików, oba projekty TypeScript, build, harness i diff-check; Node 24.13.1. Testy rang, limitów, pauzy/resetu, zamrożonych profili, odłączenia, deduplikacji/leczenia, Brand i pivotu atlasu Języka. Placement: 40 seedów, dwie kolejności, replay i późny Pulse.
- Krótki wyciszony smoke PL/WebGL 1280×720 oraz EN/Canvas/reduced motion 844×390: wszystkie pozycje i połączenia, pięć mechanik, brak prostokątnych teł, odłączenie, reset nowego runu. Komora I uleczyła 3,9 HP (395,94 → 399,84); Nerw po realnej utracie HP, Oko namierza i odpala, Ścięgno I/III 2/4 cele, Język I/III 2/4 piętna. Po poprawce przycisk DEV podnosi wszystkie rangi do III bez odnowienia cykli.
- Pauza zachowała czas 9628 ms, cooldown Języka 13231,83 ms i dwa piętna mimo F. Odłączenie zachowuje istniejące piętna; blokuje nowe aktywacje. Rollback `hellRoots=off`: brak organów/aktywacji, bazowe Wrota nadal atakują. Restart wyzerował aktywacje i zasoby. Konsola bez błędów. Przywrócono PL i rozmiar widoku, zamknięto kartę; muzyka/SFX pozostały wyciszone.
- Pięć atlasów 1254×1254 z prawdziwą alfa: 7 049 369 B na dysku, 31 450 320 B RGBA (<12/40 MiB). [Pochodzenie i prompty](docs/validation/hell-roots/README.md). Ścięgno ponownie wygenerowano od zera; lokalne usuwanie tła, choć zaakceptowane, nie było potrzebne.
- Pełny balans, ciężkie E2E, pełne runy, fizyczny dotyk/pad, sprzęt mobilny i p50/p95 NIEZBADANE. Znane ostrzeżenie dużego chunka Vite pozostaje. Publiczne demo nadal wymaga kwalifikacji sprzętowej.

## Checkpoint run-roadmap

- run_id: `complete-anatomy-2026-09-17`; workflow: `run-roadmap`; phase: `complete`; scope: M221–M227; current: brak otwartych etapów.
- review_base / expected_head: `2e21083e4e8f45f77311575b8ef7669b71854a63`; publication: `prepared`; review_required: `true`; review_rounds: `2`; decision: `APPROVED — No findings.`
- Review read-only w tym samym oknie, bez subagentów; nie jest niezależnym review. Runda 1: R1 [P2] piętno Języka blokowało istniejący transfer Głodu, R2 [P2] DEV rank +1 trafiał w limit draftów. Minimalne poprawki address-review: zachowano rozpoznanie Głodu i pojedynczy mnożnik Brand, użyto istniejącego inicjalizatora rang DEV. Runda 2: brak uwag; obie zamknięte.
- Fingerprint rundy 1 przed/po: `78890323ec11ac8c1b98987c04d7a42253b6815d9cd86cde54b7ccfbdbcbb14a`; rundy 2 przed/po: `35e75ed7e2f2d33ba86bcb6f6d989c65c9c5bef2959dd9ed438b1d2e52064d7c`.
- Fingerprint po status-only: `1332871efd67965a16cb8c2f013b801dd1bc681711761061dabf732ef219d79c`, potwierdzony przed publikacją. review_fingerprint: `aaf6d018ebdfc3a266db201cfaf400ce1b5ad1dc9d9e784f94c17b9f76cdb73d`. Synchronizacja dokumentacji wydania oraz jawnie zlecony bump package/lock 0.21.1 → 0.22.0 sprawdzone read-only: wyłącznie metadane, bez zmian mechaniki/zależności; ponowne pełne verify 942/140 PASS. Nie jest to niezależne review. STATUS poza fingerprintem; przed stagingiem indeks był pusty.
- Dokładne ścieżki zadania i snapshotu (plus operacyjny STATUS.md):

- `README.md`
- `ROADMAP.md`
- `docs/archive/roadmap/prd-017-m213-220.md`
- `docs/spec/hell-roots-complete-anatomy.md`
- `docs/spec/hell-roots-organs.md`
- `docs/validation/hell-roots/README.md`
- `package.json`
- `package-lock.json`
- `prd/018-pelna-anatomia-wrot.md`
- `public/assets/hell-roots/branding-tongue-v1.png`
- `public/assets/hell-roots/revenge-nerve-v1.png`
- `public/assets/hell-roots/shackling-sinew-v1.png`
- `public/assets/hell-roots/soul-vessel-v1.png`
- `public/assets/hell-roots/watchful-eye-v1.png`
- `spec.md`
- `src/combat/SoulFurnace.test.ts`
- `src/combat/SoulFurnace.ts`
- `src/hellRoots/BrandingTongue.test.ts`
- `src/hellRoots/BrandingTongue.ts`
- `src/hellRoots/HellOrgans.test.ts`
- `src/hellRoots/HellOrgans.ts`
- `src/hellRoots/HellRootsPlacement.ts`
- `src/hellRoots/OrganEffects.ts`
- `src/hellRoots/RevengeNerve.test.ts`
- `src/hellRoots/RevengeNerve.ts`
- `src/hellRoots/ShacklingSinew.test.ts`
- `src/hellRoots/ShacklingSinew.ts`
- `src/hellRoots/SoulVessel.test.ts`
- `src/hellRoots/SoulVessel.ts`
- `src/hellRoots/WatchfulEye.test.ts`
- `src/hellRoots/WatchfulEye.ts`
- `src/i18n/English.ts`
- `src/playtest/SynergyPresets.ts`
- `src/presentation/GateDraftPresentation.ts`
- `src/presentation/HellOrgansPresentation.ts`
- `src/presentation/HellRootsArt.ts`
- `src/presentation/OrganAnatomyPresentation.test.ts`
- `src/presentation/OrganAnatomyPresentation.ts`
- `src/run/RunSession.ts`
- `src/scenes/RunScene.ts`

## Baza i publikacja

- Baza Pęcherza: verify 918/134 PASS (2026-09-16), poprzedni wyciszony smoke PL/EN; historyczne wyniki [M213–M220](docs/archive/roadmap/prd-017-m213-220.md) nie zastępują powyższej walidacji.
- Pakiet/tag `v0.22.0` (nowy przyrost funkcjonalny po v0.21.1), Żywe Piekło domyślnie włączone; rollback `VITE_HELL_ROOTS_ENABLED=0`. Limit czterech produkcyjnych draftów bez zmian. Wersja UI i telemetryki pochodzi z package.json przez Vite.
- PR obejmuje całą niescaloną gałąź od main `88edf17`: PRD 015–018, sieć, wskazówki synergii, cooldowny i dziewięć organów. Repo nie ma workflow GitHub Actions; lokalne verify nie jest checkiem CI. Pełny playtest/sprzęt nadal nie wykonane.
