# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Status `done` wymaga spełnienia kryteriów, walidacji i rozstrzygnięcia blokujących uwag review.

## Wydanie v0.13.0

- M159–M161 oraz skróty i responsywne pozycjonowanie kolekcji: ukończone, zatwierdzone do publikacji.

## Drobne poprawki po M161

- `done` — podgląd Build na przytrzymanym Tab i Synergii na lewym Shifcie; przyciski zachowane. Verify (756 testów, typechecki, build) i smoke klawiatury PASS.

## Aktualny plan

- PRD 012, druga trójka synergii: M159–M161 zakończone; stała baza review `1525f31b02d8490a303511877863df9f6e055e53`.
- Źródło: [PRD 012](prd/012-synergie-piekielne.md), zaakceptowane pomysły 4–6 z zadania „pomysły i PRD012” i zlecenie użytkownika z 2026-09-07. Szczegóły: [kontrakt drugiej trójki](docs/spec/prd-012-next-synergies.md).
- Każdy milestone dostarcza jedną kompletną synergię: mechanikę, rastry/animacje/SFX, recepturę i odkrycia, wynik oraz diagnostykę. Walidację wykonuje agent w ramach implementacji. Brak milestone’ów odbioru, pilotażu, zatwierdzania assetów lub oczekiwania na ręczne testy użytkownika.
- Kolejność M159 → M160 → M161 pozwala rozszerzać wspólny katalog przy każdym kroku. Sprawdzenie gry przez użytkownika nastąpi po całej implementacji i nie jest kryterium `done`. Błędy techniczne nadal trzeba naprawić; użytkownik 2026-09-08 zatwierdził działanie i jawnie polecił pominąć niezależne review przed commitem/pushem.
- Review M159–M161: samoocena `APPROVED`, 0 rund poprawek; [raport i zakres](docs/validation/roadmap-review-prd012-next/README.md). Walidacja: 756 testów, typechecki, build i smoke PASS.
- Zakończone M151–M158 pozostają `done`; baza ich review `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`, jedna runda poprawek i samoocena `APPROVED` dotyczą wyłącznie poprzedniego wydania. Nie przypisywać ich nowemu zakresowi.

### M159 — Paszcza Otchłani

- Status: `done`.
- Cel: macki kierują istniejące przyciągnięcia w stronę przygotowywanego ugryzienia Wrót.
- Zakres: `Drag Them Below I + Maw Beneath the Gate I`; przekierowanie realnego ataku Abyss podczas telegraphu, czytelna sekwencja macki → paszcza → ugryzienie, pełna integracja katalogu/UI/odkryć i liczników zgodnie z kontraktem.
- Kryteria akceptacji: aktywacja raz niezależnie od kolejności składników; tylko cele w bazowym zasięgu macki i strefie współpracy; boss nieruchomy, elita z bazową odpornością; brak ruchu przez Wrota. Poza przygotowaniem bazowy kierunek do Lewiatana. Brak dodatkowych ataków, obrażeń lub zwiększenia limitu pożarć. Efekt, ikona, SFX, wynik i preset działają w normalnej scenie; stare odkrycia pozostają zachowane.
- Walidacja: `./scripts/verify.sh`, `git diff --check`; reprezentatywne regresje aktywacji, przekierowania/kolizji, końca telegraphu oraz pauzy/restartu; smoke agenta WebGL/Canvas desktop/mobile z reduced motion/mute i podglądem kolekcji. Licznik przemieszczeń odpowiada rzeczywistym zdarzeniom, a ledger nie dodaje fikcyjnego damage.
- Poza zakresem: nowy atak macki, przebudowa AI, geometria Wrót, balans bazowej paszczy i ręczny odbiór.
- Ryzyka/zależności: baza v0.12.0; kolejność aktualizacji Abyss/Maw i animacja nie mogą przemieścić ofiary po rozliczeniu ugryzienia. Korzystać z realnego centrum telegraphu, nie środka Wrót.

### M160 — Żywa Artyleria

- Status: `done`.
- Cel: trafienia artylerii na własnym Corruption tworzą krótkotrwałych obrońców.
- Zakres: `Infernal Artillery I + Infernal Brood`; jajo po rzeczywistym impact, dojrzewanie, ograniczona jednostka atakująca, organiczna kapsuła i wyklucie; receptura/odkrycia, wynik, provenance, analyzer i preset.
- Kryteria akceptacji: jedno jajo na kwalifikowany pocisk, także przy wielu trafionych wrogach; faktyczna skażona komórka bez Exorcism; oczyszczenie niszczy jajo; maksymalnie 6 jaj/obrońców łącznie, brak kolejki i potomstwa. Obrońca wygasa, respektuje przeszkody i zadaje damage przez wspólny resolver; jego koniec życia nie tworzy Zarodników. Obrażenia pocisku pozostają bazowe, obrażenia obrońcy mają osobne źródło. Kompletna oprawa i UI bez zmiany bazowej armii.
- Walidacja: `./scripts/verify.sh`, `git diff --check`; regresje impact vs splash, recykling slotu pocisku, oczyszczenie, pełna pula, brak rekurencji z Zarodnikami, pauza/restart; smoke agenta WebGL/Canvas desktop/mobile. Sparowana kontrolowana próba on/off na tym samym seedzie i wejściach: poprawny ledger, limity i lifecycle.
- Poza zakresem: HP pomiotu, nowa karta, zmiana celowania artylerii, globalny balans Hellspawn i ręczny odbiór.
- Ryzyka/zależności: po M159 ze względu na wspólny katalog; mechanicznie niezależna. Globalne 70% Corruption nie zastępuje lokalnej komórki; osobne pule logiki i dekoracji oraz generacje pocisków zapobiegają duplikatom.

