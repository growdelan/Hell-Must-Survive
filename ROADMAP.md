# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Poprawka startu muzyki (2026-09-03): `done` — odtwarzanie dopiero po zaakceptowanym `START`; menu, panele, ustawienia audio i zablokowany start w portrait pozostają ciche. Zachowane wyciszenie i globalny kontroler utworu po rozpoczęciu gry. Regresja `MusicController`, smoke Chromium i `./scripts/verify.sh` PASS (636 testów). Użytkownik zaakceptował poprawkę i publikację w `v0.8.4`.

M120 jest `done`: implementacja, walidacja i osobno wywołane review zakończone bez problemów; użytkownik zaakceptował wygląd oraz zamknięcie 2026-09-03. Brak kolejnych zaplanowanych milestone’ów. M119 jest `done`; implementacja i dokumentacja odbioru są zapisane na `codex/drobne-poprawki` (`3137eab`, `d6ef30e`). M119, M120 i poprawka muzyki stanowią zakres `v0.8.4`; autoryzowano PR, merge do `main`, usunięcie brancha oraz tag/release.

Wydanie `v0.8.4` obejmuje przejście za Wrotami M119, animację Infernal Spines M120 oraz start muzyki dopiero po START, ponad `v0.8.3` z M118. Docelowy [GitHub Release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.4).

### M120 — Efektowna animacja Infernal Spines

- Status: `done` — 2026-09-03: implementacja i walidacja PASS, osobno wywołane review w bieżącym zadaniu bez subagenta nie wykazało problemów; użytkownik zaakceptował wygląd i zamknięcie.
- Cel: atak kolców jest zauważalny już na R1 i dorównuje czytelnością animacjom Gluttony/Abyss.
- Zakres: diagnoza obecnej prezentacji w normalnym runie; klatkowe wysunięcie organicznego, rozżarzonego kolca z Lewiatana do celu, impakt i schowanie/rozpad; warianty dla 1–3 faktycznie trafionych celów, podłączenie produkcyjnych assetów, puli, pauzy oraz pełnego efektu w showcase. [Kontrakt M120](docs/spec/m120-infernal-spines-animation.md).
- Akceptacja: nagranie R1/R2/R3 w normalnej prędkości pokazuje źródło, kierunek i trafienie; efekt widoczny w desktop i mobile landscape także na Corruption i przy pomiocie. Poprawne działanie w ruchu, po zabiciu celu, zza Wrót, po pauzie i restarcie; brak ucinania trzech kolców przez pulę. Użytkownik odebrał wygląd 2026-09-03.
- Poza zakresem: balans i moment rozliczenia obrażeń, zasięgi, wybór/liczba celów, kolizje, inne skille, audio, screen shake, nowe zależności i wydanie. Commit i push na branch autoryzowano osobno 2026-09-03.
- Walidacja: `./scripts/verify.sh`, celowany smoke WebGL/Canvas desktop `1280×720` i mobile `844×390`, nagrania przed/po, `git diff --check` i niezależne review przed publikacją. Test regresyjny tylko dla konkretnego błędu albo wartościowej nowej logiki; szczegóły w kontrakcie.
- Ryzyka i zależności: współdzielona pula i atlas Hellspawn, pozycje celu po trafieniu, kontrast na Corruption oraz warstwy M119. Wykorzystać istniejący model PRD 007; nie wiązać mechaniki z klatkami animacji.
- Wynik implementacji: osobny przezroczysty arkusz 8 klatek kolca + 4 trafienia, około 400 ms, osobna pula 12 par sprite'ów i wspólna ścieżka run/showcase. `./scripts/verify.sh` PASS: 85 plików / 636 testów, oba typechecki i build. Smoke desktop/mobile, WebGL/Canvas, R1–R3, śmierć celu, Gabriel, pauza, restart/replay i izolacja puli PASS; nagrania i ograniczenia w kontrakcie M120. Użytkownik polecił commit i push na `codex/drobne-poprawki`; publikację `v0.8.4` autoryzowano osobno po odbiorze poprawki muzyki.

### M119 — Przejście Lewiatana za Wrotami

