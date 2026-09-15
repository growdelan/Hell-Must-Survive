# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów i walidacji zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktywny plan

### M220 — Niezależne organy i czytelny strzał (`done`)

- Źródło: poprawki uzgodnione w rozmowie 2026-09-15; [O17-D08](docs/spec/hell-roots-organs.md#o17-d08--niezależne-cykle-po-playteście). Zastępuje model wspólnego ataku M214/M216, bez ponownego wykonywania historycznych etapów.
- Kolejność: (1) niezależne cykle Płuca/Gardzieli i integracja synergii, (2) strzał, gotowość, karty PL/EN i demo, (3) regresje oraz integracyjny smoke. Wszystko bez ręcznych bramek.
- Kryteria: tłum przy Wrotach nie blokuje organów; Płuco strzela tylko po przejściu, nie traci przygotowania po strzale Wrót; cooldowny organów 150% bazowych, pauza/reset/odłączenie poprawne; niezmienione obrażenia, pula pocisków i nagrody; wyraźny rasterowy wyrzut z dyszy; karty bez nakładania opisów, aktualne wskazówki i łatwy test trzech organów.
- Walidacja: regresje niezależnych cykli, pełnej puli, zamrożonych telegraphów, synergii i prezentacji; verify; smoke PL/EN 1280×720/844×390, WebGL/Canvas i reduced motion. Poza zakresem: Pulse, nowe typy organów, pełny balans, ciężkie E2E, sprzęt i publikacja.
- Wynik: 904 testy / 132 pliki, TypeScript, build i harness PASS. Krótki smoke cykli, pauzy, odłączenia, nowego runu oraz tekstów PL/EN; zakres i ograniczenia w STATUS. Bez niezależnego review i publikacji.

### PRD 017 — Organy Żywego Piekła

Źródło: [PRD 017](prd/017-organy-zywego-piekla.md). Kontrakt: [organy](docs/spec/hell-roots-organs.md). M213–M219 `done`, wykonane kolejno jednym ciągiem; wynik i ograniczenia w [STATUS](STATUS.md). Agent sam dobiera i weryfikuje parametry oraz produkcyjne grafiki; bez zatwierdzania storyboardu, pilota, ręcznych odbiorów i osobnego GO. Pełne playtesty, sprzęt, ciężkie E2E i p50/p95 poza zakresem, nie są bramkami `done`. Publikacja osobno. Brak wymogu niezależnego review w tym planie.

### M213 — Trzy niezależne miejsca w sieci (`done`)

- Cel/zakres: typowane organy, deterministyczne rozmieszczenie i wieloodbiorcza sieć z zachowaniem Pulse.
- Kryteria: najwyżej jeden organ/typ; ranga 0 nie tworzy organu; brak miejsca daje fallback; rozłączne strefy; odłączenie jednego nie wyłącza pozostałych; identyczny seed i wejścia dają identyczne miejsca; Pulse-only zachowuje dotychczasowe położenie i routing.
- Walidacja: testy rozmieszczenia, sieci i regresja Pulse; verify. Wynik weryfikowalny przez snapshot domeny.
- Poza zakresem: nowe ataki i oprawa. Ryzyko: zajęcie starego miejsca Pulse; rezerwacja opisana w kontrakcie.

### M214 — Kierunkowa salwa Płuca (`done`)

- Cel/zakres: przejście ruchem przygotowuje jeden ostrzał z organu, integracja runtime i sceny z diagnostycznym podglądem DEV.
- Kryteria: pełne przejście, nie postój, ustala sektor; TTL i zastąpienie działają; pusty sektor wraca do Wrót; pełna pula nie zużywa przygotowania; Ascended zachowuje jedną salwę; lecące pociski nadal rozliczają wszystkie cele.
- Walidacja: regresje przejścia, fallbacku, puli i impactu; verify i krótki smoke DEV.
- Poza zakresem: Gardziel i finalne rastry. Zależność: M213; ryzyko: filtr sektora odcinający obrażenia pocisków w locie.

### M215 — Wyraziste Płuco w normalnym runie (`done`)

- Cel/zakres: kompletny rasterowy organ Płuca, animacje stanów, kierunek, preload, EN/PL i krótka wskazówka.
- Kryteria: sylwetka i kierunek czytelne przy rzeczywistej skali; bez prostokątnego tła, skoków pivotu i stałych strzałek; w normalnym runie organ pojawia się po zdobyciu artylerii i modalach; odłączenie/przygotowanie/wystrzał rozpoznawalne również reduced motion; budżety kontraktu spełnione.
- Walidacja: agent ogląda assety i stany w WebGL/Canvas, 1280×720 i 844×390; verify, rozmiar i pochodzenie assetów.
- Poza zakresem: akceptacja grafiki przez użytkownika, redesign areny. Zależność: M214; ryzyko: oprawa zasłania cele.

### M216 — Ugryzienie Gardzieli z pierwszeństwem Wrót (`done`)

- Cel/zakres: stały punkt pułapki, jeden wybór emitera przed telegraphem, istniejący cykl paszczy; podgląd DEV.
- Kryteria: wróg nad Gardzielą wystarcza bez gracza; Wrota wygrywają jednoczesną kwalifikację; telegraph nie przeskakuje po odłączeniu; regular/elite/boss i tar Ascended zgodne z profilem; brak podwójnego pożarcia/cyklu.
- Walidacja: testy priorytetu, granicy telegraphu, klas celów i resetu; verify i smoke DEV.
- Poza zakresem: dodatkowe przyciąganie i finalne rastry. Zależność: M215; ryzyko: drugi cast na klatce zamknięcia.

### M217 — Wyrazista Gardziel w normalnym runie (`done`)

- Cel/zakres: nowy rasterowy organ Gardzieli, zapowiedź/zamknięcie/odpoczynek, preload i EN/PL.
- Kryteria: odmienna od Pulse/Płuca, stale rozpoznawalna paszcza w ziemi; animacja odpowiada rzeczywistemu biteRadius i czasowi; brak drugiej dekoracyjnej paszczy przy tym samym ataku; zdobycie Maw ujawnia organ po modalach; reduced motion zachowuje zapowiedź i zamknięcie.
- Walidacja: agent ogląda wszystkie stany, WebGL/Canvas i oba rozmiary; verify, kontrola budżetu i pochodzenia grafik.
- Poza zakresem: storyboard do odbioru i nowe efekty kontroli. Zależność: M216; ryzyko: pomylenie paszczy z bezpieczną dekoracją.

### M218 — Synergie i informacja o rzeczywistym emiterze (`done`)

- Cel/zakres: przestrzenna integracja Żywej Artylerii/Paszczy Otchłani, istniejących wskazówek i cooldownów z organami.
- Kryteria: jajo ocenia rzeczywisty impact przed on-kill; pull kieruje do rzeczywistego telegraphu; jedna aktywacja i nagroda; inne aury nie teleportują się; bez dodatkowych ikon cooldownu; wskazówki i karty EN/PL opisują prawdziwe miejsca i akcje.
- Walidacja: minimalne regresje obu synergii, cooldownów i atrybucji; verify i smoke przy organie oraz Wrotach.
- Poza zakresem: nowe receptury, panel i statystyki. Zależność: M217; ryzyko: stary anchor Wrót w podpowiedzi o organie.

### M219 — Zintegrowany cykl runu z trzema organami (`done`)

- Cel/zakres: wspólny preset DEV i końcowa kwalifikacja normalnego runu, cleanup oraz rollback całego dodatku przez istniejącą flagę.
- Kryteria: trzy interakcje osiągalne bez wymuszania draftu w produkcji; pauza/modale/restart/replay bez przeniesionego stanu; wyłączenie hell roots zachowuje bazowe ataki; brak błędów konsoli, pustych assetów i pozostawionych listenerów; wszystkie kryteria PRD 017 pokryte testem lub smoke.
- Walidacja: pełne verify, krótki smoke EN/PL WebGL/Canvas w obu rozmiarach, mute/reduced motion i porównanie off/Pulse-only/całość w kontrolowanym scenariuszu; jawne ograniczenia w STATUS.
- Poza zakresem: ciężkie E2E, pełny run, sprzęt, p50/p95, commit/push. Zależność: M218; ryzyko: techniczne PASS nie dowodzi globalnego balansu.

### Indeks PRD 015

| Część | Stan | Milestone’y / następny krok |
| --- | --- | --- |
| F0/E0/V1 | `done` | M186–M206; [archiwum](docs/archive/roadmap/prd-015-milestones-186-206.md) |
| NEXT-A | `done` | M207–M209; [archiwum](docs/archive/roadmap/prd-015-next-a-m207-209.md), commit `f006be2` |
| NEXT-B / pozostałe LATER | `partial`, odroczone | Dwa organy wydzielone do PRD 017; reszta bez milestone’ów |
| PRD 016 | `done` | M210–M212; [plan i odbiór](docs/archive/roadmap/prd-016-m210-212.md), commit `73f0590` |
| PRD 017 | `done` | M213 sieć; M214–M215 Płuco; M216–M217 Gardziel; M218 synergie/HUD; M219 integracja |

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
