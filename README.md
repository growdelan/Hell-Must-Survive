# Hell Must Survive

Przeglądarkowy survivors-like w TypeScript, Phaser 3 i Vite. Gracz steruje Lewiatanem, broni Wrót Piekła, rozwija jeden z trzech kierunków mutacji i mierzy się z pięcioma fazami krucjaty oraz finałowym bossem.

Publiczny build: [hell-must-survive.pages.dev](https://hell-must-survive.pages.dev/).

Wersja `v0.14.0` dodaje trzy wydarzenia terenowe z nagrodami, animacjami klatkowymi i kolizjami. Presety bezpośredniego uruchamiania wydarzeń są dostępne w DEV.

## Wymagania

- Node.js 24 zalecany (`.nvmrc`, opcjonalnie `nvm use`); obsługiwane 20.19+ lub 22.12+ zgodnie z `package.json`.
- npm.

## Instalacja

```bash
npm ci
```

## Uruchamianie

```bash
npm run dev
```

Gra działa na desktopie i mobile web w orientacji landscape.

Ekran startowy „Serce Otchłani” ma centralny portret Lewiatana i przycisk `BROŃ WRÓT`, a pod nim `JAK GRAĆ`, `O GRZE`, `TWÓRCY`. Po odblokowaniu Kuźni pojawiają się boczne wejścia `Kuźnia Lewiatana` i `Księga Prób`; główna akcja prowadzi wtedy przez przygotowanie runu w Kuźni. Wybraną doktrynę zmienisz w rozwijanej sekcji `Doktryna` u góry Kuźni. Poradnik obejmuje cztery slajdy o przeciwnikach i rozwoju; można zmieniać je przyciskami, strzałkami lewo/prawo, gamepadem lub poziomym gestem na telefonie. Oba panele informacyjne są dostępne także w portrait. `POWRÓT`, Esc lub B gamepada wracają do menu.

Zwykły interaktywny run uruchomiony przez lokalny serwer deweloperski zapisuje ignorowany przez Git artefakt w `.playtest/balance-runs/`. Scenariusze automatyczne i build produkcyjny nie zapisują telemetrii.

## Sterowanie

- Klawiatura: `WASD` albo strzałki; `P` przełącza pauzę również na pełnym ekranie, a `Escape` w widoku okienkowym.
- Gamepad: lewy analog albo D-pad; przycisk menu przełącza pauzę.
- Mobile: wirtualny joystick w lewym dolnym rogu.
- Muzyka zaczyna grać dopiero po `START` i rozpoczęciu gry; menu oraz panele informacyjne pozostają ciche. Zębatka otwiera centralne ustawienia muzyki/SFX i pełnego ekranu, wstrzymując rozgrywkę; Escape lub przycisk zamykają menu i przywracają fokus zębatce. Zamknięcie ustawień zachowuje inne aktywne powody pauzy; klawisz `M` przełącza wyciszenie, a ustawienia są zapamiętywane w przeglądarce.
- Karty wybiera się myszą, dotykiem, klawiszami `1`–`3`, strzałkami i `Enter` albo gamepadem.
- Gra domyślnie uruchamia się po angielsku. Zębatka → **Languages / Języki** pozwala wybrać **English** lub **Polski**; wybór działa natychmiast, również w trakcie runu, i zapisuje się na tym urządzeniu. Przy niedostępnym zapisie język działa w bieżącej sesji, a ustawienia wyświetlają komunikat.
- Przełącznik „PEŁNY EKRAN · ON/OFF” znajduje się w ustawieniach i obejmuje grę oraz wszystkie panele. Przy braku obsługi przez przeglądarkę jest nieaktywny. Podczas zmiany trybu w ustawieniach run pozostaje wstrzymany do ich zamknięcia; wyjście z fullscreen poza ustawieniami nadal ustawia ręczną pauzę.
- Portrait zatrzymuje run do czasu powrotu do landscape.

## Walidacja

```bash
./scripts/verify.sh
```

Walidacja sprawdza konfigurację i lokalne odnośniki harnessu, rozmiary dokumentów (ostrzeżenia), wersję Node i obecność zależności, `git diff --check`, oba projekty TypeScript, testy Vitest i produkcyjny build Vite. Błąd któregokolwiek kroku kończy skrypt niezerowym kodem. Nie uruchamia serwera, przeglądarki ani ciężkich testów E2E.

Zapisany run można ponownie przeanalizować bez uruchamiania gry:

```bash
npm run balance:analyze -- .playtest/balance-runs/<runKey>
```

W trybie deweloperskim parametr `?measureCorruptionPerformance=1` uruchamia 30-sekundowy scenariusz pomiarowy końcówki z Gabrielem i co najmniej 90% Corruption. Wynik jest wypisywany w konsoli jako `[M29_PERF]`; celem jest około 60 FPS na desktopie i minimum 30 FPS w profilu mobile.

Parametr `?measureGatePerformance=1` uruchamia wariant M59 z Gabrielem, co najmniej 90% Corruption, Ascension i czterema aktywnymi fortyfikacjami Rank I. Po 30 sekundach reprezentatywnego stanu konsola wypisuje raport `[M59_PERF]` dla tego samego celu 60/30 FPS.

Animacje postaci i rodzin ataków można obejrzeć bez rozgrywania pełnego runu przez parametr deweloperski `?presentationShowcase=<wariant>`. Dostępne warianty to `leviathan-idle`, `leviathan-move`, `leviathan-attack`, `leviathan-hit`, `leviathan-death`, `enemy-<role>`, `gluttony`, `abyss`, `brood`, `gabriel`, `world`, trzy specjalizacje Corruption oraz `gate-fire`, `gate-artillery`, `gate-sustain` i `gate-maw-brand`. Dla rodzin upgrade'ów `presentationRank=1|2|3` wybiera rangę, `presentationHybrid=1` dodaje efekty hybrydowe do showcase Abyss lub Brood, a `presentationAscended=1` pokazuje wariant Ascended fortyfikacji.

Stany uszkodzenia Wrót można wymusić parametrem deweloperskim `?gateDamageState=intact|damaged|heavy|critical|destroyed`. Do smoke rzeczywistych przejść klawisz `K` zadaje Wrotom obrażenia równe 26% maksymalnego HP, a klawisz `H` przy aktywnym Soul Furnace wywołuje legalną śmierć przeciwnika przy Wrotach i wynikające z niej leczenie.

## Żar i odblokowania

Zwykły run w buildzie produkcyjnym daje bazowo 0 Żaru za porażkę przed 3:00, 5 od 3:00, 10 od 7:00, 20 za porażkę po dotarciu do Gabriela i 100 za zwycięstwo. Liczy się najwyższy osiągnięty próg. Pakty zwiększają bazę o 8% za nagrodową rangę; jednorazowe osiągnięcia dodają małe bonusy. Koszty wariantów pozostają 180/500 Żaru. Runy deweloperskie nie wypłacają trwałych nagród. Szczegóły: [kontrakt Żaru](docs/spec/prd-010-meta-progression.md#rozliczenie-runu-i-żar).

## Synergie piekielne

Po skompletowaniu składników synergia aktywuje się automatycznie na bieżący run:

- **Rozżarzone Łańcuchy:** Chains of Damnation I + Hellfire Moat I. Faktyczne przeciągnięcie przez fosę podpala ofiarę i zostawia krótkotrwałe ślady ognia.
- **Uczta Bastionu:** Devouring Maw I + Soul Furnace I. Cztery bezpośrednie pożarcia w osobnych akcjach w zasięgu Pieca wywołują impuls i doładowują Soul Ward. Ładunki widać przy Wrotach i w panelu Synergie.
- **Zarodniki Zagłady:** Brood Within I + specjalizacja Infernal Brood. Naturalnie wygasający Hellspawn na nietłumionym skażeniu zostawia kokon bojowej larwy.

Przyciski **Build** i **Synergie** po prawej rozwijają panel w lewo i pauzują grę. Build pokazuje ikony, poziomy/MAX, ścieżki, AWAKENS/ASCENDANT, fortyfikacje i specjalizację. Zamknij przyciskiem lub Esc/P; wcześniejsza ręczna pauza pozostaje aktywna.

Katalog synergii zaczyna od znaków zapytania. Zdobycie składnika odkrywa jego ikonę na kolejne runy w tej przeglądarce. Oba składniki można odkryć w różnych runach — ujawnia to nazwę i opis receptury. Do aktywacji nadal trzeba mieć oba w bieżącym runie. Podgląd synergii na kartach pokazuje tylko poznane receptury. Wynik zawiera liczniki wkładu synergii.

## Build produkcyjny

```bash
npm run build
npm run preview
```

Gotowe pliki statyczne powstają w `dist/`.

Płatne ulepszenia Awakens (180/500 Żaru) od pierwszego przebudzenia wzmacniają Lewiatana do końca runu, również po Ascendant. Działają tylko dla pierwszej przebudzonej ścieżki. Dotychczasowe zakupy automatycznie otrzymują nowe efekty, opisane w Kuźni i [kontrakcie wariantów](docs/spec/prd-010-meta-progression.md#ulepszenia-m133).

Po pierwszej zapisanej wygranej podstawowej krucjaty Kuźnia udostępnia Żelazne Oblężenie i Świętą Procesję. To trudniejsze wyzwania: zapowiedzi natarć od około 1:00, wcześniejsze machiny lub wsparcie i powracająca presja do finału. Konflikt opóźnia atak zamiast go kasować. Wybierz doktrynę przed START; Żar, Pakty i mistrzostwo pozostają wspólne, a rekordy doktryn są osobne. Nowy run zachowuje konfigurację z nowym seedem, a powtórka zachowuje również seed. Doktryny nie dają dodatkowego mnożnika nagród. [Zasady i presety krótkiego smoke DEV](docs/spec/crusade-doctrines.md).

Wyzwania zwiększają napływ od około +40% w pierwszej fazie do +140% przed Gabrielem względem podstawowej krucjaty. Mają większą pulę wrogów (144 desktop / 90 mobile) i rosnące limity machin lub wsparcia. Po zmianie rewizji ponownie wybierz doktrynę w Kuźni; zapisany Żar i odblokowania pozostają.

Księga Prób w Kuźni pozwala śledzić jeden opcjonalny cel. Wybierz próbę przed START; T01 wymaga wskazania poznanej receptury, T07/T08 — odpowiedniej doktryny. Formalna wygrana zapisuje odznakę i tytuł bez dodatkowego Żaru. Trzy Oblicza zbierają trzy różne pierwsze Awakens między zwycięstwami. Zdobyty tytuł wyposażysz osobno w Księdze; nowy run i replay zachowują legalny cel. DEV nie przyznaje trwałych nagród. [Pełne zasady Księgi](docs/spec/trial-book.md).

W dziale Mistrzostwo Kuźni zdobędziesz Koronę Zdobywcy za zwycięstwo z Ascendant. Odmiany Kość/Ametyst/Żar zastępują dawne aury; wcześniejsze odblokowania są zachowane. Możesz obejrzeć każdą koronę i porównać wygląd bez trofeum, a zdobyty wariant osobno wyposażyć. Korony zmieniają wyłącznie wygląd.

### Szybka próba Rozżarzonych Łańcuchów

Uruchom `npm run dev` i dopisz `?synergyPreset=chains` do adresu gry, następnie rozpocznij nowy run. Od startu otrzymasz Łańcuchy Potępienia I i Piekielną Fosę I. Pozwól przeciwnikom podejść do Wrót, żeby zobaczyć synergię. Usuń parametr, aby wrócić do zwykłego startu. Skrót działa tylko w trybie deweloperskim; `preview` i publiczny build ignorują go.

Demo organów: `?synergyPreset=all-organs&organsSmoke=1&seed=4` daje wszystkie dziewięć organów; `organs` dodaje też składniki synergii. Presety pojedynczych nowych organów: `sinew` (Ścięgno/Chains), `vessel` (Komora/Furnace), `nerve` (Nerw/Retaliation), `eye` (Oko/Battlements), `tongue` (Język/Brand). Po rozpoczęciu kliknij `DEV connect organs`, potem przycisk celów danego organu. Komora zbiera pobliskie śmierci: podejdź (`DEV collect Vessel`), aby uleczyć Wrota. Nerw reaguje na realne zranienie gracza, Oko samo namierza, Ścięgno wymaga grupy lub elity. Język uruchom z bliska F / X pada albo kliknięciem; nakłada Brand bez kumulacji z aurą/Głodem Ruiny. `DEV rank +1` podnosi posiadane rangi bez resetowania cooldownów. Panel DEV przewija się na niskim ekranie. Bazowe ataki Wrót pozostają niezależne. Produkcyjny build ignoruje presety i zachowuje cztery Gate Drafty.

`?synergyPreset=bile&organsSmoke=1` daje Żółciowy Pęcherz. `DEV Bile target` przenosi gracza w pobliże. Po 18 s ładowania F / X pada lub klik/dotyk organu rozlewa żółć; sam postój nie wystarcza. Kałuża spowalnia o 35% i zwiększa ogień o 25% (także przez 3 s po wyjściu). F/X wybiera tylko najbliższy połączony ręczny organ w zasięgu 150, nie przeskakuje do drugiego podczas cooldownu. Przed testami wycisz muzykę i SFX w ustawieniach.

Dostępne są też presety `?synergyPreset=maw` (Paszcza Otchłani), `artillery` (Żywa Artyleria), `hunger` (Głód Ruiny), `feast` (Uczta Bastionu), `spores` (Zarodniki Zagłady) oraz `all` (wszystkie sześć). Każdy daje składniki od startu po kliknięciu BROŃ WRÓT; Artyleria i Zarodniki otrzymują również specjalizację i skażony teren. Pełna szóstka jest presetem testowym — zwykły run zachowuje cztery Gate Drafty.

Paszcza Otchłani przekierowuje istniejący pull tylko podczas 650 ms przygotowania paszczy; na randze I macka atakuje co 1,85 s, a paszcza przygotowuje się co 18 s przy dostępnym celu. Żywa Artyleria zostawia jaja po impactach na skażeniu. Głód Ruiny po bezpośrednim pożarciu oznaczonego wroga przenosi na pobliskich przeciwników piętno na 3 s; poza aurą daje premię Brand do otrzymywanych obrażeń, bez kumulacji z aurą.

Podczas rozgrywki przytrzymaj **Q**, aby obejrzeć Build, lub **E**, aby obejrzeć Synergie. Po puszczeniu podgląd znika. Przyciski Build/Synergie nadal otwierają panel na stałe; w panelu otwartym kliknięciem Tab/Shift+Tab służą do nawigacji klawiaturą.

**Tab** przenosi fokus na kolejną widoczną ikonę cooldownu Wrót i pokazuje jej nazwę, bez pauzowania gry. Ukryte i gotowe efekty są pomijane.

## Wydarzenia terenowe — wersje DEV

Uruchom serwer na stałym porcie, aby poniższe linki działały:

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

- [Spętany Grzesznik](http://127.0.0.1:5173/?terrainEvent=sinner&seed=162) — rozbij trzy pieczęcie autoatakiem. Dusza po 2 s leczy 15% maksymalnego HP Wrót; nadmiar daje osłonę na 45 s. Preset odbiera Wrotom 100 HP, aby leczenie było widoczne.
- [Krucjata Relikwiarza](http://127.0.0.1:5173/?terrainEvent=reliquary&seed=164) — dogoń i rozbij przemieszczający się relikwiarz; nagroda to 100 bazowych Souls, Corruption i 20 s przyciągania dusz z większej odległości.
- [Ołtarz Nienasycenia](http://127.0.0.1:5173/?terrainEvent=altar&seed=165) — progi 4/9/15 zabójstw dają +15/25/40% szybkości ataków Lewiatana na 30/40/50 s. Po progu wyjdź na 2 s, aby odebrać nagrodę, albo zostań po wyższy próg. Trzeci próg odbiera się automatycznie; timeout zachowuje zdobyty próg.
- [Zwykły run z wydarzeniami](http://127.0.0.1:5173/?seed=166) / [ten sam seed bez wydarzeń](http://127.0.0.1:5173/?seed=166&terrainEvents=off).

Po otwarciu kliknij **BROŃ WRÓT**. Preset po 1 s przenosi Lewiatana blisko wydarzenia; po 5 s zapowiedzi rozpoczyna się próba trwająca maksymalnie 45 s (65 s przy ołtarzu). Ruch WASD/strzałkami, ataki automatyczne, `P` pauzuje. Odświeżenie strony pozwala powtórzyć próbę. Bieżąca meta-konfiguracja pozostaje aktywna; link nie resetuje profilu. Zwykłe fale nadal atakują Wrota. Pieczęcie i relikwiarz przyjmują bazowy autoatak, pozostałe moce służą walce z eskortą.

Oprawa wydarzeń używa czteroklatkowych animacji póz (więzień, tragarze, paszcza), zatrzymywanych przez pauzę; reduced motion zwalnia je do 2 FPS.

Parametry `terrainEvent=sinner|reliquary|altar`, `terrainEvents=off` i `seed` działają tylko w DEV. Build produkcyjny ignoruje te przełączniki. W normalnym runie trzy seedowane okazje zaczynają się około 1:30, 4:30 i 7:30; brak udziału nie daje kary. Parametry mechaniki są w `src/events/TerrainEvents.ts`. Brak nowych sekretów, usług i zależności npm.

Wynik pokazuje ukończone wydarzenia i leczenie Wrót, a lokalne snapshoty trace oraz `npm run balance:analyze` zawierają szczegółowe podsumowania nagród i czasu udziału. Pełne playtesty i próby wydajności wykonuje użytkownik; aktualna walidacja nie jest dowodem globalnego balansu.

## Żywe Piekło

Zwykły `npm run build` włącza produkcyjne V1: po zdobyciu Infernal Pulse normalny run ujawnia organ Żywego Piekła. Awaryjny build z wyłączoną funkcją tworzy `VITE_HELL_ROOTS_ENABLED=0 npm run build`.

W DEV przycisk „Test Żywego Piekła” udostępnia izolowane próby C0/P1/N1 i eksport JSON. `VITE_HELL_ROOTS_PRIVATE=1 npm run build` tworzy jawnie prywatny build z tym samym harnessiem. Publiczny build ignoruje parametry eksperymentu. Dane prób są tylko w pamięci — eksportuj je przed zamknięciem strony.

Instrukcję, analyzer i wyniki techniczne opisuje [indeks walidacji](docs/validation/hell-roots/README.md).

## Praca z Codex Flow

Projekt korzysta z harnessu Codex Flow v1.6.0, dostosowanego do TypeScript/Phaser 3 i npm. npm nadal obsługuje całą aplikację. Dwa pomocnicze skrypty harnessu wymagają `uv` i Pythona 3.11+; uruchamiają się przez `uv run --script`, bez dodatkowych bibliotek. Instrukcja instalacji uv: [dokumentacja producenta](https://docs.astral.sh/uv/getting-started/installation/). Nie są potrzebne do `npm run dev`, `npm test` ani `npm run build`.

- `$codex-flow-resume` odtwarza bieżący stan bez edycji plików.
- Nowy zakres: `$codex-flow-create-prd` → `$codex-flow-plan-from-prd`; małe, jasne poprawki mogą pominąć PRD i milestone.
- `$codex-flow-implement-milestone` realizuje wskazany milestone; `$codex-flow-run-roadmap` wykonuje otwarte milestone’y, następnie walidację integracji, w jednym wątku i bez publikacji.
- `$codex-flow-address-review` wdraża zasadne poprawki z review, a `$codex-flow-compact-context` porządkuje dokumentację bez utraty potrzebnych ustaleń.
- `$codex-flow-publish` przygotowuje zmianę lub wykonuje jawnie zlecony commit/push. Sam `push` nie tworzy nowego commita.

Skille są w [.agents/skills](.agents/skills), role w [.codex/agents](.codex/agents), a wspólne reguły w [kontrakcie flow](.agents/skills/codex-flow-run-roadmap/references/flow-contract.md). Implementer i planner są opcjonalni poza `run-roadmap`; niezależny reviewer działa wyłącznie na jawne zlecenie. Istniejące PRD, ukończone milestone’y i ich odbiory pozostają ważne; nowy przebieg nie wznawia ich automatycznie.

`./scripts/verify-harness.sh` sprawdza sam harness; `./scripts/verify.sh` dodatkowo wykonuje dotychczasowe kontrole gry. Nie dodano testów harnessu ani automatycznych ciężkich E2E. Ich pominięcie nie oznacza potwierdzenia balansu lub wydajności fizycznego urządzenia.
