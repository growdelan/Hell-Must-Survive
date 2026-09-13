# Żywe Piekło — eksperyment E0 i odbiór V1

Stan: plan, bez implementacji ani wyników badania. Źródło: [PRD 015 §17–23](../../prd/015-zywe-pieklo.md#sec-17). Mechanika i decyzje: [hell-roots.md](hell-roots.md). Milestone’y: [ROADMAP](../../ROADMAP.md#aktywny-plan).

## Warianty i fixture — M188, M193

- C0 `control`: obecny Pulse tylko przy Wrotach, bez aktywnej strefy organu i wskazówek sieci. P1 `projection`: organ wybierany ruchem, bez drogi; tłumienie punktu blokuje dostępność. N1 `network`: identyczna projekcja wymaga drogi operacyjnej. Różnica N1–P1 obejmuje wyłącznie drogę i jej informację.
- 180 s aktywnej symulacji albo wcześniejsza śmierć gracza/Wrót; ukończenie segmentu nie jest zwycięstwem nad Gabrielem. Oddzielny ekran rezultatu badania, bez settlementu normalnego runu.
- Legalny podstawowy atak, `grasp-of-the-abyss` I, `infernal_pulse` I. Te same pełne HP, siła ataków, maska startowa i plan ekspozycji. Bez pozostałych kart, hybryd, synergii, Paktów, Kuźni, level-upów i regularnych draftów fixture’a; żadnej zmiany ofert w normalnym runie.
- Corruption przypięte wyłącznie w eksperymencie do `blood-soil` / `abyssal-dominion`. Faktyczne plamy i normalne rozliczanie ofiar pozostają, ale bez nowych etapów/modali i autonomicznego rozrostu od 20%. Kontekst E0 nie mutuje globalnego katalogu, polityki progresji ani produkcyjnego profilu.
- Seedy 41001 i 41002: zatwierdzone przeciwne/różne kierunki przedpola o porównywalnej mocy. Dla przypisanego seeda C0/P1/N1 mają jeden presetHash bazowych parametrów, identyczną geometrię i plan spawnów. `condition` przechowuje się osobno, nie ukrywa nim różnic statystyk. Strumienie położenia, spawnów, zdolności i oprawy są rozdzielone.
- W fixture prawdziwe plamy po 2–4 zwykłych zabójstwach w oznaczonym obszarze domykają lukę: test używa aktualnego promienia plamy i siatki, bez ustawiania połączenia na true. Punkt organu około 320 od obrysu Wrót, ta sama dekoracja we wszystkich wariantach.
- 0–45 s: nauka/luka; 45–90 s: zmienna presja centrum/przedpole; 90–135 s: powrót zagrożenia Wrót i istniejący egzorcysta około 110 s; 135–180 s: ponowne okno użycia przedpola. Co najmniej dwie rzeczywiste okazje wyboru, bez nieuniknionej kary i sztucznej teleportacji tłumienia. Normalne AI egzorcysty, jego wczesna śmierć jest legalnym wynikiem.
- Liczebności implementer dobiera konserwatywnie, wersjonuje i oznacza `pilot-required`. M199 ustala trudność C0 przed badaniem. Nie jest to brak wymagania wymagający wymyślenia decyzji właściciela; po zamrożeniu żadnego osobnego strojenia N1.
- C0 i `off` to różne konteksty: C0 izoluje fixture i nagrody, off zachowuje pełną obecną grę. Każda ścieżka zakończenia E0, restart i powrót do zwykłego runu muszą zachować produkcyjne dane.

## Dane i eksport — M195–M197

Wymagane metadane: `schemaVersion`, `experimentId`, `attemptId`, pseudonimowy `participantId`, `condition`, `seed`, `fixtureRevision`, `balanceRevision`, `appVersion`, `gitCommit`, `presetHash`, `inputKind`, viewport, identyfikator sesji i pomoc moderatora. Urządzenie można opisać dobrowolnie, brak modelu nie jest zgadywany. V1 używa osobnego experimentId. W roboczym buildzie commit uzupełnia się identyfikatorem treści/oznaczeniem dirty, aby nie przypisywać niecommitowanego kodu czystemu wydaniu. Bez maili, treści rozmów i danych innych aplikacji.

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

## Pilot i bramka produktowa — M199–M200

M198 daje technicznie sprawdzony harness i raport ograniczeń. Dopiero rzeczywisty pilot C0 w M199 weryfikuje trudność, dwa okna wyboru i lukę, zamraża fixtureRevision/balanceRevision/presetHash. Bez pilota `pilot-required`; poprawka pilotowa ma osobny diff i walidację. Pilot i pełne playtesty wykonuje użytkownik/testerzy; agent przygotowuje narzędzia i analizę.

Badanie: 12 osób, po 3 warianty na tej samej osobie/urządzeniu/wejściu/seedzie, 36 prób. Każda z sześciu kolejności C0–P1–N1, C0–N1–P1, P1–C0–N1, P1–N1–C0, N1–C0–P1, N1–P1–C0 występuje dwa razy, raz na seed. Co najmniej 4 osoby grają dotykiem; uczestnicy nowi i znający grę. Mała próba eksploracyjna, wyniki urządzeń opisowo osobno, bez obietnicy retencji populacji.

Moderator prosi o wyjaśnienie połączenia, wyboru i odłączenia, przykład powrotu do Wrót oraz preferencję z możliwością remisu. Nie podpowiada oczekiwanych powodów. Niezrozumienie reguły pozostaje wynikiem; awaria może wykluczyć porównanie skuteczności, ale pozostaje w liczniku regresji i raporcie.

| Kryterium GO-NETWORK | Dowód / próg |
| --- | --- |
| Zrozumienie | ≥9/12 wyjaśnia i wykonuje połączenie oraz selekcję bez dodatkowej pomocy ponad ustalone hinty |
| Preferencja N1 nad P1 | ≥8/12 wskazuje decyzję przestrzenną; remis nie liczy się za N1 |
| Dwa miejsca obrony | ≥8/12 wykonuje ≥2 użyteczne zmiany, świadome użycie potwierdza obserwacja |
| Koszt przygotowania | Mediana obserwowanego udziału czasu przygotowania/naprawy ≤15% aktywnego N1; brak obserwacji = nieustalone |
| Regresje | Zero krytycznych podwójnych ataków, utraty profilu, błędów sterowania i nieczytelnych softlocków |
| Wydajność/UI | Wymagane pomiary z urządzeniami i celami poniżej; niebadany sprzęt nie jest PASS |

Różnica median utraty HP Wrót >15 punktów procentowych maks. HP względem P1 wymaga analizy wpływu trudności; nie daje automatycznie GO ani STOP.

Właściciel produktu wybiera na podstawie raportu: GO-NETWORK → możliwość zlecenia V1; GO-PROJECTION → korekta PRD/kontraktu przed prostszym V1; REVISE → jedna ograniczona rewizja prezentacji/ergonomii, bez zwiększenia mocy i zmiany hipotezy, nowy fixture i osobny raport; STOP → wyłączenie funkcji, zachowanie dowodów/testów i osobne planowanie synergii; HOLD → brak danych/uczestników/pomiarów. HOLD nie jest GO i nie zamyka bramki jako `done`.

W M200 GO-NETWORK, GO-PROJECTION lub STOP zamykają decyzję po rzeczywistych danych; REVISE pozostawia pracę do wykonania w uzgodnionym ograniczeniu, HOLD zachowuje blokadę. Nigdy nie przechodzić automatycznie do M201 w `run-roadmap`. Status roadmapy `blocked` nadaje się dopiero przy faktycznym dojściu do bramki bez warunków, a nie podczas samego planowania.

## Walidacja techniczna

Każdy milestone implementacyjny: `./scripts/verify.sh`, kontrola uzgodnionego diffu i wymagane review. Nowe testy tylko dla wskazanego istotnego ryzyka; rozszerzać istniejące testy, jeśli chronią daną semantykę. Dla scen, sterowania i prezentacji także krótki interaktywny smoke przeglądarkowy. Historyczne 830 testów nie są dowodem nowych reguł.

Ciężkie E2E i pełne playtesty pozostają po stronie użytkownika zgodnie z AGENTS; bez nowego jawnego zlecenia agent ich nie uruchamia. Przygotowanie scenariusza/analyzera nie jest wykonaniem macierzy. Pomiary, rzeczywiste badanie i sprzęt wpisuje się jako NIEZBADANE/HOLD do czasu pozyskania dowodu, bez oznaczania całego odbioru jako PASS.

Wspólna macierz UI: 360×640 i 390×844 — menu/harness, eksport, blokada obrotu; 844×390 i 1280×720 — aktywna walka. Sprawdzić EN/PL, klawiaturę i dotyk, zachowane wejście gamepada, reduced motion/mute, focus, fullscreen, modale i obrót przy aktywnym dotyku. Nie odblokowywać walki portrait. Krótkie smoke WebGL/Canvas zgodnie z istniejącym wsparciem rendererów; fizyczny iOS Safari i Android Chrome z modelem/systemem/przeglądarką obowiązkowe przed odbiorem V1.

Cele pomiarowe §21: p95 przeliczenia sieci ≤1 ms, p99 ≤2 ms; przyrost p95 klatki względem odpowiadającej kontroli ≤max(2 ms, 10% baseline); dodatkowy stan/oprawa ≤4 MB bez bufora eksportu; brak trendu wzrostu organów/listenerów/animacji po 20 restartach. Raport zawiera surowe wyniki, renderer, wersję/treść buildu, fixture, ustawienia i urządzenie. Brak API pamięci oznacza ograniczenie pomiaru i liczniki zasobów, nie 0 MB. Prosty algorytm, bez obiektu na komórkę i bez nowych workerów/drzew dynamicznych bez pomiarowej potrzeby.

## Śledzenie kryteriów PRD

Identyfikatory T są scenariuszami odbioru, nie nakazem stworzenia dokładnie 44 nowych testów. Test może chronić kilka powiązanych przypadków. Wszystkie scenariusze pozostają obowiązkowe w odpowiednim etapie.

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
| T35–T36 | M195/M196 — pełny eksport, fallback i awaria collectora; sprzęt M206 |
| T37 | M188/M193/M196 — wszystkie końce próby i brak trwałych zapisów |
| T38 | M193/M197 — bazowy presetHash, maska, seedy, plan ekspozycji i walidator danych |
| T39 | M198 — 20 restartów i liczniki; M206 — stabilność V1 |
| T40 | M201 — placement_failed i zachowana karta |
| T41 | M192/M193/M202 — jednokrotna finalizacja i zero ataków po końcu |
| T42 | M194/M203/M204 — czytelność bez koloru, mute/reduced motion |
| T43 | M193 — rzeczywiste 2–4 zabójstwa zamykają fixture |
| T44 | M188–M191/M193/M195/M201 — skończone parametry, legalne punkty, tryby, dane wejściowe i kontrolowane błędy |
| Różnicowe §20.3 | M186 zapisuje bazę; M191/M192 porównują off/gate; M205 rollback |
| UX §20.4, D01–D12, G1–G6 | M194/M198 technika; M199/M200 ludzkie zachowanie i decyzja; M206 pełny odbiór |

## Artefakty i warunki publikacji

PRD jawnie wymaga preflightu i raportów: podczas implementacji używać jednego katalogu `docs/validation/hell-roots/`. M186 tworzy `preflight.md`, M197 narzędzie generujące raport techniczny, M198 spójny indeks/instrukcję w README, M199/M200 dowody pilota i badania. Nie tworzymy teraz pustych raportów ani wyników. Istniejące źródła/syntetyczne fixture’y do testów pozostają przy narzędziach, nie udają pomiarów. Osobny raport REVISE tylko jeśli rzeczywiście do niego dojdzie.

Preflight zawiera commit/stan treści, punkty integracji, charakterystykę Pulse, źródła tłumienia i zapisów, baseline oraz nieprzeprowadzone pomiary. Rozpoznanie planistyczne z hell-roots.md jest wejściem, nie substytutem uruchomionych kontroli.

E0 gotowe do badania dopiero po kontroli technicznej i zamrożeniu pilota; gotowość techniczna M198 nie zamyka M200. V1 gotowe do wydania dopiero po GO dla wdrażanej reguły, naturalnym cyklu runu, profilach, testach off/gate/projekcji, rzeczywistych urządzeniach i działającym rollbacku. Domyślne off pozostaje do odbioru; publikacja prywatnego E0 i publicznego V1, commit oraz push wymagają odrębnego jawnego polecenia.

Pozostające wejścia wykonawcze: wybór rzeczywiście dostępnego sprzętu referencyjnego i zapis jego modelu/wersji przed pomiarem; realny pilot C0, rekrutacja 12 osób i obserwacje przez właściciela/testerów; decyzja M200. Nie są to domyślne pozytywne wyniki ani brakujące funkcje do zastąpienia kodem. Nie ma otwartego TODO dotyczącego portrait — rozstrzyga HR-D01.
