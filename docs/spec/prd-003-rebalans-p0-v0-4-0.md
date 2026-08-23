# Kontrakty uczciwego rebalansu P0 — PRD 003

Źródła: [`prd/003-uczciwy-rebalans-p0-v0-4-0.md`](../../prd/003-uczciwy-rebalans-p0-v0-4-0.md) oraz pakiet analityczny [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](../product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md).

PRD jest nadrzędne dla celu, granic i kryteriów efektu. Tabele w tym dokumencie utrwalają pierwszy kompletny profil P0. Są wartościami startowymi, które wolno dostroić dopiero na zintegrowanym buildzie P0 i na podstawie zapisanych danych. Reguły strukturalne, zachowanie bezstratne oraz kryteria akceptacji nie podlegają osłabieniu przez tuning.

## Granice przyrostu

- P0 naprawia istniejącą pętlę jako jeden spójny przyrost `v0.4.0`; nie dodaje nowych ról, buildów, meta-progresji ani profilu trudności.
- Corruption pozostaje systemem pomocniczym, progi 5/20/40/70 nie zmieniają się, a zwycięstwo nadal wymaga zabicia Gabriela.
- Progi transformacji pozostają 4/10 punktów. Transformacje nie leczą Wrót i nie zadają obrażeń.
- Gabriel startuje z 3000 HP i dotychczasowymi obrażeniami. Warunkowa zmiana HP należy do P1, nie do P0.
- P1 i P2 opisane w pakiecie źródłowym pozostają poza aktualnym zakresem.

## Kontrakty domenowe

| Kontrakt | Odpowiedzialność |
| --- | --- |
| `RunSeed` | 32-bitowy niezerowy seed korzenia, jego źródło oraz stabilne pochodne strumienie domenowe. |
| `UpgradePrerequisite` | Jawny warunek funkcjonalny karty, możliwy do sprawdzenia na stanie buildu i przedstawienia użytkownikowi. |
| `UpgradeOfferPolicy` | Pierwsza oferta, slot prowadzącej ścieżki, slot natychmiastowego efektu, wildcard i termin gwarancji hybrydy. |
| `SoulLedger` | Wyprodukowana, zebrana, pozostająca i utracona wartość Souls; utrata przez limit jest zawsze równa zero. |
| `SoulCoalescencePolicy` | Deterministyczny wybór orbów do scalenia, próg zagęszczenia i zachowanie skondensowanej wartości. |
| `TransformationRecovery` | Leczenie Lewiatana, ochrona, zdjęcie slow i bezobrażeniowe odepchnięcie dla `Awakens` i `Ascendant`. |
| `CrusadeRoleCaps` | Faza, profil urządzenia, limity ról specjalnych oraz deterministyczna rola zastępcza. |
| `EnemyAbilitySchedule` | Seedowany pierwszy cooldown i minimalny odstęp między startami zdolności tej samej roli. |
| `RunTelemetry` | Akumulator zdarzeń bieżącego runu bez backendu, zewnętrznej wysyłki ani trwałej progresji. |
| `RunTelemetrySummary` | Niezmienny wynik agregacji do `RunResult`, diagnozy porażki i walidacji porównawczej. |
| `BalanceRunRepository` | Nieblokujący zapis maksymalnie 100 zakończonych runów w IndexedDB i eksport wszystkich rekordów do JSON. |
| `ContinuousRunScenario` | Seed, profil urządzenia, build, strategia ruchu/celu i rzeczywista symulacja ciągłego runu bez sztucznych nagród. |

## Seed normalnego runu i odtwarzalność