- Status: `done` — implementacja, walidacja i lokalne review zakończone bez problemów blokujących; użytkownik zaakceptował wysokość przejścia 2026-09-03.
- Cel: Lewiatan przechodzi w obu kierunkach za górną częścią ilustracji Wrót, a blokuje go tylko dolna podstawa odpowiadająca żółtemu prostokątowi ze screena.
- Branch: `codex/drobne-poprawki`.
- Zakres: osobny obrys i collider Wrót wyłącznie dla gracza; użycie tego samego obrysu przez wspomaganie ruchu M114; lokalne zasłanianie sprite'a i warstw ciała Lewiatana przez Wrota. Szczegóły i zaakceptowane wymiary: [kontrakt M119](docs/spec/m119-leviathan-behind-gate.md).
- Akceptacja geometrii: szerokość i dolna krawędź przeszkody gracza pozostają zgodne z dotychczasowymi Wrotami; górna krawędź schodzi do poziomu zaznaczenia. Zaakceptowana podstawa: `246×80`, offset Y `+86`, przy ilustracji `300×300`. Promień korpusu Lewiatana pozostaje `42`.
- Akceptacja ruchu: przy wolnej drodze ponad nową podstawą gracz przechodzi z lewej na prawą i z prawej na lewą bez odbicia ani przekierowania przez stary pełny obrys. Dolna podstawa pozostaje nieprzechodnia od każdej strony; ślizg, zmiana kierunku i puszczenie sterowania nie zakleszczają postaci i nie zwiększają prędkości.
- Akceptacja izolacji: przeciwnicy zachowują `246×228`, offset Y `+12`, dotychczasowe kolizje, obejście, osiem punktów ataku i zasięgi. Fortyfikacje, w tym geometria Hellfire Moat, nadal korzystają z pełnego obrysu. Niedozwolona jest globalna podmiana `getGateBounds` na niski prostokąt.
- Akceptacja obrazu: za Wrotami nakładające się fragmenty ciała i jego mutacji są zasłonięte; przed podstawą postać jest na pierwszym planie. Nie ma migotania, widocznego dodatkowego rastra ani przestawiania warstw mobków i efektów świata. Uszkodzenie lub leczenie Wrót nie zmienia zasad przejścia ani kolizji.
- Poza zakresem: zmiany AI, balansu, zasięgów walki, hitboxów jednostek, odporności podczas ukrycia, assetów, menu i audio; ogólne sortowanie świata po Y, nowe zależności oraz publikacja wydania. Commit i push na branch zostały osobno autoryzowane 2026-09-03.
- Walidacja: `./scripts/verify.sh`; rozszerzenie istniejących testów ruchu o przejście przez stary obrys i zatrzymanie na nowej podstawie, z zachowaniem regresji obejścia mobków. Smoke rzeczywistej fizyki i zasłaniania w desktop `1280×720` oraz mobile landscape `844×390`, klawiatura/joystick/gamepad; wariant z mutacjami i fortyfikacjami, uszkodzenie/leczenie oraz restart/replay. Odbiór wysokości na zrzucie z pomocniczym obrysem i w ruchu przez użytkownika; review zmienionego zakresu.
- Ryzyka i zależności: M113–M114 są podstawą; izolację colliderów i wspomagania ruchu oraz zasłanianie warstw ciała sprawdzono testami i smoke. Nowe miejsce pobytu gracza może zmienić dostępność celu dla mobków mimo niezmienionego AI; przekrojowa ocena balansu pozostaje poza zakresem. Wysokość dopasowaną proporcjami do screena zaakceptował użytkownik.
- Walidacja i odbiór 2026-09-03: `./scripts/verify.sh` PASS — 84 pliki / 634 testy, oba typechecki i build; znane ostrzeżenie chunka. Smoke Chromium desktop/mobile, dotyk, drążek/D-pad, narożniki, mutacje, fortyfikacje, HP Wrót, restart/replay i Canvas PASS. Dodatkowo rzeczywisty atak mobka na Wrota i Lewiatana za nimi oraz niezmieniony collider Gabriela PASS. Review implementacji w bieżącym zadaniu bez subagenta: brak problemów blokujących. Użytkownik potwierdził odbiór wysokości i polecił commit/push zamknięcia. Implementacja jest zapisana w `3137eab`; dowody, nagranie i ograniczenia w kontrakcie M119.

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
