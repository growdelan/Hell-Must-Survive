# M120 — Efektowna animacja Infernal Spines

Status: `done`, 2026-09-03 — implementacja i walidacja zakończone; osobno wywołane review w bieżącym zadaniu, bez subagenta, nie wykazało problemów. Użytkownik zaakceptował wygląd i zamknięcie oraz polecił commit i push. Źródło: użytkownik nie dostrzega efektu po wybraniu Infernal Spines i chce zastąpić jego animację bardziej efektowną, na poziomie innych skilli. Zakres pochodzi bezpośrednio z rozmowy, bez osobnego PRD.

## Stan wyjściowy i cel

`RunScene.performInfernalSpines` uruchamia atak wyłącznie przy dostępnych celach i gotowym cooldownie. `BroodActionVfx.playSpines` pokazuje na celu dwa statyczne rastry (`spike`, `spike-impact`), skalowane i wygaszane przez 240 ms. Nie przedstawia drogi kolca od Lewiatana. W trybie rasterowym warstwa mutacji tylko pulsuje; animowane wysunięcie proceduralnych kolców nie jest używane. Gluttony i Abyss korzystają z sekwencji klatek w `LeviathanActionVfx`.

Odczyt kodu potwierdza istnienie efektu, lecz nie rozstrzyga przyczyny jego niewidoczności w zgłoszonym runie. Implementację rozpocząć od krótkiego odtworzenia R1 w zwykłej scenie i nagrania stanu przed zmianą.

Cel: już na R1 gracz bez debug overlayu rozpoznaje, że Lewiatan zaatakował kolcem, widzi kierunek ataku i trafiony cel. Efekt zachowuje groteskowy, organiczny styl Hellspawn i wyrazistość porównywalną z Devour oraz uderzeniem Abyss.

## Docelowy przebieg

- Z ciała Lewiatana gwałtownie wysuwa się gruby, organiczny kolec z rozżarzonym pomarańczowym rdzeniem i ciemną obwódką. Czytelna sylwetka i zmiana kształtu wymagają sekwencji klatek; samo powiększenie obecnych dwóch obrazków nie spełnia celu.
- Kolec wizualnie łączy źródło ataku z wybranym celem. Trafienie podkreśla krótki rozbłysk i niewielki rozprysk żaru lub odłamków, po czym kolec cofa się albo rozpada. Nie tworzyć utrzymującej się strefy ani pocisku z własną fizyką.
- Punkt wyjścia i trafienia pochodzą ze zdarzenia ataku; ruch postaci oraz śmierć lub usunięcie celu nie mogą zerwać efektu, przesunąć go na innego przeciwnika ani zostawić wiszącego kolca.
- R1 pokazuje jeden kolec, R2 do dwóch, R3 do trzech — dokładnie do faktycznie trafionych celów. Przy jednym celu R3 nadal pokazuje pojedynczy atak; ranga może zwiększać grubość i żar, ale nie sugeruje dodatkowych trafień ani większego zasięgu.
- Animacja zaczyna się w tej samej aktualizacji co dotychczasowe rozliczenie ataku. Krótkie wizualne wysunięcie nie dodaje mechanicznego wind-upu ani opóźnienia obrażeń; prezentacja nigdy nie steruje zadawaniem obrażeń. Czas startowy do strojenia: około 300–450 ms łącznie, z szybkim wysunięciem i czytelnym wygaszeniem. Końcowy timing dobrać na nagraniu w normalnej prędkości gry.
- Efekt pozostaje widoczny na tle Corruption i wśród mobków, ale nie zasłania przez cały cykl Lewiatana ani sąsiednich celów. Brak celu oznacza brak animacji ataku; samo wybranie karty nie generuje fikcyjnego trafienia.

## Implementacja i granice

- Dedykowane klatki Infernal Spines dodać do katalogu rasterowych VFX i preloadu. Współdzielony atlas Hellspawn obsługuje inne akcje: nie zmieniać ich indeksów ani wyglądu. Preferować osobny mały sheet, jeśli pozwoli uniknąć regresji innych efektów.
- Zachować Phaser 3, ograniczoną pulę efektów i istniejącą obsługę pauzy. Zapewnić pojemność na jednoczesne trzy kolce z trafieniami przy aktywnym pomiocie; efekt nie może natychmiast nadpisywać własnych elementów. Brak nowych zależności runtime.
- Showcase ma wywoływać tę samą pełną ścieżkę prezentacji kolca co normalny run, z oddzielnym źródłem i celem; dotychczasowe pokazywanie pojedynczych wariantów `spike` i `spike-impact` nie wystarcza jako odbiór.
- Respektować M119: warstwy ciała nadal są zasłaniane przez Wrota, a samodzielny VFX ataku zachowuje zasady efektów świata. Sprawdzić atak zza Wrót bez zmian ich kolizji i globalnego sortowania.
- Poza zakresem: balans, cooldowny, obrażenia, liczba i wybór celów, zasięgi, hitboxy, progresja, inne skille, audio, screen shake, pełnoekranowe błyski i publikacja. Nie wymagać Awakens/Ascendant do uzyskania czytelnego efektu.

