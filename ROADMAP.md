# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Wydania `v0.4.0` i `v0.5.0` oraz implementacja PRD 003–004 są ukończone. Gate Fortifications z PRD 004 stanowi zakres `v0.5.0`.

Źródło: [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md). Kontrakty: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).

Milestone'y 44–60 są ukończone. Kryteria, zakresy, zależności i walidacje M44–56 znajdują się w [archiwum PRD 004](docs/archive/roadmap/prd-004-milestones-44-56.md).

### Milestone 57 — Hell Reigns Supreme przy 90%

- **Status:** `done`.
- **Cel:** zrealizować trwały cross-system capstone nadający rider Ascended wszystkim fortyfikacjom.
- **Kryteria akceptacji:** pierwsze `maximumCoverage >= 0,90` odpala raz; istniejące i późniejsze rangi są Ascended; spadek coverage i Exorcism nie cofają stanu; nie ma Rank IV ani bonusu Lewiatana; restart czyści stan.
- **Zakres:** próg Corruption, ridery wszystkich dziewięciu kart, event, overlay `HELL REIGNS SUPREME`, rune flash i zapis czasu.
- **Poza zakresem:** zmiana progów 5/20/40/70 i dodatkowe moce Corruption.
- **Walidacja:** testy każdego ridera, pojedynczego odpalenia, purge Gabriela, późniejszego draftu, Exorcism i resetu; smoke prezentacji; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–56; jednoczesna aktywacja wielu riderów nie może tworzyć spike'u ani duplikować runtime'ów.

### Milestone 58 — lokalne Gate Run Summary

- **Status:** `done`.
- **Cel:** pokazać w wyniku mierzalny wkład każdego Gate Upgradu bez zbierania telemetrii i bez wpływania na symulację.
- **Kryteria akceptacji:** wynik zawiera rangi, damage per upgrade, healing, absorpcję, pull/knockback/devour, czas 90% i HP Wrót przy Gabrielu; starszy payload bez Gate danych nadal się renderuje; restart usuwa lokalne akumulatory.
- **Zakres:** nietrwały akumulator bieżącego runu, `GateRunSummary`, czytelny layout ResultScene i deterministyczne wskazówki.
- **Poza zakresem:** eventy analityczne, backend, IndexedDB, sekrety, transmisja i eksport danych.
- **Walidacja:** testy kompletności/deduplikacji statystyk, starszego payloadu, wszystkich zakończeń i budżetu layoutu; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–57; statystyki muszą pozostać lokalne i nie mogą rozszerzyć się w osobny system zbierania danych.
- **Wynik:** lokalny, niemutowalny wynik agreguje rangi, faktyczny damage wraz z osobną atrybucją bonusu Brand, healing, absorpcję, kontrolę, devour, Ascension i HP Wrót przy wejściu Gabriela; starszy payload zachowuje jednokolumnowy renderer.

### Milestone 59 — kompletna prezentacja i gotowość techniczna

- **Status:** `done`.
- **Cel:** potwierdzić, że pełny system jest czytelny, wydajny i stabilny na desktopie oraz mobile.
- **Kryteria akceptacji:** wszystkie 28 nowych assetów mają jawny preload/użycie albo udokumentowane uzasadnienie; każdy Rank I jest zauważalny; draft/Ascension mają VFX i proceduralne audio cues; reprezentatywna końcówka osiąga około 60 FPS desktop i minimum 30 FPS mobile bez błędów preloadu.
- **Zakres:** przekrojowe smoke trzech zakończeń, czterech draftów, dziewięciu kart, replay, safe area, wejść, restartu, Gabriela i 90%; finalne korekty wyłącznie prezentacji/limitów technicznych.
- **Poza zakresem:** tuning liczb gameplayowych, finalna muzyka, publiczne demo i nowe zależności.
- **Walidacja:** `./scripts/verify.sh`, scenariusz wydajności, smoke desktop/mobile oraz niezależne review kompletnego diffu PRD 004.
- **Ryzyka / zależności:** zależy od 44–58; chunk produkcyjny już przekracza próg ostrzegawczy Vite, a portrait `360 × 640` jest obowiązkową bramką layoutu.
- **Wynik:** automatyczny audyt 28 assetów, cue draftu/Ascension, kontrakt Rank I, typecheck, 521 testów, build i review bez problemów blokujących przeszły; użytkownik potwierdził przejście manualnego smoke desktop/mobile i bramki `M59_PERF` oraz zatwierdził milestone.

### Milestone 60 — ręczna bramka balansu Gate Fortifications

- **Status:** `done`.
- **Cel:** zaakceptować albo świadomie dostroić profil startowy tak, aby Brama pomagała bez zastępowania aktywnej gry Lewiatanem.
- **Kryteria akceptacji:** wykonano macierz z sekcji 21 PRD, obejmującą Rank III, cztery Rank I, trzy buildy Lewiatana, mobile, niskie HP Wrót, 90% i Gabriela; raport odpowiada na pięć pytań PRD i mierzy udział damage/killów oraz dominację Soul Furnace/Brand.
- **Zakres:** ręczne runy, zapis wyników, tylko uzasadnione korekty tabel danych i regresyjna walidacja po tuningu.
- **Poza zakresem:** nowe karty, nowe mechaniki, meta-progresja i publikacja `v0.5.0`.
- **Walidacja:** kompletna tabela playtestów, cele około 10–25% Gate damage i alarmy sekcji 17, `./scripts/verify.sh` po każdej zmianie oraz zaakceptowane niezależne review.
- **Ryzyka / zależności:** zależy od 59; wynik może wymagać kolejnej małej iteracji balansu, ale nie rozszerza zakresu funkcjonalnego.
- **Wynik:** użytkownik potwierdził wykonanie pełnej macierzy wymaganych runów, zwycięstwa i pozytywną ocenę aktualnego profilu; pięć pytań jakościowych oraz alarmy Soul Furnace/Brand nie wykazały potrzeby tuningu na tym etapie, więc wartości startowe pozostają bez zmian.

## Ukończone milestone'y

Pełne kryteria, zakresy, zależności i walidacje znajdują się w archiwach:

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — model i UI Gate Draft, komplet dziewięciu runtime'ów Gate Fortifications, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, kompletna prezentacja, gotowość techniczna i zaakceptowana ręczna bramka balansu.
