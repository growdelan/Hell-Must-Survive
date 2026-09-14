# Żywe Piekło — eksperyment E0 i odbiór V1

Stan: E0 i V1 zaimplementowane, kwalifikacja techniczna zakończona; bez badania uczestników. [Wyniki i ograniczenia](../validation/hell-roots/README.md). Źródło: [PRD 015 §17–23](../../prd/015-zywe-pieklo.md#sec-17). Mechanika i decyzje: [hell-roots.md](hell-roots.md). Milestone’y: [ROADMAP](../../ROADMAP.md#aktywny-plan).

## Warianty i fixture — M188, M193

- C0 `control`: obecny Pulse tylko przy Wrotach, bez aktywnej strefy organu i wskazówek sieci. P1 `projection`: organ wybierany ruchem, bez drogi; tłumienie punktu blokuje dostępność. N1 `network`: identyczna projekcja wymaga drogi operacyjnej. Różnica N1–P1 obejmuje wyłącznie drogę i jej informację.
- 180 s aktywnej symulacji albo wcześniejsza śmierć gracza/Wrót; ukończenie segmentu nie jest zwycięstwem nad Gabrielem. Oddzielny ekran rezultatu badania, bez settlementu normalnego runu.
- Legalny podstawowy atak, `grasp-of-the-abyss` I, `infernal_pulse` I. Te same pełne HP, siła ataków, maska startowa i plan ekspozycji. Bez pozostałych kart, hybryd, synergii, Paktów, Kuźni, level-upów i regularnych draftów fixture’a; żadnej zmiany ofert w normalnym runie.
- Corruption przypięte wyłącznie w eksperymencie do `blood-soil` / `abyssal-dominion`. Faktyczne plamy i normalne rozliczanie ofiar pozostają, ale bez nowych etapów/modali i autonomicznego rozrostu od 20%. Kontekst E0 nie mutuje globalnego katalogu, polityki progresji ani produkcyjnego profilu.
- Seedy 41001 i 41002: zatwierdzone przeciwne/różne kierunki przedpola o porównywalnej mocy. Dla przypisanego seeda C0/P1/N1 mają jeden presetHash bazowych parametrów, identyczną geometrię i plan spawnów. `condition` przechowuje się osobno, nie ukrywa nim różnic statystyk. Strumienie położenia, spawnów, zdolności i oprawy są rozdzielone.
- W fixture prawdziwe plamy po 2–4 zwykłych zabójstwach w oznaczonym obszarze domykają lukę: test używa aktualnego promienia plamy i siatki, bez ustawiania połączenia na true. Punkt organu około 320 od obrysu Wrót, ta sama dekoracja we wszystkich wariantach.
- 0–45 s: nauka/luka; 45–90 s: zmienna presja centrum/przedpole; 90–135 s: powrót zagrożenia Wrót i istniejący egzorcysta około 110 s; 135–180 s: ponowne okno użycia przedpola. Co najmniej dwie rzeczywiste okazje wyboru, bez nieuniknionej kary i sztucznej teleportacji tłumienia. Normalne AI egzorcysty, jego wczesna śmierć jest legalnym wynikiem.
- Liczebności implementer dobiera konserwatywnie i wersjonuje. M199 technicznie kwalifikuje geometrię i ekspozycję C0/P1/N1; brak pilota jest ograniczeniem oceny balansu. Nie jest to brak wymagania wymagający wymyślenia decyzji właściciela; po zamrożeniu żadnego osobnego strojenia N1.
- C0 i `off` to różne konteksty: C0 izoluje fixture i nagrody, off zachowuje pełną obecną grę. Każda ścieżka zakończenia E0, restart i powrót do zwykłego runu muszą zachować produkcyjne dane.

## Dane i eksport — M195–M197

Wymagane metadane: `schemaVersion`, `experimentId`, `attemptId`, `participantId` (pseudonim osoby albo jawny identyfikator próby technicznej, np. `technical-smoke`), `condition`, `seed`, `fixtureRevision`, `balanceRevision`, `appVersion`, `gitCommit`, `presetHash`, `inputKind`, viewport, identyfikator sesji i pomoc moderatora. Urządzenie można opisać dobrowolnie, brak modelu nie jest zgadywany. V1 używa osobnego experimentId. W roboczym buildzie commit uzupełnia się identyfikatorem treści/oznaczeniem dirty, aby nie przypisywać niecommitowanego kodu czystemu wydaniu. Bez maili, treści rozmów i danych innych aplikacji.

Kanoniczny schemat w implementacji musi zawierać wszystkie zdarzenia i ich pola z [§17.3 PRD](../../prd/015-zywe-pieklo.md#sec-17): `hell_roots_session_started`, `organ_revealed`, `network_state_changed`, `emitter_changed`, `pulse_cast`, `pulse_resolved`, `organ_unavailable`, `hint_shown`, `hell_roots_sample`, `hell_roots_session_ended`. Sekwencja monotoniczna, czas aktywny, próbka raz na sekundę, tylko rzeczywiste zmiany stanów. `castId` łączy cast i rozliczenie, a `emitterId` nie dubluje gate_pulse w ledgerze.

Bufor pamięci sesji ≤2 MB (liczone bajty serializowanych danych, nie liczba eventów), bez pełnego zrzutu siatki co sekundę. Ostrzeżenie i eksport przed następną próbą blisko limitu. Przepełnienie, brak końca i luki sekwencji oznaczają niekompletność; nie wolno odcinać początku i ogłaszać complete. Utrata/przerwanie próby zachowuje powód oraz dotychczasowe dane.

Ekran „Test Żywego Piekła” i wynik segmentu udostępniają „Eksport sesji”: jeden kompletny JSON `hms-hell-roots-e0-<participant>-<session>.json`, wszystkie próby danej sesji i obserwacje bez ręcznego sklejania. Fallback to pełna kopia JSON/tekst do skopiowania, także gdy download lub clipboard API są niedostępne. Jasny komunikat o nietrwałości pamięci przed zamknięciem. Błąd opcjonalnego collectora nie usuwa bufora i nie blokuje symulacji.

`/__balance-telemetry` tylko w jawnie włączonym DEV z działającym endpointem; prywatny hosting domyślnie eksportuje lokalnie. Nie wolno robić automatycznych requestów do nieistniejącego API na statycznym hostingu. Bez nowego serwera, bazy danych i obowiązkowej trwałości w localStorage.

Analyzer sprawdza metadane, kompletność, porządek, unikalność castów i przypisanie warunków. Raportuje per seed/rewizja/preset/urządzenie oraz osobno awarie, faktyczne spawny, trafienia i zgony. Wspólny seed jest wspólnym planem ekspozycji, nie obietnicą identycznych wyników po różnych ruchach gracza. Dane syntetyczne wyłącznie jako oznaczone fixture’y testów analyzera, nigdy wyniki uczestników.

Metryki z §17.4:

- czas pierwszego operacyjnego połączenia od dostępności organu; uptime operacyjny, osobno czas tłumienia i fizycznego braku drogi;
- użyteczna zmiana: para kolejnych skutecznych castów różnych emiterów, każdy z trafionym żywym celem; przełączanie bez castu nie liczy się;
- gotowość bez celu osobno per emiter; casty, trafienia, faktyczny damage, odrzucone cele, zabójstwa i utrata HP Wrót;
- celowe przygotowanie/naprawa i świadome użycie wymagają obserwacji moderatora; bez niej `unobserved`/null, nigdy zero ani wniosek z samej pozycji;
- pomoc i faktycznie pokazane hinty, preferencja z uzasadnieniem, nie licznik „spamu selekcji”.

## Kwalifikacja techniczna — M199–M200

Decyzja HR-D08 w [kontrakcie mechaniki](hell-roots.md#doprecyzowania-i-pierwszeństwo-kontraktów) zastępuje obowiązkowy pilot, badanie 12 osób/36 prób i bramkę GO z PRD 015 §18. Docelowa sieć skażenia jest wybrana; przejście do V1 następuje automatycznie po walidacji technicznej. Nie wymaga uczestników, moderatora, oceny preferencji ani kolejnej decyzji użytkownika.

M199 kwalifikuje oba seedy i wspólny plan C0/P1/N1: test rzeczywistych plam potwierdza domknięcie luki po 2–4 zabójstwach, scenariusz zawiera ≥2 okna wyboru, a fixtureRevision/balanceRevision/presetHash opisują odtwarzalną wersję. Agent dobiera konserwatywne liczebności i naprawia techniczne rozbieżności bez osobnego strojenia N1. Testy geometrii i krótki smoke nie potwierdzają subiektywnej trudności.

M200 sprawdza rzeczywisty eksport próby technicznej przez analyzer, kompletność dowodów E0, izolację zapisów oraz pojedyncze casty i rozliczenia. Po przejściu wymaganych kontroli agent kontynuuje M201. Dane techniczne są jawnie odróżnione od uczestników; pola preferencji i świadomego przygotowania pozostają unobserved/null. Progi preferencji z §18.8 nie są kryteriami ukończenia roadmapy i nie są oznaczane jako spełnione.

Dobrowolne przyszłe badanie i strojenie balansu pozostają poza tym przebiegiem. Ich brak nie blokuje implementacji ani nie stanowi dowodu zabawy lub zrozumienia mechaniki.

## Walidacja techniczna

Każdy milestone implementacyjny: `./scripts/verify.sh`, kontrola uzgodnionego diffu i walidacja integracji. Nowe testy tylko dla wskazanego istotnego ryzyka; rozszerzać istniejące testy, jeśli chronią daną semantykę. Dla scen, sterowania i prezentacji także krótki interaktywny smoke przeglądarkowy. Historyczne 830 testów nie są dowodem nowych reguł.

Ciężkie E2E, pełne playtesty i fizyczna macierz pozostają poza przebiegiem. Agent wykonuje testy, krótkie smoke, lokalne pomiary oraz 20 krótkich restartów bez pełnych meczów. Przygotowanie analyzera nie jest pomiarem. Niedostępne API pamięci lub fizyczny sprzęt oznacza NIEZBADANE i jawne ograniczenie, bez zatrzymywania implementacji. Błędy dostępnych obowiązkowych kontroli wymagają naprawy, nie wyjątku. Model i wersję dostępnego środowiska agent ustala sam.

Wspólna macierz UI: 360×640 i 390×844 — menu/harness, eksport, blokada obrotu; 844×390 i 1280×720 — aktywna walka. Sprawdzić EN/PL, klawiaturę i dotyk, zachowane wejście gamepada, reduced motion/mute, focus, fullscreen, modale i obrót przy aktywnym dotyku. Nie odblokowywać walki portrait. Krótkie smoke WebGL/Canvas zgodnie z istniejącym wsparciem rendererów; fizyczny iOS Safari i Android Chrome pozostają osobną walidacją przed publicznym wydaniem, bez blokowania M206. Dotyk/gamepad sprawdzać dostępną emulacją lub adapterem wejścia; brak sprzętu zapisać jako ograniczenie.

Cele pomiarowe §21: p95 przeliczenia sieci ≤1 ms, p99 ≤2 ms; przyrost p95 klatki względem odpowiadającej kontroli ≤max(2 ms, 10% baseline); dodatkowy stan/oprawa ≤4 MB bez bufora eksportu; brak trendu wzrostu organów/listenerów/animacji po 20 restartach. Raport zawiera surowe wyniki, renderer, wersję/treść buildu, fixture, ustawienia i urządzenie. Brak API pamięci oznacza ograniczenie pomiaru i liczniki zasobów, nie 0 MB. Prosty algorytm, bez obiektu na komórkę i bez nowych workerów/drzew dynamicznych bez pomiarowej potrzeby.

## Śledzenie kryteriów PRD

Identyfikatory T są scenariuszami odbioru, nie nakazem stworzenia dokładnie 44 nowych testów. Test może chronić kilka powiązanych przypadków. Techniczne scenariusze są obowiązkowe w dostępnych testach i smoke; elementy wymagające uczestników, pełnych meczów lub fizycznego sprzętu są odroczone według HR-D08 i nie blokują ukończenia roadmapy.

| Scenariusze PRD | Milestone / dowód |
| --- | --- |
| T01–T10 | M189 — sieć, mutacje, obie rewizje i alternatywna droga; T09 również M192/M202 dla zachowania progresji |
| T11–T16 | M190 — jawne delty histerezy i ponownego wejścia; M194/M198 interaktywny smoke |
| T17–T19 | M191–M192 — brak autopilota, pojedynczy cooldown/cast w integracji |
| T20 | M192 — rzeczywiste rozliczenie śmierci i nowej plamy bez drugiego castu |
| T21–T25 | M191 — wszystkie profile, damage, boss i sweep; M202/M206 pełna integracja |
| T26–T29 | M192 — atrybucja i progresja; M202 — naturalny run/Furnace/70%/90% |
| T30 | M188/M191 — off/ranga 0; M201 — brak ujawnienia bez Pulse |
| T31 | M201/M202 — naturalne drafty i ujawnienie po modalach |
| T32–T34 | M190/M192/M194/M198 — pauza, hidden tab, landscape→portrait→landscape; M202/M204 w normalnym runie |
| T35–T36 | M195/M196 — pełny eksport, fallback i awaria collectora; dostępny smoke M206; sprzęt poza przebiegiem |
| T37 | M188/M193/M196 — wszystkie końce próby i brak trwałych zapisów |
| T38 | M193/M197 — bazowy presetHash, maska, seedy, plan ekspozycji i walidator danych |
| T39 | M198 — 20 restartów i liczniki; M206 — stabilność V1 |
| T40 | M201 — placement_failed i zachowana karta |
| T41 | M192/M193/M202 — jednokrotna finalizacja i zero ataków po końcu |
| T42 | M194/M203/M204 — czytelność bez koloru, mute/reduced motion |
| T43 | M193 — rzeczywiste 2–4 zabójstwa zamykają fixture |
| T44 | M188–M191/M193/M195/M201 — skończone parametry, legalne punkty, tryby, dane wejściowe i kontrolowane błędy |
| Różnicowe §20.3 | M186 zapisuje bazę; M191/M192 porównują off/gate; M205 rollback |
| UX §20.4, D01–D12, G1–G6 | M194/M198 technika; M199/M200 kwalifikacja techniczna; M206 integracja; ludzkie zachowanie i fizyczny odbiór poza przebiegiem |

## Artefakty i warunki publikacji

PRD jawnie wymaga preflightu i raportów: podczas implementacji używać jednego katalogu `docs/validation/hell-roots/`. M186 tworzy `preflight.md`, M197 narzędzie generujące raport techniczny, M198 spójny indeks/instrukcję w README, M199/M200 wyniki kwalifikacji technicznej w tym samym indeksie. Nie tworzymy teraz pustych raportów ani wyników. Istniejące źródła/syntetyczne fixture’y do testów pozostają przy narzędziach, nie udają pomiarów. Brak obowiązku raportu badania uczestników.

Preflight zawiera commit/stan treści, punkty integracji, charakterystykę Pulse, źródła tłumienia i zapisów, baseline oraz nieprzeprowadzone pomiary. Rozpoznanie planistyczne z hell-roots.md jest wejściem, nie substytutem uruchomionych kontroli.

E0 jest technicznym etapem przygotowania V1. Po M200 agent przechodzi do integracji normalnego cyklu runu, profili, oprawy i rollbacku. M206 kończy implementację po dostępnej walidacji, bez bramki GO i ręcznego odbioru. Domyślne off pozostaje do osobnego przełączenia produkcyjnego; V1 sprawdza się w jawnym lokalnym/prywatnym trybie network. Publikacja prywatnego E0 i publicznego V1, commit oraz push pozostają poza przebiegiem i wymagają osobnego polecenia.

Nie ma wymaganych wejść użytkownika między M186 a M206. Brak badania, pełnych playtestów i sprzętu jest zapisanym ograniczeniem, nie wynikiem pozytywnym. Sprzętowa walidacja przed publicznym demem pozostaje późniejszym etapem zgodnie z AGENTS. Rzeczywista nierozwiązywalna awaria narzędzi lub implementacji może zatrzymać zależną pracę; agent kontynuuje pozostały wykonalny zakres i zapisuje przyczynę.
