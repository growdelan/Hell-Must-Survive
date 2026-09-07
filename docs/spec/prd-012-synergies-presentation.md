# PRD 012 — animacje, VFX, audio i odbiór

Status: M151 done — [próbki i plan produkcji](../validation/m151/README.md) zaakceptowane przez użytkownika 2026-09-06 z wyłączeniem błędnego połączenia łańcucha z Lewiatanem; trasa wyłącznie Wrota–ofiara; M152–M158 ukończone w v0.12.0; końcowy odbiór użytkownika i docelowych testów potwierdzony. [Mechaniki i wartości](prd-012-synergies.md). Finalne arkusze runtime i OGG są w `public/assets/synergies/`, podpięte przez manifest GameArt i istniejący dekoder SFX. [Manifest pochodzenia](../../public/assets/synergies/manifest.json), [prompty](../validation/m152/prompts.json), [walidacja](../validation/m152/README.md).

## Kierunek i warstwy

- Styl obecnej gry: malarskie rastry organicznej tkanki, kości, nadpalonego żelaza; czerwony puls Uczty, bursztynowy żar Łańcuchów i blade mięsiste kokony z ciemnym rdzeniem. Odróżnienie także po sylwetce/ruchu, nie tylko barwie.
- Łańcuchy: 90 ms wysunięcia haka do pierwotnej pozycji ofiary, 200 ms wizualnego przeciągnięcia i 170 ms wygaszenia. Powtarzane ogniwa, ciemny obrys i bursztynowy rdzeń po zapłonie oddzielają efekt od fosy. Interpolujemy wyłącznie raster ofiary; rozliczenie obrażeń/przesunięcia zachowuje dotychczasowy krok. Raster i żar są zsynchronizowane; śmierć usuwa zastępczą sylwetkę, ale hak i ogniwa kończą 460 ms efektu w ostatniej pozycji prezentacyjnej (przy śmiertelnym trafieniu od początku — w miejscu trafienia); pauza zatrzymuje czas, reduced motion pomija wysunięcie i przeciągnięcie.
- Zachować M150: aura i podłoże fosy pod postacią, Wrota nieprzezroczyste, istniejące zasłanianie Lewiatana. Ślady pod jednostkami, kokony na warstwie drobnych jednostek z zasłanianiem przy Wrotach, larwy jak pomiot. Impuls obrysowuje obszar bez pełnej zasłony; wrogie telegrafy pozostają nad dekoracją gruntu.
- Alpha poza jasną krawędzią impulsu <= 0,35; brak pełnoekranowego flasha. Nie dodawać shake kamery ani hitstop do każdego proca. Sylwetka Lewiatana, pociski i znaczniki nie giną w splocie trzech efektów.
- Sprite sheet ma równy rozmiar klatki, transparentne tło, stały pivot i bez przeskoków obrysu. Arkusz maksymalnie 2048×2048; atlasowanie i skala finalizowane w M151. Poniższe wymiary to budżet produkcyjny, nie mechaniczny hitbox.

## Macierz assetów i przebiegu

| Asset | Klatka / klatki | Przebieg i znaczenie |
| --- | --- | --- |
| icons.png | 96×96 / 3 | Czytelne symbole łańcuch+ogień, paszcza+Wrota, pęknięty kokon; UI także 24/32 px |
| chains-ember.png | 64×32 / 6 | Segmenty rozgrzanego łańcucha na istniejącej trasie; krótki rozbłysk przy faktycznym zapaleniu |
| chains-ignite.png | 96×96 / 8 | 320 ms zapłonu przy ofierze, potem dyskretny żar; brak ciągłego dużego płomienia nad celem |
| chains-trail.png | 96×96 / 12 | Pojawienie 200 ms, pętla żaru do 1400 ms, zanik do 1600 ms; aktywny obszar zgodny z promieniem 24 |
| feast-charge.png | 96×96 / 8 | Struga krwi od kwalifikowanej ofiary do Pieca przez 300 ms; wizualnie jedna na batch |
| feast-nodes.png | 32×32 / 5 stanów | Cztery węzły; stan pusty/pełny i puls/cooldown przez tint/tween istniejącej warstwy |
| feast-pulse.png | 384×384 / 12 | 0–450 ms przygotowanie: wdech tkanki i cienki obrys promienia 180; w 450 ms błysk brzegu/rozliczenie całego obszaru; 300 ms wygaszenia |
| feast-ward.png | 256×256 / 8 | 400 ms krwistego splotu po rzeczywistym dodaniu tarczy, potem istniejąca oprawa Soul Ward |
| spores-cocoon.png | 64×64 / 12 | 0–150 ms narośl, 150–750 ms pulsowanie, 750–900 ms pękanie; wyklucie dokładnie po domenowym 900 ms |
| spores-dissolve.png | 64×64 / 6 | 250 ms suchego rozpadu po oczyszczeniu; brak animacji sugerującej wybuch obrażeń |
| spores-larva.png | 64×64 / 8 | Zapętlony ruch, kierunek zgodny z prędkością; wizualnie różna od dojrzewającej bazowej larwy |
| spores-burst.png | 128×128 / 8 | Trafienie w pierwszej klatce domenowego wybuchu; 320 ms rozprysku, obszar 45; timeout używa rozpadu |

