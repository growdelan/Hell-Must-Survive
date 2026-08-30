# Specyfikacja techniczna

## Cel

- Problem: zweryfikować, czy automatyczna walka, obrona Wrót Piekła, wybór upgrade'ów, fizyczna transformacja Lewiatana i widoczne przejmowanie areny tworzą satysfakcjonującą, powtarzalną pętlę survivors-like; po zamknięciu PRD 005 rzeczywiste runy nadal nie pozwalają przypisać strat HP i presji do faz, fal, ról ani zdolności bez ręcznej analizy nagrania.
- Użytkownicy: gracze lubiący krótkie runy, eskalację mocy, eksperymentowanie z buildami, groteskową tematykę oraz grę w przeglądarce na desktopie lub telefonie.
- Oczekiwany rezultat: wymagający wewnętrzny build jednego kompletnego, około 15-minutowego runu oraz lokalna diagnostyka rzeczywistych playtestów, która bez zmiany balansu rozdziela HP, presję, progresję i ekonomię według faz oraz źródeł.
- Poza zakresem: meta-progresja, inne demony, wiele map, czwarta główna ścieżka Corruption, `Crusade Adaptation`, publiczne demo, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam, natywne wydanie macOS, telemetria publicznych graczy, zewnętrzny backend, panel wykresów oraz automatyczne strojenie wartości na podstawie pojedynczego runu.

## Zakres funkcjonalny

### Pętla runu

1. Gracz uruchamia run z nowym losowym seedem i w ciągu 10 sekund przejmuje kontrolę nad Lewiatanem.
2. Porusza się po arenie, podczas gdy ataki działają automatycznie.
3. Broni własnego HP oraz Wrót Piekła przed przeciwnikami o różnych priorytetach celu.
4. Pokonani przeciwnicy pozostawiają Souls i trwałe Corruption, którego pokrycie tworzy drugi cel runu.
5. Przy 5% pokrycia gracz raz wybiera niezależną specjalizację Corruption; kolejne moce uruchamiają się przy 20%, 40% i 70%.
6. Souls podnoszą poziom; czas zatrzymuje się, a gracz wybiera jedną z maksymalnie trzech legalnych i funkcjonalnych kart. Pierwsza oferta zawsze przedstawia po jednym aktywnym rdzeniu Gluttony, Abyss i Hellspawn.
7. Rangi kart rozwijają Gluttony, Abyss, Hellspawn albo jedną z trzech hybryd i zmieniają wygląd Lewiatana.
8. Pięć faz krucjaty eskaluje liczebnością, tempem i składem do fal szczytowych oraz pojawienia się `Sir Gabriel, the Unbroken` około czternastej minuty.
9. Przed opening wave faz z 3:00, 6:00, 9:00 i 12:00 run zatrzymuje obowiązkowy Gate Draft, w którym jedna z trzech legalnych kart odblokowuje albo rozwija fortyfikację Wrót do maksymalnie Rank III.
10. Pierwsze osiągnięcie 90% Corruption trwale nadaje wszystkim posiadanym i późniejszym Gate Fortifications ich efekty Ascended bez bezpośredniego wzmacniania Lewiatana.
11. Zabicie bossa kończy run zwycięstwem; śmierć Lewiatana albo zniszczenie Wrót kończy go porażką. Samo przejęcie mapy nie jest zwycięstwem.
12. Ekran wyniku pokazuje statystyki buildu Lewiatana i Wrót, Corruption, przyczyny obrażeń, bilans Souls i seed oraz umożliwia `Nowy run` albo `Powtórz ten seed`.

### Sterowanie i prezentacja

