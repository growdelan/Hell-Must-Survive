# PRD 014 — Księga Prób

Data: 2026-09-10. Status: zakres produktowy uzgodniony; plan zapisany jako [M173–M180](../ROADMAP.md#zakończony-plan--księga-prób) i [kontrakt](../docs/spec/trial-book.md), stan implementacji i odbioru określają ROADMAP i STATUS.

## Kontekst, odbiorcy i problem

Gra ma rozbudowane buildy, sześć synergii, wydarzenia i doktryny, ale nie prowadzi gracza przez opcjonalne cele wykorzystujące te mechaniki. Księga Prób daje graczom wracającym do Kuźni konkretny powód do kolejnego podejścia oraz trwały ślad wykonania celu. Rozwija istniejące mistrzostwo, bez zastępowania jego koron, rekordów ani odznak Potępienia.

Źródło pomysłu: punkt 2 zadania „rozbudowa v2”. Użytkownik 2026-09-10 zlecił osobny PRD i milestone’y po wydaniu v0.15.0 oraz zaakceptował poniższe nagrody i osiem prób.

## Cel i oczekiwany rezultat

- Przed runem gracz świadomie wybiera maksymalnie jedną próbę i rozumie warunki zaliczenia.
- W runie widzi postęp; po zwycięstwie dostaje wiarygodny wynik próby oraz trwałą odznakę i tytuł.
- Cel ma zachęcać do korzystania z mechanik, bez grindów zabójstw, bonusów siły ani obowiązków kalendarzowych.
- Hipoteza produktowa: próby skłaniają do wcześniej pomijanych buildów i decyzji. Techniczne testy nie dowodzą jej prawdziwości.

## Ustalenia zaakceptowane przez użytkownika

- D01: tytuły i odznaki ukończenia, bez wzmacniania postaci.
- D02: osiem prób z tabeli; każda liczy się tylko po wyborze przed runem. Nie zaliczamy dawnych wyników.
- D03: próg Strażnika to co najmniej 50% końcowego maksymalnego HP Wrót; ścieżkę w Trzech Obliczach wyznacza pierwsze Awakens.

| ID | Nazwa robocza / tytuł nagrody | Warunek |
| --- | --- | --- |
| T01 | Architekt Zagłady | Aktywuj wybraną przed runem, już odkrytą synergię i wygraj. |
| T02 | Strażnik Wrót | Wygraj z HP Wrót ≥50% ich końcowego maksymalnego HP. |
| T03 | Pan Rytuału | Ukończ Ołtarz Nienasycenia na III progu i wygraj ten run. |
| T04 | Trzy Oblicza | Wygraj osobne runy z każdą z trzech ścieżek jako pierwszym Awakens, za każdym razem z wybraną T04. |
| T05 | Wyzwoliciel Potępionych | Uwolnij Spętanego Grzesznika i wygraj ten run. |
| T06 | Łamacz Relikwii | Przechwyć Krucjatę Relikwiarza i wygraj ten run. |
| T07 | Pogromca Oblężenia | Wygraj w Żelaznym Oblężeniu z wybraną T07. |
| T08 | Koniec Procesji | Wygraj w Świętej Procesji z wybraną T08. |

## Przepływy i wymagania funkcjonalne

- FR-01: Księga pokazuje dostępne, zablokowane i ukończone próby, jasny warunek, nagrodę i postęp. Wybór jest opcjonalny, można wybrać „Bez próby”. Zmiana przed startem nie usuwa zapisanych osiągnięć.
- FR-02: START zamraża wybraną próbę i jej parametry na cały run. Nie można zmienić celu w trakcie ani zaliczyć innego celu przy okazji. Próba nie wpływa na seed, oferty, fale, obrażenia ani nagrody bojowe.
- FR-03: Dla T01 gracz sam wskazuje jedną odkrytą recepturę. Nie losujemy celu i nie ujawniamy składników nieodkrytych synergii. Nie gwarantujemy otrzymania potrzebnych kart.
- FR-04: W runie śledzimy jeden cel. Osiągnięcie warunku mechaniki oznacza „warunek spełniony — wygraj”, a nie trwałe ukończenie przed wynikiem. T02 pokazuje aktualny udział HP i możliwość jego zmiany do końca runu.
- FR-05: Wszystkie zaliczenia wymagają formalnego zwycięstwa. Porażka, wyjście, restart lub odświeżenie nie dopisują częściowego postępu bieżącego runu. Zapisane wcześniej ścieżki T04 pozostają; ta sama ścieżka nie zwiększa postępu drugi raz.
- FR-06: Każda próba daje jednorazową odznakę i tytuł o tej samej nazwie; nie daje Żaru, kart ani statystyk. Ukończone próby można powtórzyć bez kolejnej nagrody. Jedna T01 jest ukończona po sukcesie z dowolną wybraną legalną synergią, nie sześć osobnych zaliczeń.
- FR-07: Nagrody i postęp są lokalne, wspólne dla obecnej zawartości i doktryn. Zapis zachowuje stary profil i jest odporny na ponowne rozliczenie tego samego wyniku. Brak zapisu nie może być przedstawiony jako trwały sukces.
- FR-08: Nowy run oraz replay zachowują cel, o ile nadal jest obsługiwany i dostępny; nowy run losuje seed, replay zachowuje seed. Oba mają nowy settlement. Nieobsługiwany cel jest zdejmowany z komunikatem, bez blokowania normalnej gry.
- FR-09: Tytuły można wyposażać i zdejmować; odznaki pozostają przy ukończonych próbach. Nie zastępują obecnej kosmetyki Lewiatana. Tytuł jest widoczny w Kuźni i wyniku.
- FR-10: Klawiatura, gamepad, dotyk, landscape, pauza, modale i reduced motion zachowują istniejące kontrakty. HUD próby nie zasłania doktryny, kompasu, Corruption ani kolekcji.

## Rozwiązania przyjęte do planowania

Poniższe doprecyzowania projektowe wynikają z istniejącej gry; nie są dodatkowymi ustaleniami z wywiadu:

- Księga jest działem Kuźni, dostępnym wraz z nią po pierwszym formalnym wyniku; nie zmieniamy pierwszego startu nowego profilu. T07/T08 wymagają odblokowanej i wybranej odpowiedniej doktryny, pozostałe próby dopuszczają każdą dostępną doktrynę i Pakty.
- T01 odblokowuje się po poznaniu dowolnej pełnej receptury według istniejącej kolekcji; sprawdzamy to także przy START/replay. Tytuły wybiera się pojedynczo; domyślnie brak, bez automatycznego wyposażania nowej nagrody.
- Dawnych zwycięstw, koron i statystyk nie przeliczamy na postęp Księgi. Reset profilu usuwa Księgę razem z profilem, zachowując dotychczasową odrębną politykę odkryć receptur.
- Odznaki używają wspólnej oprawy UI i tekstu; nowe animowane lub rasterowe kosmetyki postaci nie są potrzebne w tym przyroście.

## Kryteria akceptacji

- AC-01: wszystkie osiem prób jest reprezentowanych w Księdze, a wybór/brak wyboru, blokady i cel T01 działają przed startem i po ponownym otwarciu aplikacji.
- AC-02: dla każdej próby istnieje dodatni i realistyczny ujemny przypadek rozliczenia; T02 rozróżnia wynik poniżej, równy i powyżej 50%, T03 wymaga sukcesu III progu, T04 dokładnie trzech różnych pierwszych Awakens.
- AC-03: po wybranej i ukończonej próbie profil zawiera odznakę/tytuł; porażka, brak wyboru, DEV i duplikat nie przyznają nagrody. Awaria zapisu nie pokazuje trwałego sukcesu ani nie zmienia salda częściowo.
- AC-04: stary profil ładuje się bez utraty Żaru, rekordów, Paktów i kosmetyki; nieznana próba/rewizja nie blokuje runu ani zwykłego rozliczenia.
- AC-05: T04 zachowuje zapisane kroki między runami i zmianami celu; pozostałe próby nie zachowują częściowego postępu. Kolejny wybór ukończonej próby nie daje ponownej nagrody.
- AC-06: wybór, postęp, wynik, wyposażenie tytułu i replay przechodzą krótki smoke desktop/emulowany landscape, także przy modalach i długim wyniku.
- AC-07: verify oraz samoocena całego przyrostu bez problemów blokujących; pełne playtesty, p50/p95 i fizyczne urządzenia raportowane osobno jako ograniczenia, bez deklarowania PASS. Bramki publicznego dema pozostają.

## Poza zakresem i ograniczenia

Nowa waluta, premie siły/Żaru, rankingi i backend, konta/cloud, dzienne/tygodniowe rotacje, automatyczne śledzenie wielu prób, modyfikowanie draftów pod cel, nowe role/arena/demon, tytuły nad postacią w walce, nowe skiny/animacje, przebudowa osiągnięć i import starych wyników. Stos TypeScript + Phaser 3 + Vite + npm pozostaje; brak potrzeby nowych zależności.

## Ryzyka i otwarte pytania

- RNG draftów i położenie wydarzeń mogą utrudnić próbę; użytkownik oceni zabawę w pełnych playtestach. Nie wyrównujemy tego siłą postaci ani gwarantowaną kartą.
- Rozbudowany HUD/wynik wymaga ograniczenia tekstu i sprawdzenia landscape; odznaka nie może polegać wyłącznie na kolorze.
- Rozbieżność podglądu i rozliczenia, niepełne stare dane, ponowny settlement oraz awaria zapisu wymagają regresji domenowych.
- Brak blokujących pytań produktowych po D01–D03. Nazwy T05–T08 i układ wizualny są roboczą redakcją, do dopracowania w implementacji bez zmiany kryteriów.
