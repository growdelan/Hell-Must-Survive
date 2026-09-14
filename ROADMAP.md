# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów i walidacji zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktywny plan

### PRD 016 — Czytelne cooldowny Wrót

Kontrakt: [cooldowny Wrót](docs/spec/gate-cooldowns.md). Kolejność M210 → M211 → M212; wszystkie wykonywane w jednym przebiegu bez potwierdzeń użytkownika. NEXT-B pozostaje odroczony.

### M210 — Autorytatywne snapshoty cooldownów (`done`)

- Cel i zakres: cztery publiczne cykle runtime’ów z numerem aktywacji i długością rozpoczętego cyklu; kwalifikacja z aktualnego profilu.
- Kryteria: brak sztucznego cyklu przy braku celu/randze; pauza i reset zgodne z mechaniką; próg >3000 ms i techniczne limity poprawnie rozdzielone.
- Walidacja: regresje runtime’ów, testy snapshotu i kwalifikacji, verify.
- Poza zakresem: balans, nowe efekty. Ryzyko: Paszcza uruchamia cykl przed zamknięciem szczęki.

### M211 — Radialne ikony przy kompasie (`done`)

- Cel i zakres: ikony kart, jeden/dwa rzędy, stała kolejność, EN/PL i dostępne nazwy.
- Kryteria: ikony wyłącznie podczas cyklu; radialne zaciemnienie, wyróżnienie rzeczywistej aktywacji, reduced motion, fallback zasobów i cleanup.
- Walidacja: test modelu prezentacji, verify i smoke układu.
- Poza zakresem: nowy panel i sekundy. Zależność: M210; ryzyko: mały landscape i dotyk.

### M212 — Integracja HUD i cyklu runu (`done`)

- Cel i zakres: połączenie snapshotów z HUD, restart/replay, modale i końcowa regresja.
- Kryteria: wszystkie cztery efekty osiągalne, brak ikon technicznych limitów, brak przesuwania czasu w pauzie i przenoszenia stanu między runami.
- Walidacja: pełne verify, krótki smoke EN/PL WebGL/Canvas, szeroki/mały landscape, pauza i restart.
- Poza zakresem: ciężkie E2E i publikacja. Zależności: M210–M211; fizyczny sprzęt pozostaje niezbadany.

### Indeks PRD 015

| Część | Stan | Milestone’y / następny krok |
| --- | --- | --- |
| F0/E0/V1 | `done` | M186–M206; [archiwum](docs/archive/roadmap/prd-015-milestones-186-206.md) |
| NEXT-A | `done` | M207–M209; [archiwum](docs/archive/roadmap/prd-015-next-a-m207-209.md), commit `f006be2` |
| NEXT-B / LATER | `partial`, odroczone | Brak milestone’ów; poza PRD 016 |
| PRD 016 | `done` | M210–M212 powyżej; verify i smoke techniczny PASS |

## Ukończone przyrosty

Wszystkie poniższe milestone’y są `done`. Szczegółowe mapowania PRD, warunki odbiorów, raporty i linki do kontraktów zachowuje [indeks zamkniętych przyrostów](docs/archive/roadmap/2026-09-13-completed-index.md).

| Wydanie / zakres | Ukończona praca | Szczegóły |
| --- | --- | --- |
| <a id="ukończone-poprawki-v0211"></a>v0.21.1 | Oczyszczenie atlasów i usunięcie stałej szczęki Devouring Maw; bez nowego milestone’u | [STATUS](STATUS.md#wydanie-v0211--czyste-animacje) |
| <a id="ukończony-przyrost--anatomia-lewiatana-v0210"></a>v0.21.0 | M182–M185 — anatomia Lewiatana | [Archiwum](docs/archive/roadmap/v0.21.0-milestones-182-185.md) |
| <a id="ostatnio-ukończony-przyrost"></a>v0.20.0 | Animacje przemian i fullscreen Safari; bez nowego milestone’u | [Indeks](docs/archive/roadmap/2026-09-13-completed-index.md) |
| v0.19.0 | EN/PL i kompaktowe menu; bez nowego milestone’u | [Historia odbioru](https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/STATUS.md) |
| v0.18.0 | M181 — „Przed oblężeniem” | [Archiwum](docs/archive/roadmap/v0.18.0-milestone-181.md) |
| <a id="zakończony-plan--księga-prób"></a>v0.16.0 / PRD 014 | M173–M180 — Księga Prób | [Archiwum](docs/archive/roadmap/prd-014-milestones-173-180.md) |
| <a id="zakończony-plan--doktryny-krucjaty"></a>v0.15.0 / PRD 013 | M167–M172 — doktryny krucjaty | [Archiwum](docs/archive/roadmap/prd-013-milestones-167-172.md) |
| <a id="ukończony-przyrost-v0140"></a>v0.14.0 | M162–M166 — wydarzenia terenowe | [Archiwum](docs/archive/roadmap/v0.14.0-milestones-162-166.md) |
| <a id="wydanie-v0130"></a><a id="drobne-poprawki-po-m161"></a><a id="ukończony-plan-prd-012"></a>v0.13.0 / PRD 012 | M159–M161 — druga trójka synergii i skróty kolekcji | [Archiwum](docs/archive/roadmap/v0.13.0-milestones-159-161.md) |
| <a id="ostatnio-ukończone-przyrosty"></a>v0.12.0 / PRD 012 | M151–M158 — pierwsze synergie, kolekcja i kwalifikacja | [Archiwum](docs/archive/roadmap/v0.12.0-milestones-151-158.md) |
| <a id="wcześniej-ukończone-przyrosty"></a>v0.10.0–v0.11.2 | M135–M150 — UI, fullscreen i warstwy Wrót | [Archiwum](docs/archive/roadmap/v0.10.0-v0.11.2-milestones-135-150.md) |
| v0.9.0 | M122–M134 — meta-progresja | [Archiwum](docs/archive/roadmap/v0.9.0-milestones-122-134.md) |
| v0.8.4–v0.8.5 | M119–M121 — świat i muzyka | [Archiwum](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md) |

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
