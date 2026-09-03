# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

Brak aktywnych milestone'ów. M121 został zaakceptowany i zamknięty 2026-09-03; pełna publikacja wydania poprawkowego `v0.8.5` została autoryzowana osobnym poleceniem użytkownika.

## Ostatnio ukończone przyrosty

### M121 — Animacje Wrót, Corruption i ataków Gabriela

- Status: `done` — 2026-09-03: implementacja, walidacja i kolejne rundy review zakończone bez problemów; użytkownik potwierdził smoke, zaakceptował wygląd A–E i polecił pełną publikację `v0.8.5`.
- Cel: pięć wskazanych rodzin otrzymuje widoczny ruch kształtu i materiału, na poziomie zaakceptowanych M117/M120 i Gluttony/Abyss, przy niezmienionej mechanice.
- Zakres: A — Maw Beneath the Gate; B — ogień i kolce Infernal Brood z Corruption; C — Flames of Retaliation i impakt Infernal Artillery; D — szczelina/przyciągnięcie Abyssal Dominion; E — `charge`, `wide-strike`, `aura` i `beam` Gabriela. Nowe klatki, produkcyjne assety, ograniczone pule oraz integracja normalnego runu i istniejących showcase. [Kontrakt i mapa plików M121](docs/spec/m121-animation-polish.md).
- Akceptacja obrazu: paszcza otwiera się, gryzie i zapada; kolce wyrastają z ziemi i rozpadają się; ogień/wybuchy zmieniają kształt; szczelina ma ruch wnętrza; cztery ataki bossa mają odrębny przebieg, a promień łączy źródło z osią ataku. Samo skalowanie/alpha statycznej ilustracji nie wystarcza. Użytkownik odebrał A–E po smoke w tempie 1×, obejmującym wielokrotne aktywacje każdego efektu i co najmniej 10 sekund ciągłego ognia.
- Akceptacja funkcjonalna: rangi I–III/Ascended zmienianych fortyfikacji, legalne progi 5/20/40/70% Corruption i obie fazy Gabriela; niezmienione wartości, czas trafień, targetowanie, RNG, geometria, kontrola i liczba proców. VFX działa przy ruchu/śmierci celu, pauzie, restart/replay, w tłumie i na Corruption; pule nie nadpisują własnej aktywnej sekwencji. Wszystkie punkty A–E zostały zaakceptowane.
- Kolejność realizacji: zapis stanu przed zmianą → A (paszcza) → B (ogień/kolce) → D (rift) → C (eksplozje) → E (boss) → wspólny odbiór. Każdy punkt zawiera pełną integrację i celowany smoke; to punkty odbioru jednego milestone'u, nie osobne zadania infrastrukturalne.
- Poza zakresem: balans, audio, UI, shake/błyski, nowe ataki, redesign postaci, pozostałe efekty Gabriela, zwykli przeciwnicy, Crimson Dominion, pozostałe efekty pomiotu i fortyfikacje oraz ponowna przebudowa M117/M120. Bez nowych zależności i ogólnego refaktoru VFX. Numer wydania, commit, push i publikacja zostały autoryzowane osobnym poleceniem po odbiorze.
- Walidacja: `./scripts/verify.sh`, `git diff --check`, nagrania przed/po, showcase i smoke zwykłej sceny WebGL desktop `1280×720` / emulowane mobile `844×390`, reprezentatywny Canvas, cykl pauzy/puli i co najmniej trzy restarty. Porównawczy pomiar minimum 30 sekund rzeczywistej końcówki, cel 60/30 FPS, raport rozmiaru/pamięci tekstur. Niezależne review implementacji i odbiór użytkownika przed zamknięciem; nowe testy tylko dla konkretnej realnej regresji lub wartościowej nowej logiki.
- Ryzyka i zależności: wspólne atlasy/pule, podwójne ścieżki VFX Wrót, pozycje sprzed przemieszczenia/śmierci, tłumienie Corruption i warstwy M119, koszt przezroczystych tekstur. Istniejąca pula Corruption wpływa na wykonanie trafień — dłuższa animacja nie może zmienić czasu zajęcia tej puli ani odrzucania proców. Techniczne podstawy PRD 007, M117, M119 i M120 są ukończone; brak rozpoznanego blokera; odbiór został zakończony.

- Wynik implementacji: sześć osobnych arkuszy, wspólne ścieżki run/showcase, pełny zacisk paszczy, pętle ognia, erupcja kolców, rift z kierunkowym przyciągnięciem, dwa wybuchy i cztery ataki Gabriela. `verify.sh` PASS (638 testów); pomiar 30 s walki ~60 FPS desktop/mobile. Review zakończono bez problemów krytycznych i ważnych; poprawiono zasięg ostrzeżenia szarży, synchronizację dźwięku showcase, marginesy atlasów kolców i eksplozji oraz trwałą regresję granic atlasów. Martwy helper riftu usunięto, a wygląd jego przebiegu pozostaje sprawdzany przez smoke `RunScene`. Szczegóły walidacji i lokalne materiały w kontrakcie. Zakres stanowi wydanie poprawkowe `v0.8.5`.

Poprawka startu muzyki (2026-09-03): `done` — odtwarzanie dopiero po zaakceptowanym `START`; menu, panele, ustawienia audio i zablokowany start w portrait pozostają ciche. Zachowane wyciszenie i globalny kontroler utworu po rozpoczęciu gry. Regresja `MusicController`, smoke Chromium i `./scripts/verify.sh` PASS (636 testów). Użytkownik zaakceptował poprawkę i publikację w `v0.8.4`.

M120 jest `done`: implementacja, walidacja i osobno wywołane review zakończone bez problemów; użytkownik zaakceptował wygląd oraz zamknięcie 2026-09-03. M119 jest `done`; implementacja i dokumentacja odbioru są zapisane w `3137eab` i `d6ef30e`. M119, M120 i poprawka muzyki zostały opublikowane w `v0.8.4` po merge PR #12 do `main` (`cf61e13`); zdalny branch `codex/drobne-poprawki` został usunięty. M119/M120 pozostają niżej jako bezpośrednie zależności i wzorce odbioru M121.

Wydanie `v0.8.4` obejmuje przejście za Wrotami M119, animację Infernal Spines M120 oraz start muzyki dopiero po START, ponad `v0.8.3` z M118. Opublikowany [GitHub Release](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.8.4).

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
