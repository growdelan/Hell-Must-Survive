# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Wydanie `v0.4.0` oraz PRD 003 są ukończone. PRD 004 planuje Gate Fortifications dla rekomendowanego `v0.5.0` w Milestone'ach 44–60.

Źródło: [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md). Kontrakty: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).

### Milestone 44 — model progresji Gate Fortifications

- **Status:** `done`.
- **Cel:** dostarczyć autorytatywny, resetowalny stan runu i jedną tabelę danych dziewięciu ulepszeń z trzema rangami.
- **Kryteria akceptacji:** wszystkie identyfikatory i liczby PRD są typowane; wybór przechodzi wyłącznie 0→I→II→III; Rank IV, nieznany identyfikator i piąty draft są odrzucane; snapshot pokazuje rangi, `draftsCompleted` i `ascended`.
- **Zakres:** `GateUpgradeDefinition`, `GateFortificationState`, integracja snapshotu/restartu i niezmienne dane rang; kontrakt lokalnego podsumowania bez runtime'u walki.
- **Poza zakresem:** losowanie ofert, modal, efekty bojowe, Ascension i ResultScene.
- **Walidacja:** testy tabeli, przejść rang, niemutowalności, resetu i zgodności wszystkich wartości z PRD; `./scripts/verify.sh` — OK, 47 plików testowych i 378 testów.
- **Ryzyka / zależności:** fundament Milestone'ów 45–59; nie wolno duplikować parametrów w `RunScene`.

### Milestone 45 — deterministyczny Gate Draft

- **Status:** `done`.
- **Cel:** generować dokładnie trzy legalne karty zgodnie z gwarancjami new/owned/wildcard i niezależnym seedem.
- **Kryteria akceptacji:** Draft #1 daje trzy nowe karty; #2–#4 gwarantują upgrade i nową kartę, gdy istnieją; nie ma duplikatu ani Rank III; ten sam seed i wybory odtwarzają cztery oferty; Gate RNG nie przesuwa innych domen.
- **Zakres:** strumień `gate`, `GateDraftPolicy`, payload z current/next rank i różnicą parametrów oraz zastosowanie wyłącznie karty z bieżącej oferty.
- **Poza zakresem:** moment fazy, HUD i wykonanie efektów kart.
- **Walidacja:** 1000 ofert bez naruszeń, replay czterech draftów, test izolacji wszystkich nazwanych strumieni; `./scripts/verify.sh` — OK, 48 plików testowych i 384 testy.
- **Ryzyka / zależności:** zależy od Milestone'u 44; deduplikacja gwarancji musi zawsze uzupełnić trzy sloty.

### Milestone 46 — Gate Draft przed opening wave

- **Status:** `done`.
- **Cel:** bezpiecznie zatrzymać cztery granice faz i uwolnić announcement oraz opening wave dopiero po całkowitym opróżnieniu kolejki modali rozpoczętej przez Gate Draft.
- **Kryteria akceptacji:** drafty powstają dokładnie przy 3/6/9/12 min; aktywny czas i wszystkie schedulery stoją; kolejność to Gate Draft → Corruption → Awakens/Ascendant → Soul level-up → powiadomienia; announcement i dokładnie jedna opening wave powstają dopiero po opróżnieniu całej kolejki.
- **Zakres:** przygotowanie/zatwierdzenie fazy, `gateDraft` w `PauseReason`, typowana kolejka modali, natychmiastowy handoff Gate Draft → Corruption i wznowienie świata dopiero po ostatnim oczekującym zdarzeniu.
- **Poza zakresem:** finalny wygląd kart i runtime efektów bojowych.
- **Walidacja:** testy granic faz z dużym `delta`, nakładającymi się powodami pauzy, pełną pięciostopniową kolejką, oczekującym Corruption i zakończeniem runu; `./scripts/verify.sh` — OK, 49 plików testowych i 399 testów; ciężkie i manualne E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44–45; handoff nie może uruchomić opening wave po zamknięciu samego Gate Draft, gdy kolejny modal nadal oczekuje.

### Milestone 47 — pełnoekranowy Gate Draft UI

