# PRD 014 — milestone’y M173–M180

Źródło: [PRD 014](../../../prd/014-ksiega-prob.md), [kontrakt Księgi](../../spec/trial-book.md). Przyrost zakończony technicznie i wydany w v0.16.0 przez PR #23. Bieżący stan projektu znajduje się w [STATUS.md](../../../STATUS.md).

Osiem prób i nagrody (tytuły/odznaki) wykonano w kolejności M173 → M174 → M175 → M176 → M177 → M178 → M179 → M180. Próby obserwują istniejącą rozgrywkę bez zmian RNG, draftów, fal, zwykłej progresji i ekonomii.

## M173 — Zgodny zapis wyboru i osiągnięć Księgi

- Status: `done`.
- Cel: stary i nowy profil mogą bezpiecznie przechować Księgę, bez utraty istniejącej progresji.
- Zakres: niemutowalny katalog T01–T08 i nagród, typ selekcji/rewizji/parametru T01, opcjonalny blok profilu, walidacja, reset i zamrożony snapshot konfiguracji. Reguły dostępu wydzielono do czystego resolvera z przekazanymi odkryciami.
- Kryteria: stary profil daje pustą Księgę; round-trip zachowuje wybór, ukończenia i zbiór ścieżek T04; nieznane/nielegalne dane nie resetują Żaru, rekordów ani kosmetyki; brak celu nie zmienia seeda/strumieni; wyposażenie dopuszcza tylko zdobyty tytuł; reset profilu obejmuje Księgę.
- Poza zakresem: publiczny ekran wyboru, live progress, zaliczanie i nowe nagrody ekonomiczne.
- Walidacja: verify; regresje odczytu/uszkodzonych danych, snapshotu i braku konsumpcji RNG. Brak smoke, jeśli nie ma zmiany UI.
- Zależności/ryzyka: PRD D01–D03 i v0.15.0; osobny magazyn odkryć synergii nie jest migrowany. Ten etap sam nie udostępnia niedziałających prób.

## M174 — Grywalny Strażnik Wrót

- Status: `done`.
- Cel: gracz wybiera T02, śledzi HP i otrzymuje jednorazowe zaliczenie po zwycięstwie.
- Zakres: wejście do Księgi w Kuźni, wybór/zdjęcie T02, snapshot przy START, wspólny model podglądu i rozliczenia, kompaktowy HUD/pauza/wynik, atomowy zapis odznaki/tytułu razem z settlementem. Pozostałe cele nie są jeszcze aktywowane. Zapis nagrody jest gotowy; wyposażanie tytułów należy do M179.
- Kryteria: jedno śledzone zadanie; T02 zaliczane dla HP >=50% końcowego max (bez Ward), tylko po formalnej wygranej; wcześniejszy spadek i leczenie nie blokują; przegrana/brak wyboru/DEV nie zaliczają; duplikat i save-failed nie dają fałszywej nagrody; zwykły Żar pozostaje zgodny; nowy run/replay zachowują legalny cel i zerują postęp live.
- Poza zakresem: pozostałe cele, wyposażanie tytułu i zmiany balansu.
- Walidacja: verify; granice progu, zmienne max HP, porażka, zapis i duplikat, rozdział live/wynik; krótki smoke wyboru, HUD, pauzy i wyniku na desktop/landscape.
- Zależności/ryzyka: M173; bezpieczna integracja z obecnym kontrolerem i ciasnym wynikiem. Nie dodawać osobnego zapisu odznaki.

## M175 — Architekt Zagłady z odkrytą recepturą

