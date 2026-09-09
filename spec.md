# Specyfikacja techniczna

Obowiązujące wymagania mogą wyprzedzać implementację; nowe planowane zmiany powiązuj z PRD i milestone’em. Stan wdrożenia potwierdzają ROADMAP, STATUS i kod.

## Cel

- *Hell Must Survive* jest przeglądarkową grą Phaser 3/Vite dla graczy lubiących krótkie, wymagające runy, eksperymentowanie z buildami i groteskową tematykę.
- Docelowa pętla to około 15-minutowy run: `run → Żar → odblokowanie → konfiguracja → kolejny run`.
- Poza zakresem pozostają: drugi demon i arena, faktyczna zawartość Drugiego Kręgu, konta/cloud sync, czwarta główna ścieżka Corruption, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam i publiczna telemetria.

## Skróty kolekcji

Przytrzymanie Tab pokazuje Build, lewego Shiftu — Synergie; puszczenie zamyka podgląd. Panel otwarty kliknięciem zachowuje nawigację Tab/Shift+Tab. Przyciski pozostają przełącznikami. Szczegóły: [kolekcja](docs/spec/run-collection.md).

## Aktualny przyrost PRD 012

- Zakres wydania v0.13.0: M159–M161 — Paszcza Otchłani, Żywa Artyleria i Głód Ruiny. [Kontrakt drugiej trójki](docs/spec/prd-012-next-synergies.md) opisuje aktualne zachowanie, integracje i oprawę. Walidacja i samoocena zakończone; v0.13.0 opublikowane.
- Każdy nowy milestone dostarcza kompletną zmianę z walidacją agenta. Ręczne testy użytkownika nastąpią po całości i nie są bramką realizacji; historyczne odbiory M151–M158 nie przechodzą na nowy zakres.

- Wydanie `v0.12.0` obejmuje trzy automatyczne synergie: Rozżarzone Łańcuchy (`Chains + Moat`), Ucztę Bastionu (`Devouring Maw + Soul Furnace`) i Zarodniki Zagłady (`Brood Within + Infernal Brood`). M151–M158 są zakończone; [szczegóły i walidacja](docs/archive/roadmap/v0.12.0-milestones-151-158.md).
- Receptury, diagnostyka, kwalifikacja i oprawa nie dodają nowych kart ani zależności runtime. Wartości synergii zachowano po kwalifikacji M157.
- Panele Build/Synergie zastępują prawą listę i dawny katalog w pauzie. Odkrycia składników sumują się między runami, ale aktywacja nadal wymaga bieżącego combo. Szczegóły: [kontrakt synergii](docs/spec/prd-012-synergies.md) i [kontrakt kolekcji](docs/spec/run-collection.md).

## Wydarzenia terenowe — bieżący przyrost