- Gracz steruje wyłącznie ruchem: klawiaturą, gamepadem albo wirtualnym joystickiem.
- Wirtualny joystick jest tworzony i aktywny wyłącznie na rozpoznanym urządzeniu mobilnym; wąski viewport ani sam ekran dotykowy nie włączają go na desktopie.
- Zmiana aktywnego urządzenia wejścia nie wymaga restartu.
- Utrata fokusu, ręczna pauza, level-up, wybór specjalizacji Corruption i mobilny portrait są niezależnymi powodami zatrzymania gry.
- Mobile web jest obsługiwane w landscape; portrait na rozpoznanym urządzeniu mobilnym wyświetla blokującą planszę obrotu, natomiast proporcje okna desktopowego nie zatrzymują runu.
- Gate Draft jest wyjątkiem prezentacyjnym: w mobile portrait pojawia się ponad planszą obrotu jako modal `100dvh`, pozostaje interaktywny i mieści trzy pionowe karty bez scrollowania w `360 × 640 CSS px` z uwzględnieniem safe area.
- HUD pokazuje HP Lewiatana, HP Wrót, Souls, poziom, timer, fazę, upgrade'y, bieżące pokrycie i progi Corruption oraz zagrożenie Wrót poza ekranem.
- Gate Draft jest pełnoekranowym modalem z ilustracją Wrót, nazwą nadchodzącej fazy i trzema kartami pokazującymi następną rangę oraz konkretną zmianę wartości; obsługuje mysz, dotyk, klawiaturę i gamepad, a tap dokonuje wyboru bez potwierdzenia.
- Build playtestowy używa rasterowych assetów z `public/assets`; proceduralne odpowiedniki są dostępne wyłącznie jako fallback deweloperski.

### Reguły progresji

- Pula zawiera 15 bazowych upgrade'ów po trzy rangi i 3 jednorazowe hybrydy.
- Ranga bazowego upgrade'u dodaje punkt odpowiedniej ścieżki.
- `Awakens` uruchamia się przy 4 punktach, a pierwszy i jedyny `Ascendant` przy 10 punktach.
- Dla PRD 005 nagrody przeciwników są skalowane przez `0,20`, pierwszy próg wynosi 65 Souls, a kolejne rosną liniowo o 28; wartość nagrody nie może zniknąć po osiągnięciu limitu orbów.
- Docelowo mediana pierwszego level-upu wynosi 0:35–0:50, mediana pierwszego `Awakens` 4:30–5:20, trzy czyste buildy osiągają `Ascendant` około 11:00–12:00, a kanoniczny pełny build nie jest ukończony przed 13:00. Kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
- Karty zależne są legalne dopiero po zdobyciu funkcjonalnego rdzenia. Do pierwszego `Awakens` polityka oferty chroni kontynuację prowadzącej ścieżki, co najmniej jeden natychmiastowy efekt oraz wildcard bez naruszania terminu gwarancji hybrydy.
- Hybryda staje się legalna przy 3 punktach w obu wymaganych ścieżkach i musi pojawić się w ciągu trzech kolejnych level-upów.
- Corruption nie dodaje punktów ścieżki i nie trafia do zwykłej oferty. Przy 5% pokrycia udostępnia osobny, obowiązkowy wybór `Crimson Dominion`, `Abyssal Dominion` albo `Infernal Brood`, a dalsze poziomy odblokowuje automatycznie.
- Nieodwracalne progi Corruption wynoszą 5/20/40/70%; bieżące pokrycie może spaść po czyszczeniu Gabriela, ale raz zdobyte moce pozostają aktywne.
- Gate Fortifications używa osobnej puli dziewięciu ulepszeń, czterech ofert i rang I–III; draft nie zużywa Souls ani miejsca zwykłego level-upu i nie ma rerolla, skipu ani Rank IV.
- Gate Draft #1 zawiera trzy nowe karty, a drafty #2–#4 gwarantują legalną aktualizację posiadanej karty oraz nową kartę, dopóki odpowiedni kandydaci istnieją; karta Rank III jest wykluczona.
- Gate Draft korzysta z niezależnego strumienia `gate` wyprowadzonego z root seeda, dzięki czemu replay odtwarza oferty bez przesuwania RNG zwykłych kart i krucjaty.
- MVP nie zawiera rerolli, banish, skip, aktywnych zdolności ani meta-waluty.
- Szczegółowy katalog kart, ról przeciwników i faz znajduje się w kanonicznym GDD.

### Reguły balansu PRD 005

