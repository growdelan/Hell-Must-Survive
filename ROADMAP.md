# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów, walidacji i aktualnego review, jeśli wymagane, zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktualny plan — doktryny krucjaty

Źródło: [PRD 013](prd/013-doktryny-krucjaty.md), [kontrakt przyrostu](docs/spec/crusade-doctrines.md). Planowanie na branchu `codex/doktryny-krucjaty` z opublikowanego `8dfaa71` / v0.14.1. Przebieg `prd013-20260909` ma stałą bazę `8dfaa71`; checkpoint i dowody odbioru znajdują się w STATUS.

| PRD | Stan planowania | Milestone’y | Nierozstrzygnięty zakres |
| --- | --- | --- | --- |
| 013 | `planned` | M167–M172 | Brak otwartych decyzji planistycznych. D01–D05 rozstrzygnięte: dwie doktryny, ręczny wybór po pierwszej wygranej, parametry startowe, wspólna progresja/osobne rekordy i techniczny odbiór. Po playteście v3 ma dawać trudniejsze, wyraźne wyzwania od pierwszych minut. Balans pozostaje do późniejszych playtestów. |

Statusy poniżej określają stan realizacji i odbioru; `in_progress` obejmuje implementację oczekującą na review. Zależności: M167 → M168 → M169 → M170 → M171 → M172. Nie resetujemy ani nie otwieramy M162–M166.

### M167 — Konfiguracja doktryny i zgodność baseline

- Status: `done`.
- Cel: konfiguracja i replay przenoszą doktrynę bez zmiany obecnej krucjaty.
- Zakres: katalog identyfikatorów, jawna konfiguracja/revision, inicjalizacja, fallback starych danych oraz podłączenie baseline do dyrektora; bez udostępniania niedziałających alternatyw w UI.
- Kryteria: stare dane uruchamiają baseline; replay zachowuje konfigurację i tworzy nowy settlement; niedostępna rewizja nie daje fałszywej gwarancji odtworzenia; sekwencja baseline dla tych samych seedów i profili pozostaje zgodna z wersją przed zmianą; strumienie ofert/gate/wydarzeń nie są przestawiane.
- Poza zakresem: alternatywne fale, wybór w menu, nowe nagrody i rekordy.
- Walidacja: `./scripts/verify.sh`; adekwatne regresje dyrektora, inicjalizacji/replay i brakujących/nieznanych danych. Smoke tylko przy zmianie prezentacji komunikatu fallbacku.
- Zależności/ryzyka: D02 zachowuje tworzenie seeda dopiero przy START; nie zmieniać całego profilu meta dla samego przenoszenia konfiguracji.

### M168 — Grywalne Żelazne Oblężenie

- Status: `done`.
- Cel: zapowiedziane skoncentrowane natarcie machin i eskorty daje odmienny priorytet obrony.
- Zakres: parametry doktryny, jeden typ manewru, seedowany kierunek, zapowiedź i adapter wspólnego spawnu; ograniczony DEV preset do krótkiej próby.
- Kryteria: natarcie i jego zapowiedź odpowiadają tabeli D03; rzeczywisty skład po limiterach jest obserwowalny; emisja zastępuje jedną regularną grupę o tej samej liczebności, respektuje pulę oraz limity i wczesny wyjątek rdzenia v3; powtarza się od pierwszych minut do finału i czeka przy konflikcie zamiast wygasać; pauza zamraża, koniec anuluje, restart czyści; Gate Draft poprzedza spawn na granicy fazy; jednostki używają zwykłych nagród i AI.
- Poza zakresem: Święta Procesja, publiczny wybór doktryn, AI szyku i nowe modele przeciwników.
- Walidacja: `./scripts/verify.sh`, regresje granic czasu/populacji i krótki smoke zapowiedzi/natarcia na desktop/mobile landscape. Preset nie zastępuje pełnego runu.
- Zależności/ryzyka: M167 i ustalona tabela D03 dla Oblężenia. Limit machin lub silna presja na Wrota z Paktami może odebrać doktrynie sens albo uczciwość; v3 jawnie zwiększa limity według D03; wymaga weryfikacji puli i rosnącego napływu obu profili.

### M169 — Grywalna Święta Procesja