Uzgodnione 2026-09-08; mechaniki i presety DEV wdrożone w v0.14.0. Użytkownik 2026-09-09 potwierdził odbiór i zamknął M163–M166 z obecnymi parametrami; niewykonane pełne próby i pomiary pozostają ograniczeniem walidacji, bez blokowania zamknięcia. Użytkownik przejął ciężkie E2E i pełne playtesty; agent ogranicza walidację do testów logiki, typechecków, buildu i krótkiego smoke uruchomienia. Celem są opcjonalne wypady po korzyść w bieżącym runie kosztem czasu spędzonego przy Wrotach. Wdrożono Spętanego Grzesznika, Krucjatę Relikwiarza i Ołtarz Nienasycenia. Plan: [M162–M166](ROADMAP.md#aktualny-plan--wydarzenia-terenowe).

### Wymagania

- Jedno wydarzenie naraz, docelowo 2–3 okazje w pełnym runie. Zapowiedź, znacznik kierunku poza ekranem, cel i pozostały czas są czytelne na desktopie i mobile landscape. Zignorowanie lub upływ czasu oznacza utratę okazji, bez dodatkowej kary, fali odwetowej ani uszkodzenia Wrót.
- Udział przez ruch i istniejące automatyczne ataki; brak przycisku interakcji, ręcznego ataku, nowego modala i pauzy wywoływanej wydarzeniem. Zwykłe powody pauzy zamrażają również wydarzenie. Gracz może odejść w dowolnym momencie.
- Spętany Grzesznik: zniszczenie trzech świętych pieczęci uwalnia duszę wracającą do Wrót i przywracającą 15% maksymalnego HP. Niewykorzystana część naprawy staje się osobną osłoną Wrót na 45 s (limit 15% max HP, absorpcja przed Soul Ward, bez leczenia po porażce). Pieczęcie mają ograniczoną eskortę krucjaty. Dusza nie wymaga eskortowania przez gracza, nie ma HP i nie może utknąć w geometrii.
- Krucjata Relikwiarza: procesja przemieszcza się po obrzeżu do punktu ewakuacji. Relikwia lokalnie tłumi Corruption; rozbicie jej przed ewakuacją daje 100 bazowych Souls przez istniejący mnożnik, skażenie w miejscu zniszczenia oraz 20 s przyciągania Souls z promienia 720 (bazowo 230), z prędkością 650 (bazowo 420). Niepowodzenie usuwa wpływ wydarzenia, nie utrwala tłumienia.
- Ołtarz Nienasycenia: rytuał postępuje od zabójstw przeciwników wewnątrz kręgu, tylko gdy Lewiatan także w nim przebywa. Wyjście zachowuje postęp, lecz aktywny czas nadal biegnie. Progi wynoszą 4/9/15 zabójstw. Po zdobyciu progu wyjście poza krąg na 2 s odbiera nagrodę; powrót przerywa odbiór. Trzeci próg odbiera się automatycznie, a timeout rozlicza najlepszy zdobyty próg. Nagroda: +15/25/40% szybkości bezpośrednich ataków Lewiatana na 30/40/50 s oraz jedna fala obrażeń i Corruption; fala nie zasila kolejnego rytuału.
- Nagrody dotyczą wyłącznie bieżącego runu. Bez nowej waluty, kart, meta-progresji, backendu, nowej areny i przebudowy AI. Zwykła krucjata i obrona Wrót trwają podczas udziału.

### Architektura i decyzje

- Czyste moduły TypeScript w `src/events/`: niemutowalny katalog definicji i parametrów, `TerrainEventRuntime` (harmonogram, typ, miejsce, stan i reguły trzech wariantów; mały scheduler pozostaje w tym module bez osobnej klasy dyrektora). Jeden właściciel stanu w `RunSession`; `RunScene` dostarcza obserwacje świata i wykonuje typowane polecenia spawn/despawn, obrażeń oraz Corruption. Nie powstaje ogólny silnik questów ani druga pętla czasu.
- Cykl: oczekiwanie → zapowiedź → aktywne → rozstrzygnięcie → sprzątanie. Każda instancja ma stabilne ID; sukces, nagroda i sprzątanie są jednokrotne. Koniec runu anuluje pozostałe polecenia; porażka ma pierwszeństwo przed leczeniem. Przelot duszy jest prezentacją: czas dostarczenia nagrody wynika z modelu, nigdy z callbacku animacji.
- Osobny strumień `terrain-events`, wyprowadzany przez istniejące `deriveSeed`, izoluje losowanie od ofert, krucjaty i fortyfikacji. Replay tej samej wersji, seeda, konfiguracji i wejść odtwarza wydarzenia; dodanie domeny nie zmienia istniejących seedów domenowych. Kolejność celów i remisów jest stabilna.
- Kandydaci miejsc są legalnymi punktami poza bryłą Wrót i ich bezpośrednią strefą obrony, z marginesem od krawędzi. Procesja używa odcinków po obwodzie, które nie przecinają Wrót; bez navmesha. Wybór ma ograniczoną liczbę prób; brak legalnego miejsca pomija okazję i zapisuje przyczynę, bez nieskończonego retry.
- Obiekty wydarzeń mają własne HP i kategorię celu, odrębną od `EnemyDefinition`. Wąski adapter wyboru celów i obrażeń umożliwia bazowy autoatak również świeżym buildem. Przy porównywalnym dystansie żywy wróg ma pierwszeństwo; obiekt poza zasięgiem nie przyciąga ataku. Pieczęci/relikwii nie można pożreć, przesuwać ani używać do leczenia z ofiary, proców śmierci, Souls i Corruption za zwykłe zabójstwo. Obiekty przyjmują bazowy autoatak (30 damage); AoE, Devour, fortyfikacje i jednostki autonomiczne walczą z przeciwnikami, bez obrażeń obiektów wydarzeń. Wróg ma pierwszeństwo przy różnicy dystansu do 20 jednostek. Macierz pozostaje wąska, aby każdy build miał tę samą bazową drogę ukończenia.
- Decyzja po krytycznym playteście użytkownika: usunięto zawracanie przeciwników do środka wydarzenia; granica ołtarza nie jest kolizją ani celem AI. Eskorta korzysta z istniejących ról i ograniczonej grupy przypisanej do wydarzenia; wlicza się do globalnego limitu przeciwników i nie wypiera aktywnych jednostek. Przy braku miejsca pojawia się mniej eskorty, bez kolejki zaległych spawnów. Żywa eskorta znika przy rozstrzygnięciu bez nagród/proców; faktycznie zabita rozlicza zwykłą śmierć raz. Nie zastępuje regularnych fal.
- Nagrody przechodzą przez autorytatywne operacje: jawna metoda leczenia Wrót w `RunSession` z limitem max HP i osobną czasową osłoną z nadmiaru (bez przypisania do Soul Furnace), istniejący ledger Souls i siatka Corruption. Fala ołtarza używa wspólnego resolvera obrażeń z własnym provenance, odpornościami bossa oraz jednorazowym rozliczeniem zabójstw. Tłumienie relikwii ma własne ID źródła: jego usunięcie nie usuwa stref Exorcism ani nie zmienia kontraktu ich efektów ubocznych.
- `RunSnapshot`/`GameEventMap` przekazują HUD-owi mały snapshot celu, postępu, pozycji i czasu. Osobna prezentacja wydarzeń wykorzystuje manifest rastrów, istniejący mikser i ograniczone pule VFX. Logika działa identycznie z mute/reduced motion. Warstwy nie zasłaniają ważnych telegraphów; produkcyjne assety są kompletne dla każdego oddawanego wariantu.
- Wynik i lokalny trace otrzymują podsumowanie: pojawienia, sukcesy, wygaśnięcia/pominięcia, czas udziału i rzeczywiście przyznane nagrody (efektywne leczenie, Souls, nowe skażone komórki, obrażenia fali). Dodatkowe pola zachowują odczyt starszych wyników/trace; zapis nie trafia do produkcyjnego backendu. DEV ma preset każdego wariantu i przełącznik on/off ignorowany przez produkcję.

### Parametry startowe i granice walidacji

Poniższe liczby są bazą implementacji do dalszego strojenia, nie wynikiem playtestu ani wcześniejszym wymaganiem użytkownika. Wspólny katalog przechowuje je w jednym miejscu.

- Trzy okna startu w aktywnym czasie: 1:30–1:45, 4:30–4:45, 7:30–7:45; zapowiedź 5 s, aktywność do 45 s dla Grzesznika/transportu i 65 s dla ołtarza. Ostatnie rozstrzygnięcie wraz z dostarczeniem nagrody ma nastąpić przed 9:00. Okna omijają Gate Drafty i finał. Przed kompletem typów dostępne warianty mogą się powtarzać; po M165 każdy z trzech pojawia się najwyżej raz/run w seedowanej kolejności.
- Grzesznik: naprawa 15% maksymalnego HP Wrót po 2 s aktywnego czasu; nadmiar zamienia się w 45-sekundową osłonę. HUD pokazuje rzeczywistą naprawę/osłonę oraz czas pozostałych premii. Timeout nie daje nagrody częściowej.
- Wdrożone wartości startowe: pieczęć 60 HP (2 bazowe trafienia), relikwiarz 360 HP (12 trafień), transport osłania kapłan i dwóch templariuszy, Grzesznika 3 penitentów; ołtarz przywołuje 6 penitentów na początku i po progach I/II, bez nadpisywania ich AI. Krąg rytuału 230, progi 4/9/15, fala 120 raw damage na próg przeciw zwykłym celom (boss bazowe 120 przez własny resolver), relikwia 100 bazowych Souls przez bieżący mnożnik balansu i plama o promieniu 180, tłumienie o promieniu 160. Procesja pokonuje pionowy odcinek 400 jednostek w 45 s na bocznym obrzeżu. Cztery stałe legalne punkty na arenie 2400×1600 ograniczają wybór; preset używa punktu 1700×800. M163 musi wykazać wykonalność bazowym atakiem, a M166 zapisać końcowe wartości oraz wpływ na presję i gospodarkę runu. Nie zakładamy gwarancji ukończenia każdym buildem ani globalnego balansu.
- Regresje obejmują granice timeout/sukces, wiele trafień w jednej aktualizacji, śmierć Wrót przed nagrodą, pauzę/blur/portrait, reset, pełne pule i nakładające się tłumienie. Sprawdzamy działanie przy istniejących synergiach oraz brak przypadkowych nagród/proców z obiektów.
- Każdy etap implementacyjny wymaga `./scripts/verify.sh` i `git diff --check`; etapy grywalne dodatkowo smoke przeglądarkowego WebGL/Canvas, desktop/mobile landscape, mute/reduced motion. Fizyczny smoke pozostaje bramką publicznego dema; emulacja i kontrolowane próby nie dowodzą jakości zabawy ani FPS sprzętu.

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

- Plansza startowa wymaga świadomego `START`; obsługuje pointer, klawiaturę i gamepad. Mobile portrait wymaga obrotu do landscape.
- Klawiatura, gamepad i wirtualny joystick korzystają ze wspólnej warstwy wejścia. Utrata fokusu, ręczna pauza, level-up, wybór Corruption i portrait są niezależnymi powodami zatrzymania gry.
- Gate Draft jest interaktywnym modalem także w mobile portrait i obsługuje mysz, dotyk, klawiaturę oraz gamepad.
- HUD pokazuje HP, Souls, poziom, timer, fazę, build, Corruption i zagrożenie Wrót. Build używa rasterowych assetów z `public/assets`, z proceduralnym fallbackiem wyłącznie w DEV.
- Animacje, VFX i telegraphy nie sterują logiką ani momentem obrażeń; szczegóły oprawy są w [kontrakcie PRD 007](docs/spec/prd-007-animation-vfx-audio.md) i [PRD 011](docs/spec/prd-011-infernal-ui.md).
- Fullscreen obejmuje canvas, nakładki DOM i audio; wyjście ustawia ręczną pauzę, a `P` działa także w fullscreen. Fizyczny odbiór iOS pozostaje bramką publicznego dema.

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

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-09-09.
- Bieżący plan: wydarzenia terenowe M162–M166 `done` w v0.14.0; odbiór v2/v3 potwierdzony przez użytkownika 2026-09-09 z ograniczeniami walidacji opisanymi w raporcie. M159–M161 pozostają `done` w `v0.13.0`.
- Aktualna wersja pakietu: `v0.14.0`; PRD 010/011 i M122–M150 są wdrożone, a starsze wydania pozostają w indeksie [ROADMAP.md](ROADMAP.md).

Oprawa v3 używa trzech arkuszy 2×2 z rzeczywistymi pozami: szarpanie więźnia, kroki tragarzy, otwieranie paszczy/język ołtarza. Każda klatka ma 627×627; odtwarzanie 4 FPS (transport 6), reduced motion 2 FPS. Aktywny zegar zamraża klatkę podczas pauzy. Usunięto kołysanie, obracanie i pulsujące skalowanie całych obiektów. Kotwy i efekty łańcuchów/krwi pozostają osobną warstwą. Styl bazuje na Wrotach i penitencie (rdza, kość, burgund, żar, perspektywa 3/4); źródła i prompty obok assetów. Pełne playtesty i pomiary pozostają niewykonane — [raport](docs/validation/terrain-events/README.md).

Obiekty wydarzeń blokują Lewiatana fizycznym obrysem podstawy: ołtarz 174×90, transport 150×76, pal grzesznika 64×58. Jawna separacja usuwa nakładanie również przy spawnie pod graczem i nasunięciu transportu na stojącą postać. Kolizja działa od zapowiedzi, podąża za transportem i znika przy uwolnieniu/sprzątaniu. Krąg rytuału i łańcuchy nie są ścianami; AI przeciwników pozostaje bez zmian.
