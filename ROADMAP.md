# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów i walidacji zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktywny plan

### PRD 015 NEXT-A — synergie do zagrania i portret buildu

Źródło: [PRD 015 §25](prd/015-zywe-pieklo.md#sec-25). Kontrakt wykonawczy: [NEXT-A](docs/spec/hell-roots-next-a.md). Zakres rozwija istniejące sześć synergii i pipeline anatomii Lewiatana; nie dodaje synergii, kart, nagród, walut ani zmian balansu. M186–M206 pozostają `done` w [archiwum PRD 015](docs/archive/roadmap/prd-015-milestones-186-206.md), a produkcyjne V1 Żywego Piekła jest domyślnie włączone z rollbackiem `VITE_HELL_ROOTS_ENABLED=0`.

| PRD / część | Stan planowania | Milestone’y repo | Warunek wykonania |
| --- | --- | --- | --- |
| 015 F0 / E0 / V1 | `done` | M186–M206 | Zakres opublikowany; szczegóły w archiwum |
| 015 NEXT-A | `done` | M207–M209 | Wdrożone i zweryfikowane bez bramek odbioru użytkownika |
| 015 NEXT-B / LATER | `partial` (odroczone) | Brak milestone’ów | Osobna specyfikacja i jawne zlecenie |
| 016 — cooldowny Wrót | `partial` (uzgodnione PRD, niezaplanowane) | Brak milestone’ów | Poza przebiegiem NEXT-A |

Kolejność: M207 → M208 → M209. Każdy milestone ma kompletne kryteria techniczne, testy i dostępny smoke wykonywane przez agenta od początku do końca. Playtest użytkownika jest późniejszym źródłem danych ergonomicznych, nie warunkiem `done`. Wspólna walidacja: `./scripts/verify.sh`, `git diff --check` i krótki smoke przeglądarkowy opisany w kontrakcie; bez ciężkiego E2E i bez fizycznych urządzeń.

### M207 — NEXT-A — Stany użycia i metryki synergii (`done`)

- Cel: Gracz rozróżnia skompletowanie receptury, spełnianie warunku i rzeczywiste wykorzystanie każdej istniejącej synergii.
- Zakres: Addytywne liczniki warunku w `SynergyCounter`; zamrożony, tylko do odczytu snapshot sześciu synergii; wspólny model `collecting` / `ready` / `triggered`; panel Synergie i wynik EN/PL z praktycznym warunkiem, liczbą realnych proców oraz czasem od skompletowania do pierwszego proca.
- Kryteria: Wszystkie sześć runtime’ów rejestruje warunek w istniejącym punkcie decyzji i nie liczy technicznych ticków. Odrzucenie przez limit może zwiększyć warunek/rejected, ale nie `triggers`. Panel pokazuje własność składników, stan gotowości albo realne użycie; brak proca nie udaje czasu zero. Pauza nie przesuwa czasów, a obrażenia, cele, cooldowny, RNG i wyniki pozostają zgodne z bazą.
- Poza zakresem: Nowa synergia, bufor/synchronizacja ataków, balans, publiczna telemetria, backend i nowy zapis profilu.
- Walidacja: Testy sześciu adapterów i czystego modelu prezentacji, regresje dotychczasowych wyników, `./scripts/verify.sh`.
- Zależności / ryzyka: Pierwszy milestone; różne runtime’y mają różne punkty warunku, więc nie wolno zastąpić ich heurystyką w scenie.

### M208 — NEXT-A — Kontekstowa wskazówka w miejscu działania (`done`)

- Cel: Aktywna, jeszcze niewyzwolona synergia mówi podczas walki, co gracz może świadomie zrobić.
- Zakres: Jedna kompaktowa wskazówka z istniejącą ikoną, nazwą i praktycznym warunkiem; anchor Wrót albo Lewiatana zgodnie z kontraktem; stabilna rotacja kandydatów co 5000 ms aktywnego czasu, priorytet modali/komunikatu aktywacji, EN/PL, reduced motion i cleanup.
- Kryteria: Wskazówka pojawia się wyłącznie dla skompletowanej synergii bez pierwszego realnego proca, najwyżej jedna naraz; znika po procu, resetcie lub utracie sceny. Pauza zamraża rotację. Nie zasłania telegraphów, alarmu Wrót i joysticka, nie przechwytuje pointera/klawiatury/gamepada i nie tworzy zegara mechaniki. Wszystkie sześć tekstów oraz oba anchory są osiągalne deterministycznie.
- Poza zakresem: Panel sterowania synergiami, wskazywanie konkretnego celu, kamera śledząca, nowe VFX/SFX i zmiana kolejki istniejących modalów.
- Walidacja: Test selekcji/rotacji/ukrywania, verify oraz smoke WebGL 1280×720 i 844×390 w EN/PL, pauzie i reduced motion.
- Zależności / ryzyka: Po M207; jeden komunikat i zniknięcie po pierwszym procu ograniczają hałas wizualny.

### M209 — NEXT-A — Portret rzeczywistego końcowego buildu (`done`)

- Cel: Ekran wyniku pokazuje anatomię Lewiatana z faktycznie zakończonego runu i jeden oparty na danych wyróżnik.
- Zakres: Minimalny niemutowalny snapshot końcowej anatomii w `RunResult.build`; wspólny kontrakt renderera dla RunScene/ResultScene; statyczny portret z istniejących rdzeni i organów; deterministyczny wyróżnik najczęściej użytej synergii albo dominującej ścieżki; kompatybilny fallback starszego wyniku.
- Kryteria: Mieszany build zachowuje rangi organów, pierwszy rdzeń Awakens, wariant i rdzeń Ascendant zgodnie z `resolveLeviathanAnatomy`. Portret mieści się w ramie, działa w WebGL/Canvas i reduced motion, a brak nowych pól pokazuje bezpieczną bazę. Wyróżnik ma stabilne remisy i nie zmienia nagród, settlementu, replaya ani profilu.
- Poza zakresem: Redesign Lewiatana, nowe atlasy, ranking, screenshot do pobrania, social sharing i animacje ataku na wyniku.
- Walidacja: Test snapshotu/restrukcji anatomii i wyróżnika, regresje wyniku/replaya, verify oraz smoke ResultScene z mieszanym buildem w WebGL/Canvas i małym landscape.
- Zależności / ryzyka: Po M207–M208; istniejący paginator może dodać stronę raportu, a skala portretu wymaga kontroli skrajnego buildu.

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