- **Status:** `done`.
- **Cel:** umożliwić czytelny, obowiązkowy wybór jednej z trzech kart na desktopie i mobile.
- **Kryteria akceptacji:** overlay używa dostarczonych rastrów, pokazuje fazę, `NEW/UPGRADE`, następną rangę i porównanie liczb; klik, `1`–`3`, fokus+Enter i gamepad działają, a tap wybiera bez potwierdzenia; animacja trwa 450–650 ms; cele dotykowe mają ≥48 px.
- **Zakres:** preload assetów, modal `100dvh`, input/focus, rune flash, animacja oraz portrait z trzema pionowymi kartami, tłem `cover` wyśrodkowanym na Bramie, mocnym dimem i `safe-area-inset-top/bottom`.
- **Poza zakresem:** efekty bojowe, wynik i pełny gameplay portrait poza modalem Gate Draft.
- **Walidacja:** testy prezentacji oraz lekki smoke desktop, `844 × 390` landscape i `360 × 640 CSS px` portrait potwierdziły trzy jednocześnie widoczne karty, komplet liczb, cele ≥48 px, brak scrollowania i animację 550 ms; klik oraz klawisz `2` wybrały właściwą kartę; `./scripts/verify.sh` — OK, 50 plików testowych i 406 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 45–46; gęsty minimalny viewport wymaga kontroli overflow i czytelności bez usuwania danych liczbowych.

### Milestone 48 — Hellfire Moat i pipeline Gate damage

- **Status:** `done`.
- **Cel:** dostarczyć pierwszy pionowy efekt fortyfikacji wraz ze wspólnym źródłem obrażeń i legalną śmiercią/Souls.
- **Kryteria akceptacji:** rangi stosują promienie i DPS z PRD co 500 ms; Rank III burn i Ascended rider odświeżają się bez stackowania; Gabriel otrzymuje damage; Lewiatan i sojusznicy są bezpieczni; kill daje pełny Soul i statystykę `gate_moat`.
- **Zakres:** `DamageSource.GateUpgrade`, szczegółowe ID, wspólny adapter śmierci/statystyk, VFX fosy i burn liczony aktywnym czasem.
- **Poza zakresem:** pozostałe osiem kart i aktywacja progu 90%.
- **Walidacja:** testy proporcjonalnego DPS rang i Ascended, pauzy, burn refresh bez stackowania, Gabriela, pancerza, Exorcism, pełnego Soul i deduplikacji statystyk; lekki smoke potwierdził preload i widoczność rastra fosy bez błędów konsoli; `./scripts/verify.sh` — OK, 52 pliki testowe i 416 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44 i integracji istniejącego pipeline śmierci; nie może tworzyć wtórnych nieskończonych proców Corruption.

### Milestone 49 — Infernal Artillery

- **Status:** `done`.
- **Cel:** dodać automatyczny ostrzał priorytetowych celów z czytelnym pociskiem i splashem.
- **Kryteria akceptacji:** target priority, zasięg, cooldown, direct/splash i promień każdej rangi odpowiadają PRD; splash nie trafia celu podwójnie; pocisk kończy lot w ostatnim punkcie celu; Ascended wystrzeliwuje drugi pocisk za 70% zgodnie z regułą Gabriela.
- **Zakres:** target resolver, pool pocisków, fireball/impact VFX, damage `gate_artillery` i statystyki.
- **Poza zakresem:** Hellwatchery i inne źródła dystansowe.
- **Walidacja:** testy profili rang, priorytetu wraz z klasyfikacją Templara jako elity, zasięgu, cooldownu, pauzy, utraty celu, splash dedupe, drugiego celu, Gabriela, mnożnika 70%, statystyk i poolingu; lekki smoke `?m49Smoke=1` potwierdził raster pocisku, impact o promieniu 90, dwa trafienia oraz brak błędów i ostrzeżeń konsoli; po poprawce z review `./scripts/verify.sh` — OK, 53 pliki testowe i 429 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44 i wspólnego pipeline'u z 48; nowe pociski muszą respektować profile limitów.

### Milestone 50 — Chains of Damnation

