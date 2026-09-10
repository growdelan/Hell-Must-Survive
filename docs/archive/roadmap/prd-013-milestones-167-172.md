# PRD 013 — milestone’y M167–M172

Źródło: [PRD 013](../../../prd/013-doktryny-krucjaty.md), [kontrakt doktryn](../../spec/crusade-doctrines.md). Przyrost zakończony technicznie; wydany w v0.15.0 przez PR #22. [Pełny checkpoint i dowody odbioru w wydaniu](https://github.com/growdelan/Hell-Must-Survive/blob/bc078a0a5bd7bf728e9d7116f3a88f35bae37737/STATUS.md); bieżący stan projektu w [STATUS.md](../../../STATUS.md).

Zakres obejmował konfigurację doktryny, dwa zapowiadane manewry, wybór przed runem, replay, rozliczenie wyników oraz integrację z wydarzeniami terenowymi i Paktami. Zależności zostały wykonane w kolejności M167 → M168 → M169 → M170 → M171 → M172.

## M167 — Konfiguracja doktryny i zgodność baseline

- Status: `done`.
- Cel: konfiguracja i replay przenoszą doktrynę bez zmiany obecnej krucjaty.
- Zakres: katalog identyfikatorów, jawna konfiguracja/revision, inicjalizacja, fallback starych danych oraz podłączenie baseline do dyrektora; bez udostępniania niedziałających alternatyw w UI.
- Kryteria: stare dane uruchamiają baseline; replay zachowuje konfigurację i tworzy nowy settlement; niedostępna rewizja nie daje fałszywej gwarancji odtworzenia; sekwencja baseline dla tych samych seedów i profili pozostaje zgodna z wersją przed zmianą; strumienie ofert/gate/wydarzeń nie są przestawiane.
- Poza zakresem: alternatywne fale, wybór w menu, nowe nagrody i rekordy.
- Walidacja: `./scripts/verify.sh`; adekwatne regresje dyrektora, inicjalizacji/replay i brakujących/nieznanych danych. Smoke tylko przy zmianie prezentacji komunikatu fallbacku.
- Zależności/ryzyka: D02 zachowuje tworzenie seeda dopiero przy START; nie zmieniać całego profilu meta dla samego przenoszenia konfiguracji.

## M168 — Grywalne Żelazne Oblężenie

- Status: `done`.
- Cel: zapowiedziane skoncentrowane natarcie machin i eskorty daje odmienny priorytet obrony.
- Zakres: parametry doktryny, jeden typ manewru, seedowany kierunek, zapowiedź i adapter wspólnego spawnu; ograniczony DEV preset do krótkiej próby.
- Kryteria: natarcie i jego zapowiedź odpowiadają tabeli D03; rzeczywisty skład po limiterach jest obserwowalny; emisja zastępuje jedną regularną grupę o tej samej liczebności, respektuje pulę oraz limity i wczesny wyjątek rdzenia v3; powtarza się od pierwszych minut do finału i czeka przy konflikcie zamiast wygasać; pauza zamraża, koniec anuluje, restart czyści; Gate Draft poprzedza spawn na granicy fazy; jednostki używają zwykłych nagród i AI.
- Poza zakresem: Święta Procesja, publiczny wybór doktryn, AI szyku i nowe modele przeciwników.
- Walidacja: `./scripts/verify.sh`, regresje granic czasu/populacji i krótki smoke zapowiedzi/natarcia na desktop/mobile landscape. Preset nie zastępuje pełnego runu.
- Zależności/ryzyka: M167 i ustalona tabela D03 dla Oblężenia. Limit machin lub silna presja na Wrota z Paktami może odebrać doktrynie sens albo uczciwość; v3 jawnie zwiększa limity według D03; wymaga weryfikacji puli i rosnącego napływu obu profili.

## M169 — Grywalna Święta Procesja

- Status: `done`.
- Cel: natarcie ze wsparciem kapłana i egzorcysty skłania do zmiany priorytetów celów.
- Zakres: druga tabela parametrów i jeden typ manewru używający wspólnego mechanizmu z M168; własna zapowiedź i DEV preset.
- Kryteria: skład/kierunek/czas odpowiadają D03 również po limiterach; wsparcie używa istniejących zdolności z wcześniejszym wejściem rdzenia według D03 v3; doktryna nie dodaje globalnej odporności na Corruption; nie zmienia baseline ani Oblężenia; sprzątanie manewru nie usuwa stref należących do innych źródeł.
- Poza zakresem: Łowcy Lewiatana, nowe zdolności/AI eskorty, rebalance Corruption.
- Walidacja: `./scripts/verify.sh`, regresja składu i limitów wsparcia, krótki smoke z aktywną Corruption i wydarzeniem terenowym; wspólnych testów lifecycle nie kopiować bez nowego ryzyka.
- Zależności/ryzyka: M168 i ustalona tabela D03 dla Procesji; rozproszenie wsparcia przez zwykłe AI oraz zbyt silne tłumienie buildów Corruption.

## M170 — Dostępność i wybór doktryny przed runem

