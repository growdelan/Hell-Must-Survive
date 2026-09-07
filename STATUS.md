# Aktualny stan projektu

## Checkpoint run-roadmap

- Faza: `complete`; `review_base`: `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`; branch implementacyjny `codex/synergie-piekielne`; publikacja v0.12.0 przez PR do main.
- Zakres: M155 → M156 → M157 → M158. Początkowe zmiany użytkownika: brak, worktree był czysty.
- M155: `done` — podgląd kart, katalog w pauzie, kolejka komunikatów, wynik i poradnik. [Dowody](docs/validation/m155/README.md).
- M156: `done` — ledger obrażeń zadanych, wersja balansu, zgodny analyzer, diagnostyka pul i wyzwoleń, presety/on-off. [Dowody](docs/validation/m156/README.md).
- M157: `done` — 31 terminalnych prób, 11 par on/off i 9 alternatyw, analyzer bez błędów/unknown, brak alarmu >20%; decyzja bez strojenia. Pilotaż 5 osób i progi 4/5, 3/5 potwierdzone z pamięci. [Raport](docs/validation/m157/README.md).
- M158: `done` — kontrole techniczne PASS; użytkownik potwierdził wykonanie docelowych testów i polecił kontynuację. Odbiór przyjęty na podstawie relacji; brak przekazanych surowych metryk pozostaje ograniczeniem dowodów, bez dopisywania wyników FPS. [Raport](docs/validation/m158/README.md).
- Rundy poprawek z review: **1**. Końcowa samoocena całego worktree: **APPROVED**. [Raport i handoff](docs/validation/roadmap-review/review-final.md), [pełna lista plików](docs/validation/roadmap-review/scope.txt). Użytkownik jawnie zwolnił tę publikację z niezależnego review.
- Zmienione: ROADMAP.md, STATUS.md, spec.md; UI/presentation i testy, Synergies i testy, RunSession, HudScene/ResultScene/RunScene, style.css, BalanceRunTrace/Analyzer. Nowe: RunCollectionPanel.ts, SynergyDiscovery.ts/test, SynergyCatalog.ts, SynergyUi.ts, SynergyPresets.ts, SynergyDiagnostics.ts i test; docs/validation/m155/…m158/. [Pełny handoff i lista](docs/validation/m156/run-roadmap-handoff.md).
- Publikacja v0.12.0 autoryzowana: commit, push, PR/scalenie, usunięcie brancha, tag i GitHub Release. Wynik operacji potwierdzają Git i GitHub; ten checkpoint opisuje pakiet przygotowany do publikacji.

## Ostatnia istotna walidacja

- Końcowa: verify PASS — 102 pliki / 744 testy, TypeScript/build; diff-check PASS. Dwie drobne poprawki review (poradnik i brak alternatywy w raporcie) sprawdzone, ponowna samoocena APPROVED. Dowody w docs/validation/roadmap-review/. Poniższe wpisy zachowują wcześniejsze etapy walidacji; dawne blokady zostały zastąpione końcowym odbiorem użytkownika.

- 2026-09-07: M157 — 31 terminalnych prób/11 par/9 alternatyw, analyzer PASS, brak unknown i alarmów >20%; wartości bez zmian. M158 — smoke 5/5, nasycenie/warstwy 8/8, budżety PASS; 24 serie lokalnego renderu (SwiftShader/Canvas), ograniczenia w raporcie. Końcowy verify PASS: 102 pliki / 744 testy, typecheck i build; diff-check PASS. Znane ostrzeżenie rozmiaru chunka Vite. Tymczasowy serwer 5190 zamknięty. Review niewykonane z powodu otwartego kryterium sprzętowego frame time.

- 2026-09-07: dodatkowe zlecenie — Build/Synergie zastępują prawą listę i katalog w pauzie. Ikony/rangi/MAX/przemiany, osobna pauza collection, trwały katalog nieznanych składników. Użytkownik wybrał sumowanie odkryć między runami; aktywacja nadal wymaga bieżącego combo. Test storage i browser desktop/mobile PASS, ikony wczytane i klatki obejrzane. Końcowy verify PASS: 102 pliki / 744 testy, typecheck i build; diff-check PASS. Kontrakt: docs/spec/run-collection.md; dowody: docs/validation/collection/. Nasze serwery 5182/5183 i tymczasowy 5190 zamknięte po kontroli.

- 2026-09-07: po nagraniu 18.35.37 śmierć ofiary nie ucina haka/ogniw; pozostają do końca 460 ms w ostatniej pozycji efektu, bez żywej sylwetki. Próba w działającej grze z fosą: standardowe 45 HP i ranny cel zabity trafieniem PASS; regresja faz/pauzy/śmierci/reduced motion PASS. Dowody chains-lethal.* oraz chains-vfx.cjs. Pełny verify PASS: 741 testów, oba typechecki i build; diff-check PASS. Blokady i review bez zmian.