- Status: `done`.
- Cel: gracz świadomie wybiera znaną synergię jako cel T01 i zalicza jej aktywację w wygranym runie.
- Zakres: selektor odkrytych receptur w Księdze, dostęp przy wyborze/START/replay, typowany dowód aktywacji synergii, podgląd i rozliczenie T01.
- Kryteria: brak poznanej receptury blokuje wybór z opisem; nieodkryte składniki nie są ujawniane; po wyborze inna synergia nie zalicza; rzeczywista aktywacja wybranej + wygrana zalicza niezależnie od pierwszego trafienia; brak dowodu/nieznana rewizja zdejmuje cel lub odmawia zaliczenia bez blokowania zwykłego runu/nagród; brak zmian draftu i RNG; nagroda T01 tylko raz niezależnie od wybranej receptury.
- Poza zakresem: gwarantowane karty, nowe synergie i migracja odkryć.
- Walidacja: verify; legalność receptury/replay, nieprawidłowy cel, aktywacja kontra składniki, brak RNG; krótki smoke selektora i komunikatu postępu.
- Zależności/ryzyka: M174; istniejący `SynergyDiscovery` przechowuje odkrycia niezależnie od meta. Dostępność nie wymaga wcześniejszego uruchomienia synergii.

## M176 — Próby wydarzeń terenowych

- Status: `done`.
- Cel: T03, T05 i T06 nagradzają poprawnie ukończone wydarzenie w wygranym runie.
- Zakres: podłączenie istniejących podsumowań Ołtarza, Grzesznika i Relikwiarza do wspólnej oceny i prezentacji prób.
- Kryteria: T03 wymaga success i tier 3; T05/T06 wymagają success właściwego rodzaju; expired/skipped/cancelled/active i sama zapowiedź nie zaliczają; sukces innego wydarzenia nie zalicza; porażka po wydarzeniu nie zapisuje próby; tylko wybrany cel otrzymuje nagrodę; pauza i zamknięcie runu nie dublują zdarzeń.
- Poza zakresem: zmiany wydarzeń, harmonogramu, nagród i wymuszanie spawnu na potrzeby zadania.
- Walidacja: verify; tabela sukcesów i niepowodzeń typów wydarzeń oraz granica tier 2/3; krótki smoke w kontrolowanych oknach, bez pełnego runu.
- Zależności/ryzyka: M175; korzystać z autorytatywnego outcome, nie z wizualnego postępu rytuału.

## M177 — Trzy Oblicza między runami

- Status: `done`.
- Cel: T04 zachowuje trzy różne zwycięskie pierwsze Awakens i daje nagrodę dopiero po komplecie.
- Zakres: zbiór zaliczonych ścieżek, pokazanie zapisanych i bieżącej, integracja z pierwszym Awakens w audycie, końcowe rozliczenie.
- Kryteria: trzy różne pierwsze Awakens dają 3/3; powtórzona ścieżka nie zwiększa zbioru; Ascendant i kolejne Awakens nie zastępują pierwszego; porażka/brak audytu/brak T04 nie dopisują; zmiana celu i reload zachowują zapisane kroki; duplikat i save-failed nie dają kroku/nagrody; dawna historia profilu nie jest zaliczana.
- Poza zakresem: automatyczne liczenie wszystkich wygranych, nowe ścieżki i wymóg Ascendant.
- Walidacja: verify; sekwencja trzech różnych i powtarzanych ścieżek, porażka pomiędzy, reload i zapis; krótki smoke 0/3, 2/3 oraz wyniku 3/3 na profilu RAM.
- Zależności/ryzyka: M176; rozdzielić kandydata live od zatwierdzonego zbioru, nie odtwarzać pierwszej ścieżki z punktów builda.

## M178 — Próby obu doktryn

- Status: `done`.
- Cel: T07/T08 stawiają jawny cel zwycięstwa w odpowiedniej doktrynie bez mieszania ich rekordów.
- Zakres: dostępność i konflikt celu z konfiguracją, zdejmowanie niezgodnego celu, wynik dla Oblężenia i Procesji.
- Kryteria: świeży profil nie może obejść blokady przez wybór/replay; T07 liczy tylko iron-siege, T08 tylko holy-procession; fallback doktryny nie zalicza alternatywy; zmiana na niewłaściwą doktrynę zdejmuje próbę z komunikatem; pozostałe cele działają we wszystkich legalnych doktrynach; rekordy baseline/alternatyw i ekonomia zachowują zasady PRD 013.
- Poza zakresem: dodatkowe doktryny, bonus trudności i nowe rekordy prób.
- Walidacja: verify; macierz dwóch celów i trzech doktryn, stary/nowy profil, restart/fallback; krótki smoke blokad i wyboru.
- Zależności/ryzyka: M177; wynik musi używać faktycznie uruchomionej doktryny, nie starej etykiety selektora.