- Status: `done`.
- Cel: natarcie ze wsparciem kapłana i egzorcysty skłania do zmiany priorytetów celów.
- Zakres: druga tabela parametrów i jeden typ manewru używający wspólnego mechanizmu z M168; własna zapowiedź i DEV preset.
- Kryteria: skład/kierunek/czas odpowiadają D03 również po limiterach; wsparcie używa istniejących zdolności z wcześniejszym wejściem rdzenia według D03 v3; doktryna nie dodaje globalnej odporności na Corruption; nie zmienia baseline ani Oblężenia; sprzątanie manewru nie usuwa stref należących do innych źródeł.
- Poza zakresem: Łowcy Lewiatana, nowe zdolności/AI eskorty, rebalance Corruption.
- Walidacja: `./scripts/verify.sh`, regresja składu i limitów wsparcia, krótki smoke z aktywną Corruption i wydarzeniem terenowym; wspólnych testów lifecycle nie kopiować bez nowego ryzyka.
- Zależności/ryzyka: M168 i ustalona tabela D03 dla Procesji; rozproszenie wsparcia przez zwykłe AI oraz zbyt silne tłumienie buildów Corruption.

### M170 — Dostępność i wybór doktryny przed runem

- Status: `done`.
- Cel: uprawniony gracz świadomie wybiera jeden z trzech wariantów krucjaty przed START.
- Zakres: ręczny wybór D02, warunek dostępności D04a, nazwa/opis i komunikat odblokowania, przekazanie wyboru do konfiguracji oraz nazwa w HUD. Ustalenie D04a: obie doktryny po pierwszym zwycięstwie, bez opłaty; istniejące zwycięstwa respektowane.
- Kryteria: obecna krucjata jest domyślna; niedostępnej doktryny nie można uruchomić również przez bezpośredni restart; nawigacja nie uruchamia runu; START tworzy dokładnie jeden run z wybraną, niezmienną doktryną; profil ze starą wygraną i świeży profil respektują D04a; brak zapisu nie blokuje baseline.
- Poza zakresem: szczegółowe statystyki i rozdział rekordów, nowy tryb losowy, opłaty i nowe waluty.
- Walidacja: `./scripts/verify.sh`, regresje dostępności i pojedynczego startu; krótki smoke klawiatury/gamepada/dotyku na desktop/mobile landscape oraz mute/reduced motion.
- Zależności/ryzyka: M169 i przyjęte D04a: odblokowanie po pierwszej wygranej. Nie udostępniać publicznego wydania przed M171, który rozstrzyga rozliczanie wyników.

### M171 — Wiarygodny wynik, replay i rozliczenie doktryny

- Status: `done`.
- Cel: wynik jest przypisany właściwej doktrynie, a powtórka zachowuje konfigurację bez pomieszania rekordów i nagród.
- Zakres: polityka restart/replay, rekordów i kwalifikacji odblokowań D04b; nazwa i podsumowanie w wyniku oraz minimalne rozszerzenie lokalnego trace.
- Kryteria: replay kopiuje doktrynę i tworzy nowy settlement; nowy run respektuje ustaloną politykę; stary profil/wynik pozostaje poprawny, nowy słownik rekordów alternatywnych jest opcjonalny dla starych danych; Żar rozliczany raz bez bonusu za doktrynę; rekordy krucjat są oddzielne, a mistrzostwo i odblokowania Paktów wspólne; stary rekord baseline nie jest nadpisywany przez alternatywy; trace identyfikuje rewizję oraz faktycznie wypuszczone/pominięte manewry; produkcja nie wysyła danych.
- Poza zakresem: nowe rodzaje nagród, rankingi online, backend i ogólna przebudowa meta-progresji.
- Walidacja: `./scripts/verify.sh`, regresje starych danych, jednokrotnego settlementu, klasyfikacji rekordów i replay; krótki smoke wynik → nowy run / replay.
- Zależności/ryzyka: M170 i przyjęta polityka wyników D04b. Różna trudność doktryn może ułatwiać odblokowania; reguły kwalifikacji muszą być jawne, zanim wynik zostanie zaliczony.

### M172 — Odbiór integracji doktryn

- Status: `done`.
- Cel: ocenić cały przyrost i jasno oddzielić zgodność techniczną od potwierdzonej różnorodności taktycznej.
- Zakres: integracja baseline/obu doktryn z wydarzeniami i Paktami; samoocena całego diffu, usunięcie blokerów, bieżący zapis walidacji i ograniczeń w STATUS.
- Kryteria: wymagane kontrole PASS; brak nierozwiązanych blokerów samooceny; wyniki dostępnych prób wskazują wykonane kombinacje i faktyczne ograniczenia; techniczny odbiór D05 jest spełniony; brak pełnych playtestów i oceny balansu jest zaakceptowanym ograniczeniem tego przyrostu, nie blokadą `done`. Nie deklarować globalnego balansu na podstawie smoke.
- Poza zakresem: automatyczne ciężkie E2E, samodzielne zastąpienie fizycznych prób emulacją, niezależny reviewer bez zlecenia, commit/push.
- Walidacja: `./scripts/verify.sh`, krótki smoke scenariuszy integracyjnych oraz samoocena; pełne runy i sprzęt tylko według D05 i jawnego zlecenia. Nie tworzyć nowego raportu ani katalogu walidacji, jeśli STATUS wystarcza.
- Zależności/ryzyka: M171 i zaakceptowane D05. Techniczne błędy blokują zakończenie; odłożone playtesty nie blokują. To jawna decyzja dla PRD 013, niezależna od historycznego odbioru M162–M166.

