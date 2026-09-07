# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Done wymaga spełnienia kryteriów, walidacji i rozstrzygnięcia blokujących uwag review.

## Aktualny plan

Wydanie v0.12.0: PRD 012 — trzy synergie piekielne; baza v0.11.2 / d1d5aba, branch `codex/synergie-piekielne`. Plan zapisany w `65ab3be`; M151 odebrany przez użytkownika; M152–M154 done; M155–M158 done po końcowej samoocenie APPROVED (1 runda poprawek); odbiór docelowy potwierdzony przez użytkownika. [Walidacja paczki](docs/validation/m152/README.md). [PRD](prd/012-synergie-piekielne.md), [kontrakt](docs/spec/prd-012-synergies.md), [oprawa](docs/spec/prd-012-synergies-presentation.md). Wspólne kryteria z kontraktów obowiązują wszystkie etapy. Wartości liczbowe startowe, kwalifikacja M157.

### M151 — Kierunek wizualny i inwentaryzacja synergii

- **Status:** `done` — [materiały i odbiór](docs/validation/m151/README.md); akceptacja użytkownika 2026-09-06 z wyłączeniem błędnego połączenia łańcucha z Lewiatanem. Bez automatycznego review na jego polecenie.
- **Cel:** Ustalić reviewowalny wzorzec oprawy przed produkcją.
- **Zakres:** Trzy storyboardy na aktualnej arenie desktop/mobile, próbki rastrów i dźwięku, zestawienie reuse/nowe, pivots, warstwy, budżety.
- **Kryteria akceptacji:** Każda synergia ma przygotowanie/rezultat/zanik, reprezentację reduced motion i zapisany odbiór użytkownika; assety mają ustaloną proweniencję i plan produkcji.
- **Walidacja:** Kontrola wizualna makiet z użytkownikiem, kompletność macierzy assetów, linki i limity dokumentacji.
- **Zależności i ryzyka:** PRD 012; dostępność materiałów i narzędzi produkcji. Negatywny odbiór wstrzymuje finalną produkcję, nie wymaga zmiany mechanik.
- **Poza zakresem:** Kod aplikacji, finalna produkcja wszystkich arkuszy i nowe mechaniki.

### M152 — Rozżarzone Łańcuchy w pełnej oprawie

- **Status:** `done` — paczka M152–M154; verify 737 testów PASS, WebGL/Canvas desktop/mobile i reduced motion/mute PASS, niezależne review APPROVED. [Dowody](docs/validation/m152/README.md).
- **Cel:** Dostarczyć pierwszą grywalną synergię fortyfikacji.
- **Zakres:** Minimalny wspólny evaluator/stan synergii, geometria rzeczywistego pulla, DOT/ślady z limitami, finalne rastry/SFX, pojedyncze powiadomienie, provenance i podstawowy licznik efektu.
- **Kryteria akceptacji:** Chains I + Moat I aktywuje raz; realne przeciągnięcie zapala; brak proców bossa bez ruchu i kumulacji śladów; kompletna animacja działa podczas walki, pauzy i restartu.
- **Walidacja:** Verify, regresja geometrii/provenance/limitów, WebGL/Canvas desktop/mobile i nagranie trzech proców; niezależne review istotnej implementacji.
- **Zależności i ryzyka:** M151; zgodność geometrii fosy i ograniczenie wizualnego szumu. Wspólna infrastruktura tylko potrzebna tej synergii.
- **Poza zakresem:** Pozostałe efekty, pełny katalog UI i ogólny silnik reguł.

### M153 — Uczta Bastionu w pełnej oprawie

- **Status:** `done` — paczka M152–M154; verify 737 testów PASS, WebGL/Canvas desktop/mobile i reduced motion/mute PASS, niezależne review APPROVED. [Dowody](docs/validation/m152/README.md).
- **Cel:** Zamienić bezpośrednie pożarcia przy Wrotach w kontrolowany kontratak.
- **Zakres:** Evaluator receptury, batch Devour, cztery ładunki, przygotowanie/cooldown, impuls i wspólny Soul Ward, węzły/strugi/impuls/SFX i liczniki.
- **Kryteria akceptacji:** Jeden ładunek/batch, wykluczone wtórne źródła; impuls po 450 ms; limit osłony 2/6/10% zgodny z kontraktem; bez wskrzeszenia Wrót i zapamiętanych proców po końcu.
- **Walidacja:** Verify, regresje batcha/ward/pauzy, smoke z Rank I/III/Ascended, nagranie pełnego ładowania i warstw M150; niezależne review.
- **Zależności i ryzyka:** M152 wspólny evaluator, M151 oprawa; ryzyko zbyt silnej obrony.
- **Poza zakresem:** Zmiana bazowego leczenia, cen, rang fortyfikacji i balansu poza synergią.