## Akceptacja i walidacja

1. Nagranie porównawcze przed/po z normalnej sceny: R1 z jednym pobliskim wrogiem, R2/R3 z odpowiednio dwoma/trzema dostępnymi celami. W zwykłej prędkości widać źródło, wysunięcie, trafienie i zanik; oprawa jest rozpoznawalnym atakiem kolców, a nie samym błyskiem na wrogu.
2. Smoke produkcyjnej grafiki w desktop `1280×720` i mobile landscape `844×390`: spokojna arena oraz walka na Corruption z pomiotem, reprezentatywny rozwinięty build i atak zza Wrót. Wizualnie porównać z Devour/Abyss. Odbiór wyglądu na nagraniu przez użytkownika przed oznaczeniem `done`.
3. Ruch podczas animacji, cel ginący od trafienia, Gabriel, brak celów i niewykorzystany cooldown: poprawne pozycje efektu i niezmienione wyniki domenowe. Potwierdzić dotychczasowe wartości R1–R3; nie dodawać testów samych stałych ani mocków Phasera.
4. Pauza w trakcie efektu, wznowienie, restart/replay i ponowne użycie puli: brak zamrożonych kolców, obcych klatek, utraconej alpha lub narastającej liczby obiektów. Smoke WebGL i Canvas, bez błędów konsoli; powtarzany R3 z aktywnym pomiotem nie ucina własnej animacji przez wyczerpanie puli.
5. `./scripts/verify.sh`, `git diff --check` oraz niezależne review zmienionego zakresu przed publikacją. Rozszerzyć istniejący test tylko dla realnej regresji ujawnionej w diagnozie albo nowej logiki cyklu życia/geometrii; wygląd oceniać w smoke, nie przez test indeksów klatek. Zapisać wyniki i ograniczenia w STATUS.

## Pliki startowe i ryzyka

- `src/presentation/BroodActionVfx.ts` i istniejący test — bieżący efekt i współdzielona pula.
- `src/presentation/LeviathanActionVfx.ts` — wzorzec klatkowych animacji innych skilli; `LeviathanPresentation.ts` i `PresentationDepth.ts` — mutacje i warstwy M119.
- `src/scenes/RunScene.ts` — granica ataku, przekazanie pozycji, pauza, cleanup i showcase.
- `src/presentation/GameArt.ts`, istniejące testy katalogu oraz `public/assets/fx/leviathan/` — rejestracja i produkcja assetu; sprawdzić obecny preload w `src/scenes/BootScene.ts`.
- `src/progression/Hellspawn.ts` i istniejące testy — niezmienny kontrakt mechaniki.
- Ryzyka: rozciąganie tekstury przy bliskim celu, niska czytelność pomarańczowego efektu na Infernal Corruption, zasłanianie przez mutacje/Wrota, nadpisywanie wspólnej puli i niezamierzone uzależnienie obrażeń od końca animacji. Powyższe przypadki obejmuje smoke; budżet assetu i puli ocenić przy implementacji.

## Implementacja i walidacja — 2026-09-03