- Wszystkie systemy klasyfikują Templara jako `elite`, a Gabriela jako `boss`; execute i displacement nie mogą traktować ich jak zwykłych celów.
- Jedna akcja Devour tworzy jeden batch: efekty per victim zachowują liczbę ofiar, lecz Ruptured Belly uruchamia się raz z limitowaną premią wielocelową.
- Feeding Tentacles egzekwuje najwyżej jeden zwykły cel na volley i używa wspólnego cooldownu `1250 ms`.
- Bottomless Stomach działa co sześć Devours i ma cap bonusu `+120/+210/+300 max HP` zależny od rangi.
- Szczegółowe wartości ścieżek, Corruption, Gate, fal, przeciwników i Gabriela określa [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

### Lokalna telemetria balansu PRD 006

- Każdy zwykły interaktywny run uruchomiony przez lokalny serwer deweloperski automatycznie tworzy wersjonowany artefakt w ignorowanym przez Git katalogu `.playtest/balance-runs/`.
- Produkcyjny build statyczny nie zbiera ani nie wysyła danych; brak lokalnego collectora nie zmienia przebiegu gry.
- Trace zachowuje aktywny czas, fazy i provenance spawnów, źródła obrażeń, jednosekundowe migawki HP i presji, Souls, progresję, Corruption oraz wkład fortyfikacji.
- Każde dodatnie obrażenie zmieniające HP Lewiatana albo Wrót ma jawne źródło; `unknown` blokuje kompletność raportu, a bilans HP jest uzgadniany z tolerancją `0,01 HP`.
- Run wygrany albo przegrany jest finalizowany automatycznie; run przerwany zachowuje ostatni spójny checkpoint i status `incomplete`.
- Każdy run ma surowy `events.jsonl`, metadane oraz zwarte `summary.json`; narzędzie repozytoryjne waliduje pojedynczy run bez działającego serwera gry, a Codex porównuje małą zgodną serię bez dedykowanego comparatora.
- PRD 006 nie zmienia żadnej wartości balansu. Strojenie po `6:00` jest osobnym zakresem wymagającym kilku porównywalnych artefaktów.
- Pełny kontrakt danych i niezawodności określa [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).

### Kontrolowane strojenie M86

- Zaakceptowane v4 zachowuje liczby v3: desktopowy limit `gateAttackers: 5` od `6:00` do `9:00`, `incomingGateDamageMultiplier: 0.18` i `longbowman.gateDamage: 10`.
- Pierwszy Gate Draft zawiera damage, dokładnie jedną seedowaną odpowiedź `Soul Furnace`/`Infernal Pulse` oraz wildcard bez drugiej odpowiedzi; późniejsze drafty zachowują dotychczasową strukturę.
- Formalna bramka potwierdziła, że obie odpowiedzi są bezpieczne, a odrzucenie ich pozostaje wykonalne z mniejszym marginesem. Wynik małej serii nie potwierdza pełnego balansu seedów, buildów ani profilu mobile.
- Historia czterech iteracji i decyzja o promocji znajdują się w [`docs/archive/roadmap/prd-005-milestone-86.md`](docs/archive/roadmap/prd-005-milestone-86.md), a wartości jednostkowe w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

## Architektura i przepływ danych

- Kod gry znajduje się w `src/`; `src/main.ts` konfiguruje Phaser, a Vite obsługuje lokalny serwer i statyczny build do `dist/`.
- `RunSession` jest autorytatywnym, niezależnym od Phasera modelem runu; `RunScene` zarządza światem i adapterami, `HudScene` prezentuje snapshot oraz modale, a `ResultScene` pokazuje niezmienny wynik.
- Systemy rozgrywki używają typowanych kontraktów, izolowanych strumieni RNG i jawnej kolejki modali; produkcyjna logika nie wywołuje bezpośrednio `Math.random`.
- Lokalna telemetria obserwuje granice domeny w trybie deweloperskim, działa fail-open i nie zmienia stanu runu, RNG ani statycznego buildu produkcyjnego.
- Szczegółowa mapa scen, przepływ danych, kontrakty wewnętrzne, systemy, reguły brzegowe oraz narzędzia deweloperskie znajdują się w [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).

## Decyzje techniczne

Wiążące uzasadnienia i konsekwencje decyzji znajdują się w [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md). Najważniejsze granice:

- TypeScript, Phaser 3, Vite i npm pozostają jedynym stosem aplikacji.
- `RunSession` i typowane definicje danych są oddzielone od scen Phaser; gameplay używa seedowanych, izolowanych strumieni RNG.
- Projekt używa Arcade Physics, poolingu i profili desktop/mobile; PRD 006 dopuszcza wyłącznie lokalny zapis runów przez deweloperski plugin Vite, bez zmiany statycznego artefaktu produkcyjnego.
- Gate Fortifications mają osobny stan i domenę RNG, a przejścia faz respektują kolejkę modali.
- M80 łagodzi pierwsze sześć minut danymi spawnów, zachowując rampę napastników Wrót.
- Realne runy używają osobnego, wersjonowanego `BalanceRunTraceV1`; lokalny analyzer TypeScript jest uruchamiany przez dev dependency `tsx`, a format nie zależy od biblioteki walidacyjnej runtime.
- M86 zachowuje zasadę jednej spójnej zmiany na iterację: po liczbowym v3 kandydat v4 nie stroi obrażeń ani fortyfikacji, lecz w izolowanym streamie `gate` wybiera dokładnie jedną z dwóch oznaczonych odpowiedzi defensywnych pierwszego draftu i wymaga osobnego `balanceRevision` oraz zgodnej kohorty obu wariantów.

## Dokumenty szczegółowe

Gdy specyfikacja rośnie, zachowaj tutaj krótki indeks aktualnych dokumentów zamiast kopiować ich pełną treść:

- Kanoniczny koncept pierwszego MVP: [`docs/product/hell-must-survive-mvp.md`](docs/product/hell-must-survive-mvp.md)
- Kontrakty rebalansu PRD 001: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md)
- Kontrakty Corruption PRD 002: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md)
- Kontrakty uczciwego rebalansu P0 PRD 003: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- Kontrakty Gate Fortifications PRD 004: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md)
- Kontrakty Game Balance PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md)
- Kontrakt lokalnej telemetrii balansu PRD 006: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md)
- Architektura, przepływ danych i kontrakty wewnętrzne: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md)
- Pakiet analityczny i wartości startowe P0: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)
- Obszary domenowe i kontrakty: `docs/spec/`
- Rejestr aktualnych decyzji technicznych: [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md)

