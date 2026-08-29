# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki ani ręcznych bramek; M80 ma osobną bramkę trzech runów użytkownika.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 i technicznie zweryfikowaną rewizję startu M80. Milestone 80 pozostaje `in_progress` wyłącznie do trzech runów manualnych użytkownika.

Źródło: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md). Kontrakt zakresu: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

### Milestone 61 — wspólna klasyfikacja celów

- Status: `done`.
- Cel: wszystkie systemy walki rozpoznają tę samą klasę `regular`, `elite` albo `boss`.
- Kryteria akceptacji: Templar zawsze jest `elite`, Gabriel zawsze `boss`, a regular execute nie usuwa Templara, Paladina, Siege Engine ani Gabriela.
- Zakres: wspólny resolver klas oraz adaptery Devour, Endless Maw i Beneath All Things.
- Poza zakresem: zmiany HP, odporności i obrażeń przeciwników.
- Walidacja: `./scripts/verify.sh` oraz review mapowania wszystkich istniejących ról.
- Ryzyka i zależności: otwiera Milestone'y 62–63 i 78; pominięty adapter utrzymałby dawny exploit.

### Milestone 62 — batchowanie Devour i Ruptured Belly

- Status: `done`.
- Cel: jedna akcja pożarcia rozstrzyga ofiary jako jeden `DevourBatch`.
- Kryteria akceptacji: Feast, Bottomless i Brood Feast zachowują rozliczenie per victim, Rupture uruchamia się raz na batch z premią `+15%` per dodatkowa ofiara i capem `+45%`, a Corruption R3 powstaje raz.
- Zakres: Devouring Maw, Endless Maw, integracja Rupture i stan sesji; Gate Maw pozostaje oddzielony.
- Poza zakresem: limit częstotliwości Feeding Tentacles i pozostałe liczby Gluttony.
- Walidacja: `./scripts/verify.sh` oraz review przepływu dla batchy 1, 3 i 8 ofiar.
- Ryzyka i zależności: zależy od M61; zmiana modelu dotyka kilku konsumentów zdarzeń Devour.

### Milestone 63 — limit Feeding Tentacles

- Status: `done`.
- Cel: hybryda dostarcza kontrolowany Devour zamiast zwielokrotnienia całego drzewa Gluttony.
- Kryteria akceptacji: najwyżej jeden regularny execute występuje na volley, wspólny cooldown wynosi `1250 ms`, a pozostałe ramiona zachowują normalne damage, pull i infection; elity i boss nie kwalifikują się.
- Zakres: rozstrzyganie trafień Grasp i stan cooldownu Feeding.
- Poza zakresem: bazowa krzywa obrażeń Abyss i zmiana Brood Feast.
- Walidacja: `./scripts/verify.sh` oraz review volleyu z wieloma klasami celów.
- Ryzyka i zależności: zależy od M61–62; niewłaściwy wybór celu mógłby złamać determinizm replay.

### Milestone 64 — limit Bottomless Stomach

- Status: `done`.
- Cel: Gluttony zachowuje wzrost przeżywalności bez nieskończonego skalowania max HP.
- Kryteria akceptacji: proc działa co 6 Devours, gain wynosi `16/24/32`, cap `120/210/300`, bieżący procent HP zostaje zachowany, a awans rangi nie nalicza bonusu wstecz.
- Zakres: stan sesji, snapshot oraz prezentacja postępu i capu w HUD.
- Poza zakresem: liczby Crimson i healing Feast.
- Walidacja: `./scripts/verify.sh` oraz review niezmienników max HP i zmiany rangi.
- Ryzyka i zależności: zależy od M62; migracja stanu w trakcie runu nie może bezpośrednio leczyć.

### Milestone 65 — ograniczenie Father of Vermin

- Status: `done`.
- Cel: Ascendant Hellspawn nie wypełnia armii trzema bezwarunkowymi liniami potomstwa na każdą śmierć.
- Kryteria akceptacji: Father tworzy jeden natychmiastowy Hellspawn, bazowe Brood Within i Parasitic Birth nadal wykonują własne rzuty, a cap i blokada rekurencji pozostają aktywne.
- Zakres: obsługa kwalifikującej się śmierci i provenance pomiotu.
- Poza zakresem: obrażenia i cooldown pojedynczego Hellspawna oraz szanse Brood.
- Walidacja: `./scripts/verify.sh` oraz review pojedynczego przepływu śmierci.
- Ryzyka i zależności: brak technicznej zależności; M71 opiera końcową krzywą Hellspawn na tym zachowaniu.

### Milestone 66 — geometria Infernal Pulse