- **Status:** `done`.
- **Cel:** odzyskiwać przestrzeń przy Wrotach przez deterministyczny multi-target pull.
- **Kryteria akceptacji:** cooldown, promień, liczba celów, damage i pull każdej rangi odpowiadają PRD; gate attackers mają pierwszeństwo; elity używają osłabienia; Ascended slow nie stackuje się; Gabriel przyjmuje damage bez pull/slow.
- **Zakres:** wybór celów, łańcuch hook/segment VFX, ograniczenie przemieszczenia do świata i bryły Wrót, `gate_chains` i statystyki kontroli.
- **Poza zakresem:** globalny system crowd control poza potrzebnym wspólnym resolverem.
- **Walidacja:** testy profili rang, priorytetu, zasięgu, limitu celów, cooldownu, pauzy, dystansu regular/elite, ograniczeń świata i Wrót, odporności bossa, odświeżanego slow oraz statystyki pull; lekki smoke `?m50Smoke=1` potwierdził raster segmentu/haka, trzy cele, trzy przesunięcia i 30 damage na cel bez błędów/ostrzeżeń konsoli; `./scripts/verify.sh` — OK, 54 pliki testowe i 439 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44 i 48; forced displacement nie może umieścić wroga we Wrotach ani poza areną.

### Milestone 51 — Soul Furnace i Soul Ward

- **Status:** `done`.
- **Cel:** zapewnić wyłącznie wybraną, limitowaną regenerację Wrót oraz barierę z overhealu Rank III.
- **Kryteria akceptacji:** śmierć w promieniu leczy dokładnie według rangi i throttle; nie konsumuje ani nie dubluje Souls; overheal tworzy ward do 8% lub 15% Ascended; ward absorbuje przed HP i zanika po właściwym opóźnieniu tylko w aktywnym czasie.
- **Zakres:** reakcja na pojedyncze zdarzenie śmierci, heal Wrót, bariera w modelu/snapshotcie, soul wisp/ward VFX, `gate_soul_furnace` i statystyki.
- **Poza zakresem:** automatyczne leczenie fazowe i inne źródła sustain Wrót.
- **Walidacja:** testy masowych zgonów, throttle, pełnego HP, capu, absorpcji, decay, pauzy, restartu i bilansu Souls; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 44 i 48; modyfikuje krytyczną kolejność gate damage/loss resolution.

### Milestone 52 — Flames of Retaliation

- **Status:** `done`.
- **Cel:** karać każdego przeciwnika faktycznie zadającego bezpośrednie obrażenia Wrotom.
- **Kryteria akceptacji:** per-attacker cooldown 750 ms działa niezależnie; damage, splash i promienie rang odpowiadają PRD; ranged attackers i Gabriel otrzymują damage; Ascended burn tylko się odświeża; splash nie rani sojuszników.
- **Zakres:** hook do zatwierdzonego gate damage, `gate_retaliation`, burst VFX, burn i statystyki.
- **Poza zakresem:** reakcja na obrażenia zablokowane lub niekierowane bezpośrednio w Wrota.
- **Walidacja:** testy profili rang, wielu napastników, atomowego snapshotu jednoczesnych ataków, cooldownu jednego napastnika, ranged hit, Gabriela, splash dedupe/zasięgu, burn refresh bez stackowania, Soul Ward interaction, pauzy i resetu; lekki smoke `?m52Smoke=1` potwierdził `gate_retaliation`, 30 direct, 18 splash i widoczny raster burst bez błędów/ostrzeżeń konsoli; po poprawkach z review `./scripts/verify.sh` — OK, 56 plików testowych i 458 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 48 i 51; trigger musi być dokładnie jeden na zatwierdzone uderzenie także przy barierze.

### Milestone 53 — Infernal Pulse

- **Status:** `done`.
- **Cel:** okresowo resetować bliskie pole Wrót przez damage i radialne odepchnięcie.
- **Kryteria akceptacji:** cooldown, promień, damage i dystanse rang odpowiadają PRD; Ascended stosuje ×0,80, +20 i +15; regularni i elity mają właściwe displacement; Gabriel otrzymuje wyłącznie damage.
- **Zakres:** resolver radialny, pulse ring VFX, `gate_pulse` i statystyki knockback.
- **Poza zakresem:** stun, przerwanie telegrafów i zmiana celu przeciwnika.
- **Walidacja:** testy wartości rang/Ascended, promienia, cooldownu, regular/elite knockback, deterministycznego środka, granic świata/Wrót, odporności Gabriela, pauzy, końca runu i resetu; lekki smoke `?m53Smoke=1` potwierdził `gate_pulse`, dwa trafienia po 65 damage, dwa odepchnięcia i widoczny raster pierścienia bez błędów/ostrzeżeń konsoli; `./scripts/verify.sh` — OK, 57 plików testowych i 468 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44 i 48; współdzieli reguły bezpiecznego displacement z 50.