Dokumenty szczegółowe są częścią aktualnej specyfikacji, a nie archiwum. Linkuj tylko pliki istniejące i potrzebne do zrozumienia systemu.

## Jakość i kryteria akceptacji

- Każdy milestone ma mierzalne kryteria akceptacji.
- Testy nie używają prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Walidacje odpowiadają ryzyku zmiany i są zapisywane w `STATUS.md`.
- Problemy blokujące z review muszą zostać rozwiązane przed publikacją.
- Od Milestone 1 `./scripts/verify.sh` obejmuje kontrolę kontekstu, testy Vitest, typecheck i build produkcyjny.
- Czysta logika ma testy jednostkowe; sceny, wejście, layout i prezentacja mają kontrolowane smoke testy w przeglądarce.
- Mobile MVP jest formalnie walidowane w Chromium przez emulację landscape, dotyku i bezpiecznych obszarów.
- Test na fizycznym telefonie jest obowiązkową bramką przed publicznym demem, ale nie blokuje wewnętrznego MVP.
- Hipoteza wydajnościowa końcowego buildu to 60 FPS na desktopie i minimum 30 FPS w emulacji mobile podczas reprezentatywnej końcówki.
- Co najmniej jeden pełny run jest sprawdzany w normalnym tempie; pozostałe ścieżki i hybrydy mogą używać deweloperskiego przyspieszenia oraz presetów.
- PRD 001 wymaga dodatkowo scenariusza bez ruchu przegrywającego przed 9:00, sześciu śladów progresji, trzech fal szczytowych, sześciu rzeczywistych walk z Gabrielem i ponownego pomiaru apogeum.
- Końcowa ręczna bramka PRD 001 obejmuje sześć runów w normalnym tempie i akceptuje dokładnie 3–4 zwycięstwa wraz z potwierdzeniem aktywnego ruchu oraz czytelnej końcówki.
- PRD 002 wymaga seedowanych śladów pokrycia około 1:00/4:00/8:00/12:00–13:00/15:00, braku biernego przejęcia mapy, trzech specjalizacji, kontroli reakcji łańcuchowych oraz ponownej bramki 3–4 zwycięstw na 6 runów.
- Ręczna tabela sześciu runów PRD 002 została zaakceptowana; obecny balans jest bardzo trudny, lecz odpowiedni na ten etap.
- PRD 003 wymaga zwykłej walidacji repozytoryjnej zmian gameplayowych. Ręczna ocena balansu przez użytkownika nie jest milestone'em ani bramką ukończenia implementacji.
- PRD 004 wymaga testów deterministycznych ofert, izolacji RNG, pojedynczej opening wave po opróżnieniu kolejki każdego z czterech draftów, wszystkich rang i immunitetów dziewięciu runtime'ów, trwałego Ascension przy 90% oraz smoke desktop/mobile i ekranu wyniku.
- PRD 005 wymaga wyłącznie istniejącej walidacji `./scripts/verify.sh` oraz review zakresu względem kontraktu; wskazane w analizie nowe testy, trace, telemetria i ręczne bramki nie należą do planu.
- Milestone 80 rozszerza istniejące testy profili dyrektora i resolvera limitów; ręczna bramka użytkownika przeszła w 4/4 runach do `6:00`, z potwierdzonym tempem upgrade'ów, okresowym czyszczeniem ekranu i aktywną obroną Wrót.
- PRD 006 wymaga wersjonowanego schematu, odzyskiwalnego lokalnego zapisu, pełnej atrybucji obrażeń podstawowych celów, uzgodnienia HP/Souls/Gate, testu neutralności RNG i walidacji jednego runu. Ręczna bramka M85 została zaakceptowana na sześciu ukończonych runach; dedykowany comparator nie jest wymagany.
- M86 v4 przeszło test dokładnie jednej seedowanej odpowiedzi `Soul Furnace`/`Infernal Pulse` w pierwszym drafcie, wykluczenia drugiej z wildcardu, niezmienności późniejszych draftów i wartości v3, rewizję `prd-005-m86-v4`, pełne `./scripts/verify.sh`, review oraz formalną bramkę sześciu zgodnych runów bez `unknown`.