- Zwykły produkcyjny run otrzymuje nowy niezerowy seed z `crypto.getRandomValues`. Fallback łączy czas, licznik uruchomień i dostępny zegar wysokiej rozdzielczości; logika rozgrywki nadal nie używa bezpośrednio `Math.random`.
- Root seed wyprowadza stabilne, nazwane strumienie co najmniej dla ofert, krucjaty, zdolności, Corruption i efektów pomiotu. Dodatkowe wywołanie jednego systemu nie może przesunąć sekwencji innego systemu.
- Ten sam seed, profil, konfiguracja i ta sama sekwencja decyzji gracza odtwarzają zdarzenia sterowane losowo. Inne wejście albo wybór gracza może zmienić wynik walki, ale nie zmienia definicji seeda.
- Ekran wyniku zawsze pokazuje seed. `Powtórz ten seed` przekazuje go bezpośrednio do nowej sesji; `Nowy run` prosi o nowy seed.
- Parametr URL `seed` pozostaje dostępny wyłącznie w `import.meta.env.DEV`. Produkcyjny replay nie zależy od parametru URL.
- Test 20 nowych runów wymaga co najmniej 18 różnych seedów; test replay sprawdza wszystkie nazwane strumienie.

## Legalne i funkcjonalne oferty

- Pierwsza oferta zawiera dokładnie `Devouring Maw`, `Grasp of the Abyss` i `Infernal Spines`; zmienia się tylko ich kolejność.
- `Feast of Flesh`, `Bottomless Stomach` i `Ruptured Belly` wymagają co najmniej pierwszej rangi `Devouring Maw`.
- `Many-Armed Horror`, `Drag Them Below`, `Abyssal Reach` i `Eyes of the Deep` wymagają co najmniej pierwszej rangi `Grasp of the Abyss`.
- `Living Carcass` wymaga co najmniej jednego źródła Hellspawnów: `Brood Within`, `Parasitic Birth`, `Broodmother`, `Brood Feast` albo `Tentacled Brood`. `Infernal Spines` jest aktywnym rdzeniem startowym, ale nie jest źródłem Hellspawnów.
- `Feeding Tentacles` wymaga pierwszej rangi `Devouring Maw` i `Grasp of the Abyss` oraz dotychczasowych 3+3 punktów ścieżek.
- `Brood Feast` wymaga pierwszej rangi `Devouring Maw` oraz dotychczasowych 3+3 punktów Gluttony/Hellspawn.
- `Tentacled Brood` wymaga pierwszej rangi `Grasp of the Abyss` oraz dotychczasowych 3+3 punktów Abyss/Hellspawn.
- Do pierwszego `Awakens` trzy miejsca oferty realizują: legalną kartę prowadzącej ścieżki, legalną kartę działającą natychmiast oraz wildcard. Jedna karta może spełnić kilka warunków, ale po deduplikacji polityka uzupełnia ofertę innymi legalnymi kartami do trzech.
- Odblokowana hybryda nadal musi pojawić się w trzech kolejnych level-upach. Gwarancja może zająć wildcard, ale nie usuwa ostatniej dostępnej karty natychmiast funkcjonalnej.
- Oferta nadal nie zawiera duplikatów ani kart z maksymalną rangą. Przy mniej niż trzech legalnych kartach pokazuje wszystkie.
- `UpgradeDefinition` przechowuje maszynowo sprawdzalny warunek oraz krótki opis wymagania. P0 nie dodaje kompendium ani wyszarzonych kart; wszystkie trzy miejsca oferty pozostają legalnymi wyborami.
- Karta rdzeniowa pokazuje etykietę `RDZEŃ • ODBLOKOWUJE N KART`, karta zależna `WYMAGA: <RDZEŃ> ✓`, zależność alternatywna `WYMAGA: ŹRÓDŁA HELLSPAWNÓW ✓`, a hybryda `HYBRYDA • WYMAGA: 3 <ŚCIEŻKA> + 3 <ŚCIEŻKA>`.
- Po pierwszym wyborze rdzenia HUD wyświetla przez około 2 s komunikat `ODBLOKOWANO: ...` z nazwami właśnie zalegalizowanych kart. Komunikat nie zatrzymuje aktywnego czasu.

### Startowe wartości pierwszych rang

| Karta | Pierwszy profil P0 |
| --- | --- |
| `Devouring Maw` | cooldown 4800 ms; zasięg 155 |
| `Grasp of the Abyss` | 38 obrażeń; cooldown 1800 ms |
| `Infernal Spines` | 38 obrażeń; zasięg 145 |
| `Second Mouth` | 42 obrażenia; cooldown 3300 ms; zasięg 145 |
| `Broodmother` | interwał 6500 ms |
| `Brood Within` | 28% szansy |

