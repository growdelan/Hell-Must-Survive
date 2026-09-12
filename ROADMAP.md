# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów, walidacji i aktualnego review, jeśli wymagane, zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Ukończony przyrost — anatomia Lewiatana v0.21.0

Źródło: bezpośrednie zlecenie użytkownika z 2026-09-12; [projekt i kryteria](docs/spec/leviathan-body-redesign.md). Historyczny branch `codex/leviathan-body-redesign`, baza `8046d9a`; scalone przez [PR #28](https://github.com/growdelan/Hell-Must-Survive/pull/28). Kierunek wizualny i pełna animacja zaakceptowane przez użytkownika; zlecono wykonanie M182–M185. Implementacja, walidacja, odbiór użytkownika i wspólna samoocena zakończone; M182–M185 `done`.

| Milestone | Status | Zakres i mierzalny wynik | Zależności / walidacja |
| --- | --- | --- | --- |
| M182 — Rdzeń i prototyp anatomii | `done` | Ustalić produkcyjne gniazda i atlasy; działający rdzeń bazowy, po jednym rdzeniu Awakens każdej ścieżki oraz mieszany prototyp brzucha, szczęki i ramion. Potwierdzić czytelność w skali gry, zgodność klatek i budżet pamięci/24 części. | Ocena kierunku przez użytkownika; verify i krótki smoke desktop/landscape, ruch i trafienie. |
| M183 — Wszystkie mutacje kart | `done` | 15 kart w I–III i trzy hybrydy według mapy organów; każda zostawia widoczną trwałą cechę. Rozwiązać konflikty wspólnych gniazd i usunąć promieniste obrazy mutacji z aktywnego renderera. | M182; minimalne regresje resolvera, verify, krótki przegląd kart i mieszanych buildów. |
| M184 — Trwałe Awakens i Ascendant | `done` | Dokończyć sześć rdzeni progowych i przejścia na ciele; końcowa forma zostaje po wygaszeniu VFX. Zachować warianty, kosmetykę i rzeczywiste recovery; zastąpić tylne plansze Awakens oraz obracaną ozdobę Ascendant. | M183; verify, smoke sześciu form, drugiego Awakens, pełnego HP, batcha i wariantów. |
| M185 — Integracja i odbiór oprawy | `done` | Pełna macierz krótkiego smoke z kontraktu: Wrota, akcje, śmierć, pauza, restarty, Canvas, reduced motion, EN/PL; samoocena całego zakresu i wizualny odbiór użytkownika. | M184; verify i smoke PASS, odbiór użytkownika i końcowa samoocena zakończone; bez ciężkich E2E i pełnych runów. Bramka fizycznego iOS pozostaje. |

## Ostatnio ukończony przyrost

- Zakres bez nowego milestone’u, `v0.20.0`: animacje Awakens/Ascendant i poprawka fullscreen Safari. Scalone przez PR #27; [stan wydania i walidacja](STATUS.md#wydanie-v0200).

- M181 (`done`) — oprawa „Przed oblężeniem” całej gry, dopracowanie kart i raportu, płynna pętla muzyki oraz centralne ustawienia; wydane w `v0.18.0` przez PR #25. [Szczegóły i walidacja](docs/archive/roadmap/v0.18.0-milestone-181.md), [kontrakt PRD 011](docs/spec/prd-011-infernal-ui.md#aktualizacja-przed-oblężeniem--2026-09-11).

## Zakończony plan — Księga Prób

Źródło: [PRD 014](prd/014-ksiega-prob.md), [kontrakt](docs/spec/trial-book.md). Plan zaakceptowano 2026-09-10, a M173–M180 wykonano w kolejności zależności i wydano w v0.16.0 przez PR #23.

| PRD | Stan planowania | Milestone’y | Stan wykonania |
| --- | --- | --- | --- |
| 014 | `planned` | M173–M180 | Wszystkie `done`; techniczny odbiór zakończony. Pełne playtesty, ocena balansu i sprzęt pozostają ograniczeniami walidacji. |

Szczegółowe cele, kryteria, zależności i walidacja są w [archiwum milestone’ów](docs/archive/roadmap/prd-014-milestones-173-180.md). Nie resetujemy ani nie otwieramy ponownie tego zakresu.

## Zakończony plan — doktryny krucjaty

Źródło: [PRD 013](prd/013-doktryny-krucjaty.md), [kontrakt przyrostu](docs/spec/crusade-doctrines.md). Plan został wykonany na branchu `codex/doktryny-krucjaty` od `8dfaa71` / v0.14.1. Szczegóły kryteriów M167–M172 są w [archiwum](docs/archive/roadmap/prd-013-milestones-167-172.md), a checkpoint i dowody odbioru w [STATUS wydania v0.15.0](https://github.com/growdelan/Hell-Must-Survive/blob/bc078a0a5bd7bf728e9d7116f3a88f35bae37737/STATUS.md). Przyrost scalono przez PR #22.

| PRD | Stan planowania | Milestone’y | Stan wykonania |
| --- | --- | --- | --- |
| 013 | `planned` | M167–M172 | Wszystkie `done`; D01–D05 rozstrzygnięte. Techniczny odbiór zakończony, a balans, pełne playtesty i sprzęt pozostają ograniczeniem do późniejszej weryfikacji. |

Zależności wykonano w kolejności M167 → M168 → M169 → M170 → M171 → M172. Nie resetujemy ani nie otwieramy ponownie tego zakresu.

## Ukończony przyrost v0.14.0

- M162–M166 (`done`) — wydarzenia terenowe z nagrodami, animacjami i kolizjami; odbiór wersji v2/v3 potwierdzony 2026-09-09. [Archiwum szczegółów](docs/archive/roadmap/v0.14.0-milestones-162-166.md), [raport walidacji](docs/validation/terrain-events/README.md).
- Verify po integracji harnessu: 770 testów / 108 plików, oba typechecki i build PASS. Pełne runy on/off, macierz urządzeń i pomiary p50/p95 pozostają ograniczeniem walidacji, nie wynikiem PASS.

- Zakres wydarzeń jest zamknięty; kontrakt znajduje się w [specyfikacji wydarzeń](docs/spec/terrain-events.md), a ograniczenia w [raporcie](docs/validation/terrain-events/README.md). Kolejność M162 → M163 → M164 → M165 → M166 została wykonana.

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