### Milestone 54 — Demonic Battlements

- **Status:** `done`.
- **Cel:** dodać jeden lub dwa niezniszczalne Hellwatchery jako stały, czytelny DPS Wrót.
- **Kryteria akceptacji:** liczba strażników, zasięg, cadence, damage i pierce rang odpowiadają PRD; Rank III próbuje rozdzielać cele; Ascended splash działa raz; Hellwatchery nie mają HP, nie są Hellspawnami i ignorują Exorcism.
- **Zakres:** sprite Hellwatchera, bolt pool/VFX, target priority, `gate_battlements` i statystyki.
- **Poza zakresem:** pathfinding, kolizja i limity/bonusy jednostek sojuszniczych.
- **Walidacja:** testy rang, niezniszczalnych punktów strażników, priorytetu i zasięgu, target split także po awansie z niesynchronizowanym cooldownem, fallbacku jednego celu, geometrycznego pierce 60%, pojedynczego splashu, Gabriela, pauzy, puli i resetu; lekki smoke `?m54Smoke=1` potwierdził `gate_battlements`, dwa Hellwatchery, direct i Ascended splash oraz widoczne rastry bez błędów/ostrzeżeń konsoli; po poprawkach z review `./scripts/verify.sh` — OK, 58 plików testowych i 481 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44, 48 i może współdzielić bezpieczny projectile pool z 49.

### Milestone 55 — Maw Beneath the Gate

- **Status:** `done`.
- **Cel:** dodać telegrafowaną egzekucję regularnych przy Wrotach bez omijania immunitetów elit i Gabriela.
- **Kryteria akceptacji:** telegraph trwa 650 ms i blokuje punkt zamiast śledzić cel; rangi respektują cooldown/zasięg, maks. 1/1/2 regularnych i damage elit; Gabriel nie jest devourowany i otrzymuje 60/80/100; Ascended tar działa 2,5 s z prawidłowymi slow.
- **Zakres:** wybór obszaru, telegraph/open VFX, devour przez standardowy pipeline śmierci, `gate_maw` i statystyki.
- **Poza zakresem:** przenoszenie paszczy, devour sojuszników i status Gabriela.
- **Walidacja:** testy profili rang, zasięgu od obrysu Wrót, zamrożonego punktu i wyjścia celu, maks. 1/1/2 regularnych, centralnej klasyfikacji Templara jako elity, elite/boss immunity i damage, dokładnych cooldownów, deduplikowanej egzekucji przez standardowy pipeline, pojedynczego Soul reward, końca runu, tar slow, pauzy, końca efektu i resetu; lekki smoke `?m55Smoke=1` potwierdził `gate_maw`, dwa devoury, Ascended tar i oba rastry bez błędów/ostrzeżeń konsoli; po poprawkach z review `./scripts/verify.sh` — OK, 59 plików testowych i 500 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 44 i 48; egzekucja musi dać dokładnie jedną nagrodę i statystykę.

### Milestone 56 — Brand of Ruin

- **Status:** `done`.
- **Cel:** utworzyć kill zone wzmacniającą aktywną obronę Lewiatana i legalne źródła Wrót.
- **Kryteria akceptacji:** promień i modyfikator rang odpowiadają PRD; wzmacniane są wskazane źródła Lewiatana i Gate Upgrades, nie enemy environment; Gabriel jest legalnym celem; Ascended eksplozja 24/60 respektuje globalny cap 300 ms.
- **Zakres:** jawna klasyfikacja źródeł obrażeń, mark VFX, modyfikator przed zatwierdzeniem damage, `gate_brand_explosion` i statystyki.
- **Poza zakresem:** globalny debuff poza promieniem i wzmacnianie obrażeń wrogów.
- **Walidacja:** macierz źródeł dozwolonych/wykluczonych, profile i granica promienia od obrysu Wrót, Gabriel, masowe AoE kill, globalny proc cap 300 ms, brak rekursji, pauza i reset; lekki smoke `?m56Smoke=1` na celach poza body Wrót potwierdził widoczny raster mark, wzmocniony kill i `gate_brand_explosion` 24/60 bez błędów/ostrzeżeń konsoli; po poprawkach z niezależnego review `./scripts/verify.sh` — OK, 60 plików testowych i 506 testów. Ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- **Ryzyka / zależności:** zależy od 48 i reprezentatywnych źródeł istniejącej walki; zmiana centralnego damage pipeline wymaga niezależnego review.

