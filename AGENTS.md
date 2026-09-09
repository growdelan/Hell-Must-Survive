# Praca w tym repozytorium

- Komunikuj się po polsku.
- Projekt używa TypeScriptu, Phaser 3, Vite i npm. Nie wprowadzaj Godota, Phasera 4 ani innego menedżera pakietów.
- Kod znajduje się w `src/`, statyczne zasoby w `public/`. Build trafia do `dist/` i nie jest przechowywany w Git. Zachowuj istniejący styl kodu.
- Walidacja: `./scripts/verify.sh` (typechecki, Vitest, build). Zmiany scen, sterowania i prezentacji sprawdzaj również w przeglądarce; emulacja nie zastępuje pomiarów na fizycznym sprzęcie.
- Przy kontynuacji zacznij od `STATUS.md`. Aktualne wymagania i decyzje są w `spec.md` oraz podlinkowanych `docs/spec/` i `docs/decisions/`; plan jest w `ROADMAP.md`. Czytaj szczegóły potrzebne do zadania, a archiwum tylko wtedy, gdy potrzebna jest historia.
- Zachowuj istotne decyzje i zmiany zachowania w odpowiedniej dokumentacji, a niedokończoną pracę, walidację i następny krok w krótkim `STATUS.md`. Porównuj zapisy z kodem i wynikami kontroli.
- Uwzględniaj ostrzeżenia `scripts/check-context-size.sh`: ograniczaj powtórzenia i wydzielaj szczegóły z linkami, bez usuwania aktualnych ustaleń tylko dla zmieszczenia się w progu.
- Rozbudowane aktualne wymagania wydzielaj do `docs/spec/`, decyzje i ich uzasadnienia do `docs/decisions/`, a potrzebne szczegóły ukończonych planów do `docs/archive/roadmap/`. Korzystaj z istniejących dokumentów; nowe twórz dopiero w razie potrzeby i pozostawiaj linki w głównych plikach. Decyzje zastąpione oznaczaj odnośnikiem do ich następców.
- Commit i push wymagają jawnego polecenia użytkownika. Zachowuj jego zmiany i nie włączaj do commita zmian spoza zleconego zakresu.
