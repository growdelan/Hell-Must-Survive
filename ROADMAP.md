# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

M119 jest `in_progress`: implementacja przejścia Lewiatana za Wrotami, walidacja i review zakończone; do zamknięcia pozostaje odbiór wysokości przez użytkownika. Pełny hitbox Wrót dla przeciwników pozostaje bez zmian. Podstawą jest bezpośrednie zgłoszenie użytkownika i zaznaczenie na screenie z 2026-09-03, bez nowego PRD. Użytkownik osobno autoryzował commit i push na `codex/drobne-poprawki`; bez PR-a, merge i wydania.

Wydanie `v0.8.3` obejmuje M118 ponad `v0.8.2`: pionowe menu, cztery slajdy „Jak grać”, panel „O grze” i poprawki obsługi wejścia oraz layoutów. [GitHub Release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.3).

### M119 — Przejście Lewiatana za Wrotami

- Status: `in_progress` — implementacja, walidacja i lokalne review zakończone bez problemów blokujących; wysokość wymaga odbioru użytkownika.
- Cel: Lewiatan przechodzi w obu kierunkach za górną częścią ilustracji Wrót, a blokuje go tylko dolna podstawa odpowiadająca żółtemu prostokątowi ze screena.
- Branch: `codex/drobne-poprawki`.
- Zakres: osobny obrys i collider Wrót wyłącznie dla gracza; użycie tego samego obrysu przez wspomaganie ruchu M114; lokalne zasłanianie sprite'a i warstw ciała Lewiatana przez Wrota. Szczegóły i robocze wymiary: [kontrakt M119](docs/spec/m119-leviathan-behind-gate.md).
- Akceptacja geometrii: szerokość i dolna krawędź przeszkody gracza pozostają zgodne z dotychczasowymi Wrotami; górna krawędź schodzi do poziomu zaznaczenia. Punkt wyjścia do kalibracji wizualnej: `246×80`, offset Y `+86`, przy ilustracji `300×300`. Nie zmieniać promienia korpusu Lewiatana `42`.
- Akceptacja ruchu: przy wolnej drodze ponad nową podstawą gracz przechodzi z lewej na prawą i z prawej na lewą bez odbicia ani przekierowania przez stary pełny obrys. Dolna podstawa pozostaje nieprzechodnia od każdej strony; ślizg, zmiana kierunku i puszczenie sterowania nie zakleszczają postaci i nie zwiększają prędkości.
- Akceptacja izolacji: przeciwnicy zachowują `246×228`, offset Y `+12`, dotychczasowe kolizje, obejście, osiem punktów ataku i zasięgi. Fortyfikacje, w tym geometria Hellfire Moat, nadal korzystają z pełnego obrysu. Niedozwolona jest globalna podmiana `getGateBounds` na niski prostokąt.
- Akceptacja obrazu: za Wrotami nakładające się fragmenty ciała i jego mutacji są zasłonięte; przed podstawą postać jest na pierwszym planie. Nie ma migotania, widocznego dodatkowego rastra ani przestawiania warstw mobków i efektów świata. Uszkodzenie lub leczenie Wrót nie zmienia zasad przejścia ani kolizji.
- Poza zakresem: zmiany AI, balansu, zasięgów walki, hitboxów jednostek, odporności podczas ukrycia, assetów, menu i audio; ogólne sortowanie świata po Y, nowe zależności oraz publikacja wydania. Commit i push na branch zostały osobno autoryzowane 2026-09-03.
- Walidacja: `./scripts/verify.sh`; rozszerzenie istniejących testów ruchu o przejście przez stary obrys i zatrzymanie na nowej podstawie, z zachowaniem regresji obejścia mobków. Smoke rzeczywistej fizyki i zasłaniania w desktop `1280×720` oraz mobile landscape `844×390`, klawiatura/joystick/gamepad; wariant z mutacjami i fortyfikacjami, uszkodzenie/leczenie oraz restart/replay. Odbiór wysokości na zrzucie z pomocniczym obrysem i w ruchu przez użytkownika; review zmienionego zakresu.
- Ryzyka i zależności: M113–M114 są podstawą; osobny collider nie wystarczy bez zmiany obrysu wspomagania ruchu. Różne warstwy ciała mogą przebijać przez grafikę Wrót. Nowe miejsce pobytu gracza może zmienić dostępność celu dla mobków mimo niezmienionego AI; obserwować podczas smoke, bez dopisywania rebalansu. Zrzut jest referencją proporcji, a nie dokładną miarą jednostek świata — wysokość wymaga odbioru wizualnego podczas implementacji.
- Walidacja 2026-09-03: `./scripts/verify.sh` PASS — 84 pliki / 634 testy, oba typechecki i build; znane ostrzeżenie chunka. Smoke Chromium desktop/mobile, dotyk, drążek/D-pad, narożniki, mutacje, fortyfikacje, HP Wrót, restart/replay i Canvas PASS. Dodatkowo rzeczywisty atak mobka na Wrota i Lewiatana za nimi oraz niezmieniony collider Gabriela PASS. Review względem `HEAD` w bieżącym zadaniu bez subagenta: brak problemów blokujących. Dowody, nagranie i ograniczenia w kontrakcie M119; nie jest to jeszcze akceptacja wysokości przez użytkownika.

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
