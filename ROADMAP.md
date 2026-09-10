# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Dla nowych prac status `done` wymaga spełnienia kryteriów, walidacji i aktualnego review, jeśli wymagane, zgodnie z [kontraktem flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Historyczne odbiory i jawne odstępstwa zachowują swoje pierwotne zakresy.

Nowe PRD mapuj na milestone’y wraz ze stanem planowania (`partial` / `planned`), bez dublowania już uwzględnionych wymagań. Źródła ukończonych przyrostów są podane w sekcjach poniżej i istniejącym indeksie archiwum; nie rekonstruuj ich jako otwartej pracy. Import harnessu nie tworzy nowego milestone’u produktu ani Milestone 0.

## Aktualny plan — Księga Prób

Źródło: [PRD 014](prd/014-ksiega-prob.md), [kontrakt](docs/spec/trial-book.md). Planowanie od wydania v0.15.0 / `bc078a0`, gałąź `codex/prd-014-ksiega-prob`. Osiem prób i nagrody (tytuły/odznaki) zaakceptowane 2026-09-10. Implementacja nie rozpoczęta.

| PRD | Stan planowania | Milestone’y | Nierozstrzygnięty zakres |
| --- | --- | --- | --- |
| 014 | `planned` | M173–M180 | Brak blokujących TODO; nazwy robocze i układ dopracować bez zmiany kryteriów. Pełne playtesty i sprzęt pozostają ograniczeniem walidacji. |

Realizacja: M173 → M174 → M175 → M176 → M177 → M178 → M179 → M180. Każdy etap pozostaje `planned`; nowy checkpoint dopiero po jawnym rozpoczęciu implementacji, z bieżącym HEAD jako bazą i licznikiem 0. Publikacja PRD 013 jest zamknięta.

### M173 — Zgodny zapis wyboru i osiągnięć Księgi

- Status: `planned`.
- Cel: stary i nowy profil mogą bezpiecznie przechować Księgę, bez utraty istniejącej progresji.
- Zakres: niemutowalny katalog T01–T08 i nagród, typ selekcji/rewizji/parametru T01, opcjonalny blok profilu, walidacja, reset i zamrożony snapshot konfiguracji. Zidentyfikowane reguły dostępu jako czysty resolver z przekazanymi odkryciami.
- Kryteria: stary profil daje pustą Księgę; round-trip zachowuje wybór, ukończenia i zbiór ścieżek T04; nieznane/nielegalne dane nie resetują Żaru, rekordów ani kosmetyki; brak celu nie zmienia seeda/strumieni; wyposażenie dopuszcza tylko zdobyty tytuł; reset profilu obejmuje Księgę.
- Poza zakresem: publiczny ekran wyboru, live progress, zaliczanie i nowe nagrody ekonomiczne.
- Walidacja: verify; regresje odczytu/uszkodzonych danych, snapshotu i braku konsumpcji RNG. Brak smoke, jeśli nie ma zmiany UI.
- Zależności/ryzyka: PRD D01–D03 i v0.15.0; osobny magazyn odkryć synergii nie jest migrowany. Ten etap sam nie udostępnia niedziałających prób.

### M174 — Grywalny Strażnik Wrót

- Status: `planned`.
- Cel: gracz wybiera T02, śledzi HP i otrzymuje jednorazowe zaliczenie po zwycięstwie.
- Zakres: wejście do Księgi w Kuźni, wybór/zdjęcie T02, snapshot przy START, wspólny model podglądu i rozliczenia, kompaktowy HUD/pauza/wynik, atomowy zapis odznaki/tytułu razem z settlementem. Pozostałe cele nie są jeszcze aktywowane. Zapis nagrody jest gotowy; wyposażanie tytułów w M179.
- Kryteria: jedno śledzone zadanie; T02 zaliczane dla HP >=50% końcowego max (bez Ward), tylko po formalnej wygranej; wcześniejszy spadek i leczenie nie blokują; przegrana/brak wyboru/DEV nie zaliczają; duplikat i save-failed nie dają fałszywej nagrody; zwykły Żar pozostaje zgodny; nowy run/replay zachowują legalny cel i zerują postęp live.
- Poza zakresem: pozostałe cele, wyposażanie tytułu i zmiany balansu.
- Walidacja: verify; granice progu, zmienne max HP, porażka, zapis i duplikat, rozdział live/wynik; krótki smoke wyboru, HUD, pauzy i wyniku na desktop/landscape.
- Zależności/ryzyka: M173; bezpieczna integracja z obecnym kontrolerem i ciasnym wynikiem. Nie dodawać osobnego zapisu odznaki.