## Wydanie v0.14.0

- M162–M166 (`done`) — wydarzenia terenowe z nagrodami, animacjami i kolizjami; odbiór wersji v2/v3 potwierdzony 2026-09-09. [Archiwum szczegółów](docs/archive/roadmap/v0.14.0-milestones-162-166.md), [raport walidacji](docs/validation/terrain-events/README.md).
- Verify po integracji harnessu: 770 testów / 108 plików, oba typechecki i build PASS. Pełne runy on/off, macierz urządzeń i pomiary p50/p95 pozostają ograniczeniem walidacji, nie wynikiem PASS.

## Aktualny plan — wydarzenia terenowe

- Zakres wydarzeń zamknięty; kolejne planowane prace dotyczą doktryn powyżej. Wdrożony kontrakt znajduje się w [specyfikacji wydarzeń](docs/spec/terrain-events.md), a bieżące ograniczenia w [raporcie](docs/validation/terrain-events/README.md).
- Zakres pochodzi z zaakceptowanej koncepcji trzech opcjonalnych wydarzeń; kolejność M162 → M163 → M164 → M165 → M166 została zamknięta; PRD 013 jest osobnym przyrostem.

## Wydanie v0.13.0

- M159–M161 oraz skróty i responsywne pozycjonowanie kolekcji: ukończone; PR #20 scalony, tag i release v0.13.0 opublikowane. [Archiwum milestone’ów](docs/archive/roadmap/v0.13.0-milestones-159-161.md).

## Drobne poprawki po M161

- `done` — podgląd Build na przytrzymanym Tab i Synergii na lewym Shifcie; przyciski zachowane. Verify, typechecki, build i smoke klawiatury PASS.

## Ukończony plan PRD 012

- M159–M161 (`done`) — druga trójka synergii; szczegóły, decyzja o pominięciu niezależnego review i wyniki pozostają w [archiwum](docs/archive/roadmap/v0.13.0-milestones-159-161.md), [kontrakcie](docs/spec/prd-012-next-synergies.md) i [raporcie review](docs/validation/roadmap-review-prd012-next/README.md).
- M151–M158 pozostają `done` w archiwum v0.12.0; ich historyczna baza review nie przechodzi na nowy zakres.

## Ostatnio ukończone przyrosty

- M151 (`done`) — kierunek wizualny i inwentaryzacja synergii; [odbiór](docs/validation/m151/README.md).
- M152 (`done`) — Rozżarzone Łańcuchy; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M153 (`done`) — Uczta Bastionu; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M154 (`done`) — Zarodniki Zagłady; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M155 (`done`) — podgląd receptur, wynik, pauza i kolekcja Build/Synergie; [dowody](docs/validation/m155/README.md).
- M156 (`done`) — ledger obrażeń, analyzer, presety i diagnostyka; [dowody](docs/validation/m156/README.md).
- M157 (`done`) — kwalifikacja 31 prób, 11 par on/off i pilotażu pięciu osób; [raport](docs/validation/m157/README.md).
- M158 (`done`) — odbiór efektów, integracji i wydajności; [raport](docs/validation/m158/README.md).
- Dodatkowy zakres użytkownika — fullscreen/pauza, Soul Ward, prezentacja Chains oraz trwałe odkrycia składników; [kontrakt kolekcji](docs/spec/run-collection.md).

## Wcześniej ukończone przyrosty

- M135–M150 (`done`) — oprawa UI, fullscreen i warstwy Wrót, `v0.10.0–v0.11.2`; [szczegóły i review](docs/archive/roadmap/v0.10.0-v0.11.2-milestones-135-150.md).
- M122–M134 (`done`) — profil meta, Żar, warianty Awakens, Kuźnia, Pakty, mistrzostwo i Korony Zdobywcy, `v0.9.0`; [szczegóły i walidacja](docs/archive/roadmap/v0.9.0-milestones-122-134.md).
- M119–M121 (`done`) — zasłanianie i animacje świata oraz poprawka muzyki, `v0.8.4–v0.8.5`; [szczegóły](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).

## Archiwum wcześniejszych milestone’ów

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
- [PRD 009 — Milestone 110–111](docs/archive/roadmap/prd-009-milestones-110-111.md)
- [M112–M117 — poprawki playtestów, Gate Draft i animowana fosa](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md)
- [M118 — zakładki informacyjne na ekranie startowym](docs/archive/roadmap/v0.8.3-milestone-118.md)
