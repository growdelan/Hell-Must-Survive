# PRD 015 — ukończone milestone’y M186–M206

Przeniesiono z głównej roadmapy 2026-09-14 przed zaplanowaniem NEXT-A. Wszystkie milestone’y poniżej są `done`; bieżący stan określają [ROADMAP](../../../ROADMAP.md) i [STATUS](../../../STATUS.md). Źródła: [PRD 015](../../../prd/015-zywe-pieklo.md), [kontrakt mechaniki](../../spec/hell-roots.md), [eksperyment i walidacja](../../spec/hell-roots-experiment.md), [wyniki](../../validation/hell-roots/README.md).

## Mapowanie zakresu

| PRD / część | Milestone’y repo | Wynik |
| --- | --- | --- |
| F0 / źródłowe M0 | M186–M188 | Baseline, prawdziwe progi UI i izolowany kontekst E0 |
| E0 / źródłowe M1–M3 | M189–M198 | Sieć, routing, pojedynczy Pulse, fixture, oprawa, eksport i walidacja techniczna |
| E0 kwalifikacja / źródłowe M4 | M199–M200 | Techniczna kwalifikacja fixture’a i gotowość V1 |
| V1 / źródłowe M5 | M201–M206 | Naturalne ujawnienie, pełna progresja, oprawa, HUD, rollback i integracja |

## M186 — F0 — Baseline i preflight Pulse (`done`)

- Cel i zakres: odtwarzalna baza przed zmianą mechaniki; audyt runtime’u Pulse, GateBounds, tłumienia, pauzy, zapisów i fixture’a oraz raport `docs/validation/hell-roots/preflight.md`.
- Kryteria: referencja rang 0/I–III, Ascension, braku celu, aktywnego czasu, gate damage i displacement; wszystkie trwałe zapisy wskazane, a niewykonane pomiary jawnie oznaczone.
- Poza zakresem: projekcja, UI organu, zmiana resolvera i udawane pomiary.
- Walidacja: `./scripts/verify.sh`, testy Pulse i reprodukowalny baseline z ograniczeniami.

## M187 — F0 — Prawdziwe progi w panelu Build (`done`)

- Cel i zakres: RunCollectionPanel oraz EN/PL pobierają progi przemian z domeny.
- Kryteria: Awakens przy 4 punktach, Ascendant przy 10; bez zmian progresji i wyglądu.
- Poza zakresem: balans i redesign panelu.
- Walidacja: verify, test regresji i smoke panelu EN/PL.

## M188 — F0 — Izolowany kontekst eksperymentu (`done`)

- Cel i zakres: E0 wybierane przed startem, dostępne tylko w DEV/prywatnym buildzie i odcięte od zapisów oraz nagród.
- Kryteria: zwykły build ignoruje E0; off nie alokuje organu/BFS/HUD-u; start, koniec, przerwanie i restart nie zmieniają profilu.
- Poza zakresem: fixture 180 s, ekonomia, migracja profilu i publikacja.
- Walidacja: verify, T30/T37/T44, granice zapisu i smoke E0 → zwykły run.

## M189 — E0 — Połączenie po prawdziwym skażeniu (`done`)

- Cel i zakres: czysty, deterministyczny moduł sieci z rewizjami CorruptionGrid, geometrią, topologią, tłumieniem i cache.
- Kryteria: T01–T10, realny GateBounds, kontakt koło–komórka 32, obejście, tłumienie punktu, deterministyczna ścieżka i poprawne unieważnianie cache.
- Poza zakresem: routing gracza, ataki, drugi model skażenia i obiekt Phaser na komórkę.
- Walidacja: verify i domenowe T01–T10/T44.

## M190 — E0 — Wybór emitera ruchem (`done`)

- Cel i zakres: HellRootsRuntime ze stanami organu, dostępnością C0/P1/N1, aktywnym czasem i histerezą.
- Kryteria: 150 ms w ≤72 wybiera organ; >96 wraca; pasmo 72–96 utrzymuje wybór; utrata dostępności wraca natychmiast, a jej odzyskanie wymaga nowego wejścia.
- Poza zakresem: emisja, oprawa i naturalne ujawnienie.
- Walidacja: verify, T11–T16/T32/T44.

## M191 — E0 — Bezpieczny Pulse z wybranego punktu (`done`)

- Cel i zakres: kontekst emisji oddzielający origin od przeszkód, profilowany promień, sweep, odczyt jedynego cooldownu i castId.
- Kryteria: off/gate zgodne z bazą; jeden cast, brak celu nie zużywa gotowości, zmiana emitera nie resetuje zegara, boss bez odrzutu, sweep nie przenika Wrót/świata.
- Poza zakresem: drugi runtime, dodatkowe obrażenia, zmiana bazowego displacement i animacje.
- Walidacja: verify, T17–T19/T21–T25/T30/T44 i testy różnicowe.