### M175 — Architekt Zagłady z odkrytą recepturą

- Status: `planned`.
- Cel: gracz świadomie wybiera znaną synergię jako cel T01 i zalicza jej aktywację w wygranym runie.
- Zakres: selektor odkrytych receptur w Księdze, dostęp przy wyborze/START/replay, typowany dowód aktywacji synergii, podgląd i rozliczenie T01.
- Kryteria: brak poznanej receptury blokuje wybór z opisem; nieodkryte składniki nie są ujawniane; po wyborze inna synergia nie zalicza; rzeczywista aktywacja wybranej + wygrana zalicza niezależnie od pierwszego trafienia; brak dowodu/nieznana rewizja zdejmuje cel lub odmawia zaliczenia bez blokowania zwykłego runu/nagród; brak zmian draftu i RNG; nagroda T01 tylko raz niezależnie od wybranej receptury.
- Poza zakresem: gwarantowane karty, nowe synergie i migracja odkryć.
- Walidacja: verify; legalność receptury/replay, nieprawidłowy cel, aktywacja kontra składniki, brak RNG; krótki smoke selektora i komunikatu postępu.
- Zależności/ryzyka: M174; istniejący `SynergyDiscovery` przechowuje odkrycia niezależnie od meta. Dostępność nie wymaga wcześniejszego uruchomienia synergii.

### M176 — Próby wydarzeń terenowych

- Status: `planned`.
- Cel: T03, T05 i T06 nagradzają poprawnie ukończone wydarzenie w wygranym runie.
- Zakres: podłączenie istniejących podsumowań Ołtarza, Grzesznika i Relikwiarza do wspólnej oceny i prezentacji prób.
- Kryteria: T03 wymaga success i tier 3; T05/T06 wymagają success właściwego rodzaju; expired/skipped/cancelled/active i sama zapowiedź nie zaliczają; sukces innego wydarzenia nie zalicza; porażka po wydarzeniu nie zapisuje próby; tylko wybrany cel otrzymuje nagrodę; pauza i zamknięcie runu nie dublują zdarzeń.
- Poza zakresem: zmiany wydarzeń, harmonogramu, nagród i wymuszanie spawnu na potrzeby zadania.
- Walidacja: verify; tabela sukcesów i niepowodzeń typów wydarzeń oraz granica tier 2/3; krótki smoke w kontrolowanych oknach, bez pełnego runu.
- Zależności/ryzyka: M175; korzystać z autorytatywnego outcome, nie z wizualnego postępu rytuału.

### M177 — Trzy Oblicza między runami

- Status: `planned`.
- Cel: T04 zachowuje trzy różne zwycięskie pierwsze Awakens i daje nagrodę dopiero po komplecie.
- Zakres: zbiór zaliczonych ścieżek, pokazanie zapisanych i bieżącej, integracja z pierwszym Awakens w audycie, końcowe rozliczenie.
- Kryteria: trzy różne pierwsze Awakens dają 3/3; powtórzona ścieżka nie zwiększa zbioru; Ascendant i kolejne Awakens nie zastępują pierwszego; porażka/brak audytu/brak T04 nie dopisują; zmiana celu i reload zachowują zapisane kroki; duplikat i save-failed nie dają kroku/nagrody; dawna historia profilu nie jest zaliczana.
- Poza zakresem: automatyczne liczenie wszystkich wygranych, nowe ścieżki i wymóg Ascendant.
- Walidacja: verify; sekwencja trzech różnych i powtarzanych ścieżek, porażka pomiędzy, reload i zapis; krótki smoke 0/3, 2/3 oraz wyniku 3/3 na profilu RAM.
- Zależności/ryzyka: M176; rozdzielić kandydata live od zatwierdzonego zbioru, nie odtwarzać pierwszej ścieżki z punktów builda.

