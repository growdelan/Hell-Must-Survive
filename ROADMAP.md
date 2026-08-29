# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane. Pierwotne Milestone'y 61–79 PRD 005 nie dodają telemetryki; PRD 006 wprowadza ją jako osobny lokalny przyrost, a M86 wykorzystuje jej wyniki do jednej kontrolowanej korekty balansu.

## Aktualny plan

Wydanie `v0.6.0` obejmuje PRD 000–005 oraz ukończoną rewizję startu M80. M81–M84 dostarczyły lokalne artefakty i analizę jednego runu, a M85 zamknął ręczną bramkę gotowości danych. M86 wykonuje pierwszą, pojedynczą korektę presji po `6:00`.

Źródło aktywnego planu: [`prd/005-GAME_BALANCE_ANALYSIS.md`](prd/005-GAME_BALANCE_ANALYSIS.md) wraz z pierwszą serią lokalnej telemetrii. Kontrakt M86: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

Szczegóły ukończonych M81–M84 przeniesiono do [`docs/archive/roadmap/prd-006-milestones-81-84.md`](docs/archive/roadmap/prd-006-milestones-81-84.md).

### Milestone 86 — kontrolowana korekta presji na Wrota w Inquisition

- **Status:** `in_progress` — kandydat zaimplementowany i zwalidowany technicznie; pozostały niezależne review oraz ręczna bramka czterech seedów.
- **Cel:** sprawdzić, czy pojedyncze obniżenie desktopowego limitu napastników Wrót usuwa powtarzalny skok presji od `6:00`, bez szerokiego rebalansu fal, ról, buildów albo fortyfikacji.
- **Kryteria akceptacji:** w przedziale `6:00–9:00` profil desktop używa `gateAttackers: 5` zamiast `6`, profil mobile pozostaje `5`, a wszystkie limity przed `6:00` i od `9:00` pozostają bez zmian; `balanceRevision` otrzymuje nową wartość odróżniającą kandydata M86; testy kontraktowe potwierdzają dokładne granice czasu oraz brak zmian w rozmiarach grup, interwałach, openingach, wagach i limitach ról. Użytkownik powtarza seedy `452740569`, `3949682250`, `316356837` i `346469187` z tą samą polityką wyborów i bez przyspieszenia; cztery ukończone artefakty desktop mają jeden nowy fingerprint źródeł, zgodne schema/profile/`balanceRevision`, pełne uzgodnienie i zero `unknown`. Raport A/B pokazuje wartości każdego seeda oraz medianę i zakres; kandydat przechodzi ręczną bramkę, gdy maksymalna liczba przypisanych napastników w Inquisition wynosi `5`, mediana obrażeń Wrót na sekundę tej fazy spada o `10–25%` względem baseline `3,224 HP/s`, żaden run nie kończy się przed `6:00`, co najmniej `2/4` runów dociera do `9:00` z żywymi Wrotami, a najwyżej `1/4` kończy się śmiercią Lewiatana przed `9:00`.
- **Zakres:** jedna wartość `gateAttackers` dla dwóch granic desktopowego Inquisition, nowa rewizja balansu, minimalne testy tabeli presji oraz ręcznie porównana czteroseedowa seria.
- **Poza zakresem:** tempo i liczebność spawnów, opening Inquisition, wagi lub capy ról, obrażenia Penitentów i Longbowmanów, mnożniki obrażeń Wrót, HP Wrót, Gate Fortifications, ekonomia Souls, progresja, Corruption, buildy, mobile, Gluttony i fazy od `9:00`.
- **Walidacja:** celowane testy `CrusadeRoleLimits`, deterministyczne potwierdzenie niezmienionego harmonogramu spawnów, `./scripts/verify.sh`, ręczne porównanie czterech nowych `summary.json` z odpowiadającym baseline oraz niezależne review całego diffu.
- **Ryzyka i zależności:** zależy od czasu użytkownika na cztery playtesty; cztery seedy są eksperymentem kierunkowym, nie dowodem pełnego balansu. Zmiana może tylko przesunąć porażkę w czasie albo skierować zbyt dużo presji na Lewiatana. Niespełnienie bramki nie uruchamia automatycznie kolejnego tuningu — wymaga nowej decyzji na podstawie różnic per seed.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)

### Skrócony indeks

- Milestone 0–14 (`done`) — fundament webowy, kompletny run, trzy ścieżki i hybrydy, krucjaty, Gabriel, wynik oraz rasterowa oprawa.
- Milestone 15–22 (`done`) — rebalans presji, monumentalne Wrota, role, tempo Souls, Gabriel i ręczna bramka balansu.
- Milestone 23–31 (`done`) — Corruption: specjalizacja, rozrost, ofensywny teren, prezentacja, wydajność i ręczna bramka.
- Milestone 32 (`done`) — czytelność sterowania i skali postaci.
- Milestone 33–43 (`done`) — uczciwy rebalans P0 `v0.4.0`, seed/replay, oferty, Souls, profile naporu, zdolności i diagnoza wyniku.
- Milestone 44–60 (`done`) — Gate Draft, dziewięć fortyfikacji, Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentacja, gotowość techniczna i zaakceptowana bramka balansu.
- Milestone 61–79 (`done`) — klasy celów i Devour, balans ścieżek, Souls, Corruption, Gate Draft, końcowe fale, Gabriel i ataki przeciwników.
- Milestone 80 (`done`) — rozdzielenie wczesnych grup i zaakceptowana ręczna bramka czterech runów desktop.
- Milestone 81–85 (`done`) — lokalny lifecycle artefaktów, pełna atrybucja presji, kontekst progresji, analiza pojedynczego runu i zaakceptowana ręczna bramka serii.