### M154 — Zarodniki Zagłady w pełnej oprawie

- **Status:** `done` — paczka M152–M154; verify 737 testów PASS, WebGL/Canvas desktop/mobile i reduced motion/mute PASS, niezależne review APPROVED. [Dowody](docs/validation/m152/README.md).
- **Cel:** Nadać naturalnemu końcowi życia pomiotu efekt zależny od terenu.
- **Zakres:** Jawna przyczyna końca życia, filtr źródeł, skażenie/tłumienie, pula kokon/larwa, ruch legalny względem Wrót, jednorazowy wybuch, finalne animacje/SFX i liczniki.
- **Kryteria akceptacji:** Tylko właściwy timeout tworzy kokon; oczyszczenie przed wykluciem usuwa go; larwa nie rozmnaża się, nie blokuje ruchu i nie przekracza limitu 8; zgodność ze wspólnym pipeline śmierci.
- **Walidacja:** Verify, regresje timeout vs recycle/transformacja, generacje slotów/rekurencja/tłumienie/pełna pula, smoke obu rendererów i nagranie narodzin/trafienia/rozpadu; niezależne review.
- **Zależności i ryzyka:** M152 wspólna infrastruktura, M151 oprawa; ryzyko mylenia larwy bojowej z dojrzewającą bazową.
- **Poza zakresem:** HP pomiotu, ataki wrogów na pomiot i przebudowa bazowych wariantów Awakens.

### M155 — Receptury i wkład synergii w interfejsie

- **Status:** `done`.
- **Cel:** Pozwolić graczowi świadomie skompletować i ocenić synergię.
- **Zakres:** Podgląd aktywacji na trzech typach kart, katalog w pauzie, kolejka komunikatów, wynik i krótki poradnik.
- **Kryteria akceptacji:** Obie kolejności składników poprawne; dwie aktywacje na karcie mieszczą się; wynik nie dubluje damage i rozróżnia dodaną osłonę; fokus oraz kolejka pauz zachowane.
- **Walidacja:** Verify, smoke klawiatura/dotyk/gamepad, Gate Draft 360×640 i 667×375, rezultat/restart, wizualna kontrola długich nazw.
- **Zależności i ryzyka:** M152–M154; zagęszczenie kart mobilnych. Nie zamykać przez usunięcie podstawowego opisu.
- **Poza zakresem:** Trwała Księga Potępienia, osiągnięcia i migracja profilu.

### M156 — Diagnostyka i porównywalne próby synergii

- **Status:** `done`.
- **Cel:** Umożliwić wiarygodną kwalifikację trzech efektów.
- **Zakres:** Rozszerzenie lokalnego trace/analyzera o źródła, aktywacje, wardAdded i pule; presety oraz developerskie on/off bez przesuwania RNG.
- **Kryteria akceptacji:** Bilans skutecznych obrażeń uzgadnia się bez unknown i dubli; stary trace ma jawne kompatybilne zachowanie; zgodny seed/konfiguracja/wejścia odtwarzają wynik; produkcja nie wysyła danych.
- **Walidacja:** Verify, reprezentatywny trace z każdym źródłem i przepełnieniem, porównanie kontrolowanej pary, brak sekretów/usług.
- **Zależności i ryzyka:** M152–M154; kompletność provenance i zgodne kohorty balanceRevision.
- **Poza zakresem:** Publiczna analityka i uniwersalny framework benchmarków.

### M157 — Kwalifikacja balansu i zrozumiałości synergii