Rangi 2–3 pozostają bez zmian w P0.

## Ekonomia Souls i transformacje

- Pierwszy próg level-upu wynosi startowo 35 Souls, a liniowy przyrost 31. Mnożnik nagród pozostaje `0,65` i jest stosowany dokładnie raz.
- Zasięg zebrania wynosi startowo 48, zasięg magnesu 230, a szybkość magnesu 420.
- Koalescencja odbywa się wyłącznie podczas próby utworzenia nowego Soul. Miękki próg wynosi `ceil(soulLimit × 0,8)`: 116 orbów desktop i 77 mobile; promień lokalny wynosi 120 px.
- Po obliczeniu finalnej wartości przez mnożnik nagrody, poniżej miękkiego progu powstaje zwykły Soul. Od progu wartość jest dopisywana do najbliższego istniejącego Soul w promieniu 120 px; gdy brak kandydata i limit nie jest pełny, powstaje nowa encja.
- Przy pełnym limicie wartość trafia do najbliższego Soul na całej arenie niezależnie od dystansu. Remis rozstrzyga najniższy identyfikator. Scalenie nie przesuwa istniejącej encji i nie ma limitu skondensowanej wartości.
- Jeżeli pool nie zwróci obiektu i nie istnieje żaden Soul, wartość jest księgowana bezpośrednio w sesji jako zebraną, a telemetria zapisuje `soulFallbackCredit`.
- Ledger spełnia w każdym punkcie kontrolnym `soulsProduced = soulsCollected + soulsCurrentlyOnArena`; `soulsLost` zawsze wynosi 0. Telemetria prowadzi `soulsProduced`, `soulsCollected`, `soulsOnArena`, `soulMergeCount` i `soulsLost`.
- Skondensowany Soul zachowuje zwykły zasięg zebrania. Skala wizualna wynosi 1,00 poniżej 40, 1,15 dla 40–99, 1,35 dla 100–249 oraz 1,55 z mocniejszym pulsem od 250.

| Efekt | Pierwsze `Awakens` | `Ascendant` |
| --- | --- | --- |
| Leczenie Lewiatana | 12% maks. HP | 10% maks. HP |
| Ochrona | 900 ms | 1200 ms |
| Status | usuwa slow | usuwa slow |
| Odepchnięcie | promień 200; zwykli 80; elity 20 | promień 280; zwykli 140; elity 50 |
| Obrażenia | 0 | 0 |
| Wrota | bez leczenia i ochrony | bez leczenia i ochrony |

Zwykli przeciwnicy to Penitent, Crusader, Longbowman, Priest i Exorcist. Elity to Templar, Paladin i Apostolic Siege Engine. Gabriel jest odporny na odepchnięcie.

Odepchnięcie jest radialne od środka Lewiatana, ograniczone do granic świata i bryły Wrót. Dla przeciwnika dokładnie w środku kierunek wynika deterministycznie z `enemy.id`. Fala nie zwiększa maksymalnego HP, nie ogłusza, nie przerywa telegrafów, nie usuwa stref, nie resetuje cooldownów, nie zabija i nie zmienia celu. Efekt jest kolejkowany po wyborze karty i uruchamia się dopiero w pierwszej aktywnej klatce po zamknięciu wszystkich kolejnych okien level-upów i Corruption; leczenie, VFX i ochrona nie rozpoczynają się podczas pauzy, a czas ochrony liczy wyłącznie aktywny czas gry.

## Profile naporu P0

### Desktop

