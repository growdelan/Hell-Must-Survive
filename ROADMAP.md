# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

M118 jest `done`: zakładki informacyjne na ekranie startowym, walidacja i review w bieżącym zadaniu bez subagenta zakończone 2026-09-02. Brak kolejnych zaplanowanych milestone’ów. Użytkownik zaakceptował smoke, zamknięcie oraz pełną publikację `v0.8.3` 2026-09-02.

Wydanie `v0.8.3` obejmuje M118 ponad `v0.8.2`: pionowe menu, cztery slajdy „Jak grać”, panel „O grze” i poprawki obsługi wejścia oraz layoutów. [GitHub Release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.3).

### M118 — Zakładki „Jak grać” i „O grze” na ekranie startowym

- Status: `done` — implementacja, walidacja i końcowe review bez problemów blokujących; smoke i zamknięcie zaakceptowane przez użytkownika.
- Cel: przed rozpoczęciem runu wyjaśnić cele przeciwników, trzy sposoby rozwoju i fabularny motyw ludzkiej inwazji na piekło.
- Branch: `codex/jak-grac-o-grze`.
- Zakres: dwie nowe pozycje menu otwierające panele w obecnym stylu planszy, umieszczone pionowo pod `START`, a nad `TWÓRCY`; „Jak grać” jako ręcznie przesuwana karuzela dokładnie czterech slajdów z licznikiem `1/4`–`4/4`; „O grze” jako krótki opis gry i jej założenia fabularnego. Treści i zasady interakcji: [kontrakt M118](docs/spec/m118-start-screen-info.md).
- Slajdy: 1. Cel runu i jednostki atakujące Wrota/Lewiatana, z wyjątkami zmiany celu; 2. Dusze, poziomy i wybór umiejętności; 3. Corruption i progi rozwoju; 4. Gate Draft, rangi fortyfikacji i Ascended.
- Akceptacja: menu we wszystkich obsługiwanych układach ma jedną pionową kolumnę przycisków, od góry `START`, `JAK GRAĆ`, `O GRZE`, `TWÓRCY`; każde otwarcie poradnika zaczyna się na `1/4`, działa przejście w obie strony, a brzegi nie zapętlają karuzeli. Nie ma piątego slajdu ani automatycznego przesuwania.
- Akceptacja treści: wszystkie osiem zwykłych ról ma wskazany rzeczywisty priorytet celu; Pokutnicy i Łucznicy mają opisane przełączanie celu, a obszarowe zagrożenie machiny nie jest przedstawione jako bezpieczne dla Lewiatana. Dusze oznaczają zdobywanie poziomów, Corruption osobną specjalizację, a rozwój Wrót osobny wybór bez kosztu dusz. „O grze” nazywa gatunek, rolę Lewiatana i ludzką inwazję.
- Akceptacja obsługi: mysz/dotyk, przyciski poprzedni/następny, przesunięcie palcem oraz klawiatura i gamepad pozwalają obsłużyć poradnik; `POWRÓT`, Esc i B zamykają panel oraz przywracają wybór otwierającej go pozycji. Panele blokują uruchomienie runu i działają także w mobile portrait.
- Akceptacja układu: desktop `1280×720`, mobile landscape `844×390` i portrait `360×640` zachowują czytelny tekst, licznik oraz dostępne przyciski bez poziomego scrollowania strony, obcinania treści i kolizji z panelem audio; można przewinąć dłuższą treść pionowo. `START`, `TWÓRCY`, blokada startu w portrait i ciągłość audio zachowują dotychczasowe zachowanie.
- Poza zakresem: interaktywny tutorial podczas runu, zmiany mechanik lub balansu, nowe assety/audio, przebudowa reszty menu, zapis postępu poradnika, nowe zależności; commit i publikacja zostały osobno autoryzowane po odbiorze.
- Walidacja implementacji: `./scripts/verify.sh`; proporcjonalne rozszerzenie `StartScreenPolicy.test.ts` chroniące blokadę startu w nowych panelach, granice/reset slajdów i powrót do właściwej pozycji; smoke nowych paneli w trzech layoutach oraz obsługi wejścia, powrotu i startu. Treści sprawdzić względem obecnego targetowania i progresji; nie dodawać testów kopiujących tekst slajdów ani stałe.
- Ryzyka i zależności: limit czterech slajdów wymaga zwięzłego tekstu, zwłaszcza przy liście jednostek; obsługa poziomego gestu nie może blokować pionowego przewijania. Podstawą jest ukończona plansza PRD 009; źródłem zachowania jest aktualny kod, gdy historyczny GDD opisuje je inaczej. Brak rozpoznanych blokerów.
- Odbiór 2026-09-02: `./scripts/verify.sh` — 84 pliki / 633 testy, oba typechecki i build PASS. Smoke Chromium desktop/mobile, swipe, scroll, fokus, audio, safe area, start i emulowany gamepad PASS; dodatkowo sprawdzono `640×360`. Review bez subagenta wykrył pomijanie pozycji przy ukośnym ruchu drążka i zbyt małą przestrzeń treści przy otwartym audio w wąskim landscape; oba problemy poprawiono, zweryfikowano i ponowne review nie wykazało problemów blokujących. Dowody i ograniczenia w kontrakcie M118. Użytkownik potwierdził smoke i autoryzował publikację `v0.8.3`.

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