- **Status:** `done`. Użytkownik potwierdził pięciu graczy, progi 4/5 i 3/5 oraz wszystkie urządzenia. 31 kontrolowanych prób i analiza zakończone; 11 par bez alarmów, wartości pozostają bez zmian. Review zbiorcze APPROVED. Wynik pilotażu zapisany jako relacja użytkownika.
- **Cel:** Potwierdzić sens buildów i dostroić wartości startowe.
- **Zakres:** 22 kontrolowane runy według kontraktu, normalnotempowy run każdej synergii, alternatywne fortyfikacje, pilotaż pięciu graczy, wyłącznie uzasadnione korekty synergii.
- **Kryteria akceptacji:** Zapisane wyniki i porównania, rozstrzygnięte alarmy dominacji, 4/5 rozumie składniki i 3/5 wskazuje kolejny eksperyment; brak udawanej kwalifikacji przy braku testerów.
- **Walidacja:** Verify po zmianach, trace i obserwacje graczy, powtórzenie tylko dotkniętych par po strojeniu; niezależne review korekt.
- **Zależności i ryzyka:** M155–M156; dostępność testerów i normalnotempowych prób. Mała próba nie dowodzi długoterminowej retencji.
- **Poza zakresem:** Rebalans Żaru, bazowych ścieżek, krucjat i obietnica określonej retencji.

### M158 — Odbiór efektów, wydajności i integracji

- **Status:** `done`. Review zbiorcze APPROVED: kontrole techniczne PASS, końcowe docelowe testy potwierdzone przez użytkownika 2026-09-07; przyjęto odbiór bez przekazanych surowych metryk. [Raport](docs/validation/m158/README.md).
- **Cel:** Zamknąć przyrost jako kompletną i efektowną funkcję.
- **Zakres:** Wspólny smoke trzech efektów, profilowanie pełnych pul, odbiór sprzętowy i wizualny, naprawy regresji, aktualna dokumentacja/README użycia.
- **Kryteria akceptacji:** Kompletne assety bez placeholderów; macierz rendererów/wejść i warstwy M150 PASS; budżety i frame time spełnione albo jawny blocker; odbiór użytkownika i niezależne review bez blokujących uwag.
- **Walidacja:** Verify, diff-check, kontrola nagrań, 3 pomiary/warunek, fizyczny Android/iOS i gamepad; raport z wersją i urządzeniem.
- **Zależności i ryzyka:** M157; ograniczenia fizycznego sprzętu jawne, nie zastępowane emulacją. Starsze blokery projektu niezwiązane z synergiami rozróżnione od regresji.
- **Poza zakresem:** Commit, push, PR, tag/release bez osobnej autoryzacji; nowe funkcje.

## Ostatnio ukończone przyrosty

- M135–M150 (`done`) — oprawa UI, fullscreen i warstwy Wrót, v0.10.0–v0.11.2. [Zachowane szczegóły i review](docs/archive/roadmap/v0.10.0-v0.11.2-milestones-135-150.md).

- M122–M134 (`done`) — profil meta, Żar, warianty Awakens, Kuźnia, Pakty, mistrzostwo i Korony Zdobywcy; v0.9.0, merge PR #14 (`925cbb5`). [Szczegóły i walidacja](docs/archive/roadmap/v0.9.0-milestones-122-134.md).
- M119–M121 (`done`) — zasłanianie i animacje świata oraz poprawka muzyki; v0.8.4–v0.8.5.

## Dodatkowy zakres użytkownika — kolekcja (2026-09-07)

- Build/Synergie, ikony/rangi/przemiany i trwałe odkrywanie składników: zaimplementowane, verify i smoke desktop/mobile PASS; odbiór użytkownika potwierdzony 2026-09-07; review zbiorcze APPROVED. [Kontrakt](docs/spec/run-collection.md).
- Zastępuje listę po prawej i katalog w pauzie z M155. Odbiór docelowy M158 potwierdzony przez użytkownika; [końcowa samoocena APPROVED](docs/validation/roadmap-review/review-final.md).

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
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [PRD 007 — Milestone 106](docs/archive/roadmap/prd-007-milestone-106.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
- [PRD 008 — Milestone 109](docs/archive/roadmap/prd-008-milestone-109.md)
- [PRD 009 — Milestone 110–111](docs/archive/roadmap/prd-009-milestones-110-111.md)
- [M112–M117 — poprawki playtestów, Gate Draft i animowana fosa (`v0.8.1–v0.8.2`)](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md)
- [M118 — zakładki informacyjne na ekranie startowym (`v0.8.3`)](docs/archive/roadmap/v0.8.3-milestone-118.md)
- [M119–M121 — przejście za Wrotami i animacje (`v0.8.4–v0.8.5`)](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md)

- [M122–M134 — meta-progresja i Korony Zdobywcy (v0.9.0)](docs/archive/roadmap/v0.9.0-milestones-122-134.md)