- 2026-09-07: na podstawie nagrania poprawiono prezentację Łańcuchów: wysunięcie haka, raster przeciąganej ofiary, powtarzane ogniwa, kontrast i rozgrzanie. Mechanika bez zmian. Browser regression desktop/667×375 i reduced motion PASS: fazy, HP/pozycja fizyczna, pauza, usunięcie sylwetki i przywrócenie alpha po śmierci. Dowody: docs/validation/m156/chains-vfx-*. Pełny verify PASS: 101 plików / 741 testów, typecheck i build; diff-check PASS. Pierwszy przebieg wskazał statyczny test szukający użycia assetów tylko w RunScene — zaktualizowano go o wydzielony moduł prezentacji. Klatki desktop/mobile obejrzane.

- 2026-09-07: na zlecenie użytkownika dodano dev `?synergyPreset=chains` (obie fortyfikacje I od startu, preview ignoruje). Verify PASS: 741 testów, typecheck, build. Browser smoke PASS: aktywna synergia z parametrem i brak bez parametru. Dowody: docs/validation/m156/chains-*. Bez zmiany blokad ani statusu review.

- 2026-09-07: wyjście z fullscreen ustawia ręczną pauzę, P przełącza pauzę także w fullscreen. Verify PASS (101 plików / 741 testów, typecheck, build), diff-check PASS. Browser regression PASS: natywne API wejścia/wyjścia, zamrożenie activeTime, P, Escape w oknie, zdublowane zdarzenie WebKit i Escape po wyjściu. Headless nie potwierdza fizycznego Esc przechwytywanego przez przeglądarkę; ten gest pozostaje do ręcznego sprawdzenia. Dowody: docs/validation/m155/fullscreen-*.

- 2026-09-07: pauza rozszerzona na zlecenie użytkownika o pary ikon składników, nazwy i osobne oznaczenia Zdobyte/Brakuje. Smoke mixed/all, sześć ikon, brak wyjścia poza panel, ukrycie po wznowieniu: PASS (1280×720, 667×375, 844×390); klatki obejrzane. Pełny samodzielny verify PASS — 101 plików / 741 testów, oba typechecki, build; diff-check PASS. [Log](docs/validation/m155/pause-icons-verify.log). Pierwsza współbieżna próba miała timeout testu atlasu M121; log zachowany. Znane ostrzeżenie chunka Vite.
- Soul Ward po poprawce z nagrania zachowuje 390×390 podczas pulsowania; browser regression I/III i wielokrotne fazy PASS. Dowody: docs/validation/m156/soul-ward-*. Nie zmienia to blokad M157–M158 ani braku review zbiorczego.
- M155: smoke kart/pauzy 1280×720, 1920×1080, 667×375 i Gate Draft 360×640; wybór klawiaturą/dotykiem, emulowany gamepad, wynik/restart PASS. Dwa syntetyczne wiersze podglądu mieszczą się bez scrolla; podstawowe opisy zachowane. Klatki obejrzane, poprawiono ucięcie małego landscape i zagęszczenie Corruption.
- M156: 12 krótkich kontrolowanych prób (4 presety × on/powtórzenie/off), zgodne HP/liczniki i RNG, źródła/limity/analyzer PASS. Trace oznaczony incomplete, bo to 8 s diagnostyki, nie pełny run balansu. Produkcyjny smoke: brak requestów collectora i błędów strony.
- Limity kontekstu zachowane; spec.md blisko progu rozmiaru. Kompakcja obecnie niepotrzebna.

## Aktywne ryzyka i blokery

- Brak otwartych blokerów M155–M158 po końcowym potwierdzeniu użytkownika „wykonałem docelowe testy możesz lecieć dalej”. Odbiór sprzętowy przyjęty na podstawie relacji; surowych metryk/modeli urządzeń nie przekazano. Nie deklarujemy własnego potwierdzenia liczbowych FPS.
- Znane ostrzeżenie wielkości chunka Vite. Starszy balans M132/M133, ceny oraz M112 ruch po restarcie należą do osobnych prac, nie do regresji tego przyrostu.

## Następny krok

Zrealizować autoryzowaną publikację v0.12.0: commit/push, PR do main, scalenie po kontroli statusu, usunięcie brancha i tag/release na scalonym commicie. Użytkownik zniósł wymóg niezależnego review dla tego wydania; końcowa samoocena APPROVED pozostaje zachowana.

## Kontekst wydania

v0.12.0 obejmuje cały PRD 012 (M151–M158), zaakceptowane poprawki VFX/fullscreen i kolekcję Build/Synergie. M152–M154 zapisane wcześniej w 6d138b7 wchodzą do tego samego PR. Brak nowych zależności.
