# Roadmapa

Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`. Milestone implementacyjny jest `done` po spełnieniu kryteriów, walidacji repo i rozwiązaniu blokujących uwag review. M135 jest etapem projektu wizualnego, z odbiorem opisanym poniżej. Późniejsza samoocena M136/M137/M144 odbyła się bez subagenta na polecenie użytkownika; zgłoszony P2 naprawiono i zweryfikowano, a ponowna samoocena zakończyła się APPROVED. Wyniki opisuje kontrakt PRD 011. Wyjątek M145–M146: użytkownik jawnie wyłączył review; status done opiera się na implementacji i walidacji, bez oceny APPROVED.

## Aktualny plan

### M150 — Widoczność Lewiatana przy Wrotach

- **Status:** `done` — fix v0.11.1; verify i smoke PASS, niezależne review APPROVED.
- Aura Abyss i fosa pod postacią również za Wrotami; detekcja nakładania rastrów zamiast szerokiego prostokąta; Korekta v0.11.2 na życzenie użytkownika: Wrota pozostają nieprzezroczyste i zasłaniają gracza jak wcześniej.
- Regresja: sześć pozycji wokół Wrót, powrót przed Wrota, aura i fosa, Chromium WebGL/Canvas. [Walidacja](docs/validation/m150/README.md).

### M149 — Pełny ekran na komputerze i telefonie

- **Status:** `done` — wydanie `v0.11.0`; P2/P3 naprawione, końcowa samoocena autora APPROVED, verify i cztery warianty smoke PASS. Finalny odbiór użytkownika zaakceptowany; autoryzowane commit, push, scalenie PR, usunięcie brancha i tag/release, bez kolejnego review. [Dowody i ograniczenia](docs/validation/m149/README.md).
- **Zakres:** jedna stała ikona przy głośniku w menu, grze, pauzie i panelach; pełny dokument obejmujący canvas, panele DOM i audio; standardowy Fullscreen API oraz wariant WebKit, jeśli dostępny.
- **Kryteria:** wejście/wyjście wyłącznie po akcji użytkownika, aktualny stan po wyjściu systemowym, czytelna niedostępność/odmowa, zachowanie pauzy i skalowania po zmianie rozmiaru/orientacji; jedna instancja kontrolera zachowana przy zmianie sceny i sprzątana przy zamknięciu aplikacji.
- **Walidacja:** verify, smoke Chromium desktop/mobile w WebGL i Canvas, odmowa i brak API; fizyczny iOS pozostaje odbiorem sprzętowym.
- **Poza zakresem:** PWA, wymuszanie orientacji, zmiany balansu, commit i push.

Wydanie `v0.10.0` zamyka M135–M148. Finalny odbiór użytkownika: zaakceptowano całość, autoryzowano publikację przez PR, tag i release; bez kolejnego review.

PRD 011 — odświeżenie oprawy UI na bazie v0.9.0. M135–M146 ukończone; odbiór M145–M146 i pomiary zapisane w kontrakcie. Po implementacji review pominięto na polecenie użytkownika; późniejsza samoocena autora zgłosiła P2 pomiarów, które poprawiono i zweryfikowano. Ograniczenia sprzętowe pozostają jawne. Źródło: [PRD 011](prd/011-piekielna-oprawa-ui.md); [kontrakt i wspólna macierz walidacji](docs/spec/prd-011-infernal-ui.md).

M135 ustala wygląd; M136 wdraża go na HUD-zie. Dalsze przyrosty korzystają z tego wzorca zgodnie z zależnościami, a M146 zamyka odbiór. Wszystkie kryteria wspólne z kontraktu obowiązują milestone’y implementacyjne. Żaden krok nie autoryzuje commita, pusha ani publikacji.

### M135 — Makiety kierunku UI

- **Status:** `done` — użytkownik zaakceptował wygląd; zgłoszoną korektę portretu Lewiatana wykonano.
- **Cel:** Ustalić konkretny styl przed implementacją.
- **Zakres:** Makieta HUD-u i jednej karty z odmianą mobile, role typografii/koloru, stany interakcji, lista assetów.
- **Kryteria akceptacji:** Widoki pokazują HP obu celów, czas, Souls, Corruption i ostrzeżenie; karta pokazuje fokus, wyposażenie i blokadę. Zapisana ocena użytkownika i korekty; bez wdrożenia UI.
- **Walidacja:** Przegląd makiet z użytkownikiem, kontrola czytelności i kompletności stanów; linki i limity dokumentacji.
- **Zależności i ryzyka:** Brak; dokładny font i ornament ustalane tu. Dalsza implementacja czeka na ocenę makiet.
- **Poza zakresem:** Kod aplikacji i produkcja całego zestawu assetów.

- **Rezultat M135:** [podgląd](docs/design/m135/index.html), [decyzje i walidacja](docs/design/m135/README.md). Makiety HUD-u i karty, pięć rozmiarów, stany oraz lista istniejących zasobów. Odbiór 2026-09-05: wygląd zaakceptowany, emblemat i scena referencyjna korzystają z pełnej klatki idle (0,0,256,320) aktualnego arkusza animacji zamiast starego rastra. Bez kodu aplikacji. Samoocena w głównej rozmowie: APPROVED, jedna uwaga P3 dotycząca skalowania ramki poprawiona i zweryfikowana. Użytkownik wyłączył ponowne review przed publikacją.

### M136 — Piekielny HUD walki

- **Status:** `done` — wdrożenie i walidacja 2026-09-05; ponowna samoocena pakietu APPROVED po naprawie P2, bez subagenta.
- **Cel:** Nadać HUD-owi styl bez utraty widoczności walki.
- **Zakres:** HP, emblematy, czas/faza, Souls, Corruption, postęp ścieżki i ostrzeżenia; minimalne wspólne style.
- **Kryteria akceptacji:** Wszystkie dotychczasowe wartości i progi zachowane; krótkie i długie etykiety mieszczą się; ostrzeżenia widoczne bez zasłaniania centralnej walki; stany zagrożenia rozpoznawalne bez samego koloru.
- **Walidacja:** Wspólna walidacja; pełne/niskie HP, próg Corruption, atak na Wrota oraz reprezentatywna końcówka runu w obu rendererach.
- **Zależności i ryzyka:** M135; czytelność pod presją i skalowanie ramek.
- **Poza zakresem:** Pauza, karty i zmiany reguł ostrzeżeń.

### M137 — Spójne karty wyborów podczas runu

- **Status:** `done` — wdrożenie i walidacja 2026-09-05; ponowna samoocena pakietu APPROVED po naprawie P2, bez subagenta.
- **Cel:** Przenieść przyjęty styl na wybory gracza.
- **Zakres:** Karty level-up, Corruption/Awakens i Gate Draft, ich ilustracje oraz fokus/wybór.
- **Kryteria akceptacji:** Zachowane oferty, liczby i opisy; duże ilustracje nie wypierają efektów; klawiatura/dotyk/gamepad wskazują właściwą kartę; jeden wybór, prawidłowe wznowienie czasu.
- **Walidacja:** Wspólna walidacja; po jednym wyborze każdego typu i najdłuższe dostępne opisy; istniejące regresje wyboru/pauzy.
- **Zależności i ryzyka:** M136; zgodność wizualna kart DOM i Phaser.
- **Poza zakresem:** Losowanie ofert, balans i nowe ulepszenia.

### M138 — Kuźnia — oprawa i Przebudzenia

- **Status:** `done` — oprawa i walidacja 2026-09-05; późniejsza samoocena bez subagenta APPROVED na polecenie użytkownika.
- **Cel:** Wzmocnić ekspozycję postaci i ulepszeń.
- **Zakres:** Powłoka Kuźni, typografia, portret, Żar, loadout, karty Przebudzeń i identyfikacja trzech ścieżek.
- **Kryteria akceptacji:** Zachowane trzy działy i ścieżki; odróżnione wyposażenie, dostępność i fokus; większe ilustracje oraz czytelne ceny, wymagania i efekty. Zakup nadal oddzielony od wyposażenia.
- **Walidacja:** Wspólna walidacja; świeży i odblokowany profil, brak Żaru, zakup/wyposażenie/powrót/start na izolowanym profilu.
- **Zależności i ryzyka:** M136; długie opisy i wysokość ekranów mobilnych.
- **Poza zakresem:** Zmiana zakupów, nazw i cen; wnętrza Paktów/Mistrzostwa.

### M139 — Kuźnia — piekielne Pakty

- **Status:** `done` — oprawa i walidacja 2026-09-05; późniejsza samoocena bez subagenta APPROVED na polecenie użytkownika.
- **Cel:** Nadać Paktom charakter ryzykownej umowy.
- **Zakres:** Ilustracje, oprawa rang, koszt/efekt, blokady i podsumowanie Potępienia.
- **Kryteria akceptacji:** Przed odblokowaniem widoczne znaczenie Paktu i warunek dostępu; rangi dostępne/wybrane/zablokowane jednoznaczne; wartości i limit Potępienia bez zmian.
- **Walidacja:** Wspólna walidacja; profil bez zwycięstwa, każda dostępna ranga i kombinacja Potępienia 9, bez zmiany zasad odblokowania.
- **Zależności i ryzyka:** M138; nie sugerować dostępności zablokowanej rangi.
- **Poza zakresem:** Nowe Pakty i zmiana trudności/nagród.

### M140 — Kuźnia — ekspozycja Mistrzostwa

- **Status:** `done` — oprawa i walidacja 2026-09-05; późniejsza samoocena bez subagenta APPROVED na polecenie użytkownika.
- **Cel:** Włączyć trofea w nowy styl Kuźni.
- **Zakres:** Karty koron, rekordy, podgląd i porównanie, wygląd istniejącego panelu resetu.
- **Kryteria akceptacji:** Kość/Ametyst/Żar pozostają rozróżnialne; zablokowana korona dostępna do podglądu; porównanie nie zmienia wyposażenia; reset zachowuje potwierdzenie.
- **Walidacja:** Wspólna walidacja; podgląd, porównanie, wyposażenie/zdejmowanie, anulowanie resetu i ograniczenie ruchu.
- **Zależności i ryzyka:** M138; koszt animowanego podglądu i widoczność trofeum.
- **Poza zakresem:** Nowe nagrody, grafika koron i progi mistrzostwa.

### M141 — Menu główne w stylu Wrót

- **Status:** `done` — implementacja i walidacja 2026-09-05; ponowna samoocena autora bez subagenta APPROVED po poprawieniu i zweryfikowaniu P2/P3.
- **Cel:** Ujednolicić pierwsze wrażenie z HUD-em i Kuźnią.
- **Zakres:** Tytuł, przyciski, panel sterowania, oprawa O grze/Twórcy; istniejące tło.
- **Kryteria akceptacji:** GRAJ zachowuje dominację i dotychczasową trasę startu zależną od profilu; pozostałe akcje, treści i fokus zachowane; ornament nie konkuruje z Wrotami.
- **Walidacja:** Wspólna walidacja; wszystkie akcje menu, świeży/powracający profil i orientacja pionowa.
- **Zależności i ryzyka:** M136; kontrast na tle i długi tytuł.
- **Poza zakresem:** Nowe tło świata, przebudowa nawigacji i treści poradnika.

### M142 — Ilustrowany poradnik

- **Status:** `done` — implementacja i walidacja 2026-09-05; ponowna samoocena autora bez subagenta APPROVED po poprawieniu i zweryfikowaniu P2/P3.
- **Cel:** Ułatwić przyswojenie istniejących zasad.
- **Zakres:** Istniejące slajdy Jak grać: krótkie bloki, portrety przeciwników, symbole celów i wejść.
- **Kryteria akceptacji:** Każda istotna reguła ze starego poradnika ma odpowiednik; ilustracje zgodne z opisywanym przeciwnikiem; zachowane poprzedni/następny/licznik/powrót i dostęp do całego tekstu.
- **Walidacja:** Wspólna walidacja; porównanie treści przed/po, wszystkie slajdy, krańce nawigacji i przewijanie na 320×740.
- **Zależności i ryzyka:** M141; skracanie tekstu nie może zmieniać zasad.
- **Poza zakresem:** Nowy tutorial w walce i nowe zasady rozgrywki.

### M143 — Dyskretne sterowanie audio

- **Status:** `done` — implementacja i walidacja 2026-09-05; ponowna samoocena autora bez subagenta APPROVED po poprawieniu i zweryfikowaniu P2/P3.
- **Cel:** Usunąć szczegóły ustawień z pola walki.
- **Zakres:** Ikona i rozwijany panel muzyki/SFX we wszystkich obecnych miejscach użycia.
- **Kryteria akceptacji:** Zwinięty widok nie pokazuje procentów; rozwinięty zachowuje oba suwaki, wartości i wyciszenie; dostępna etykieta opisuje stan; zamknięcie oddaje fokus. Zapisane ustawienia i start muzyki bez zmian.
- **Walidacja:** Wspólna walidacja; otwarcie/zamknięcie, oba suwaki/mute, przejścia scen i ponowne wczytanie; brak przechwytywania wejścia po zamknięciu.
- **Zależności i ryzyka:** M141; nakładanie na kontrolki gry i obsługa dotyku.
- **Poza zakresem:** Nowe dźwięki, głośności domyślne i logika autoplay.

### M144 — Oprawa pauzy

- **Status:** `done` — wdrożenie i walidacja 2026-09-05; ponowna samoocena pakietu APPROVED po naprawie P2, bez subagenta.
- **Cel:** Nadać pauzie styl pozostałych ekranów.
- **Zakres:** Istniejące widoki pauzy i komunikaty blokujące rozgrywkę, typografia i elementy akcji.
- **Kryteria akceptacji:** Dotychczasowe przyczyny pauzy i dostępne akcje zachowane; powód czytelny; wznowienie nie pozostawia dekoracji ani blokady wejścia; gra pozostaje zamrożona.
- **Walidacja:** Wspólna walidacja; ręczna pauza, utrata fokusu i obrót urządzenia oraz właściwe wznowienie.
- **Zależności i ryzyka:** M136; nakładające się przyczyny pauzy.
- **Poza zakresem:** Nowe menu ustawień i zmiany sterowania.

### M145 — Klimatyczny ekran wyniku

- **Status:** `done` — implementacja/odbiór 2026-09-05; review pominięto na jawne polecenie użytkownika. [Walidacja i ograniczenia](docs/spec/prd-011-m145-m146-validation.md).
- **Cel:** Spójnie pokazać zwycięstwo, porażkę i nagrodę.
- **Zakres:** Oprawa wyniku, hierarchia statystyk i paragonu Żaru oraz istniejące akcje.
- **Kryteria akceptacji:** Czytelne zwycięstwo i oba powody porażki; wszystkie liczby/bonusy nadal dostępne; replay zachowuje konfigurację; Kuźnia i powrót mają dotychczasową dostępność.
- **Walidacja:** Wspólna walidacja; zwycięstwo, obie porażki, wynik bez wypłaty, paragon z bonusami oraz replay i przejście do Kuźni.
- **Zależności i ryzyka:** M138 i M141; długie podsumowania i idempotentne rozliczenie.
- **Poza zakresem:** Zmiana settlementu, nowe statystyki i nagrody.

### M146 — Odbiór spójności całego UI

- **Status:** `done` — P2 z późniejszej samooceny autora poprawione: osiem prób z identycznego przedziału symulacji, zgodne checkpointy, zmiany mediany/p95 poniżej 10%; bez ponownego review. [Walidacja i ograniczenia](docs/spec/prd-011-m145-m146-validation.md).
- **Cel:** Potwierdzić jakość przejść i koszt nowej oprawy.
- **Zakres:** Przekrojowy smoke, poprawki ujawnionych niespójności, porównanie wydajności i aktualizacja dokumentacji.
- **Kryteria akceptacji:** Ścieżka menu → run → wybory/pauza → wynik → Kuźnia → kolejny run spójna; macierz ekranów ukończona, bez błędów konsoli i blokujących uwag review; wyniki pomiaru zapisane.
- **Walidacja:** Wspólna macierz z kontraktu, verify, diff-check, porównanie mediany/p95 czasu klatki i rozmiaru assetów; niezależne review. Brak sprzętu jawnie odnotować.
- **Zależności i ryzyka:** M137–M145; dostępność urządzeń. Wcześniejsze uwagi użytkownika do makiet muszą być rozstrzygnięte.
- **Poza zakresem:** Publikacja, pełne E2E meczu i kwalifikacja ekonomii M133.

### M147 — Organiczne macki Przebudzenia

- **Status:** `done` — dodatkowa korekta wizualna na polecenie użytkownika, 2026-09-05.
- **Zakres:** Zastąpienie fioletowych łamanych Władcy Głębin grafiką macek i kontrola wszystkich sześciu wariantów.
- **Kryteria:** Spójność z Lewiatanem, przezroczystość, dwie macki tylko podczas właściwego Przebudzenia, poprawna głębokość za Wrotami; mechanika bez zmian.
- **Walidacja:** verify 722/722, WebGL/Canvas, widoczność/depth/lifecycle i ograniczenie ruchu PASS. [Zasób, prompty i kontrola wariantów](docs/spec/m147-awakens-tentacles.md). Bez review/commita/pusha.

### M148 — Mniejszy HUD na desktopie

- **Status:** `done` — korekta na polecenie użytkownika dla dużej/pełnoekranowej karty przeglądarki.
- **Zakres:** HP, czas/Souls, Corruption i powiązane informacje przy Wrotach w skali 78%, gdy wyświetlany canvas ma co najmniej 1100 CSS px szerokości. Mniejsze widoki zachowują skalę 100%.
- **Kryteria:** Panele zakotwiczone przy dotychczasowych krawędziach, liczby/progi zachowane; reakcja na resize bez zmniejszania kart wyboru i pauzy.
- **Walidacja:** verify 722/722, WebGL/Canvas: 1920×1080, 1280×720, 844×390, 390×844 i powrót do desktopu; aktualizacja wartości, pauza i wybór level-up PASS. Powierzchnia paneli mniejsza o 39,16%; bez nowych assetów/zależności.

## Ostatnio ukończone przyrosty

- M122–M134 (`done`) — profil meta, Żar, warianty Awakens, Kuźnia, Pakty, mistrzostwo i Korony Zdobywcy; v0.9.0, merge PR #14 (`925cbb5`). [Szczegóły i walidacja](docs/archive/roadmap/v0.9.0-milestones-122-134.md).
- M119–M121 (`done`) — zasłanianie i animacje świata oraz poprawka muzyki; v0.8.4–v0.8.5.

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