## Otwarte decyzje i TODO

- TODO: przed publicznym demem wskazać minimalną macierz fizycznych telefonów, przeglądarek i wersji systemów.
- Parametry rozrostu, Impów i limitów Corruption są utrwalone w [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md); dalsze zmiany wymagają danych z kolejnych playtestów.
- Rasterowy kierunek oprawy Corruption został zatwierdzony w Milestone 28: krew i tkanka, kości i szczeliny oraz kolce i ogień, z osobnymi ilustracjami trzech specjalizacji.
- TODO: muzyka i finalna produkcja audio pozostają poza pierwszym MVP; Milestone 13 zapewnia tylko proceduralne sygnały informacji zwrotnej.
- TODO po pierwszej serii PRD 006: na podstawie rzeczywistego rozmiaru artefaktów zdecydować o retencji, kompresji i ewentualnych notatkach użytkownika; pierwsza wersja niczego nie usuwa automatycznie.

## Zasady ewolucji

- Zmiany funkcjonalne aktualizują `ROADMAP.md`.
- Trwałe zmiany zachowania lub architektury aktualizują `spec.md`.
- README aktualizuj tylko przy zmianie sposobu użycia, uruchamiania lub konfiguracji.
- Refaktory wykonuj w zakresie bieżącego zadania albo jako osobny milestone.

## Status specyfikacji

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-08-30.
- Aktualny zakres obowiązywania: wydanie `v0.6.1` obejmujące PRD 000–005 i ukończone Milestone'y 0–86, w tym zaakceptowane strojenie presji na Wrota i pierwszy Gate Draft v4.