| Czas | Grupa | Interwał | Otwarcie | Szybkość | Wagi ról |
| --- | --- | --- | --- | --- | --- |
| 0:00–3:00 | 3–4 | 2,00–2,40 s | 6 | 1,00 | Penitent 3 / Crusader 1 |
| 3:00–6:00 | 4–5 | 1,85–2,15 s | 8 | 1,02 | P 3 / C 2 / Longbowman 2 / Templar 1 |
| 6:00–6:30 | 4–5 | 1,90–2,20 s | 8 | 1,04 | P 3 / C 2 / L 3 / T 1 / Priest 1 / Exorcist 1 |
| 6:30–9:00 | 5–6 | 1,60–1,90 s | — | 1,04 | P 2 / C 2 / L 3 / T 1 / Priest 1 / Exorcist 2 |
| 9:00–12:00 | 6–7 | 1,30–1,55 s | 14 | 1,07 | C 1 / L 3 / T 2 / Priest 1 / Exorcist 2 / Paladin 2 / Siege 1 |
| 12:00–14:00 | 7–9 | 1,05–1,30 s | 20 | 1,10 | C 1 / L 3 / T 2 / Priest 1 / Exorcist 2 / Paladin 3 / Siege 2 |

### Mobile

| Czas | Grupa | Interwał | Otwarcie | Szybkość | Wagi ról |
| --- | --- | --- | --- | --- | --- |
| 0:00–3:00 | 2–3 | 2,10–2,50 s | 6 | 1,00 | Penitent 3 / Crusader 1 |
| 3:00–6:00 | 3–4 | 1,95–2,25 s | 7 | 1,02 | P 2 / C 2 / L 3 / Templar 1 |
| 6:00–6:30 | 3–4 | 2,00–2,30 s | 7 | 1,04 | P 2 / C 2 / L 3 / T 1 / Priest 1 / Exorcist 1 |
| 6:30–9:00 | 4–5 | 1,75–2,05 s | — | 1,04 | P 1 / C 1 / L 3 / T 1 / Priest 2 / Exorcist 1 |
| 9:00–12:00 | 5–6 | 1,45–1,75 s | 11 | 1,07 | C 1 / L 3 / T 2 / Priest 1 / Exorcist 2 / Paladin 2 / Siege 1 |
| 12:00–14:00 | 6–7 | 1,20–1,45 s | 15 | 1,10 | C 1 / L 3 / T 2 / Priest 1 / Exorcist 2 / Paladin 3 / Siege 2 |

- Po otwarciu The Inquisition regularne grupy mają 3,5 s przerwy.
- W pierwszych 5 s The Inquisition może powstać najwyżej 13 nowych jednostek desktop i 11 mobile; w oknie 5:55–6:05 odpowiednio 18 i 15.
- Żadna granica fazy nie może zwiększyć aktywnej populacji o więcej niż 30% w 5 s.
- Peak waves: 12:30 — 16/12, 13:10 — 18/14, 13:35 — 20/16 dla desktop/mobile. Fala 13:50 zostaje usunięta.

## Limity ról i presji na Wrota

| Faza | Desktop: Priest / Exorcist / Paladin / Siege | Mobile | Atakujący Wrota desktop/mobile |
| --- | --- | --- | --- |
| 0–3 min | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 4 / 4 |
| 3–6 min | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 5 / 4 |
| 6:00–6:30 | 2 / 2 / 0 / 0 | 1 / 1 / 0 / 0 | 6 / 5 |
| 6:30–9 min | 3 / 3 / 0 / 0 | 2 / 2 / 0 / 0 | 6 / 5 |
| 9–12 min | 3 / 3 / 3 / 1 | 2 / 2 / 2 / 1 | 7 / 6 |
| 12–14 min | 4 / 4 / 4 / 2 | 3 / 3 / 3 / 2 | 8 / 7 |

Przekroczenie limitu roli nie usuwa spawnu. Obowiązuje mapowanie Priest → Longbowman oraz Exorcist/Paladin/Apostolic Siege Engine → Templar.

- Limit liczy aktualnie żywe jednostki i jednostki utworzone wcześniej w tej samej przetwarzanej grupie.
- Zastępca używa własnych HP, obrażeń, zachowania i wartości Souls; nie dziedziczy nagrody ani statystyk roli żądanej.
- Każdy request nadal tworzy jednego przeciwnika. Telemetria zapisuje `requestedRole` i `spawnedRole`.
- Reguła obejmuje regularne grupy, fale otwierające, peaki i eskorty Gabriela. Jawnie skonfigurowany scenariusz DEV może ją ominąć.
- Limit atakujących Wrota pozostaje niezależnym mechanizmem.

