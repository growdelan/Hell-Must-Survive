# PRD 004 — ukończone Milestone'y 57–60

Archiwum zachowuje kryteria, zakresy, zależności i wyniki końcowych milestone'ów Gate Fortifications wydanych w `v0.5.0`.

## Milestone 57 — Hell Reigns Supreme przy 90%

- **Status:** `done`.
- **Cel:** zrealizować trwały cross-system capstone nadający rider Ascended wszystkim fortyfikacjom.
- **Kryteria akceptacji:** pierwsze `maximumCoverage >= 0,90` odpala raz; istniejące i późniejsze rangi są Ascended; spadek coverage i Exorcism nie cofają stanu; nie ma Rank IV ani bonusu Lewiatana; restart czyści stan.
- **Zakres:** próg Corruption, ridery wszystkich dziewięciu kart, event, overlay `HELL REIGNS SUPREME`, rune flash i zapis czasu.
- **Poza zakresem:** zmiana progów 5/20/40/70 i dodatkowe moce Corruption.
- **Walidacja:** testy każdego ridera, pojedynczego odpalenia, purge Gabriela, późniejszego draftu, Exorcism i resetu; smoke prezentacji; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–56; jednoczesna aktywacja wielu riderów nie może tworzyć spike'u ani duplikować runtime'ów.

## Milestone 58 — lokalne Gate Run Summary

- **Status:** `done`.
- **Cel:** pokazać w wyniku mierzalny wkład każdego Gate Upgradu bez zbierania telemetrii i bez wpływania na symulację.
- **Kryteria akceptacji:** wynik zawiera rangi, damage per upgrade, healing, absorpcję, pull/knockback/devour, czas 90% i HP Wrót przy Gabrielu; starszy payload bez Gate danych nadal się renderuje; restart usuwa lokalne akumulatory.
- **Zakres:** nietrwały akumulator bieżącego runu, `GateRunSummary`, czytelny layout ResultScene i deterministyczne wskazówki.
- **Poza zakresem:** eventy analityczne, backend, IndexedDB, sekrety, transmisja i eksport danych.
- **Walidacja:** testy kompletności/deduplikacji statystyk, starszego payloadu, wszystkich zakończeń i budżetu layoutu; `./scripts/verify.sh`.
- **Ryzyka / zależności:** zależy od 48–57; statystyki muszą pozostać lokalne i nie mogą rozszerzyć się w osobny system zbierania danych.
- **Wynik:** lokalny, niemutowalny wynik agreguje rangi, faktyczny damage wraz z osobną atrybucją bonusu Brand, healing, absorpcję, kontrolę, devour, Ascension i HP Wrót przy wejściu Gabriela; starszy payload zachowuje jednokolumnowy renderer.

## Milestone 59 — kompletna prezentacja i gotowość techniczna

- **Status:** `done`.
- **Cel:** potwierdzić, że pełny system jest czytelny, wydajny i stabilny na desktopie oraz mobile.
- **Kryteria akceptacji:** wszystkie 28 nowych assetów mają jawny preload/użycie albo udokumentowane uzasadnienie; każdy Rank I jest zauważalny; draft/Ascension mają VFX i proceduralne audio cues; reprezentatywna końcówka osiąga około 60 FPS desktop i minimum 30 FPS mobile bez błędów preloadu.
- **Zakres:** przekrojowe smoke trzech zakończeń, czterech draftów, dziewięciu kart, replay, safe area, wejść, restartu, Gabriela i 90%; finalne korekty wyłącznie prezentacji/limitów technicznych.
- **Poza zakresem:** tuning liczb gameplayowych, finalna muzyka, publiczne demo i nowe zależności.
- **Walidacja:** `./scripts/verify.sh`, scenariusz wydajności, smoke desktop/mobile oraz niezależne review kompletnego diffu PRD 004.
- **Ryzyka / zależności:** zależy od 44–58; chunk produkcyjny już przekracza próg ostrzegawczy Vite, a portrait `360 × 640` jest obowiązkową bramką layoutu.
- **Wynik:** automatyczny audyt 28 assetów, cue draftu/Ascension, kontrakt Rank I, typecheck, 521 testów, build i review bez problemów blokujących przeszły; użytkownik potwierdził przejście manualnego smoke desktop/mobile i bramki `M59_PERF` oraz zatwierdził milestone.

## Milestone 60 — ręczna bramka balansu Gate Fortifications

- **Status:** `done`.
- **Cel:** zaakceptować albo świadomie dostroić profil startowy tak, aby Brama pomagała bez zastępowania aktywnej gry Lewiatanem.
- **Kryteria akceptacji:** wykonano macierz z sekcji 21 PRD, obejmującą Rank III, cztery Rank I, trzy buildy Lewiatana, mobile, niskie HP Wrót, 90% i Gabriela; raport odpowiada na pięć pytań PRD i mierzy udział damage/killów oraz dominację Soul Furnace/Brand.
- **Zakres:** ręczne runy, zapis wyników, tylko uzasadnione korekty tabel danych i regresyjna walidacja po tuningu.
- **Poza zakresem:** nowe karty, nowe mechaniki, meta-progresja i publikacja `v0.5.0`.
- **Walidacja:** kompletna tabela playtestów, cele około 10–25% Gate damage i alarmy sekcji 17, `./scripts/verify.sh` po każdej zmianie oraz zaakceptowane niezależne review.
- **Ryzyka / zależności:** zależy od 59; wynik może wymagać kolejnej małej iteracji balansu, ale nie rozszerza zakresu funkcjonalnego.
- **Wynik:** użytkownik potwierdził wykonanie pełnej macierzy wymaganych runów, zwycięstwa i pozytywną ocenę aktualnego profilu; pięć pytań jakościowych oraz alarmy Soul Furnace/Brand nie wykazały potrzeby tuningu na tym etapie, więc wartości startowe pozostają bez zmian.