### Milestone 57 — Hell Reigns Supreme przy 90%

- **Status:** `planned`.
- **Cel:** zrealizować trwały cross-system capstone nadający rider Ascended wszystkim fortyfikacjom.
- **Kryteria akceptacji:** pierwsze `maximumCoverage >= 0,90` odpala raz; istniejące i późniejsze rangi są Ascended; spadek coverage i Exorcism nie cofają stanu; nie ma Rank IV ani bonusu Lewiatana; restart czyści stan.
- **Zakres:** próg Corruption, ridery wszystkich dziewięciu kart, event, overlay `HELL REIGNS SUPREME`, rune flash i zapis czasu.
- **Poza zakresem:** zmiana progów 5/20/40/70 i dodatkowe moce Corruption.
- **Walidacja:** testy każdego ridera, pojedynczego odpalenia, purge Gabriela, późniejszego draftu, Exorcism i resetu; smoke prezentacji; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–56; jednoczesna aktywacja wielu riderów nie może tworzyć spike'u ani duplikować runtime'ów.

### Milestone 58 — lokalne Gate Run Summary

- **Status:** `planned`.
- **Cel:** pokazać w wyniku mierzalny wkład każdego Gate Upgradu bez zbierania telemetrii i bez wpływania na symulację.
- **Kryteria akceptacji:** wynik zawiera rangi, damage per upgrade, healing, absorpcję, pull/knockback/devour, czas 90% i HP Wrót przy Gabrielu; starszy payload bez Gate danych nadal się renderuje; restart usuwa lokalne akumulatory.
- **Zakres:** nietrwały akumulator bieżącego runu, `GateRunSummary`, czytelny layout ResultScene i deterministyczne wskazówki.
- **Poza zakresem:** eventy analityczne, backend, IndexedDB, sekrety, transmisja i eksport danych.
- **Walidacja:** testy kompletności/deduplikacji statystyk, starszego payloadu, wszystkich zakończeń i budżetu layoutu; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–57; statystyki muszą pozostać lokalne i nie mogą rozszerzyć się w osobny system zbierania danych.

### Milestone 59 — kompletna prezentacja i gotowość techniczna

- **Status:** `planned`.
- **Cel:** potwierdzić, że pełny system jest czytelny, wydajny i stabilny na desktopie oraz mobile.
- **Kryteria akceptacji:** wszystkie 28 nowych assetów mają jawny preload/użycie albo udokumentowane uzasadnienie; każdy Rank I jest zauważalny; draft/Ascension mają VFX i proceduralne audio cues; reprezentatywna końcówka osiąga około 60 FPS desktop i minimum 30 FPS mobile bez błędów preloadu.
- **Zakres:** przekrojowe smoke trzech zakończeń, czterech draftów, dziewięciu kart, replay, safe area, wejść, restartu, Gabriela i 90%; finalne korekty wyłącznie prezentacji/limitów technicznych.
- **Poza zakresem:** tuning liczb gameplayowych, finalna muzyka, publiczne demo i nowe zależności.
- **Walidacja:** `./scripts/verify.sh`, scenariusz wydajności, smoke desktop/mobile oraz niezależne review kompletnego diffu PRD 004.
- **Ryzyka / zależności:** zależy od 44–58; chunk produkcyjny już przekracza próg ostrzegawczy Vite, a portrait `360 × 640` jest obowiązkową bramką layoutu.

### Milestone 60 — ręczna bramka balansu Gate Fortifications