## Zdolności i kontrola pola

### Start pierwszych cooldownów

| Rola | Pierwszy cooldown | Minimalny odstęp tej samej roli |
| --- | --- | --- |
| Longbowman | 1,2–2,2 s | 0,7 s |
| Priest | 2,4–4,2 s | 1,2 s |
| Exorcist | 2,8–4,8 s | 1,8 s |
| Paladin | 3,0–4,5 s | 1,2 s |
| Siege Engine | 2,5–4,0 s | 1,5 s |

Jitter korzysta ze strumienia zdolności wyprowadzonego z root seeda. Scheduler porządkuje oczekujące starty przez planowany czas, rolę i identyfikator wroga; pauza nie zużywa czasu aktywnego.

### Startowe wartości zdolności

| Zdolność | Profil P0 |
| --- | --- |
| Longbow shot | telegraf 850 ms; pozostałe parametry bez zmian |
| Priest support | telegraf 1200 ms; promień 210; heal 20; czas 3,2 s; szybkość 1,10; cooldown ataku 0,88; cooldown 6,5 s |
| Consecration | telegraf 1200 ms; promień 150; czas 2,6 s; tick 850 ms; obrażenia 10; slow 0,82; cooldown 6,5 s |
| Exorcism | telegraf 1400 ms; promień 190; czas 3,2 s; tick 900 ms; obrażenia 11; slow 0,80; cooldown 8 s |

- W The Inquisition limity Consecration/Exorcism wynoszą 2/2 desktop i 1/1 mobile; od 9:00 wynoszą 3/3 oraz 2/2.
- Nowa strefa ponad limit odświeża lub zastępuje najstarszą strefę tego samego rodzaju; nie znika bez komunikowalnego efektu.
- Exorcism nadal tłumi lokalne bonusy i wzrost Corruption oraz blokuje nowe narodziny pomiotu.
- Istniejące Hellspawny w Exorcism zachowują 70% prędkości ruchu i ataku, a ich czas życia nadal płynie.
- Wybór specjalizacji Corruption pokazuje skrócony podgląd skutków progów 20/40/70 bez zmiany samego modelu progresji.

## Handoff do Gabriela

- Gabriel pojawia się o 14:00 po ostatnim peaku z 13:35; nie ma fali o 13:50.
- Przy wejściu bossa dyrektor dąży do aktywnej populacji nieprzekraczającej 60% limitu. Jeżeli jest wyższa, eskorta czeka i jest ponownie oceniana bez usuwania aktywnych wrogów.
- HP 3000, obrażenia, promień purge 360 i pozostały repertuar ataków nie zmieniają się w P0.
- Purge przy wejściu w fazę drugą ma osobny telegraf 1200 ms przed usunięciem Corruption.
- Docelowa mediana walki w ciągłych runach dochodzących do bossa wynosi 45–80 s.

## Telemetria lokalna i wynik