- Status: `done`.
- Cel: panic reset obejmuje przeciwników przy każdym boku i narożniku Wrót.
- Kryteria akceptacji: selekcja używa dystansu od obrysu Wrót `70/100/130`, Ascended dodaje `20`, a cooldown, damage i knockback pozostają bez zmian.
- Zakres: wybór celów Infernal Pulse i wspólna geometria obrysu.
- Poza zakresem: pozostałe Gate Fortifications.
- Walidacja: `./scripts/verify.sh` oraz review punktów przy boku, narożniku i poza zasięgiem.
- Ryzyka i zależności: zmiana geometrii może zwiększyć faktyczną liczbę trafianych celów.

### Milestone 67 — neutralne rozstrzyganie leading path

- Status: `done`.
- Cel: remis punktów ścieżek nie faworyzuje Gluttony przez kolejność danych.
- Kryteria akceptacji: remis wybiera ostatnio wybraną bazową ścieżkę, a bez historii używa deterministycznego streamu `offers`; hybryda nie zmienia historii.
- Zakres: stan ostatniej bazowej ścieżki i `getLeadingPath()`.
- Poza zakresem: prerequisites, gwarancja hybrydy, reroll, banish i skip.
- Walidacja: `./scripts/verify.sh` oraz review replay tego samego seeda.
- Ryzyka i zależności: nowy odczyt RNG nie może przesuwać innych domen seeda.

### Milestone 68 — ekonomia Souls PRD 005

- Status: `done`.
- Cel: wdrożyć pierwszy wiążący profil tempa poziomów z PRD 005.
- Kryteria akceptacji: `soulsRewardMultiplier = 0.20`, a koszt poziomu wynosi `65 + 28 × (currentLevel - 1)`; ledger i zerowa strata przez limit orbów pozostają bez zmian.
- Zakres: profil nagród oraz formuła kosztu poziomu.
- Poza zakresem: magnet, pickup, nowe trace, telemetryka i korekty nagród per rola.
- Walidacja: `./scripts/verify.sh` oraz review tabeli wynikowych kosztów i nagród.
- Ryzyka i zależności: wykonywać po M61–65; bez wyłączonych pomiarów nie da się potwierdzić docelowego pacingu w realnym runie.

### Milestone 69 — krzywa Gluttony

- Status: `done`.
- Cel: zachować bliską egzekucję i sustain przy ograniczonej konwersji na elitę oraz bossa.
- Kryteria akceptacji: Feast, Second Mouth, Endless Maw i Brood Feast odpowiadają tabelom PRD 005; Rupture używa wartości `34/52/76` z M62.
- Zakres: wyłącznie wartości wymienionych zdolności Gluttony i hybrydy Brood Feast.
- Poza zakresem: Devouring Maw, którego rangi pozostają bez zmian, oraz dalsze korekty na podstawie playtestów.
- Walidacja: `./scripts/verify.sh` oraz review wartości względem kontraktu PRD 005.
- Ryzyka i zależności: zależy od M62–64 i M68; łączny nerf kilku synergii może nadmiernie obniżyć czyste Gluttony.

### Milestone 70 — krzywa Abyss

- Status: `done`.
- Cel: Abyss zachowuje zasięg i kontrolę bez najwyższego automatycznego burstu single-target.
- Kryteria akceptacji: Grasp ma `36/1850`, `46/1580`, `58/1350`; Eyes daje `7%` na rangę; kolejne ramiona przeciw bossowi zadają `40%`; Beneath ma `7000 ms` i damage `160/210/120`.
- Zakres: Grasp, Eyes, boss multi-arm i Beneath All Things.
- Poza zakresem: liczba ramion, Reach i Drag Them Below.
- Walidacja: `./scripts/verify.sh` oraz review resolverów volleyu i klas celów.
- Ryzyka i zależności: zależy od M61 i M68; ograniczenie dotyczy wyłącznie kolejnych ramion w jednym volleyu przeciw bossowi.

### Milestone 71 — krzywa Hellspawn

- Status: `done`.
- Cel: Hellspawn zachowuje kill-chain i presję mapy bez skoku jednej rangi i nadmiernej mocy pojedynczego miniona.
- Kryteria akceptacji: Spines ma profile `40/2200/1`, `48/1650/2`, `58/1350/3`; Brood szanse `0.25/0.38/0.50`; Hellspawn atakuje za `16` co `800 ms`.
- Zakres: Infernal Spines, Brood Within i atak jednostki Hellspawn.
- Poza zakresem: lifetime, speed, capy, Parasites, Broodmother, Living Carcass i Infernal Dominion.
- Walidacja: `./scripts/verify.sh` oraz review wartości i zachowania capów.
- Ryzyka i zależności: zależy od M65 i M68; kilka równoległych ograniczeń może osłabić rozruch ścieżki.

### Milestone 72 — korekta Crimson i Abyssal Dominion

