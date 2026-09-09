# Praca w tym repozytorium

## Język i zakres

- Komunikuj się po polsku. Komentarze w kodzie dodawaj tylko dla nieoczywistej logiki.
- Projekt jest istniejącą grą przeglądarkową TypeScript + Phaser 3 + Vite. Nazwa katalogu nadrzędnego nie oznacza użycia Godota. Nie wprowadzaj Godota, Phasera 4 ani innego stosu gry.
- Wprowadzaj małe zmiany w uzgodnionym zakresie; przed większą lub niejasną zmianą ustal cel, kryteria, walidację i poza zakresem. Nie dodawaj funkcji ani refaktorów przy okazji.

## Środowisko i kod

- npm pozostaje jedynym menedżerem zależności aplikacji; używaj istniejącego `package-lock.json` i `npm ci`. Node 24 jest zalecany (`.nvmrc`); respektuj `engines` z `package.json`.
- Narzędzia harnessu `check-harness.py` i `review-snapshot.py` uruchamiaj przez `uv run --script` (Python 3.11+, bez bibliotek zewnętrznych). To narzędzia pomocnicze, nie nowe środowisko gry: nie dodawaj `pyproject.toml`, alternatywnych virtualenvów ani zależności Python do produktu.
- Kod gry jest w `src/`, narzędzia lokalne w `tools/`, zasoby w `public/`. Entry point: `src/main.ts`. Build trafia do ignorowanego `dist/`.
- Zachowuj istniejący styl TypeScript: 4 spacje, `camelCase` dla funkcji i zmiennych, `PascalCase` dla klas i typów. Testy `*.test.ts` pozostają przy modułach w `src/` i `tools/`; nie przenoś ich do układu szablonu Python.
- Zachowuj rozdział czystej domeny od Phaser: `RunSession` i runtime’y przechowują stan, sceny dostarczają adaptery, prezentacja nie rozstrzyga obrażeń ani nagród. Szanuj seedowane strumienie RNG, pule i limity. Szczegóły czytaj w dokumentacji architektury tylko dla zmienianego zakresu.
- Nowe zależności muszą wynikać z zadania i mieć uzasadnienie w specyfikacji lub linkowanej decyzji. Nie dodawaj ich na zapas.
- Nie zapisuj sekretów w repo; potrzebną konfigurację środowiska opisuj w README.

## Pamięć i flow

- Przy kontynuacji zacznij od `STATUS.md` i potrzebnego fragmentu `ROADMAP.md`. Porównuj dokumentację z kodem i Git.
- Obowiązujące wymagania i decyzje są w `spec.md` oraz linkowanych `docs/spec/` i `docs/decisions/`. Stan wdrożenia potwierdzają kod, ROADMAP i STATUS; samo zaplanowanie nie oznacza implementacji.
- Wspólne zasady statusów, checkpointów, review i publikacji określa [kontrakt Codex Flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md); skille opisują poszczególne kroki. Małe, jasne zadania nie wymagają PRD ani nowego milestone’u tylko dla formalności.
- Zachowuj istniejące identyfikatory M…, PRD i zaakceptowane wyniki. Przy imporcie harnessu nie twórz Milestone 0 dla już działającego projektu, nie odtwarzaj zakończonych przebiegów i nie wymagaj nowych fingerprintów dla historycznych odbiorów.
- Nowy przebieg dotyczy tylko nowo uzgodnionego zakresu i używa bieżącego HEAD jako bazy. Historyczne bazy review i liczniki nie przechodzą na nową pracę. Sekcję checkpointu w STATUS dodawaj dopiero przy rzeczywistym rozpoczęciu milestone’u lub `run-roadmap`.
- Zmiany wymagań i decyzji zapisuj w odpowiednim istniejącym dokumencie. ROADMAP aktualizuj, gdy zmieniają się milestone’y, zależności lub przyszły plan. STATUS zachowuje bieżący stan, ostatnią istotną walidację, blokery i następny krok, nie dziennik działań.
- Progi kontekstu są ostrzegawcze: STATUS 150 linii / 12 KB, ROADMAP 350 / 30 KB, spec 500 / 40 KB. Kompakcję wykonuj podczas planowania z PRD albo na jawne polecenie; w innych workflow jedynie zalecaj ją jako osobny krok.
- Rozbudowane aktualne wymagania dziel do `docs/spec/`, decyzje do `docs/decisions/`, a zakończone nieaktywne plany do `docs/archive/roadmap/`. Korzystaj z istniejących dokumentów, nowe twórz tylko gdy potrzebne i pozostawiaj linki. Zastąpione decyzje oznacz odnośnikiem do następcy.
- Nie czytaj archiwum bez potrzeby historycznej i nie usuwaj aktualnych ustaleń ani nieopublikowanego checkpointu tylko po to, aby zmieścić się w progu.

## Walidacja i review

- Podstawowa komenda: `./scripts/verify.sh` — kontrola harnessu, Node i zależności, diff-check, oba projekty TypeScript, Vitest i build. Kontrolę samego harnessu uruchamia `./scripts/verify-harness.sh`.
- Zmiany scen, sterowania i prezentacji sprawdzaj również krótkim smoke w przeglądarce. Dla zmian samych instrukcji i konfiguracji harnessu nie uruchamiaj gry ani E2E.
- Użytkownik przejął ciężkie E2E i pełne playtesty: nie uruchamiaj ich bez nowego jawnego zlecenia. Niewykonane macierze urządzeń, pełne runy i p50/p95 pozostają ograniczeniem walidacji, nie wynikiem PASS. Emulacja nie zastępuje fizycznego sprzętu; zachowuj warunki publicznego dema ze specyfikacji.
- Testy nie mogą wymagać prawdziwych sekretów ani niestabilnych usług. Nowy test powinien chronić istotne zachowanie lub realistyczną awarię; preferuj minimalną regresję albo rozszerzenie istniejącego testu. Nie testuj trywialnych przypisań, frameworka ani konfiguracji własnych mocków.
- Dokumentacja, kosmetyka i zachowanie już pokryte testami nie wymagają nowych testów. Liczba testów i pokrycie nie są celem; review nie żąda testu bez wskazania konkretnego niechronionego ryzyka. Nie dodawaj testów samego harnessu.
- Po istotnej zmianie aktualizuj ostatnią walidację i ograniczenia w STATUS. Nie twórz nowych raportów, logów ani katalogów `docs/validation/` bez wymagania bieżącego zadania; istniejące dowody i historyczne raporty zachowuj.
- Większe lub ryzykowne zmiany wymagają samooceny diffu. Niezależnego reviewera uruchamiaj tylko na jawne zlecenie, poza `run-roadmap`; samooceny nie nazywaj niezależną. `run-roadmap` wykonuje całość samodzielnie, a potem review pełnego zakresu i maksymalnie trzy rundy poprawek.
- Nie ukrywaj błędów walidacji ani blokerów. Historyczne odstępstwa od review lub pomiarów dotyczą tylko wskazanych odbiorów, nie przyszłych zmian.

## Git i dokumentacja użytkowa

- Commit i push wymagają jawnego polecenia użytkownika. Przed publikacją sprawdź status, cały uzgodniony diff, indeks i walidację; zachowuj cudze zmiany i nie dołączaj ich do commita.
- `run-roadmap` nie wykonuje stagingu, commitów ani pusha. Sam `push` wysyła istniejące uzgodnione commity; `opublikuj` dopuszcza także potrzebny commit zgodnie z kontraktem.
- README zmieniaj tylko przy zmianie uruchamiania, konfiguracji, użycia lub ważnego zachowania systemu.