## M192 — E0 — Atomowa integracja walki i sieci (`done`)

- Cel i zakres: adaptery RunScene aktualizujące sieć przed jedynym advance Pulse i rozliczające istniejący damage, knockback, śmierć, Souls i wzrost.
- Kryteria: odłączenie blokuje cast organu, zabójstwo domykające drogę nie daje drugiego castu, a 70%/90%, koniec runu i atrybucja pozostają poprawne.
- Poza zakresem: naturalny spawn, pełny eksperyment, inne fortyfikacje i szeroki refaktor sceny.
- Walidacja: verify, T17–T20/T26–T29/T32–T33/T41 i smoke C0/P1/N1.

## M193 — E0 — Porównywalny segment 180 sekund (`done`)

- Cel i zakres: dwa seedy fixture’a z tym samym planem ekspozycji dla C0/P1/N1, luką do domknięcia i oknem Exorcism.
- Kryteria: zgodne parametry, maska i spawn plan; 2–4 zwykłe zabójstwa domykają lukę; segment kończy się przy 180 s lub śmierci bez zapisów.
- Poza zakresem: balans normalnej krucjaty, finał i Ascension.
- Walidacja: verify, T37–T38/T41/T43–T44 i smoke obu seedów.

## M194 — E0 — Czytelny organ i sterowanie landscape (`done`)

- Cel i zakres: tymczasowa oprawa organu/trasy/luki, sygnały stanów, maksymalnie trzy hinty EN/PL oraz pauza/orientacja.
- Kryteria: warianty nie fałszują mechaniki; mute/reduced motion i brak koloru nie ukrywają stanów; mobile walczy w landscape; obrót zachowuje geometrię i czas.
- Poza zakresem: finalne atlasy, przebudowa Lewiatana, nowe przyciski i walka portrait.
- Walidacja: verify, T32–T34/T42 i smoke czterech viewportów.

## M195 — E0 — Wiarygodny bufor danych próby (`done`)

- Cel i zakres: wersjonowany schemat, metadane buildu, zdarzenia, próbki 1 Hz, bufor 2 MB i opcjonalny collector DEV.
- Kryteria: monotoniczne zdarzenia, brak duplikacji, jawne `incomplete`, fail-open transport i brak wysyłki ze statycznego hostingu.
- Poza zakresem: publiczna analityka, backend, konta i trwała baza.
- Walidacja: verify, T36/T44, limit, awarie transportu i spójność obrażeń.

## M196 — E0 — Obsługa sesji i eksport bez konsoli (`done`)

- Cel i zakres: ekran harnessu, wybór wariantu/seeda, restart, obserwacje, wynik i eksport JSON z fallbackiem kopiowania.
- Kryteria: wszystkie warianty uruchamiane bez kodu; eksport przed/po końcu obejmuje sesję; brak zapisów profilu i dostępne przyciski.
- Poza zakresem: publiczny panel, dashboard i rekrutacja testerów.
- Walidacja: verify, T35–T37/T39 i smoke eksportu EN/PL.

## M197 — E0 — Analyzer i protokół prób technicznych (`done`)

- Cel i zakres: walidator ciągłości, analyzer castów/czasu, raport i instrukcja prób.
- Kryteria: brak mieszania kohort; zmiana emitera wymaga dwóch skutecznych castów; brak obserwacji to `unobserved`; dane techniczne nie udają uczestników.
- Poza zakresem: badanie ludzi, wynik preferencji i obietnice retencji.
- Walidacja: verify i syntetyczne przypadki §17–18/T38.

## M198 — E0 — Walidacja techniczna harnessu (`done`)

- Cel i zakres: krótka macierz UI/renderera, pomiary sieci/klatki/pamięci i 20 restartów.
- Kryteria: zgodność off/gate, izolacja profilu, p95 sieci ≤1 ms, p99 ≤2 ms, wzrost p95 klatki ≤max(2 ms, 10%), brak trendu zasobów; niedostępna pamięć jawnie niezmierzona.
- Poza zakresem: pełne E2E, fizyczne urządzenia i ludzka ocena.
- Walidacja: verify, smoke i lokalne pomiary opisane w indeksie wyników.

## M199 — E0 — Techniczna kwalifikacja fixture’a (`done`)

- Cel i zakres: kontrola seedów, wariantów, luki i okien presji oraz utrwalenie rewizji/hashu.
- Kryteria: 2–4 zabójstwa domykają lukę, istnieją co najmniej dwa okna decyzji, a warianty mają zgodny plan.
- Poza zakresem: badanie uczestników, frajda, osobny balans N1.
- Walidacja: verify, porównanie fixture’a i smoke obu seedów.