- `RunTelemetry` akumuluje dane bieżącego runu w pamięci. Po końcu `BalanceRunRepository` zapisuje rekord asynchronicznie do bazy IndexedDB `hell-must-survive-telemetry`, object store `balance-runs`, `schemaVersion: 1`.
- Repozytorium przechowuje maksymalnie 100 zakończonych runów i po przekroczeniu limitu usuwa najstarszy. Awaria zapisu nie blokuje wyniku ani następnego runu; gdy IndexedDB jest niedostępne, bieżący rekord pozostaje w pamięci i nadal może zostać wyeksportowany.
- Próbka stanu areny powstaje co 5 s aktywnego czasu. Oferty, wybory, transformacje, wejścia faz, obrażenia, koalescencje i koniec są dokładnymi zdarzeniami; pozycje wszystkich jednostek nie są zapisywane co klatkę.
- Rekord zawiera co najmniej `balanceRevision`, seed, profil, tryb sterowania, outcome, przyczynę końca, czas, milestone'y runu, oferty, wybory, finalny build, obrażenia według źródła/roli, ledger Souls, maksymalną populację i role, czas przy capie, statystyki stref oraz timeline.
- `balanceRevision` rozróżnia co najmniej `baseline-v0.3.1` i `p0-v0.4.0`; `gameVersion` opisuje faktyczną wersję uruchomionego buildu.
- Telemetria nie zapisuje nazwiska, adresu IP, pełnego user agenta, identyfikatora konta ani tekstu użytkownika. Dane nie są wysyłane i nie stanowią trwałej progresji.
- `RunTelemetrySummary` trafia do niezmiennego `RunResult`. Największa suma obrażeń Lewiatana jest głównym źródłem obrażeń, a największa suma obrażeń Wrót — głównym agresorem Wrót; remisy rozstrzyga stabilny identyfikator źródła.
- Wskazówka kontekstowa korzysta z małego, deterministycznego i testowanego katalogu reguł. Nie generuje tekstu przez usługę zewnętrzną.
- Wynik pokazuje statystyki wymagane przez PRD, seed oraz działania `Nowy run`, `Powtórz ten seed`, `EKSPORTUJ DANE` i mniejsze `WYCZYŚĆ DANE LOKALNE`.
- Eksport tworzy jeden JSON ze `schemaVersion`, `exportedAt`, `gameVersion` i wszystkimi lokalnymi rekordami. Nazwa używa UTC, np. `hell-must-survive-balance-2026-08-22T17-30-00Z.json`.

## Continuous-run harness i bramki danych

- Harness działa bez renderera, ale używa produkcyjnych definicji balansu, dyrektora, seedowanych strumieni i tych samych czystych resolverów walki co scena.
- Symuluje spawny, ruch lub strategię pozycji, wybór celów, DPS, śmierci, Souls, oferty, transformacje, Wrota, strefy i Gabriela. Nie wstrzykuje nagrody co stały interwał i nie zaczyna bossa od gotowego maksymalnego buildu.
- Repozytorium zawiera stałą, uporządkowaną listę 100 seedów. Dla każdego seeda uruchamia baseline i P0, sześć kanonicznych buildów oraz profile desktop/mobile: łącznie 2400 symulowanych runów.
- Baseline `v0.3.1` jest generowany raz z osobnego, niezmiennego kodu rewizji i zachowany jako artefakt. P0 nie rekonstruuje baseline przez flagę warunkową w aktualnym kodzie.
- Dla trzech czystych ścieżek po 100 runach różnica najlepszego i najgorszego `reach rate` oraz win rate wynosi najwyżej 15 pp, a mediany przeżycia najwyżej 60 s.
- Dla hybryd odchylenie reach/win rate od mediany czystych buildów wynosi najwyżej 20 pp, a mediany przeżycia najwyżej 90 s.
- Ręczny baseline obejmuje 30 runów desktop (12 nowych, 9 średniozaawansowanych, 9 doświadczonych) i 10 mobile (4/3/3). P0 powtarza osobne 30 desktop i 10 mobile w takim samym podziale.
- W ręcznej próbce nowych graczy przeżywalność do 6:00 rośnie o co najmniej 20 pp względem baseline, okno 5:45–6:30 obejmuje mniej niż 20% porażek, a ogólny wzrost win rate nie przekracza 15 pp i pozostaje w funnelu 5–15% nowych oraz 25–40% doświadczonych.
- Mobile pozostaje w granicy 10 pp od desktopu dla tego samego segmentu i przechodzi ręczną kontrolę sterowania oraz czytelności stref.

## Status decyzji planistycznych

Wszystkie decyzje implementacyjne PRD 003 potrzebne do rozpoczęcia Milestone'u 33 są rozstrzygnięte. Nie ma otwartych decyzji P0; późniejszy tuning wartości startowych wymaga danych i odbywa się wyłącznie w Milestone 46.