### M161 — Głód Ruiny

- Status: `done`.
- Cel: bezpośrednie pożarcie oznaczonej ofiary przenosi czasowe piętno na pobliskich wrogów, z rozszerzeniem przez Ruptured Belly.
- Zakres: `Devouring Maw I + Brand of Ruin I`, opcjonalne istniejące `Ruptured Belly`; czasowe oznaczenia poza aurą, transfer i jego rastry/SFX, integracja resolvera/ledgera, katalogu/odkryć, wyniku i presetu.
- Kryteria akceptacji: oznaczenie ofiary sprawdzane przed usunięciem; wyłącznie rzeczywisty bezpośredni Devour; jeden transfer/batch, do 6 odbiorców i 16 aktywnych piętn; aura i transfer nie mnożą premii dwukrotnie. Ruptured Belly korzysta z obszaru rzeczywistej eksplozji kwalifikowanych ofiar. Wtórne zabójstwa nie rozsiewają piętna, a przeniesione piętno nie uruchamia eksplozji Ascended poza bazową aurą. Wszystkie sześć synergii może współistnieć; katalog przewija się, odkrycia v1 przetrwają aktualizację, podglądy i wynik mieszczą nowe wpisy.
- Walidacja: `./scripts/verify.sh`, `git diff --check`; regresje Devour vs wtórne źródła, Ruptured Belly, nakładanie/wygaśnięcie i ledger bez podwójnego damage; smoke agenta WebGL/Canvas desktop/mobile z sześcioma synergiami, pauzą, końcem runu i restartem. Kontrolowane pary on/off dla Głodu i wspólnego buildu, kontrola pul oraz porównanie frame time pełnej/ograniczonej oprawy z zapisem środowiska i ograniczeń.
- Poza zakresem: nowe rangi/hybrydy, zmiana bazowej eksplozji Brand, migracja meta, osobny etap kwalifikacji przez testerów i ręczny odbiór.
- Ryzyka/zależności: po M160, aby zweryfikować integrację sześciu efektów. Bazowe Brand jest aurą, nie trwałym statusem; nowy stan musi zachować dotychczasową semantykę i rozdzielić przypisanie premii.

## Ostatnio ukończone przyrosty

- M151 (`done`) — kierunek wizualny i inwentaryzacja synergii; [odbiór](docs/validation/m151/README.md).
- M152 (`done`) — Rozżarzone Łańcuchy; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M153 (`done`) — Uczta Bastionu; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M154 (`done`) — Zarodniki Zagłady; [walidacja paczki M152–M154](docs/validation/m152/README.md).
- M155 (`done`) — podgląd receptur, wynik, pauza i kolekcja Build/Synergie; [dowody](docs/validation/m155/README.md).
- M156 (`done`) — ledger obrażeń, analyzer, presety i diagnostyka; [dowody](docs/validation/m156/README.md).
- M157 (`done`) — kwalifikacja 31 prób, 11 par on/off i pilotażu pięciu osób; [raport](docs/validation/m157/README.md).
- M158 (`done`) — odbiór efektów, integracji i wydajności; [raport](docs/validation/m158/README.md).
- Dodatkowy zakres użytkownika — fullscreen/pauza, Soul Ward, prezentacja Chains oraz trwałe odkrycia składników; [kontrakt kolekcji](docs/spec/run-collection.md).

## Wcześniej ukończone przyrosty

- M135–M150 (`done`) — oprawa UI, fullscreen i warstwy Wrót, `v0.10.0–v0.11.2`; [szczegóły i review](docs/archive/roadmap/v0.10.0-v0.11.2-milestones-135-150.md).
- M122–M134 (`done`) — profil meta, Żar, warianty Awakens, Kuźnia, Pakty, mistrzostwo i Korony Zdobywcy, `v0.9.0`; [szczegóły i walidacja](docs/archive/roadmap/v0.9.0-milestones-122-134.md).
- M119–M121 (`done`) — zasłanianie i animacje świata oraz poprawka muzyki, `v0.8.4–v0.8.5`; [szczegóły](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).

## Archiwum wcześniejszych milestone’ów

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
- [PRD 009 — Milestone 110–111](docs/archive/roadmap/prd-009-milestones-110-111.md)
- [M112–M117 — poprawki playtestów, Gate Draft i animowana fosa](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md)
- [M118 — zakładki informacyjne na ekranie startowym](docs/archive/roadmap/v0.8.3-milestone-118.md)