- Status: `done`.
- Cel: Corruption wspiera specjalizację bez tworzenia nieśmiertelności lub niemal zatrzymanej hordy.
- Kryteria akceptacji: regen, death heal, cooldown, redukcja obrażeń, area multipliers i speed multipliers odpowiadają tabeli PRD 005; progi oraz `+20%` attack speed pozostają bez zmian.
- Zakres: Crimson Dominion i globalne prędkości Abyssal Dominion.
- Poza zakresem: Infernal Dominion, progi pokrycia i Gate Ascension.
- Walidacja: `./scripts/verify.sh` oraz review wszystkich lokalnych i globalnych wariantów wartości.
- Ryzyka i zależności: zależy od M64 oraz M69–71; brak danych runtime ogranicza ocenę łącznej przeżywalności.

### Milestone 73 — osłabienie Soul Furnace

- Status: `done`.
- Cel: Soul Furnace ratuje Wrota, ale nie kasuje stałej presji.
- Kryteria akceptacji: healing/throttle wynosi `.25%/800`, `.35%/700`, `.50%/600`; Ward cap R3 `6%`, Ascended `10%`, decay `1.5%/s`, Ascended delay `5 s`; Ward-only hit nadal może wywołać Flames.
- Zakres: healing, Ward cap i decay Soul Furnace.
- Poza zakresem: Flames damage oraz zmiana semantyki Ward-only retaliation.
- Walidacja: `./scripts/verify.sh` oraz review kolejności Ward, HP, decay i retaliation.
- Ryzyka i zależności: zależy od ustabilizowanych ścieżek M69–72; zbyt mały sustain może zwiększyć wagę losowania defensywnego Gate.

### Milestone 74 — monotoniczne Demonic Battlements

- Status: `done`.
- Cel: Rank III Battlements jest jednoznacznym rozwinięciem, a Rank II zachowuje niszę przebicia.
- Kryteria akceptacji: R2 ma `22 damage / 1200 ms / 55% pierce`, R3 dwa pociski `22 damage / 1250 ms`, R1 i Ascended splash pozostają bez zmian.
- Zakres: wyłącznie profile R2–R3 Demonic Battlements.
- Poza zakresem: targeting i pozostałe karty Gate.
- Walidacja: `./scripts/verify.sh` oraz review wyliczeń direct i maksymalnego pierced DPS.
- Ryzyka i zależności: brak technicznej zależności; R3 zwiększa skoncentrowany output przy Wrotach.

### Milestone 75 — ograniczenie Brand of Ruin

- Status: `done`.
- Cel: uniwersalny mnożnik Brand nie wypiera sytuacyjnych kart Gate.
- Kryteria akceptacji: rangi używają `×1.07/×1.10/×1.13`, a kolejność przeciw bossowi to raw → Brand → source scalar → pozostałe modyfikatory → HP.
- Zakres: mnożniki Brand oraz jawna kolejność obliczeń z boss scalarem.
- Poza zakresem: zasięgi, Ascended explosion i zmiana listy legalnych źródeł.
- Walidacja: `./scripts/verify.sh` oraz review wspólnego pipeline'u obrażeń.
- Ryzyka i zależności: pełne potwierdzenie kolejności zależy od M78; implementacja może zostać przygotowana wcześniej bez scalara.

### Milestone 76 — kategorie pierwszego Gate Draftu

- Status: `done`.
- Cel: pierwszy draft nie oferuje trzech kart rozwiązujących ten sam typ problemu.
- Kryteria akceptacji: karty mają tag `damage`, `control` lub `sustain`, a pierwszy draft składa się z damage, control/sustain i wildcardu; kolejne zachowują owned/new/wildcard, bez gwarancji Furnace.
- Zakres: metadane definicji Gate i polityka pierwszej oferty.
- Poza zakresem: reroll, nowa waluta i zmiana liczby draftów.
- Walidacja: `./scripts/verify.sh` oraz review legalności oferty dla pełnej i uszczuplonej puli.
- Ryzyka i zależności: kategorie muszą być kompletne dla dziewięciu kart; fallback nie może tworzyć duplikatów.

### Milestone 77 — wygładzenie końcowych fal

- Status: `done`.
- Cel: po ograniczeniu dominujących buildów końcówka eskaluje cięższym składem bez nadmiernego wzrostu napływu.
- Kryteria akceptacji: Holy, Last i peak waves mają dokładne profile desktop/mobile z kontraktu PRD 005; fazy do 9:00, wagi ról i capy pozostają bez zmian.
- Zakres: group size, interval i opening Holy/Last oraz rozmiary trzech peak waves.
- Poza zakresem: globalny HP/damage scaling, nowe role i zmiana czasu wejścia Gabriela.
- Walidacja: `./scripts/verify.sh` oraz review wynikowych zakresów obu profili.
- Ryzyka i zależności: zależy od M69–76; bez ręcznej bramki nie zostanie potwierdzona odczuwalna trudność.