- Status: `done`.
- Cel: uprawniony gracz świadomie wybiera jeden z trzech wariantów krucjaty przed START.
- Zakres: ręczny wybór D02, warunek dostępności D04a, nazwa/opis i komunikat odblokowania, przekazanie wyboru do konfiguracji oraz nazwa w HUD. Ustalenie D04a: obie doktryny po pierwszym zwycięstwie, bez opłaty; istniejące zwycięstwa respektowane.
- Kryteria: obecna krucjata jest domyślna; niedostępnej doktryny nie można uruchomić również przez bezpośredni restart; nawigacja nie uruchamia runu; START tworzy dokładnie jeden run z wybraną, niezmienną doktryną; profil ze starą wygraną i świeży profil respektują D04a; brak zapisu nie blokuje baseline.
- Poza zakresem: szczegółowe statystyki i rozdział rekordów, nowy tryb losowy, opłaty i nowe waluty.
- Walidacja: `./scripts/verify.sh`, regresje dostępności i pojedynczego startu; krótki smoke klawiatury/gamepada/dotyku na desktop/mobile landscape oraz mute/reduced motion.
- Zależności/ryzyka: M169 i przyjęte D04a: odblokowanie po pierwszej wygranej. Nie udostępniać publicznego wydania przed M171, który rozstrzyga rozliczanie wyników.

## M171 — Wiarygodny wynik, replay i rozliczenie doktryny

- Status: `done`.
- Cel: wynik jest przypisany właściwej doktrynie, a powtórka zachowuje konfigurację bez pomieszania rekordów i nagród.
- Zakres: polityka restart/replay, rekordów i kwalifikacji odblokowań D04b; nazwa i podsumowanie w wyniku oraz minimalne rozszerzenie lokalnego trace.
- Kryteria: replay kopiuje doktrynę i tworzy nowy settlement; nowy run respektuje ustaloną politykę; stary profil/wynik pozostaje poprawny, nowy słownik rekordów alternatywnych jest opcjonalny dla starych danych; Żar rozliczany raz bez bonusu za doktrynę; rekordy krucjat są oddzielne, a mistrzostwo i odblokowania Paktów wspólne; stary rekord baseline nie jest nadpisywany przez alternatywy; trace identyfikuje rewizję oraz faktycznie wypuszczone/pominięte manewry; produkcja nie wysyła danych.
- Poza zakresem: nowe rodzaje nagród, rankingi online, backend i ogólna przebudowa meta-progresji.
- Walidacja: `./scripts/verify.sh`, regresje starych danych, jednokrotnego settlementu, klasyfikacji rekordów i replay; krótki smoke wynik → nowy run / replay.
- Zależności/ryzyka: M170 i przyjęta polityka wyników D04b. Różna trudność doktryn może ułatwiać odblokowania; reguły kwalifikacji muszą być jawne, zanim wynik zostanie zaliczony.

## M172 — Odbiór integracji doktryn

- Status: `done`.
- Cel: ocenić cały przyrost i jasno oddzielić zgodność techniczną od potwierdzonej różnorodności taktycznej.
- Zakres: integracja baseline/obu doktryn z wydarzeniami i Paktami; samoocena całego diffu, usunięcie blokerów, bieżący zapis walidacji i ograniczeń w STATUS.
- Kryteria: wymagane kontrole PASS; brak nierozwiązanych blokerów samooceny; wyniki dostępnych prób wskazują wykonane kombinacje i faktyczne ograniczenia; techniczny odbiór D05 jest spełniony; brak pełnych playtestów i oceny balansu jest zaakceptowanym ograniczeniem tego przyrostu, nie blokadą `done`. Nie deklarować globalnego balansu na podstawie smoke.
- Poza zakresem: automatyczne ciężkie E2E, samodzielne zastąpienie fizycznych prób emulacją, niezależny reviewer bez zlecenia, commit/push.
- Walidacja: `./scripts/verify.sh`, krótki smoke scenariuszy integracyjnych oraz samoocena; pełne runy i sprzęt tylko według D05 i jawnego zlecenia. Nie tworzyć nowego raportu ani katalogu walidacji, jeśli STATUS wystarcza.
- Zależności/ryzyka: M171 i zaakceptowane D05. Techniczne błędy blokują zakończenie; odłożone playtesty nie blokują. To jawna decyzja dla PRD 013, niezależna od historycznego odbioru M162–M166.

## Wynik przyrostu

- M167 potwierdził zgodność baseline i bezpieczny fallback; M168/M169 wspólny runtime manewrów, izolację RNG, limity, kolejkę, konflikt, pauzę i koniec; M170/M171 wybór, replay, rozliczenie, rekordy i trace; M172 integrację oraz techniczny odbiór D05.
- Końcowa walidacja, smoke, fingerprinty review i ograniczenia są zachowane w [STATUS wydania](https://github.com/growdelan/Hell-Must-Survive/blob/bc078a0a5bd7bf728e9d7116f3a88f35bae37737/STATUS.md). Pełne playtesty, globalny balans, p50/p95 i sprzętowy smoke pozostają poza tym odbiorem.