- **Status:** `planned`.
- **Cel:** zaakceptować albo świadomie dostroić profil startowy tak, aby Brama pomagała bez zastępowania aktywnej gry Lewiatanem.
- **Kryteria akceptacji:** wykonano macierz z sekcji 21 PRD, obejmującą Rank III, cztery Rank I, trzy buildy Lewiatana, mobile, niskie HP Wrót, 90% i Gabriela; raport odpowiada na pięć pytań PRD i mierzy udział damage/killów oraz dominację Soul Furnace/Brand.
- **Zakres:** ręczne runy, zapis wyników, tylko uzasadnione korekty tabel danych i regresyjna walidacja po tuningu.
- **Poza zakresem:** nowe karty, nowe mechaniki, meta-progresja i publikacja `v0.5.0`.
- **Walidacja:** kompletna tabela playtestów, cele około 10–25% Gate damage i alarmy sekcji 17, `./scripts/verify.sh` po każdej zmianie oraz zaakceptowane niezależne review.
- **Ryzyka / zależności:** zależy od 59; wynik może wymagać kolejnej małej iteracji balansu, ale nie rozszerza zakresu funkcjonalnego.

## Ukończone milestone'y

Pełne kryteria, zakresy, zależności i walidacje znajdują się w archiwach:

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)

### PRD 000 — pierwszy kompletny run

- Milestone 0: fundament projektu webowego (`done`) — TypeScript, Phaser 3, Vite i podstawowa walidacja.
- Milestone 1–4 (`done`) — arena wieloplatformowa, obrona Wrót, Souls, upgrade'y i pełna ścieżka Gluttony.
- Milestone 5–8 (`done`) — Corruption, ścieżki Abyss i Hellspawn oraz trzy buildy hybrydowe.
- Milestone 9–11 (`done`) — pięć faz krucjaty, osiem ról, Gabriel i kompletny wynik runu.
- Milestone 12–14 (`done`) — rasterowa oprawa, build playtestowy oraz korekty orientacji, skali i naporu.

### PRD 001 — rebalans presji i progresji

Źródło: [`prd/001-rebalans-presji-i-progresji.md`](prd/001-rebalans-presji-i-progresji.md). Kontrakty: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md).

- Milestone 15–18 (`done`) — monumentalne Wrota, groźniejsze role, eskalacja krucjaty i przełamanie campingu.
- Milestone 19–22 (`done`) — tempo Souls, trudniejszy Gabriel, automatyczna gotowość i zaakceptowana ręczna bramka balansu.

### PRD 002 — Corruption: Hell Claims the Arena

Źródło: [`prd/002-corruption-hell-claims-the-arena.md`](prd/002-corruption-hell-claims-the-arena.md). Kontrakty: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md).

- Milestone 23–27 (`done`) — mierzalny rdzeń Corruption, wybór specjalizacji, rozrost, teren ofensywny i globalizacja.
- Milestone 28–31 (`done`) — rasterowa przemiana, limity wydajności, automatyczna gotowość i zaakceptowana ręczna bramka.

### Korekty po `v0.3.0`

- Milestone 32: czytelność sterowania i skali postaci (`done`) — joystick dotykowy jest tworzony wyłącznie na rozpoznanym mobile, a siedem ludzkich ról ma bazową szerokość 56 px przy niezmienionych hitboxach i balansie. Walidacja: 39 plików testowych, 275 testów, TypeScript, build Vite, smoke test w zwykłym i wąskim viewportcie desktopowym oraz zaakceptowany ręczny playtest sterowania i czytelności postaci.

### PRD 003 — uczciwy rebalans P0 `v0.4.0`

Źródło: [`prd/003-uczciwy-rebalans-p0-v0-4-0.md`](prd/003-uczciwy-rebalans-p0-v0-4-0.md). Kontrakty: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md).

- Milestone 33–43 (`done`) — seed i replay, funkcjonalne oferty, bezstratne Souls, recovery transformacji, profile naporu, limity ról i stref, rozszczepione zdolności, handoff do Gabriela, podgląd Corruption oraz diagnoza wyniku.
- Walidacja końcowa: dwa review `APPROVED`; `./scripts/verify.sh` OK — 45 plików testowych, 368 testów, TypeScript i produkcyjny build Vite; manualny smoke/E2E zwycięstwa oraz obu warunków porażki wykonany pomyślnie. `v0.4.0` jest w pełni zweryfikowane i ukończone.