## M200 — E0 — Techniczna gotowość integracji V1 (`done`)

- Cel i zakres: analiza rzeczywistego eksportu i kompletności M186–M199 przed V1.
- Kryteria: eksport przechodzi analyzer, brak krytycznych regresji i brakujących dostępnych kontroli; sprzęt, balans i obserwacje opisane jako ograniczenia.
- Poza zakresem: kohorta uczestników i ponowna decyzja GO.
- Walidacja: verify, analyzer i kontrola indeksu dowodów.

## M201 — V1 — Organ po legalnym zdobyciu Pulse (`done`)

- Cel i zakres: jeden deterministycznie rozmieszczony organ ujawniany po zdobyciu Pulse i zamknięciu modali.
- Kryteria: brak Pulse oznacza brak organu; ujawnienie ≤1,2 s aktywnego czasu; brak kolizji/HP/aggro, brak ponowień placement_failed i darmowego castu.
- Poza zakresem: wymuszanie Pulse, dodatkowy modal, nowe punkty i finalna oprawa.
- Walidacja: verify, T30–T31/T40/T44 i smoke zdobycia/pauzy/fallbacku.

## M202 — V1 — Integracja z pełną progresją runu (`done`)

- Cel i zakres: normalne Corruption, fortyfikacje, rangi, Ascension, wydarzenia, Gabriel, koniec, replay i settlement.
- Kryteria: progi nie omijają sieci; odłączenie nie cofa maksimum/Ascension; jedno rozliczenie obrażeń, śmierci i settlementu; świeży restart/replay.
- Poza zakresem: nowi przeciwnicy, balans buildów i redesign runu.
- Walidacja: verify, T20–T34/T41 i krótkie scenariusze integracyjne.

## M203 — V1 — Produkcyjna oprawa organu (`done`)

- Cel i zakres: minimalne rastry/animacje organu i żyły, VFX Pulse, audio, cleanup i reduced motion.
- Kryteria: organ i trasa czytelne bez stałego pierścienia i podpisu stanu; reakcje nie zasłaniają telegraphów; harness zachowuje diagnostykę.
- Poza zakresem: nowa anatomia Lewiatana, arena i pełny NEXT.
- Walidacja: verify, T42 i smoke WebGL/Canvas/reduced motion/mute.

## M204 — V1 — HUD i nauka w normalnej grze (`done`)

- Cel i zakres: karta Pulse, hinty EN/PL, wspólny cooldown/emiter i podporządkowany Wrotom znacznik organu.
- Kryteria: brak pustego HUD-u bez Pulse; maksymalnie trzy hinty; brak skoku kamery; HUD nie powtarza stanu połączenia/tłumienia i nie przechwytuje sterowania.
- Poza zakresem: pełna walka portrait, nowa kolekcja i wynik punktowy.
- Walidacja: verify, T31–T34/T42 i smoke viewportów oraz wejść.

## M205 — V1 — Sprawdzone wyłączenie funkcji (`done`)

- Cel i zakres: rollback flagi, odcięcie harnessu w zwykłym buildzie i ciągłość profilu.
- Kryteria: off nie wykonuje BFS i nie tworzy organu/HUD-u; Pulse oraz profil są zgodne z bazą.
- Poza zakresem: faktyczne wdrożenie, publikacja i usuwanie danych badania.
- Walidacja: verify, T30/T37 i smoke builda z off.

## M206 — V1 — Końcowa walidacja integracji (`done`)

- Cel i zakres: techniczna integracja ścieżek, rang, finału, sterowania, eksportu, rollbacku, wydajności i stabilności.
- Kryteria: dostępne T01–T44 i UX przechodzą; raport podaje środowisko i pomiary; brak fizycznych urządzeń, pełnych runów i heap/GPU pozostaje `NIEZBADANE`.
- Poza zakresem: publikacja, NEXT, ciężkie E2E i zastępowanie sprzętu emulacją.
- Walidacja: verify, smoke WebGL/Canvas, porównanie wydajności i 20 restartów.

## Wynik końcowy

M186–M206 ukończono i opublikowano na `codex/015-zywe-pieklo`. Produkcyjne V1 jest domyślnie włączone, a `VITE_HELL_ROOTS_ENABLED=0` pozostaje rollbackiem. Pełny run użytkownika potwierdził funkcjonalność; uproszczono oprawę przez usunięcie stałego pierścienia i tekstowego stanu organu. Fizyczne iOS/Android, heap/GPU i szeroka kwalifikacja balansu pozostają nieprzebadane.