- `InfernalSpinesVfx.ts` odtwarza osiem klatek kolca w 20 FPS i cztery klatki trafienia w 16 FPS. `BroodActionVfx.playSpines` przekazuje źródło, cel i rangę do tej samej prezentacji w normalnym runie i showcase. Impakt rozpoczyna się razem z rozliczeniem obrażeń; krótka faza wzrostu kolca jest wyłącznie oprawą.
- `InfernalSpinesGeometry.ts` dopasowuje długość do odległości źródło–cel, zachowując punkty arkusza X=40 i X=472, i zmniejsza grubość przy bliskim trafieniu. Dwa testy chronią trafianie czubka w cel po obrocie/zwiększeniu zasięgu oraz brak zbyt szerokiego kolca przy bliskim przeciwniku. Zaktualizowano istniejące testy katalogu; bez testów mockujących konfigurację Phasera.
- Osobna pula 12 par sprite'ów nie jest nadpisywana przez wspólne efekty pomiotu; powrót do puli następuje po zakończeniu obu animacji. Pauza zatrzymuje obie animacje, a zamknięcie sceny niszczy wszystkie sprite'y. Nie dodano zależności ani zmian mechaniki/audio.
- `RunScene` zachowuje pozycje celów sprzed obrażeń; VFX nie zależy od późniejszego istnienia lub ruchu obiektu przeciwnika. Pełny collider i zasłanianie warstw ciała M119 pozostają bez zmian.
- Asset: `public/assets/fx/leviathan/infernal-spines-sheet-v1.png`, RGBA `1536×1024`, 12 klatek `512×256`, około 654 KiB. Powstał wbudowanym `imagegen`; po dwóch wynikach bez prawdziwej przezroczystości użytkownik jawnie zezwolił na skryptowe usunięcie tła i wyrównanie klatek. Ostateczny arkusz zachowuje wygenerowane kolce, usuwa szachownicę i wyrównuje korzeń, czubek oraz środki impaktów. Końcowe klatki kolca wygaszają się w alpha.
- `./scripts/verify.sh` PASS: 85 plików / 636 testów, oba typechecki i build. Pozostaje znane ostrzeżenie Vite o głównym chunku, obecnie około 1,58 MB.
- `.playtest/m120/before.mjs`: porównanie starego `playSpines` (odtworzonego przez podmianę odpowiedzi modułu w przeglądarce) z nową oprawą w zwykłej scenie, R1–R3 desktop/mobile. W stanie wyjściowym rzeczywiście działa mały efekt na celu; nie stwierdzono całkowitego braku wywołania VFX. Materiały: `before-desktop.webm`, `before-mobile.webm`, `after-desktop.webm`, `after-mobile.webm` i odpowiadające PNG.
- `.playtest/m120/smoke.mjs` / `smoke.log` PASS: WebGL desktop `1280×720` i mobile landscape `844×390`, R1/R2/R3 z zachowaniem obrażeń/cooldownów, pojedynczy i brak celu, zabójczy hit, ruch po usunięciu celu, pauza/wznowienie, 100 współdzielonych VFX bez wyparcia kolców, osiem powtórzeń R3 bez wzrostu liczby obiektów, Corruption, pomiot, mutacje/Ascendant, atak zza Wrót, restart/replay, Canvas i pełny efekt w showcase. Zrzuty oceniono wizualnie; materiały obciążenia: `crowded-desktop.webm`, `crowded-mobile.webm`.
- `.playtest/m120/boss-and-comparison.mjs` / `boss-and-comparison.log`: rzeczywiste 40 obrażeń R1 na Gabrielu (ID 0), poprawny punkt VFX i zakończenie animacji PASS; nagrania referencyjne R1 Gluttony/Abyss. Brak błędów konsoli w ukończonych scenariuszach.
- `.playtest/m120/normal-run.mjs` / `normal-run.log`: dodatkowa walka z niezmienionym AI, spawnami i autoatakiem, ruchem klawiaturą oraz dodaną rangą R3 i pięcioma początkowymi przeciwnikami PASS; 6 wywołań efektu, 8 pokonanych przeciwników, brak błędów konsoli. Nagranie: `normal-combat.webm`. Nie jest to pełny run ani test balansu.
- Prompty obu wywołań wbudowanego `imagegen`: `.playtest/m120/imagegen-prompts.txt`; skrypt obróbki zaakceptowanej przez użytkownika: `.playtest/m120/prepare-asset.py`. `git diff --check` i limity kontekstu PASS.
- Ograniczenia: kontrolowane próby w normalnej scenie izolują inne ataki, AI i harmonogram spawnów dla porównywalności; nie zastępują pełnego 15-minutowego runu ani fizycznego telefonu/gamepada. Użytkownik odebrał wygląd w normalnej prędkości 2026-09-03. Review wykonano na osobne polecenie po implementacji; nie ma nierozwiązanych uwag. Autoryzowano commit i push na branch, bez PR-a, merge i wydania.

## Review i odbiór — 2026-09-03

- Osobny read-only przegląd diffu względem `HEAD` w bieżącym zadaniu, bez subagenta: brak problemów krytycznych, ważnych ani drobnych wymagających poprawy. Zweryfikowano mechanikę, pulę, lifecycle, asset, geometrię i adekwatność wcześniejszych testów/smoke.
- Dodatkowa próba runtime bez zapisu plików: 12 klatek, nakładający się, bliski i odległy ukośny cel, skończone transformacje i poprawne wyrównanie źródła/celu, zatrzymanie klatek w pauzie oraz zakończenie animacji PASS. Brak błędów konsoli.
- Użytkownik potwierdził wygląd słowami „jest świetnie”, zaakceptował zamknięcie M120 i polecił commit/push. Po review kod i asset nie były zmieniane; zaktualizowano dokumentację odbioru.

- Publikacja 2026-09-03: po odbiorze poprawki muzyki użytkownik autoryzował wspólne wydanie `v0.8.4` obejmujące M119, M120 i muzykę po START, wraz z PR-em, merge i usunięciem brancha. Zastępuje to wcześniejsze ograniczenie publikacji do commit/push.
