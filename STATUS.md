# Aktualny stan projektu

## Bieżący zakres

- PRD 017 — organy Żywego Piekła: M213–M219 `done`, wynik niecommitowany. [Kontrakt](docs/spec/hell-roots-organs.md), [ROADMAP](ROADMAP.md#aktywny-plan).
- Dwa nowe organy (Płuco/artyleria i Gardziel/paszcza), produkcyjne wyraziste rastry, wspólne cykle i integracja z Pulse. Wszystkie etapy bez zatwierdzania przez użytkownika; agent sam waliduje parametry i grafiki.
- Następny krok: publikacja na jawne zlecenie „commit i push” z 2026-09-15. Review rundy 2: PASS / No findings; brak nierozwiązanych uwag. Pełne playtesty, NEXT-B i pozostałe LATER odroczone.
## Checkpoint run-roadmap

- run_id: `hell-organs-2026-09-14`; workflow: `run-roadmap`; phase: `complete`; current: brak; scope: M213–M219.
- review_base / expected_head: `73f05901df93a0bd62f71069de9f131258bff390`; publication: `prepared`; review_required: `true`; review_rounds: `2`. Prepared nie potwierdza commita ani pusha — ich wynik należy sprawdzić w Git.
- Review rundy 2: PASS / No findings; review_fingerprint: `7732bd4802a409334c3a48f4fc22e453e668a6e8c5fef79e53c9b94e51888869` (bez operacyjnego STATUS), zgodny podczas przygotowania publikacji. R1 kierunek natychmiastowej salwy, R2 blokowanie wskazówek przez stały guide synergii, R3 pomiar BFS nowych odbiorników — zamknięte. Kierunek przekazywany przed consume; krótkie powiadomienia zachowują priorytet, stały guide ustępuje podpowiedzi organu; pomiar obejmuje wszystkie resolve także bez Pulse. Synchronizacja publikacyjna wyłącznie STATUS (`status-only`), bez zmiany ocenionej treści i fingerprintu.
- Początkowy indeks czysty. Siedem plików planowania z tej rozmowy włączone w zakres: ROADMAP.md, STATUS.md, spec.md, docs/spec/hell-roots.md, docs/spec/hell-roots-organs.md, docs/archive/roadmap/prd-016-m210-212.md, prd/017-organy-zywego-piekla.md. Brak obcych zmian.
- Własność implementacji: src/hellRoots, odpowiednie runtime’y/testy artillery i maw w src/combat, adaptery RunScene/RunSession, prezentacja HellRoots/organów/synergii, presety DEV, teksty EN/PL, nowe rastry public/assets/hell-roots i istniejący rejestr pochodzenia. Konkretne zmienione ścieżki potwierdza diff końcowy.
- Wyniki etapów: M213 sieć/placement/regresja późnego Pulse; M214 przejście, sektor, fallback i pula; M215 Płuco z obracaną dyszą; M216 priorytet i zamrożenie ugryzienia; M217 atlas Gardzieli; M218 realny impact/pull i EN/PL; M219 integracja/cleanup/rollback — walidacja i review PASS. Pośrednie verify: 888 → 892 → 895 → 897 → 898; po poprawkach 900. Review zlecono po zakończeniu run-roadmap; statusy `done` są zatwierdzone rundą 2.

## Ostatnia walidacja

- Publikacja 2026-09-15: ponowne pełne verify PASS — 900 testów / 132 pliki, TypeScript, build, harness i diff-check (Node 24.13.1). Oceniona treść niezmieniona; wcześniejszy smoke pozostaje aktualny. Znane ostrzeżenie dużego chunka Vite bez zmian.
- Poprawki R1–R3: verify PASS — 900 testów / 132 pliki, oba typechecki, build, harness i diff-check. Nowy `src/presentation/HellOrgansPresentation.test.ts` (własność przebiegu) sprawdza prawdziwe przejście i salwę na zachód/północ oraz render po consume. Smoke Chromium 1280×720: obie podpowiedzi organów widoczne kolejno mimo aktywnych synergii, guide ustępuje; krótkie powiadomienie synergii widoczne przed instrukcjami; brak błędów konsoli. Bez nowych pomiarów p50/p95 i ciężkich E2E. Ustawienia niezmienione; karta i serwer DEV zamknięte.
- PRD 017, 2026-09-14: pełne verify PASS — 898 testów / 131 plików, oba projekty TypeScript, build, harness, diff-check (Node 24.13.1). Trzy nowe pliki testów obejmują 13 regresji rozmieszczenia, BFS/tłumienia, przejścia/TTL, pełnej puli, tracking/splash, priorytetu Wrót, odłączenia, pauzy/resetu, klas celów, tar i synergii.
- Smoke lokalnego Chromium: WebGL/Canvas, 1280×720 i 844×390, PL/EN, mute/reduced motion. Płuco: pełne przejście kierunek +X, salwa `organ`, pusty sektor → `gate`, po jednej aktywacji. Gardziel: otwarcie w stałym miejscu, zamknięcie `organ`, także legalne pudło. Bez błędów konsoli/niezaładowanych rastrów. Seed 1: legalne pierwsze oferty artylerii i Maw, osobne wybory kart; organ ujawniony po zamknięciu modala także bez Pulse. DEV skraca wyłącznie oczekiwanie do draftu.
- Pauza kolekcji: czas 12683 ms pozostaje niezmienny w dwóch odczytach; zamknięcie wznawia. Odłączenie usuwa dostępność obu organów. Koniec usuwa panel/HUD, replay tworzy świeżą niepołączoną sieć i nowe cykle. Porównanie seed 4 off/Pulse-only/całość: off bez organów z bazowymi atakami; Pulse-only emiter organ i brak nowych typów; całość zachowuje Pulse oraz pojedyncze runtime’y. To krótkie kontrole, nie pełna deterministyczność gry ani test pamięci procesu.
- Grafiki: 3 123 619 B łącznie, 12 584 216 B RGBA + 1 MiB wspólnej trasy; największy wymiar 1774 px. [Rejestr pochodzenia i finalne prompty](docs/validation/hell-roots/README.md#rejestr-nowych-assetów-prd-017-2026-09-14). Wbudowany ImageGen, nowe pliki w public/assets/hell-roots. Znane ostrzeżenie dużego chunka Vite pozostaje.

- Produkt PRD 016, 2026-09-14: verify PASS, 885 testów / 128 plików, oba typechecki, build, harness, diff-check. Smoke EN/PL, WebGL/Canvas, 1280×720 i 844×390, fokus Tab bez pauzy, modale i restart PASS. [Szczegóły i ograniczenia](docs/archive/roadmap/prd-016-m210-212.md).
- Pełny playtest, fizyczne iOS/Android/gamepad, ciężkie E2E i p50/p95 pozostają NIEZBADANE; nie są bramką planu PRD 017.
- Log serwera przy zamykaniu zawiera jedno ostrzeżenie `BALANCE_TELEMETRY`: lokalny zapis runu niedostępny, gra kontynuowała. Przyczyna zapisu pomocniczej telemetryki niebadana; nie zgłaszamy walidacji jej trwałości. Końcowy smoke bez błędów konsoli. Przywrócono język PL, muzykę/SFX i rozmiar widoku; serwer DEV zatrzymany.

## Ukończona baza

- PRD 016 M210–M212: commit `73f05901df93a0bd62f71069de9f131258bff390`, obecny HEAD podczas planowania. Worktree przed planowaniem zawierał tylko uzgodniony nowy PRD 017; indeks czysty. Rozpoznano commit ukończonego wyniku, nie aktywną implementację.
- Checkpoint `gate-cooldowns-2026-09-14` zakończony i zapisany w tym commicie wraz z `publication: prepared`. Review 2 rundy, PASS / No findings; poprawka fokusu i Q/E wdrożona. [Archiwum planu i dowodów](docs/archive/roadmap/prd-016-m210-212.md); pełny historyczny STATUS dostępny w commicie.
- NEXT-A M207–M209: `f006be2`; produkcyjne V1 M186–M206: `45a4eb5`, domyślnie włączone, rollback `VITE_HELL_ROOTS_ENABLED=0`.
- Pakiet `v0.21.1`; duży chunk Vite pozostaje znanym ograniczeniem.
