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
- `Living Carcass` wymaga aktywnego źródła Hellspawnów. Legalnymi źródłami są co najmniej `Brood Within`, `Broodmother` oraz odblokowany efekt hybrydowy tworzący Hellspawny.
- Do pierwszego `Awakens` trzy miejsca oferty realizują: legalną kartę prowadzącej ścieżki, legalną kartę działającą natychmiast oraz wildcard. Jedna karta może spełnić kilka warunków, ale po deduplikacji polityka uzupełnia ofertę innymi legalnymi kartami do trzech.
- Odblokowana hybryda nadal musi pojawić się w trzech kolejnych level-upach. Gwarancja może zająć wildcard, ale nie usuwa ostatniej dostępnej karty natychmiast funkcjonalnej.
- Oferta nadal nie zawiera duplikatów ani kart z maksymalną rangą. Przy mniej niż trzech legalnych kartach pokazuje wszystkie.
- `UpgradeDefinition` przechowuje maszynowo sprawdzalny warunek oraz krótki opis wymagania. Sposób wejścia do kompendium pozostaje decyzją `TODO-003-UX-01`; implementacja nie może tworzyć nieuzgodnionego dużego systemu encyklopedii.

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
- Po osiągnięciu 80% limitu orbów system próbuje deterministycznie scalać bliskie orby. Przy pełnym limicie nowa dodatnia wartość zwiększa wartość legalnej istniejącej orby albo skondensowanego reprezentanta; nie może zniknąć.
- Ledger spełnia w każdym punkcie kontrolnym: `produced = collected + remaining + lostByNonLimitRule`; `lostByObjectLimit = 0`.
- Skalowanie nagrody odbywa się przed zapisem `produced`. Scalenie zmienia liczbę encji, lecz nigdy sumę wartości.
- Reguła wyboru najbliższej orby, maksymalnego promienia scalenia i fallbacku skondensowanego reprezentanta pozostaje `TODO-003-SOUL-01`; wynik musi być stabilny przy remisie przez identyfikator encji.

| Efekt | Pierwsze `Awakens` | `Ascendant` |
| --- | --- | --- |
| Leczenie Lewiatana | 12% maks. HP | 10% maks. HP |
| Ochrona | 900 ms | 1200 ms |
| Status | usuwa slow | usuwa slow |
| Odepchnięcie | zwykli: promień 200 i dystans 80; elity: dystans 20 | większy promień i dystans według startowego profilu ustalonego przed implementacją |
| Obrażenia | 0 | 0 |
| Wrota | bez leczenia | bez leczenia |

Gabriel jest odporny na odepchnięcie. `TODO-003-TRANSFORM-01`: przed Milestone'em 38 utrwalić dokładny promień i dystanse `Ascendant`, których pakiet P0 nie podaje liczbowo.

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

Przekroczenie limitu roli nie usuwa spawnu. Dyrektor zastępuje ją deterministycznie jednostką bazową legalną w danej fazie. `TODO-003-CRUSADE-01`: przed Milestone'em 40 utrwalić dokładne mapowanie rola → zastępstwo.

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

- `RunTelemetry` istnieje wyłącznie w pamięci bieżącego runu. Nie wysyła danych, nie identyfikuje gracza i nie stanowi trwałej progresji.
- Rejestruje seed, profil, oferty i wybory, czasy level-upów i transformacji, obrażenia według źródła i celu, role/populację, czas przy limitach, bilans Souls, HP Wrót, strefy oraz przyczynę końca.
- `RunTelemetrySummary` trafia do niezmiennego `RunResult`. Największa suma obrażeń Lewiatana jest głównym źródłem obrażeń, a największa suma obrażeń Wrót — głównym agresorem Wrót; remisy rozstrzyga stabilny identyfikator źródła.
- Wskazówka kontekstowa korzysta z małego, deterministycznego i testowanego katalogu reguł. Nie generuje tekstu przez usługę zewnętrzną.
- Wynik pokazuje statystyki wymagane przez PRD, seed oraz osobne działania `Nowy run` i `Powtórz ten seed`.
- `TODO-003-DATA-01`: przed Milestone'em 33 wybrać lokalny sposób eksportu wielu podsumowań do analizy bez backendu i bez trwałej progresji produktu.

## Continuous-run harness i bramki danych

- Harness działa bez renderera, ale używa produkcyjnych definicji balansu, dyrektora, seedowanych strumieni i tych samych czystych resolverów walki co scena.
- Symuluje spawny, ruch lub strategię pozycji, wybór celów, DPS, śmierci, Souls, oferty, transformacje, Wrota, strefy i Gabriela. Nie wstrzykuje nagrody co stały interwał i nie zaczyna bossa od gotowego maksymalnego buildu.
- Automatyczna macierz obejmuje co najmniej 100 seedów dla każdego z trzech czystych buildów i trzech hybryd, osobno dla potrzebnych profili urządzenia.
- Najpierw utrwala się baseline zachowania `v0.3.1`, następnie mierzy jeden spójny build P0. Tuning pojedynczych subsystemów poza zintegrowanym buildem nie stanowi danych akceptacyjnych.
- Automatyczna bramka sprawdza czasy progresji, burst faz, bilans Souls, rozkład zgonów, czas bossa oraz różnicę dotarcia i zwycięstw między buildami.
- Ręczna bramka obejmuje co najmniej 30 pełnych runów desktop w uzgodnionych segmentach oraz co najmniej 10 pełnych runów na fizycznym telefonie. `TODO-003-DATA-02`: przed bramką ustalić podział próby między baseline i P0 oraz minimalną próbkę dla wiążącej oceny różnicy 15 pp.
- Mobile ma pozostać w granicy 10 pp od desktopu dla porównywalnego segmentu oraz przejść ręczną kontrolę sterowania i czytelności stref.

## Otwarte decyzje

- `TODO-003-UX-01`: zdefiniować minimalny przepływ kompendium albo inną istniejącą powierzchnię prezentacji wymagań kart.
- `TODO-003-SOUL-01`: ustalić promień, wybór celu i fallback koalescencji Souls.
- `TODO-003-TRANSFORM-01`: podać dokładny promień i dystanse odepchnięcia `Ascendant`.
- `TODO-003-CRUSADE-01`: ustalić mapowanie każdej limitowanej roli na bazowe zastępstwo.
- `TODO-003-DATA-01`: wybrać lokalny format i przepływ eksportu telemetrii.
- `TODO-003-DATA-02`: ustalić podział ręcznej próby baseline/P0 i próg próby dla porównania buildów.