### M178 — Próby obu doktryn

- Status: `planned`.
- Cel: T07/T08 stawiają jawny cel zwycięstwa w odpowiedniej doktrynie bez mieszania ich rekordów.
- Zakres: dostępność i konflikt celu z konfiguracją, zdejmowanie niezgodnego celu, wynik dla Oblężenia i Procesji.
- Kryteria: świeży profil nie może obejść blokady przez wybór/replay; T07 liczy tylko iron-siege, T08 tylko holy-procession; fallback doktryny nie zalicza alternatywy; zmiana na niewłaściwą doktrynę zdejmuje próbę z komunikatem; pozostałe cele działają we wszystkich legalnych doktrynach; rekordy baseline/alternatyw i ekonomia zachowują zasady PRD 013.
- Poza zakresem: dodatkowe doktryny, bonus trudności i nowe rekordy prób.
- Walidacja: verify; macierz dwóch celów i trzech doktryn, stary/nowy profil, restart/fallback; krótki smoke blokad i wyboru.
- Zależności/ryzyka: M177; wynik musi używać faktycznie uruchomionej doktryny, nie starej etykiety selektora.

### M179 — Wyposażanie zdobytych tytułów

- Status: `planned`.
- Cel: ukończenia mają trwałą prezentację, a gracz może wyposażyć jeden zdobyty tytuł i go zdjąć.
- Zakres: wybór tytułu w Księdze, prezentacja w Kuźni i wyniku, odznaki wszystkich ośmiu prób, snapshot tytułu runu, oznaczenie ukończonej próby bez ponownej nagrody.
- Kryteria: tylko zdobyty tytuł daje się wyposażyć; nowa nagroda nie zmienia wyposażenia automatycznie; reload zachowuje wybór; błąd zapisu nie przedstawia nowego wyposażenia jako utrwalonego; zdjęcie działa; korona Lewiatana i odznaki Potępienia pozostają; wynik rozróżnia wyposażony tytuł runu i nowo zdobytą nagrodę; najdłuższy tekst nie zasłania przycisków.
- Poza zakresem: nowe skiny/rastery, tytuł nad postacią, nowy system slotów i bonusy siły.
- Walidacja: verify; regresje wyposażenia/snapshotu/zapisu i realistycznego najdłuższego wyniku; krótki smoke focus/gamepad/dotyk/landscape, reduced motion.
- Zależności/ryzyka: M178; nie mieszać nowych tytułów z istniejącymi identyfikatorami aury/korony.

### M180 — Odbiór integracji Księgi Prób

- Status: `planned`.
- Cel: cały przyrost daje spójny wybór, podgląd, wynik i zapis bez regresji gry.
- Zakres: integracja ośmiu celów z istniejącą kolekcją, doktrynami, modalami, replay i profilem; samoocena pełnego diffu PRD 014 i usunięcie blokerów; aktualna dokumentacja i ograniczenia w STATUS.
- Kryteria: AC-01–AC-07 PRD spełnione; verify i krótki smoke PASS, aktualna samoocena bez blokerów; gra bez celu zachowuje seedy i zwykłą progresję; stary profil, brak storage, DEV i uszkodzony cel nie dają fałszywych nagród; nowy run/replay nie przenoszą live progress; brak nierozstrzygniętych TODO wpływających na zachowanie.
- Poza zakresem: ciężkie E2E, pełne runy, globalny rebalance, fizyczne pomiary bez zlecenia, commit/push.
- Walidacja: verify; połączony krótki smoke desktop i emulowane 844×390, dostępność/modale/długi wynik/tytuł; samoocena całego przyrostu od jego bazy. Pełne playtesty, szansa uzyskania draftu, p50/p95 i sprzęt pozostają ograniczeniami, nie PASS; publiczne demo nadal wymaga sprzętu.
- Zależności/ryzyka: M179; kontrola integracji nie zastępuje produktowej oceny zabawy przez użytkownika.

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