### Milestone 78 — dwufazowy Gabriel

- Status: `done`.
- Cel: Gabriel przeżywa wystarczająco długo, by wykorzystać obie fazy, a autonomiczne źródła nie omijają testu bossa.
- Kryteria akceptacji: HP wynosi `7500`, faza druga `3750`, ataki `110/82/150/48`, a source scalars `1.00` body-bound, `0.55` spawned autonomous, `0.75` Gate i `1.00` Corruption environment.
- Zakres: statystyki Gabriela, klasy źródeł i pipeline obrażeń; telegraphy, cooldowny, purge i eskorty bez zmian.
- Poza zakresem: manualny pomiar TTK, nowe metryki i zmiana nagrody 500 Souls.
- Walidacja: `./scripts/verify.sh` oraz review kompletnego mapowania źródeł i progu fazy.
- Ryzyka i zależności: zależy od M61, M69–75 i M77; bez trace ani playtestu rzeczywisty TTK pozostaje niepotwierdzony.

### Milestone 79 — wzmocnienie czytelnych ataków przeciwników

- Status: `done`.
- Cel: dobrze zapowiadane ataki mają odczuwalny koszt bez skracania czasu reakcji.
- Kryteria akceptacji: Longbow `24`, Priest tick `14`, Exorcist tick `15`, Paladin charge `60`, Siege przeciw Lewiatanowi `60`; telegraphy, geometria, slow, suppression i Siege przeciw Wrotom pozostają bez zmian.
- Zakres: wyłącznie raw damage pięciu istniejących umiejętności.
- Poza zakresem: Templar `0.70`, VFX, mobile caps i nowe zachowania przeciwników.
- Walidacja: `./scripts/verify.sh` oraz review zaakceptowanych obrażeń po istniejącym mnożniku Lewiatana.
- Ryzyka i zależności: wykonywać po M78; nakładanie kilku ataków nie będzie oceniane ręczną bramką w tym zakresie.

### Milestone 80 — rzeczywiste ograniczenie wczesnego naporu

- Status: `in_progress` — rewizja i walidacja techniczna są zakończone po nieudanej ręcznej bramce samej rampy; ukończenie wymaga trzech nowych runów użytkownika.
- Cel: dać graczowi przestrzeń na rozwinięcie buildu i pierwszej fortyfikacji przez rzeczywiste rozdzielenie wczesnych grup, zachowując potrzebę ruchu, aktywną obronę Wrót i pełne tempo od Inquisition przy `6:00`.
- Kryteria akceptacji: First Crusade używa openingu `4/3`, grup `2–3/1–2` i interwałów `3,5–4,2/3,7–4,4 s` na desktop/mobile; Consecrated Host używa openingu `5/4`, grup `2–3` i interwałów `2,8–3,4/3,2–3,8 s`. Rampa `gateAttackers` pozostaje `2 → 3 → 4 → 5` desktop i `2 → 3 → 4 → 4` mobile do `6:00`, a od Inquisition wracają niezmienione profile.
- Zakres: istniejące dane `CrusadePhaseDefinition` dwóch pierwszych faz, dotychczasowa rampa napastników Wrót jako bezpiecznik, testy dokładnych profili, openingów, granic rampy i wzrostu tempa oraz kontrakt dokumentacyjny M80.
- Poza zakresem: nowe API lub typy, prędkość i wagi ról, wybór celu i ruch przeciwników, HP i obrażenia przeciwników, Lewiatana lub Wrót, Souls, upgrade'y, profile od `6:00` i automatyczna kolejna korekta.
- Walidacja techniczna: celowany `CrusadeDirector.test.ts`, test granic `CrusadeRoleLimits.test.ts`, `./scripts/verify.sh` oraz niezależne review potwierdzające dokładne wartości dwóch pierwszych faz i brak zmian od `6:00`.
- Walidacja manualna użytkownika: trzy runy desktop; co najmniej dwa docierają do `6:00`, pierwszy upgrade pojawia się w `0:25–0:45`, około `3:00` build ma zwykle 2–4 inwestycje, grupy są wizualnie rozdzielone i ekran okresowo można oczyścić, a Wrota nadal tracą HP i wymagają aktywnej obrony. Codex nie uruchamia manualnej rozgrywki ani ciężkich E2E.
- Ryzyka i zależności: skok tempa przy `6:00` musi być równoważony rozwiniętym buildem i drugim Gate Draftem; wynik `3/3` bez wyraźnego zagrożenia Wrót sygnalizuje możliwe przestrojenie w dół, ale nie uruchamia automatycznej korekty.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — Gate Draft, dziewięć fortyfikacji, Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentacja, gotowość techniczna i zaakceptowana bramka balansu.