- Parametry obrażeń/timerów z domeny sterują fazą animacji; fps arkusza nie wyzwala obrażeń ani spawnu. Pauza zamraża fazę. Duży krok czasu rozlicza efekt raz nawet przy pominięciu części klatek.
- Tworzyć nowe rastry tylko tam, gdzie reinterpretacja istniejącego legalnego assetu nie daje właściwego rezultatu. Nie zastępować finalnych organicznych efektów prostymi kołami proceduralnymi. Fallback diagnostyczny może wskazać błąd, ale nie spełnia finalnego odbioru.
- Manifest produkcyjny dokumentuje źródło, autora/generator, prompt przy generowaniu, prawa użycia, wersję, pivot, liczbę klatek i skalę. W M151 ustalić dostępne narzędzie produkcji; obecny plan nie wymaga płatnej usługi ani sekretu.

## Dźwięki

| Zdarzenie | Propozycja | Limit |
| --- | --- | --- |
| Aktywacja receptury | Krótki piekielny akord + metaliczny zatrzask, <= 700 ms | Raz na ID/run, dopiero po modalach |
| Zapłon łańcucha | Zgrzyt metalu i krótki syk, 2 warianty <= 300 ms | Jeden cue/batch, odstęp >= 500 ms |
| Ładunek Pieca | Wilgotne uderzenie, 2 warianty <= 200 ms; ton rośnie z ładunkiem | Jeden/batch, bez cue podczas cooldownu |
| Impuls Uczty | Wdech przygotowania + basowy wyrzut <= 800 ms | Jeden głos przygotowania i impulsu |
| Wyklucie kokonu | Pęknięcie błony, 2 warianty <= 200 ms | Co najmniej 300 ms odstępu globalnie |
| Trafienie larwy | Krótki organiczny trzask, 2 warianty <= 200 ms | Co najmniej 250 ms odstępu globalnie |

OGG przez istniejący dekoder/mikser SFX, opcjonalny zgodny format awaryjny tylko jeśli aktualny pipeline go wymaga. Kalibracja względem trafienia Lewiatana i Wrót: ostrzeżenia mają pierwszeństwo. Maksymalnie 3 dodatkowe głosy naraz; pomijamy najniższy priorytet (larwy, potem łańcuchy/ładunki). Żadnych zaległych dźwięków po pauzie, restartach lub wyciszeniu; resume nie odtwarza historii. Nowa muzyka i zewnętrzne biblioteki audio poza zakresem.

## Budżety i ograniczenie ruchu

- Nowe pliki graficzne łącznie cel <= 4 MiB skompresowane, audio <= 0,5 MiB, rozkodowane nowe tekstury <= 32 MiB. Przekroczenie wymaga optymalizacji lub jawnej decyzji z pomiarem, nie ukrytego zwiększenia.
- Sloty logiczne: 12 śladów, 16 podpaleń, 8 kokonów/larw; osobne ograniczone dekoracje. Dodatkowe wizualne byty: 16 zapłonów/żarów, 12 śladów, 8 kokonów/larw, 8 krótkich burstów, 4 strugi ładunku, 1 impuls i 1 tarcza; brak nieograniczonych particles.
- W reduced motion: nieruchome węzły ładunku, skrócony dissolve, bez smug ozdobnych i pulsowania ekranu. Podpalenie, zasięg aktywnego ognia, stan kokonu, larwa i przygotowanie impulsu nadal widoczne. Mechanika identyczna.
- Przy pełnej puli dekoracji usuwać/pomijać tylko ozdobniki. Rezerwować wizualną reprezentację każdego logicznego niebezpiecznego obszaru; nie dopuszczać niewidocznych aktywnych plam.

## Odbiór M151 i kolejnych milestone’ów

M151: trzy storyboardy na zrzutach obecnej areny (desktop i mobile), sekwencje przygotowanie/wyzwolenie/zanik, próbka kierunku każdej rodziny i wykaz reuse/nowe. Prezentacja i zapis wyniku odbioru użytkownika przed produkcją finalnych arkuszy. Negatywny odbiór aktualizuje wyłącznie oprawę i jej budżet.

M152–M154: każdy efekt z finalnymi assetami w normalnej scenie i kontrolowanym showcase; nagranie minimum trzech kolejnych proców, pauza w przygotowaniu, nasycona końcówka, warstwy przed/za Wrotami, wariant reduced motion/mute. Sprawdzić klatki alpha, brak prostokątnego tła, cięć atlasu, skakania pivotu i resztek po recyklingu. Odbiór samego arkusza nie zastępuje widoku w walce.

M158: wszystkie trzy efekty naraz w WebGL i Canvas, porównanie z wyłączonymi ozdobnikami, czytelność gracza i sygnałów wroga, zapis pomiarów z kontraktu. Finalna akceptacja wyglądu użytkownika i jawny wynik niezależnego review wymagane przed publikacją.
