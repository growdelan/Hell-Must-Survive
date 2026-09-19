# Specyfikacja techniczna

Obowiązujące wymagania mogą wyprzedzać implementację; nowe planowane zmiany powiązuj z PRD i milestone’em. Stan wdrożenia potwierdzają ROADMAP, STATUS i kod.

## Cel

PRD 018 / M221–M227: [pełna anatomia Wrót](docs/spec/hell-roots-complete-anatomy.md) uzupełnia pozostałe pięć organów, produkcyjne grafiki i różne interakcje. Plan nie oznacza wdrożenia; status w ROADMAP/STATUS. Bazowe fortyfikacje pozostają niezależne.

M220: [O17-D08 — niezależne organy](docs/spec/hell-roots-organs.md#o17-d08--niezależne-cykle-po-playteście) zastępuje wspólne cykle i pierwszeństwo Wrót z PRD 017. Płuco/Gardziel mają własne cooldowny 150% bazowych, Płuco nadal wymaga przejścia; Pulse bez zmian. Wyraźny strzał i czytelne karty są częścią poprawki.

PRD 017: [organy Żywego Piekła](docs/spec/hell-roots-organs.md), zaimplementowane M213–M219: przejście przez Płuco kieruje salwę artylerii, Gardziel gryzie zwabionych wrogów z pierwszeństwem Wrót. Wyraziste produkcyjne rastry i integracja z Pulse, pojedyncze cykle ataków. O17-D01–D07 określają zachowanie i granice walidacji; wyniki i ograniczenia w STATUS. Bez ręcznych bramek zatwierdzenia.

PRD 016: [czytelne cooldowny Wrót](docs/spec/gate-cooldowns.md), ukończone M210–M212 w `73f0590`. Snapshot rzeczywistych cykli i radialne ikony przy kompasie. Ostatnia walidacja i ograniczenia: STATUS.

- *Hell Must Survive* jest przeglądarkową grą Phaser 3/Vite dla graczy lubiących krótkie, wymagające runy, eksperymentowanie z buildami i groteskową tematykę.
- Docelowa pętla to około 15-minutowy run: `run → Żar → odblokowanie → konfiguracja → kolejny run`.
- Poza zakresem pozostają: drugi demon i arena, faktyczna zawartość Drugiego Kręgu, konta/cloud sync, czwarta główna ścieżka Corruption, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam i publiczna telemetria.

## Przyrost PRD 015 — Żywe Piekło

[PRD 015](prd/015-zywe-pieklo.md) → ukończone [M186–M206](docs/archive/roadmap/prd-015-milestones-186-206.md) oraz [NEXT-A / M207–M209](docs/archive/roadmap/prd-015-next-a-m207-209.md). Produkcyjne V1 jest domyślnie włączone, z rollbackiem `VITE_HELL_ROOTS_ENABLED=0`. [Dowody i ograniczenia V1](docs/validation/hell-roots/README.md). F0 chroni obecną grę i poprawia źródło progów UI; E0 porównuje kontrolę, projekcję oraz sieć w izolowanym segmencie. Jeden organ przedpola i jeden współdzielony Infernal Pulse pozwalają ruchem wybierać miejsce obrony. Połączenie w N1 wynika z rzeczywistego CorruptionGrid, bez dodatkowej waluty i bez redesignu Lewiatana.

- [Kontrakt mechaniki i integracji](docs/spec/hell-roots.md): rzeczywiste GateBounds, połączenie topologiczne/operacyjne, tłumienie, histereza, atomowy cast, kolizje projekcji, normalna progresja i granice adapterów. Przestrzeń `hellRoots` nie zastępuje istniejącego etapu `living-hell`. Wdrożone rozszerzenie ograniczenia jednego organu: [PRD 017 / O17-D01](docs/spec/hell-roots-organs.md#pierwszeństwo-i-granice); NEXT-B i pozostałe LATER odroczone.
- [Kontrakt eksperymentu i odbioru](docs/spec/hell-roots-experiment.md): C0/P1/N1, fixture 180 s i dwa seedy, izolacja zapisów E0, lokalny eksport, metryki, T01–T44, techniczną kwalifikację fixture’a i lokalne pomiary. Badanie uczestników, pełne playtesty i fizyczna macierz są poza przebiegiem zgodnie z HR-D08.
- Wybrano sieć skażenia N1 → V1. M186–M206 zakończyły ten przyrost. [NEXT-A](docs/spec/hell-roots-next-a.md) został wdrożony jako M207–M209: trzy stany użycia, kontekstowa wskazówka bez sterowania mechaniką oraz portret faktycznego końcowego buildu. Milestone’y wykonano bez bramek odbioru użytkownika. NEXT-B/LATER nadal wymagają osobnej specyfikacji i nie należą do ukończonego zakresu.
- Decyzja użytkownika 2026-09-13: **walka tylko landscape**, także dla E0/V1. Zastępuje propozycję walki portrait w PRD 015; dotychczasowa blokada obrotu i dostępne modale portrait pozostają. Po pełnym playteście usunięto z produkcyjnego V1 stały pierścień oraz tekstowy stan organu. Szczegóły pierwszeństwa: [HR-D01–HR-D09](docs/spec/hell-roots.md#doprecyzowania-i-pierwszeństwo-kontraktów).
- Zwykły build uruchamia produkcyjne V1 i nadal ignoruje parametry E0. Prywatny harness E0 jest jawnym wyjątkiem dla testowych presetów/tymczasowej oprawy, nie dla produkcyjnych nagród; bez migracji profilu i telemetrii publicznych graczy. Awaryjne wyłączenie zapewnia `VITE_HELL_ROOTS_ENABLED=0`.

## Anatomia Lewiatana — v0.21.0

Na zlecenie użytkownika wdrożono [przebudowę ciała](docs/spec/leviathan-body-redesign.md): 15 kart w trzech rangach, trzy hybrydy oraz trwałe rdzenie Awakens/Ascendant, z regułami mieszania buildów i animacją przemiany na ciele. M182–M185 są `done`; samoocena i odbiór użytkownika zakończone. Kod używa nowych atlasów i mocowań; zastąpiono promieniste mutacje oraz tylne formy progowe. Mechanika i kontrakt recovery są zachowane.

## Zakończony przyrost PRD 014 — Księga Prób

[PRD 014](prd/014-ksiega-prob.md) → [M173–M180](ROADMAP.md#zakończony-plan--księga-prób). Przyrost wdrożono i wydano w v0.16.0; szczegółowe kryteria i walidacja są w ROADMAP oraz [archiwum](docs/archive/roadmap/prd-014-milestones-173-180.md). Osiem opcjonalnych prób wykorzystuje istniejące synergie, HP Wrót, wydarzenia, pierwsze Awakens i doktryny. Gracz wybiera jeden cel przed runem; zaliczenie wymaga formalnej wygranej z tym celem. Tytuły i odznaki są jednorazowe, bez premii siły/Żaru i bez zaliczania dawnych wyników.

[Kontrakt Księgi](docs/spec/trial-book.md) określa dostęp w Kuźni, snapshot/replay, źródła dowodów, postęp T04 między runami i atomowy zapis razem z istniejącym settlementem. Próby obserwują grę bez zmian RNG, draftów i fal. Nie zastępują koron ani dotychczasowych odznak. Błędny lub niedostępny cel jest zdejmowany z komunikatem, bez blokowania normalnego runu; błąd zapisu nie ogłasza trwałej nagrody.

## Doktryny krucjaty — przyrost PRD 013

[PRD 013](prd/013-doktryny-krucjaty.md) został wdrożony jako [M167–M172](ROADMAP.md#zakończony-plan--doktryny-krucjaty) i wydany w v0.15.0 (PR #22); ograniczenia odbioru wskazuje STATUS. Użytkownik wybrał Żelazne Oblężenie i Świętą Procesję obok dotychczasowej krucjaty. Każda zmienia kompozycję/przestrzenny rozkład natarć i dodaje jeden typ zapowiadanego manewru przy istniejących rolach, fazach, Gate Draftach, Gabrielu i jawnych limitach doktryny.

[Kontrakt doktryn](docs/spec/crusade-doctrines.md) określa konfigurację/replay, czysty dyrektor i adapter sceny, izolację RNG oraz integrację populacji i prezentacji. D01–D05 rozstrzygnięto: ręczny wybór obu doktryn po pierwszej wygranej, parametry wyzwań `doctrines-v3` po playteście: wcześniejsze rdzenie, regularne natarcia do finału i odkładanie konfliktów, wspólna progresja i osobne rekordy; odbiór techniczny wystarcza do zamknięcia milestone’ów, z bilansem zabawy i trudności odłożonym do playtestów użytkownika. Manewr zastępuje jedną zwykłą grupę doktryny; v3 zwiększa napływ od +40% do +140% ponad baseline z każdą fazą, dopuszcza wcześniejszy i liczniejszy rdzeń oraz pulę 144/90 według D03. Alternatywy są celowo trudniejsze dla gracza po pierwszej wygranej. Pętla poniżej zachowuje dotychczasowy baseline; warianty doktryn opisuje powyższy kontrakt.

## Skróty kolekcji

Przytrzymanie Tab pokazuje Build, lewego Shiftu — Synergie; puszczenie zamyka podgląd. Panel otwarty kliknięciem zachowuje nawigację Tab/Shift+Tab. Przyciski pozostają przełącznikami. Szczegóły: [kolekcja](docs/spec/run-collection.md).

## Ukończony przyrost PRD 012

- Zakres wydania v0.13.0: M159–M161 — Paszcza Otchłani, Żywa Artyleria i Głód Ruiny. [Kontrakt drugiej trójki](docs/spec/prd-012-next-synergies.md) opisuje aktualne zachowanie, integracje i oprawę. Walidacja i samoocena zakończone; v0.13.0 opublikowane.

- Wydanie `v0.12.0` obejmuje trzy automatyczne synergie: Rozżarzone Łańcuchy (`Chains + Moat`), Ucztę Bastionu (`Devouring Maw + Soul Furnace`) i Zarodniki Zagłady (`Brood Within + Infernal Brood`). M151–M158 są zakończone; [szczegóły i walidacja](docs/archive/roadmap/v0.12.0-milestones-151-158.md).
- Receptury, diagnostyka, kwalifikacja i oprawa nie dodają nowych kart ani zależności runtime. Wartości synergii zachowano po kwalifikacji M157.
- Panele Build/Synergie zastępują prawą listę i dawny katalog w pauzie. Odkrycia składników sumują się między runami, ale aktywacja nadal wymaga bieżącego combo. Szczegóły: [kontrakt synergii](docs/spec/prd-012-synergies.md) i [kontrakt kolekcji](docs/spec/run-collection.md).

## Wydarzenia terenowe — bieżący przyrost

Wdrożony kontrakt v0.14.0 obejmuje Spętanego Grzesznika, Krucjatę Relikwiarza i Ołtarz Nienasycenia. Użytkownik potwierdził odbiór wersji v2/v3 2026-09-09 i zamknął M163–M166 z obecnymi parametrami. Pełne runy, kwalifikacja wszystkich buildów, pomiary p50/p95 i sprzętowy smoke pozostają ograniczeniami walidacji, bez blokowania zamknięcia. Szczegółowe wymagania, architekturę, parametry oraz oprawę opisuje [kontrakt wydarzeń](docs/spec/terrain-events.md); plan i indeks milestone’ów są w [ROADMAP](ROADMAP.md#ukończony-przyrost-v0140), a dowody w [raporcie](docs/validation/terrain-events/README.md).

- Jedno wydarzenie działa naraz; okazje są opcjonalne, używają ruchu i istniejących automatycznych ataków oraz nie karzą za odejście lub timeout.
- Nagrody dotyczą bieżącego runu, a pauza zamraża aktywny czas. Logika pozostaje w `RunSession`/`src/events/`, z osobnym seedem `terrain-events`, typowanymi poleceniami sceny i jednokrotnym rozstrzyganiem.
- Obiekty mają własne cele, HP i fizyczne obrysy; nie karmią zwykłych proców, nagród ani AI. Wydarzenia nie dodają kart, waluty, meta-progresji, backendu, nowej areny ani ręcznego ataku.

## Zakres funkcjonalny

### Pętla runu

1. Gracz świadomie uruchamia run z nowym seedem i przejmuje kontrolę nad Lewiatanem.
2. Porusza się po arenie, podczas gdy ataki działają automatycznie.
3. Broni HP Lewiatana i Wrót przed przeciwnikami o różnych priorytetach celu.
4. Pokonani przeciwnicy pozostawiają Souls i Corruption; przy progach Corruption gracz wybiera lub otrzymuje kolejne moce.
5. Level-up zatrzymuje czas i oferuje maksymalnie trzy legalne, funkcjonalne karty.
6. Rangi rozwijają Gluttony, Abyss, Hellspawn lub hybrydy i zmieniają wygląd Lewiatana.
7. Pięć faz krucjaty eskaluje do pojawienia się Gabriela około czternastej minuty.
8. Gate Drafty przy 3:00, 6:00, 9:00 i 12:00 rozwijają fortyfikacje Wrót do Rank III.
9. Osiągnięcie 90% Corruption nadaje posiadanym i późniejszym fortyfikacjom efekty Ascended.
10. Zabicie bossa kończy run zwycięstwem; śmierć Lewiatana albo zniszczenie Wrót kończy go porażką.
11. Wynik pokazuje statystyki buildu, Corruption, przyczyny obrażeń, Souls, seed i umożliwia nowy run albo replay.

### Sterowanie i prezentacja

- Język domyślny to angielski (`en`), także dla dotychczasowych profili bez zapisanego wyboru. Ustawienia mają zakładki „Dźwięk i ekran” oraz „Języki” z wyborem English / Polski (`pl`). Zmiana obejmuje wszystkie teksty gracza w DOM i Phaser, etykiety dostępności, poradnik, karty, Kuźnię, próby, wydarzenia, kolekcję oraz wyniki; działa od razu bez restartu runu.
- Dialog ustawień ma zwartą wysokość wynikającą z treści, małe zakładki i maksymalnie 440 px szerokości. Na niskim ekranie landscape nagłówek i zakładki tworzą jeden wiersz, a panel może mieć do 580 px szerokości; na małych ekranach zachowuje dostęp do wszystkich kontrolek.
- Wybór języka zapisuje się osobno od profilu i audio w `localStorage` pod `hell-must-survive.language.v1`. Nieznany zapis oznacza angielski; niedostępny odczyt/zapis nie blokuje gry, a błąd zapisu pokazuje informację o wyborze tylko na bieżącą sesję. Reset profilu nie usuwa języka. Przełączanie zachowuje powody pauzy i stan runu.
- Lokalizacja działa na granicy prezentacji: polskie zdania/fragmenty mają angielski katalog w `src/i18n/`, DOM zachowuje oryginały w WeakMap, a teksty Phasera przez jawny adapter z odpinanym nasłuchem. Raport wyniku mierzy przetłumaczone teksty i ponawia paginację po zmianie języka. Identyfikatory, RNG, balans, dane profilu i replaya nie zależą od języka; istniejące angielskie nazwy własne pozostają wspólne.
- Lewy dolny róg ekranu stale pokazuje wersję gry w formacie `vX.Y.Z`, również w fullscreen. Numer pochodzi z `package.json`, aktualizowanego zgodnie z tagiem wydania.
- Plansza startowa wymaga świadomego `START`; obsługuje pointer, klawiaturę i gamepad. Mobile portrait wymaga obrotu do landscape.
- Klawiatura, gamepad i wirtualny joystick korzystają ze wspólnej warstwy wejścia. Utrata fokusu, ręczna pauza, level-up, wybór Corruption i portrait są niezależnymi powodami zatrzymania gry.
- Gate Draft jest interaktywnym modalem także w mobile portrait i obsługuje mysz, dotyk, klawiaturę oraz gamepad.
- HUD pokazuje HP, Souls, poziom, timer, fazę, build, Corruption i zagrożenie Wrót. Kierunek do Wrót wskazuje metalowa róża kompasowa dopasowana do infernalnej oprawy HUD: cztery kierunki ekranowe, przygaszona igła przy widocznych Wrotach, jasna poza ekranem i żar przez 1,4 s od sygnału zagrożenia. Kompas znajduje się pod portretem w lewym panelu Lewiatana, poza środkowym pasem komunikatów wydarzeń terenowych; ma 80% pierwotnej średnicy i skaluje się razem z lewym panelem. Zastępuje tekstowe strzałki, zachowując osobne komunikaty progów HP; wskazuje Wrota względem gracza, nie pozycję napastnika. Build używa rasterowych assetów z `public/assets`, z proceduralnym fallbackiem wyłącznie w DEV.
- Zaakceptowany kierunek „Przed oblężeniem” obejmuje menu, poradnik, Kuźnię, HUD, wybory kart, pauzę, wynik, audio/fullscreen oraz Build/Synergie. Zastępuje oprawę „Serce Otchłani” z v0.17.0: nieruchoma ilustracja menu z osobnym interfejsem, zwarty blok akcji, sadza, kość, karmin i miedź oraz proste oprawy. Kontrakt i granice opisuje [PRD 011](docs/spec/prd-011-infernal-ui.md#aktualizacja-przed-oblężeniem--2026-09-11), a stan wdrożenia M181 w ROADMAP. Bez zmian reguł gry, RNG, profilu, balansu i zasobów świata podczas runu.
- Animacje, VFX i telegraphy nie sterują logiką ani momentem obrażeń; szczegóły oprawy są w [kontrakcie PRD 007](docs/spec/prd-007-animation-vfx-audio.md) i [PRD 011](docs/spec/prd-011-infernal-ui.md).
- Fullscreen obejmuje canvas, nakładki DOM i audio; wyjście poza ustawieniami ustawia ręczną pauzę, a zmiana trybu w ustawieniach zachowuje pauzę dialogu do jego zamknięcia. `P` działa także w fullscreen. Fizyczny odbiór iOS pozostaje bramką publicznego dema.

### Reguły progresji

- Pula zawiera 15 bazowych upgrade’ów po trzy rangi i trzy jednorazowe hybrydy. `Awakens` uruchamia się przy 4 punktach, a pierwszy `Ascendant` przy 10.
- Hybrydy wymagają 3 punktów w obu ścieżkach; Corruption jest osobną progresją i nie trafia do zwykłej oferty.
- Gate Fortifications używają osobnej puli, strumienia RNG `gate` i rang I–III; draft nie zużywa Souls ani miejsca zwykłego level-upu.
- Szczegółowy katalog kart, ról, faz i liczb balansu znajduje się w [PRD 005](docs/spec/prd-005-game-balance.md) oraz kanonicznym GDD.

### Meta-progresja Lewiatana

- Świeży profil zachowuje bazę `v0.8.5`; formalny wynik rozlicza Żar dokładnie raz, a replay otrzymuje nowy settlement.
- Kuźnia, sześć wariantów pierwszego Awakens, Pakty i mistrzostwo są lokalne dla profilu/demona zgodnie z [kontraktem PRD 010](docs/spec/prd-010-meta-progression.md).
- Szczegóły kwalifikacji M130 pozostają w [dokumencie kwalifikacji](docs/spec/prd-010-m130-qualification.md); nie są dowodem globalnego balansu.

### Balans, telemetria i audio

- Jedna akcja Devour tworzy jeden batch, a Feeding Tentacles używa wspólnego cooldownu `1250 ms`; szczegółowe wartości są w [kontrakcie balansu](docs/spec/prd-005-game-balance.md).
- Lokalny trace deweloperski jest wersjonowany, ma jawne źródła obrażeń i nie jest wysyłany z produkcji. Rozszerzenia, analyzer i zasady kohort opisuje [kontrakt telemetrii](docs/spec/prd-006-local-balance-telemetry.md).
- Muzyka i SFX mają lokalne kontrolery głośności, wyciszenie i fallback proceduralny; decyzje audio są opisane w [PRD 007](docs/spec/prd-007-animation-vfx-audio.md).

### Wrota i plansza startowa

- Wrota mają pięć bezstanowych, wizualnych stanów zależnych od udziału HP; szczegóły progów i synchronizacji są w [PRD 008](docs/spec/prd-008-gate-damage-states.md).
- `BootScene` przechodzi do planszy startowej, a dopiero prawidłowy `START` tworzy świeży run. Pełny kontrakt znajduje się w [PRD 009](docs/spec/prd-009-start-screen.md).

## Architektura i przepływ danych

- Kod gry znajduje się w `src/`; `src/main.ts` konfiguruje Phaser, a Vite generuje statyczny build do `dist/`.
- `RunSession` jest autorytatywnym, niezależnym od Phasera modelem; `RunScene` zarządza światem, `HudScene` snapshotem i modalami, a `ResultScene` niezmiennym wynikiem i settlementem.
- Systemy używają typowanych kontraktów, izolowanych strumieni RNG i jawnej kolejki modali; produkcyjna logika nie wywołuje bezpośrednio `Math.random`.
- `MetaProfileV1` i settlement są czystą domeną w `src/meta/`; profil nie jest czytany przez logikę walki, a Storage działa fail-open.
- Replay kopiuje pełną konfigurację i seed, lecz używa nowego `settlementId`. Lokalna telemetria nie zmienia stanu runu, RNG ani produkcyjnego buildu.
- Prezentacja korzysta z manifestów, sprite sheetów, priorytetowego kontrolera stanów i limitowanych pul VFX; pula logiczna jest oddzielona od dekoracyjnej.
- Mapa scen, przepływ danych, reguły brzegowe i narzędzia developerskie: [architektura systemu](docs/spec/system-architecture.md).

## Decyzje techniczne

- Narzędzia pracy: Codex Flow v1.6.0 w `.agents/skills/` i `.codex/agents/`, ze [wspólnym kontraktem](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Profil projektu pozostaje TypeScript/Phaser 3/Vite/npm; Python 3.11+ przez uv służy wyłącznie kontroli harnessu i fingerprintowi review, bez zależności runtime gry. Ujednolicenie dotyczy przyszłych prac, nie zmienia zaakceptowanych historycznych odbiorów ani ograniczeń E2E.

- M159–M161 rozszerzają istniejący katalog i runtime’y bez zależności: Paszcza zmienia kierunek istniejącego pull, Artyleria ma osobną pulę 6 jaj/obrońców, Głód dodaje czasowe piętna bez kumulacji z aurą Brand. Zapis odkryć v1 pozostaje kompatybilny; szczegóły w kontrakcie drugiej trójki.

- Projekt używa TypeScriptu, Phaser 3, Vite i npm; nie dodano nowych zależności dla v0.12.0. Fundamenty są w [rejestrze decyzji](docs/decisions/001-technical-decisions.md).
- Zachowujemy czysty model domeny oddzielony od Phaser, seedowany root RNG z nazwanymi strumieniami, Phaser Arcade Physics oraz pooling z twardymi limitami.
- PRD 012 używa małego typowanego evaluatora i runtime’u synergii. Aktywacje wynikają z realnych zdarzeń akcji, provenance nie tworzy rekurencji, a Brand nie jest doliczany ponownie do ledgera.
- Katalog kolekcji zapisuje odkrycia składników osobno od profilu meta; localStorage ma whitelistę i wersję `v1`, a brak zapisu działa fail-open. Pełny kontrakt: [run-collection.md](docs/spec/run-collection.md).
- Developerskie `?synergies=off` i presety służą porównaniom; produkcja ignoruje przełączniki. `?synergyPreset=chains` jest narzędziem ręcznej próby.
- Fullscreen używa natywnego API z fallbackiem WebKit i nie zmienia stanu runu poza jawną ręczną pauzą przy wyjściu.

## Dokumenty szczegółowe

Szczegółowe kontrakty są częścią aktualnej specyfikacji; ten plik pozostaje ich indeksem.

- [Żywe Piekło — PRD 015, kontrakt](docs/spec/hell-roots.md)
- [Żywe Piekło — eksperyment, dane i odbiór](docs/spec/hell-roots-experiment.md)
- [Żywe Piekło — NEXT-A: synergie do zagrania i portret buildu](docs/spec/hell-roots-next-a.md)
- [Organy Żywego Piekła — PRD 017, plan M213–M219](docs/spec/hell-roots-organs.md)
- [Pełna anatomia Wrót — PRD 018, M221–M227](docs/spec/hell-roots-complete-anatomy.md)
- [Koncept MVP](docs/product/hell-must-survive-mvp.md)
- [Corruption PRD 002](docs/spec/prd-002-corruption.md)
- [Gate Fortifications PRD 004](docs/spec/prd-004-gate-fortifications.md)
- [Game Balance PRD 005](docs/spec/prd-005-game-balance.md)
- [Lokalna telemetria PRD 006](docs/spec/prd-006-local-balance-telemetry.md)
- [Animacje, VFX i audio PRD 007](docs/spec/prd-007-animation-vfx-audio.md)
- [Stany uszkodzenia Wrót PRD 008](docs/spec/prd-008-gate-damage-states.md)
- [Plansza startowa PRD 009](docs/spec/prd-009-start-screen.md)
- [Meta-progresja PRD 010](docs/spec/prd-010-meta-progression.md)
- [UI infernalne PRD 011](docs/spec/prd-011-infernal-ui.md)
- [Synergie PRD 012](docs/spec/prd-012-synergies.md)
- [Wydarzenia terenowe](docs/spec/terrain-events.md)
- [Doktryny krucjaty — PRD 013](docs/spec/crusade-doctrines.md)
- [Księga Prób — PRD 014](docs/spec/trial-book.md)
- [Oprawa synergii](docs/spec/prd-012-synergies-presentation.md)
- [Kolekcja Build/Synergie](docs/spec/run-collection.md)
- [Architektura systemu](docs/spec/system-architecture.md)
- [Decyzje techniczne](docs/decisions/001-technical-decisions.md)
- Kontrakty M116–M121 i M147: `docs/spec/`

## Jakość i kryteria akceptacji

- `./scripts/verify.sh` obejmuje kontrolę harnessu i kontekstu, testy Vitest, typecheck i produkcyjny build; `git diff --check` jest wymagany przed publikacją.
- Logika ma testy jednostkowe, a sceny, wejście, layout i prezentacja — kontrolowane smoke testy przeglądarkowe. Testy nie wymagają sekretów ani niestabilnych usług.
- Mobile landscape jest walidowane przez emulację Chromium; fizyczny telefon jest obowiązkową bramką publicznego dema, ale nie blokuje wewnętrznego MVP.
- Hipoteza wydajnościowa to 60 FPS na desktopie i minimum 30 FPS w emulacji mobile; pomiary muszą podawać renderer, urządzenie, build i ograniczenia.
- Zakończone kryteria starszych PRD oraz pełna macierz v0.12.0 pozostają w raportach walidacji i archiwum roadmapy.

## Otwarte decyzje i TODO

- Przed publicznym demem trzeba wskazać minimalną macierz fizycznych telefonów, przeglądarek i wersji systemów oraz wykonać sprzętowy smoke.
- M130 zakwalifikował liczby startowe w modelu kontrolowanym; normalnotempowe playtesty i sprzęt nie są dowodem globalnego balansu.
- Dalsze zmiany Corruption, balansu i audio wymagają odpowiednich danych z kolejnych playtestów; szczegółowe granice są w dokumentach domenowych.

## Zasady ewolucji

- ROADMAP aktualizujemy, gdy zmienia się milestone, zależność lub przyszły plan; mała poprawka nie wymaga nowego milestone’u tylko dla formalności. Trwałe zmiany zachowania lub architektury aktualizują `spec.md` albo właściwy dokument `docs/spec/`/`docs/decisions/`.
- README aktualizujemy tylko przy zmianie uruchamiania, konfiguracji, użycia lub ważnego zachowania.
- Nie zmieniamy kodu ani kontraktów „przy okazji” kompaktowania dokumentacji.

## Status specyfikacji

- Data utworzenia: 2026-08-21. Ostatnia synchronizacja indeksu: 2026-09-19.
- Aktualna wersja pakietu: `v0.22.0` — Żywe Piekło i pełna anatomia Wrót (PRD 015–018). Dziewięć organów, sieć skażenia, niezależne cykle, cooldowny i wskazówki synergii; bieżąca walidacja i ograniczenia w STATUS. Historia v0.21.1 oraz wyjątek Devouring Maw pozostają w [kontrakcie anatomii](docs/spec/leviathan-body-redesign.md).
- PRD 018 / M221–M227 ukończone; wcześniejsza baza organów PRD 017, M220 i Pęcherz w `2e21083`. Produkcyjne Żywe Piekło domyślnie włączone. Stan wdrożenia i odbiory: ROADMAP/STATUS.