## M179 — Wyposażanie zdobytych tytułów

- Status: `done`.
- Cel: ukończenia mają trwałą prezentację, a gracz może wyposażyć jeden zdobyty tytuł i go zdjąć.
- Zakres: wybór tytułu w Księdze, prezentacja w Kuźni i wyniku, odznaki wszystkich ośmiu prób, snapshot tytułu runu, oznaczenie ukończonej próby bez ponownej nagrody.
- Kryteria: tylko zdobyty tytuł daje się wyposażyć; nowa nagroda nie zmienia wyposażenia automatycznie; reload zachowuje wybór; błąd zapisu nie przedstawia nowego wyposażenia jako utrwalonego; zdjęcie działa; korona Lewiatana i odznaki Potępienia pozostają; wynik rozróżnia wyposażony tytuł runu i nowo zdobytą nagrodę; najdłuższy tekst nie zasłania przycisków.
- Poza zakresem: nowe skiny/rastery, tytuł nad postacią, nowy system slotów i bonusy siły.
- Walidacja: verify; regresje wyposażenia/snapshotu/zapisu i realistycznego najdłuższego wyniku; krótki smoke focus/gamepad/dotyk/landscape, reduced motion.
- Zależności/ryzyka: M178; nie mieszać nowych tytułów z istniejącymi identyfikatorami aury/korony.

## M180 — Odbiór integracji Księgi Prób

- Status: `done`.
- Cel: cały przyrost daje spójny wybór, podgląd, wynik i zapis bez regresji gry.
- Zakres: integracja ośmiu celów z istniejącą kolekcją, doktrynami, modalami, replay i profilem; samoocena pełnego diffu PRD 014 i usunięcie blokerów; aktualna dokumentacja i ograniczenia w STATUS.
- Kryteria: AC-01–AC-07 PRD spełnione; verify i krótki smoke PASS, aktualna samoocena bez blokerów; gra bez celu zachowuje seedy i zwykłą progresję; stary profil, brak storage, DEV i uszkodzony cel nie dają fałszywych nagród; nowy run/replay nie przenoszą live progress; brak nierozstrzygniętych TODO wpływających na zachowanie.
- Poza zakresem: ciężkie E2E, pełne runy, globalny rebalance, fizyczne pomiary bez zlecenia, commit/push.
- Walidacja: verify; połączony krótki smoke desktop i emulowane 844×390, dostępność/modale/długi wynik/tytuł; samoocena całego przyrostu od jego bazy. Pełne playtesty, szansa uzyskania draftu, p50/p95 i sprzęt pozostają ograniczeniami, nie PASS; publiczne demo nadal wymaga sprzętu.
- Zależności/ryzyka: M179; kontrola integracji nie zastępuje produktowej oceny zabawy przez użytkownika.

## Wynik przyrostu

- M173–M179 dostarczyły zapis, wybór i rozliczenie ośmiu typów prób, postęp T04 między runami, zgodność z doktrynami oraz trwałe tytuły i odznaki.
- M180 potwierdził integrację z kolekcją, modalami, replayem i profilem. Końcowa walidacja w wydaniu v0.16.0 obejmowała `./scripts/verify.sh`, smoke desktop/emulowanego 844×390 oraz samoocenę bez blokerów.
- Pełne runy, globalny balans, p50/p95, fizyczny mobile/gamepad i publiczne demo pozostały ograniczeniami odbioru; nie są wynikiem PASS.
