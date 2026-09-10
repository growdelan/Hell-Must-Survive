# PRD 013 — Doktryny krucjaty

Data: 2026-09-09. Status: wymagania i plan domknięte; implementacja lokalna, odbiór i publikacja w STATUS. Źródło: rozmowa produktowa i jawne zlecenie zaplanowania propozycji „Doktryny krucjaty — przeciwnik zmienia sposób prowadzenia oblężenia”. Plan: [M167–M172](../ROADMAP.md#zakończony-plan--doktryny-krucjaty). Kontrakt: [doktryny](../docs/spec/crusade-doctrines.md).

## Problem i cel

Obecna gra oferuje rozbudowane buildy, lecz jedna arena i stałe fazy krucjaty ograniczają różnorodność sytuacji. Doktryny mają zmieniać priorytety celów i pozycjonowanie Lewiatana oraz wzmacniać wybór między obroną Wrót i wypadem w teren.

Sukces produktowy: gracz rozpoznaje charakter natarcia i potrafi wskazać zmianę swojej taktyki przy tym samym buildzie. To hipoteza do playtestu, nie obecny wynik. Każda z trzech ścieżek ma zachować możliwość zwycięstwa. Po pierwszym playteście obie alternatywy są celowo trudniejszymi wyzwaniami dla profilu rozwijanego Żarem.

## Pierwszy przyrost

- FR-01: obecna krucjata pozostaje dostępnym baseline; dodajemy dwie doktryny oparte na istniejących rolach przeciwników, każda z jednym charakterystycznym rodzajem manewru.
- FR-02: gracz poznaje doktrynę i jej krótki opis przed rozpoczęciem runu. Sposób przypisania określa D02.
- FR-03: doktryna zmienia kompozycję i przestrzenny rozkład natarć. Nie jest wyłącznie mnożnikiem HP lub obrażeń.
- FR-04: manewr ma zapowiedź wskazującą kierunek i rodzaj zagrożenia, bez dodatkowego modala. Sygnał musi być zrozumiały także bez audio i na mobile landscape.
- FR-05: pozostają obecne fazy, długość runu, Gate Drafty, Gabriel; pule i limity ról alternatyw mogą wzrosnąć według zleconego D03 v3, baseline pozostaje bez zmian. Ataki i ruch przeciwników zachowują istniejące reguły; nie budujemy AI formacji.
- FR-06: seed, konfiguracja i rewizja doktryny pozwalają odtworzyć harmonogram w tej samej wersji i profilu wydajności. Replay zachowuje doktrynę; baseline zachowuje dotychczasowe losowania.
- FR-07: pauza zamraża manewr, koniec runu go anuluje, a restart usuwa jego stan. Nowe spawny korzystają ze wspólnych ograniczeń populacji i zwykłego rozliczania śmierci/nagród.
- FR-08: wynik i lokalna telemetria identyfikują doktrynę i faktyczne wykonanie manewrów. Produkcja nie wysyła nowych danych.
- FR-09: nie dodajemy nagród ani bonusu Żaru za sam wybór doktryny. Pakty pozostają odrębną konfiguracją trudności; walidacja musi wykrywać ich niekorzystne interakcje z doktrynami.

## Wybrane doktryny i odłożony kandydat

| Doktryna | Problem taktyczny | Proponowany manewr |
| --- | --- | --- |
| Żelazne Oblężenie | Wyjść do machin czy bronić Wrót przed eskortą? | Skoncentrowane natarcie machin i eskorty z zapowiedzianej krawędzi. |
| Święta Procesja | Rozbić wsparcie czy utrzymywać kontrolę nad skażonym terenem? | Natarcie z kapłanem i egzorcystą w osłonie istniejących jednostek. |
| Łowcy Lewiatana | Zająć się pościgiem czy wrócić do obrony Wrót? | Dwie zapowiedziane grupy z odmiennymi istniejącymi priorytetami celów. |

Wybrana przez użytkownika para: Żelazne Oblężenie i Święta Procesja. Łowcy Lewiatana pozostają poza przyrostem. „Eskorta” oznacza wspólny spawn, nie gwarantowane utrzymywanie szyku. Nie obiecujemy oskrzydlania lub reaktywnego śledzenia gracza bez osobnego projektu AI.

## Poza zakresem

Trzecia doktryna, nowe role i bossowie, nowa arena/demon, Księga Prób, dodatkowa waluta, nowe karty, rebalance wszystkich buildów, adaptacyjna trudność, pathfinding/formacje, backend, rankingi, dzienne wyzwania, zmiany warunków zwycięstwa i mechanik wydarzeń terenowych.

## Ustalone decyzje

- D01 — rozstrzygnięte 2026-09-09: Żelazne Oblężenie (M168) i Święta Procesja (M169).
- D02 — rozstrzygnięte w rozmowie 2026-09-09: ręczny wybór przed runem, obecna krucjata jako domyślna. Użytkownik zaakceptował opis i przeszedł do ustalania dostępności. Gracz zna charakter doktryny, ale nie dokładny harmonogram ani kierunki manewrów; te są seedowane. Seed i RunSession nadal powstają dopiero przy START.
- D03 — zastąpione po playteście przez `doctrines-v3`: użytkownik wybrał trudniejsze wyzwania po pierwszej wygranej. Pierwsze natarcie około 1:00, regularne powtórzenia do finału, wcześniejszy zarezerwowany rdzeń, większe grupy i odrębny rytm. Dalsze strojenie na polecenie użytkownika: napływ +40% do +140% względem baseline, rosnący w każdej fazie, większa pula (144/90) oraz stopniowo rosnące limity rdzenia dla silniejszego profilu. Konflikt odkłada natarcie zamiast je usuwać. Aktualne parametry: [kontrakt D03](../docs/spec/crusade-doctrines.md#d03--parametry-startowe-i-harmonogram). Dawne późne okazje i subtelne wagi v1 nie są kryteriami v3.
- D04a — rozstrzygnięte 2026-09-09: obie doktryny odblokowują się bez opłaty Żarem po pierwszej zapisanej wygranej nad Gabrielem w podstawowej krucjacie. Istniejące profile z takim zwycięstwem otrzymują dostęp od razu, bez odtwarzania dawnych nieudokumentowanych ukończeń. Przed odblokowaniem krótka informacja o warunku; po zwycięstwie komunikat w wyniku.
- D04b — zaakceptowane przez użytkownika 2026-09-09: wspólny Żar, odblokowania Paktów i kosmetyczne mistrzostwo; osobne rekordy doktryn. Nowy run zachowuje konfigurację, losuje seed; replay zachowuje także seed. Oba mają nowy settlement. Szczegóły starego profilu i rekordów w [kontrakcie D04b](../docs/spec/crusade-doctrines.md#d04b--progresja-rekordy-i-powrót-do-gry).
- D05 — zaakceptowane przez użytkownika 2026-09-09: odbiór techniczny (verify, krótki smoke, samoocena) wystarcza do zamknięcia milestone’ów. Pełne playtesty i balans pozostają po stronie użytkownika jako jawne ograniczenie, bez blokowania `done`; bramka sprzętowa publicznego dema pozostaje. [Szczegóły D05](../docs/spec/crusade-doctrines.md#d05--techniczny-odbiór-i-późniejsze-playtesty).

## Odbiór

Technicznie: działające dwie doktryny, zgodność baseline, deterministyczny replay, respektowanie limitów, czytelność sygnałów i brak regresji pauzy, wyników oraz wydarzeń. Ocena produktowa jest odłożona do playtestów użytkownika i nie blokuje technicznego zakończenia. Osobno odnotowujemy wyniki i ograniczenia obu ocen; brak playtestów nie oznacza sukcesu hipotezy produktowej.
