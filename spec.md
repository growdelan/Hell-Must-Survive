# Specyfikacja techniczna

## Cel

- M121 (`done`) zastąpił wybrane nieruchome lub skalowane efekty Wrót, Corruption i Gabriela rzeczywistym ruchem kształtu i materiału bez zmian mechaniki. Użytkownik potwierdził smoke i odbiór 2026-09-03; zakres stanowi wydanie poprawkowe `v0.8.5` ponad opublikowanym `v0.8.4`.
- Użytkownicy: gracze lubiący krótkie runy, eskalację mocy, eksperymentowanie z buildami, groteskową tematykę oraz grę w przeglądarce na desktopie lub telefonie.
- Oczekiwany rezultat: wymagający, atrakcyjny wizualnie wewnętrzny build jednego kompletnego, około 15-minutowego runu, poprzedzonego klimatyczną planszą startową z krótkim poradnikiem i opisem gry, z pełną oprawą animacji/VFX/audio i lokalną diagnostyką rzeczywistych playtestów.
- Poza zakresem: meta-progresja, inne demony, wiele map, czwarta główna ścieżka Corruption, `Crusade Adaptation`, publiczne demo, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam, natywne wydanie macOS, telemetria publicznych graczy, zewnętrzny backend, panel wykresów oraz automatyczne strojenie wartości na podstawie pojedynczego runu.

## Zakres funkcjonalny

### Pętla runu

1. Po załadowaniu aplikacji gracz świadomie wybiera `START`, uruchamia run z nowym losowym seedem i w ciągu 10 sekund przejmuje kontrolę nad Lewiatanem.
2. Porusza się po arenie, podczas gdy ataki działają automatycznie.
3. Broni własnego HP oraz Wrót Piekła przed przeciwnikami o różnych priorytetach celu.
4. Pokonani przeciwnicy pozostawiają Souls i trwałe Corruption, którego pokrycie tworzy drugi cel runu.
5. Przy 5% pokrycia gracz raz wybiera niezależną specjalizację Corruption; kolejne moce uruchamiają się przy 20%, 40% i 70%.
6. Souls podnoszą poziom; czas zatrzymuje się, a gracz wybiera jedną z maksymalnie trzech legalnych i funkcjonalnych kart. Pierwsza oferta zawsze przedstawia po jednym aktywnym rdzeniu Gluttony, Abyss i Hellspawn.
7. Rangi kart rozwijają Gluttony, Abyss, Hellspawn albo jedną z trzech hybryd i zmieniają wygląd Lewiatana.
8. Pięć faz krucjaty eskaluje liczebnością, tempem i składem do fal szczytowych oraz pojawienia się `Sir Gabriel, the Unbroken` około czternastej minuty.
9. Przed opening wave faz z 3:00, 6:00, 9:00 i 12:00 run zatrzymuje obowiązkowy Gate Draft, w którym jedna z trzech legalnych kart odblokowuje albo rozwija fortyfikację Wrót do maksymalnie Rank III.
10. Pierwsze osiągnięcie 90% Corruption trwale nadaje wszystkim posiadanym i późniejszym Gate Fortifications ich efekty Ascended bez bezpośredniego wzmacniania Lewiatana.
11. Zabicie bossa kończy run zwycięstwem; śmierć Lewiatana albo zniszczenie Wrót kończy go porażką. Samo przejęcie mapy nie jest zwycięstwem.
12. Ekran wyniku pokazuje statystyki buildu Lewiatana i Wrót, Corruption, przyczyny obrażeń, bilans Souls i seed oraz umożliwia `Nowy run` albo `Powtórz ten seed`.

### Sterowanie i prezentacja

- Po wejściu albo odświeżeniu strony plansza startowa pokazuje tytuł, sterowanie, `START` i panel `TWÓRCY`; przed prawidłowym startem nie powstaje aktywny run.
- Plansza obsługuje pointer, klawiaturę i gamepad, pozostaje czytelna w mobile portrait i blokuje tam start do czasu obrotu oraz ponownego potwierdzenia w landscape.
- Gracz steruje wyłącznie ruchem: klawiaturą, gamepadem albo wirtualnym joystickiem.
- Wirtualny joystick jest tworzony i aktywny wyłącznie na rozpoznanym urządzeniu mobilnym; wąski viewport ani sam ekran dotykowy nie włączają go na desktopie.
- Zmiana aktywnego urządzenia wejścia nie wymaga restartu.
- Utrata fokusu, ręczna pauza, level-up, wybór specjalizacji Corruption i mobilny portrait są niezależnymi powodami zatrzymania gry.
- Mobile web jest obsługiwane w landscape; portrait na rozpoznanym urządzeniu mobilnym wyświetla blokującą planszę obrotu, natomiast proporcje okna desktopowego nie zatrzymują runu.
- Gate Draft jest wyjątkiem prezentacyjnym: w mobile portrait pojawia się ponad planszą obrotu jako modal `100dvh`, pozostaje interaktywny i mieści trzy pionowe karty bez scrollowania w `360 × 640 CSS px` z uwzględnieniem safe area.
- HUD pokazuje HP Lewiatana, HP Wrót, Souls, poziom, timer, fazę, upgrade'y, bieżące pokrycie i progi Corruption oraz zagrożenie Wrót poza ekranem; stała instrukcja ruchu i etykieta aktywnego wejścia należą wyłącznie do planszy startowej.
- Gate Draft jest pełnoekranowym modalem z ilustracją Wrót, nazwą nadchodzącej fazy i trzema kartami pokazującymi następną rangę oraz konkretną zmianę wartości; obsługuje mysz, dotyk, klawiaturę i gamepad, a tap dokonuje wyboru bez potwierdzenia.
- Build playtestowy używa rasterowych assetów z `public/assets`; proceduralne odpowiedniki są dostępne wyłącznie jako fallback deweloperski.
- PRD 007 ożywia wszystkie postacie, ataki, Corruption, Gate Fortifications, UI i arenę przez małe sprite sheety, tweens oraz limitowane VFX zgodne z obecnym stylem.
- Geometryczne telegraphy ataków zostają usunięte dopiero wraz z gotowym zastępującym VFX; mechaniczne czasy przygotowania i rozliczenia pozostają bez zmian, lecz nowa oprawa nie musi jasno ujawniać obszaru ani momentu trafienia.

### Reguły progresji

- Pula zawiera 15 bazowych upgrade'ów po trzy rangi i 3 jednorazowe hybrydy.
- Ranga bazowego upgrade'u dodaje punkt odpowiedniej ścieżki.
- `Awakens` uruchamia się przy 4 punktach, a pierwszy i jedyny `Ascendant` przy 10 punktach.
- Dla PRD 005 nagrody przeciwników są skalowane przez `0,20`, pierwszy próg wynosi 65 Souls, a kolejne rosną liniowo o 28; wartość nagrody nie może zniknąć po osiągnięciu limitu orbów.
- Docelowo mediana pierwszego level-upu wynosi 0:35–0:50, mediana pierwszego `Awakens` 4:30–5:20, trzy czyste buildy osiągają `Ascendant` około 11:00–12:00, a kanoniczny pełny build nie jest ukończony przed 13:00. Kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.
- Karty zależne są legalne dopiero po zdobyciu funkcjonalnego rdzenia. Do pierwszego `Awakens` polityka oferty chroni kontynuację prowadzącej ścieżki, co najmniej jeden natychmiastowy efekt oraz wildcard bez naruszania terminu gwarancji hybrydy.
- Hybryda staje się legalna przy 3 punktach w obu wymaganych ścieżkach i musi pojawić się w ciągu trzech kolejnych level-upów.
- Corruption nie dodaje punktów ścieżki i nie trafia do zwykłej oferty. Przy 5% pokrycia udostępnia osobny, obowiązkowy wybór `Crimson Dominion`, `Abyssal Dominion` albo `Infernal Brood`, a dalsze poziomy odblokowuje automatycznie.
- Nieodwracalne progi Corruption wynoszą 5/20/40/70%; bieżące pokrycie może spaść po czyszczeniu Gabriela, ale raz zdobyte moce pozostają aktywne.
- Gate Fortifications używa osobnej puli dziewięciu ulepszeń, czterech ofert i rang I–III; draft nie zużywa Souls ani miejsca zwykłego level-upu i nie ma rerolla, skipu ani Rank IV.
- Gate Draft #1 zawiera trzy nowe karty, a drafty #2–#4 gwarantują legalną aktualizację posiadanej karty oraz nową kartę, dopóki odpowiedni kandydaci istnieją; karta Rank III jest wykluczona.
- Gate Draft korzysta z niezależnego strumienia `gate` wyprowadzonego z root seeda, dzięki czemu replay odtwarza oferty bez przesuwania RNG zwykłych kart i krucjaty.
- MVP nie zawiera rerolli, banish, skip, aktywnych zdolności ani meta-waluty.
- Szczegółowy katalog kart, ról przeciwników i faz znajduje się w kanonicznym GDD.

### Reguły balansu PRD 005

- Wszystkie systemy klasyfikują Templara jako `elite`, a Gabriela jako `boss`; execute i displacement nie mogą traktować ich jak zwykłych celów.
- Jedna akcja Devour tworzy jeden batch: efekty per victim zachowują liczbę ofiar, lecz Ruptured Belly uruchamia się raz z limitowaną premią wielocelową.
- Feeding Tentacles egzekwuje najwyżej jeden zwykły cel na volley i używa wspólnego cooldownu `1250 ms`.
- Bottomless Stomach działa co sześć Devours i ma cap bonusu `+120/+210/+300 max HP` zależny od rangi.
- Szczegółowe wartości ścieżek, Corruption, Gate, fal, przeciwników i Gabriela określa [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

### Lokalna telemetria balansu PRD 006

- Każdy zwykły interaktywny run uruchomiony przez lokalny serwer deweloperski automatycznie tworzy wersjonowany artefakt w ignorowanym przez Git katalogu `.playtest/balance-runs/`.
- Produkcyjny build statyczny nie zbiera ani nie wysyła danych; brak lokalnego collectora nie zmienia przebiegu gry.
- Trace zachowuje aktywny czas, fazy i provenance spawnów, źródła obrażeń, jednosekundowe migawki HP i presji, Souls, progresję, Corruption oraz wkład fortyfikacji.
- Każde dodatnie obrażenie zmieniające HP Lewiatana albo Wrót ma jawne źródło; `unknown` blokuje kompletność raportu, a bilans HP jest uzgadniany z tolerancją `0,01 HP`.
- Run wygrany albo przegrany jest finalizowany automatycznie; run przerwany zachowuje ostatni spójny checkpoint i status `incomplete`.
- Każdy run ma surowy `events.jsonl`, metadane oraz zwarte `summary.json`; narzędzie repozytoryjne waliduje pojedynczy run bez działającego serwera gry, a Codex porównuje małą zgodną serię bez dedykowanego comparatora.
- PRD 006 nie zmienia żadnej wartości balansu. Strojenie po `6:00` jest osobnym zakresem wymagającym kilku porównywalnych artefaktów.
- Pełny kontrakt danych i niezawodności określa [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md).

### Kontrolowane strojenie M86

- Zaakceptowane v4 zachowuje liczby v3: desktopowy limit `gateAttackers: 5` od `6:00` do `9:00`, `incomingGateDamageMultiplier: 0.18` i `longbowman.gateDamage: 10`.
- Pierwszy Gate Draft zawiera damage, dokładnie jedną seedowaną odpowiedź `Soul Furnace`/`Infernal Pulse` oraz wildcard bez drugiej odpowiedzi; późniejsze drafty zachowują dotychczasową strukturę.
- Formalna bramka potwierdziła, że obie odpowiedzi są bezpieczne, a odrzucenie ich pozostaje wykonalne z mniejszym marginesem. Wynik małej serii nie potwierdza pełnego balansu seedów, buildów ani profilu mobile.
- Historia czterech iteracji i decyzja o promocji znajdują się w [`docs/archive/roadmap/prd-005-milestone-86.md`](docs/archive/roadmap/prd-005-milestone-86.md), a wartości jednostkowe w [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md).

### Animacje, VFX i audio PRD 007

- Każdy występujący stan Lewiatana, ośmiu standardowych przeciwników, Gabriela oraz czterech typów pomiotu otrzymuje prostą animację, jeżeli ma reprezentację w zachowaniu jednostki.
- Oprawa obejmuje 18 upgrade'ów Lewiatana, zdolności przeciwników i Gabriela, trzy specjalizacje Corruption oraz dziewięć Gate Fortifications; pasywne modyfikatory korzystają z animowanych warstw albo wspólnego efektu rezultatu.
- Audio używa proceduralnego WebAudio, lecz końcowy miks walki zachowuje tylko trafienia Wrót i Lewiatana oraz wspólny dźwięk bezpośrednich ataków Lewiatana; częste cue pomiotu, Corruption i pozostałych akcji świata są wyciszone.
- Pełna macierz, model stanów, kontrakt assetów i walidacja znajdują się w [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md).

### Muzyka tła M107

- Dostarczony utwór `Ash Crown March` jest pojedynczym, zapętlonym tłem od rozpoczęcia pierwszego runu i nie restartuje się przy pauzie, modalach ani zmianie sceny.
- Muzyka jest domyślnie włączona z głośnością `5%`; kontrolka stylizowana na pasek HUD-u w prawym dolnym rogu otwiera panel z suwakiem `1–100%` i pełnym wyciszeniem, a skrót `M` przełącza wyciszenie. Poziom oraz stan są zapamiętywane lokalnie w przeglądarce, a wyłączony stan pokazuje przekreślenie.
- Start odtwarzania następuje dopiero po zaakceptowanej akcji `START`, uruchamiającej pierwszy run. Nawigacja menu, panele informacyjne i ustawienia audio nie uruchamiają muzyki; blokada startu w mobile portrait także zachowuje ciszę. Zapisane wyciszenie obowiązuje również po `START`. Proceduralne efekty WebAudio mają niezależny kontroler i miks.

### Nagrane SFX i regulacja efektów M108

- Nagrane próbki zastępują proceduralne brzmienie bezpośredniego ataku Lewiatana, trafienia Lewiatana i trafienia Wrót; każda rodzina ma cztery wyrównane warianty OGG rotowane bez stałego powtarzania.
- Dotychczasowa synteza WebAudio pozostaje fallbackiem na błąd pobrania lub dekodowania. Próbki są przygotowywane dopiero po pierwszym geście i korzystają z istniejących cooldownów oraz limitów miksu.
- Wspólny panel audio zawiera niezależny suwak SFX `1–100%` i pełne wyciszenie. Domyślne `100%` oznacza skalibrowany poziom miksu, nie surową amplitudę pliku; poziom i stan są zapamiętywane w `localStorage` i dotyczą również proceduralnego fallbacku.

### Wizualne stany uszkodzenia Wrót PRD 008

- Wrota przedstawiają pięć wyłącznie wizualnych stanów zależnych od niezaokrąglonego udziału bieżącego HP: `intact` dla `76–100%`, `damaged` dla `51–75%`, `heavy` dla `26–50%`, `critical` dla `1–25%` i `destroyed` dla `0%`.
- Zmiana jest natychmiastowa, bez histerezy i działa symetrycznie przy obrażeniach oraz leczeniu; przeskok przez kilka progów wybiera stan końcowej wartości.
- Stan uszkodzenia zmienia wyłącznie bazowy raster Wrót. Gate Fortifications, Soul Ward, Ascension i efekty akcji pozostają niezależnymi, widocznymi warstwami bez zmian mechanicznych.
- Zniszczony wariant jest widoczny przed końcowym VFX, a wynik `gate-destroyed` pokazuje ten sam raster pod treścią ekranu porażki.
- Pełny kontrakt progów, assetów, synchronizacji scen i walidacji określa [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).

### Plansza startowa PRD 009

- `BootScene` po preloadzie przechodzi do planszy startowej; dopiero pojedynczy prawidłowy `START` tworzy świeży run i HUD, natomiast restart oraz replay z wyniku nadal omijają menu.
- Plansza przedstawia `HELL MUST SURVIVE`, kompletne sterowanie, monumentalne Wrota oraz osobny panel credits wskazujący Daniela Wyrzyńskiego jako twórcę oraz autora projektu i realizacji.
- Pointer, Enter/Spacja i A gamepada aktywują wybraną akcję; credits blokują start, a Esc/B lub `POWRÓT` zamykają panel.
- W rozpoznanym mobile portrait próba startu pokazuje komunikat obrotu bez zapamiętania intencji; po landscape gracz musi ponownie użyć `START`.
- Pełny kontrakt przepływu, layoutów, wejścia, audio, HUD-u i walidacji określa [`docs/spec/prd-009-start-screen.md`](docs/spec/prd-009-start-screen.md).

### Zaakceptowane poprawki po playtestach M112–M116

Zakres ustalono po wydaniu `v0.8.0`, bez nowego PRD; status implementacji i walidacji określa `ROADMAP.md`. M112 zamknięto decyzją użytkownika po nieodtworzeniu zgłoszenia, bez zmiany zachowania. M113–M114 są ukończone i zaakceptowane po ręcznym smoke, M115 zamknięto decyzją użytkownika po wycofaniu wskaźnika, a M116 ukończono po poprawkach review i potwierdzeniu końcowego smoke przez użytkownika. Wydanie poprawkowe `v0.8.1` obejmuje tę paczkę; produkcja automatycznie śledzi `main`.

- M112: nowy run oraz replay zachowują sprawny ruch bez odświeżenia strony po każdym rodzaju zakończenia; pozostają bezpośrednim przejściem do gry, z dotychczasowymi zasadami seedów i globalnego audio.
- M113: ilustracja Wrót zachowuje `300×300`; statyczny prostokątny korpus głównej bryły ma `246×228` i środek przesunięty o 12 jednostek w dół względem ilustracji. `GateGeometry` jest wspólnym źródłem kolizji, punktów napastników i odległości efektów, niezależnie od HP. M119 wydziela jedynie obrys kolizji i wspomagania ruchu gracza; pełny kontrakt dla mobków i efektów pozostaje bez zmian. Granica ataku wręcz we Wrota wynosi promień korpusu przeciwnika + 4 jednostki; dystans do Lewiatana i ataki dystansowe pozostają bez zmian. Napastnik z punktem po drugiej stronie Wrót obchodzi obrys podczas kontaktu, zachowując limit i osiem miejsc ataku.
- M114: wspólny resolver wejścia kieruje Lewiatana stycznie do obrysu powiększonego o promień jego korpusu (42 jednostki). Składowa aktualnego wejścia wzdłuż ściany wyznacza kierunek ślizgu; nie ma sztywnego przypisania przekątnych do obrotu wokół Wrót. Przy ruchu prostopadle w ścianę wybierany jest aktualnie bliższy narożnik: np. samo „góra” od dołu po prawej prowadzi w prawo i dalej w górę. Zapamiętana strona rozstrzyga tylko niemal równą odległość (tolerancja 2 jednostek wokół środka ściany), a nie wymusza dalszej drogi ani ruchu przeciw wskazanej składowej stycznej. Pamięć strony ma 8 jednostek tolerancji ponad próg rozpoczęcia omijania. Wspomaganie nie zwiększa prędkości, działa jednakowo dla klawiatury, joysticka i gamepada oraz kończy się po puszczeniu sterowania albo odsunięciu od przeszkody; nie jest nawigacją po mapie. Ta polityka wyboru kierunku dotyczy gracza.
- M115: użytkownik zrezygnował ze stałego okręgu zasięgu autoataku 2026-09-02; implementacja została całkowicie wycofana. Gra nie pokazuje wskaźnika zasięgu. Opcjonalny przełącznik w ustawieniach, domyślnie wyłączony, pozostaje pomysłem na przyszłość wymagającym osobnego ustalenia zakresu.
- M116: Gate Draft używa dziewięciu ilustracji `112×112`, oryginalnego tła Wrót z menu startowego, ramek CSS i runy SVG na siatce pikselowej. Wyłącznie grafiki stosują `image-rendering: pixelated`; tekst pozostaje DOM, a efekty wyboru nie skalują liter. Treści, wartości, układ kart, safe area i obsługa wejścia pozostają bez zmian. Ukryty canvas podczas modala nie może poszerzać viewportu po obrocie urządzenia. Decyzją użytkownika z 2026-09-02 Gate Draft i menu współdzielą oryginalny `gate_draft_background.webp`, ładowany raz przed uruchomieniem menu. Tło korzysta ze zwykłego skalowania; pikselowe skalowanie obejmuje ikony i runę. Nieużywana rasterowa ramka nie jest ładowana. Zasoby i prompty: [`docs/spec/m116-gate-draft-art.md`](docs/spec/m116-gate-draft-art.md).
- Zakres nie dodaje zależności, nie zmienia silnika i nie obejmuje ogólnego rebalansu. Commit, push i publikacja wymagają osobnego polecenia.

### Animacja Hellfire Moat — M117

Na prośbę użytkownika z 2026-09-02 pulsujący raster `hellfire_moat` został zastąpiony stale płonącą fosą wokół Wrót: lokalnie animowane płomienie o różnych fazach, rozżarzone podłoże, ograniczone iskry i przezroczyste tło. Fosa zachowuje geometrię i mechanikę aktualnych rang oraz Ascended, a animacja korzysta z czasu aktywnego runu. Kierunek techniczny to współdzielony sprite sheet ognia i ograniczona liczba segmentów w Phaser 3, bez nowych zależności. Plan nie zmienia bazowej ilustracji Wrót, Gate Draftu, audio ani innych fortyfikacji. Szczegółowy kontrakt i odbiór w ruchu: [`docs/spec/m117-hellfire-moat-animation.md`](docs/spec/m117-hellfire-moat-animation.md). M117 jest `done`: review w bieżącym zadaniu bez subagenta zakończono bez uwag, użytkownik potwierdził smoke i zamknięcie 2026-09-02. Zmianę obejmuje wydanie `v0.8.2`.

### Zakładki „Jak grać” i „O grze” — M118

- Na polecenie użytkownika z 2026-09-02 plansza startowa została rozszerzona o dwie pozycje `JAK GRAĆ` i `O GRZE`, umieszczone pionowo pod `START`, a nad `TWÓRCY`. Kolejność od góry we wszystkich układach: `START` → `JAK GRAĆ` → `O GRZE` → `TWÓRCY`.
- „Jak grać” obejmuje dokładnie cztery ręcznie przesuwane slajdy z licznikiem `1/4`–`4/4`: cele przeciwników i obrona, rozwój umiejętności dzięki duszom, Corruption oraz rozwój Wrót. Opis priorytetów uwzględnia warunkową zmianę celu Pokutników i Łuczników.
- „O grze” opisuje survivors-like o Lewiatanie broniącym Wrót Piekła przed inwazją ludzkości. Oba panele pozostają dostępne także w portrait i blokują start do czasu powrotu do menu.
- Treść, nawigację i granice przyrostu określa [kontrakt M118](docs/spec/m118-start-screen-info.md). Jest to rozszerzenie kontraktu PRD 009 w zakresie wydania `v0.8.3`; walidację, review i akceptację użytkownika odnotowano w `STATUS.md`.

### Przejście Lewiatana za Wrotami — M119 (`done`)

- Źródłem zakresu jest zgłoszenie użytkownika ze screenem z 2026-09-03, bez nowego PRD. Żółty prostokąt przy podstawie Wrót wyznacza interpretowany obszar nieprzechodni tylko dla gracza; ponad nim Lewiatan może przejść za górną częścią ilustracji w obie strony.
- Osobny collider i wspomaganie ruchu M114 korzystają z jednej niskiej podstawy `246×80`, offset Y `+86`, przy zachowaniu szerokości `246` i dolnej krawędzi `Y +126` względem środka Wrót. Użytkownik zaakceptował te wymiary względem screena 2026-09-03. Promień korpusu Lewiatana pozostaje `42`; zaznaczenie opisuje przeszkodę, nie linię środka postaci.
- `gateBodyContract` i `getGateBounds` nadal oznaczają pełne `246×228`, offset Y `+12`, dla mobków, punktów ataku, dystansów efektów i fortyfikacji. Nie zmieniają się AI, zasięgi ani hitboxy jednostek.
- Wrota zasłaniają nakładające się fragmenty sprite'a i warstw ciała Lewiatana przechodzącego za nimi; od przodu postać pozostaje nad Wrotami. Rozwiązanie jest lokalne dla pary gracz–Wrota, bez globalnego sortowania świata po Y, nowych assetów i zmiany reguł trafień. Uszkodzenie, leczenie oraz restart nie zmieniają geometrii.
- Pełne kryteria, ryzyka i wykonana walidacja: [kontrakt M119](docs/spec/m119-leviathan-behind-gate.md). Przyrost wchodzi do zakresu `v0.8.4`.

### Efektowna animacja Infernal Spines — M120 (`done`)

- Zgłoszenie użytkownika z 2026-09-03 zastępuje obecne skalowanie dwóch rastrów na celu klatkowym wysunięciem organicznego, rozżarzonego kolca z Lewiatana, wyraźnym trafieniem i schowaniem/rozpadem. Atak jest czytelny już na R1; rangi pokazują do 1/2/3 kolców zgodnie z faktycznymi trafieniami.
- Oprawa zachowuje obecną mechanikę, moment obrażeń i miks audio. Efekt działa w normalnym trybie rasterowym; sam proceduralny fallback ani pokaz oddzielnego błysku nie stanowią odbioru. Kryteria, nagrania przed/po, granice i mapa plików: [kontrakt M120](docs/spec/m120-infernal-spines-animation.md).
- Wdrożono osobny arkusz `1536×1024` z 12 klatkami `512×256`: osiem klatek wysunięcia/rozpadu (20 FPS, około 400 ms) oraz cztery trafienia (16 FPS). Osobna pula 12 par chroni kolce przed efektami pomiotu. Pozycje trafień są zapamiętywane przed rozliczeniem obrażeń. Implementacja przeszła testy i smoke; osobno wywołane review w bieżącym zadaniu bez subagenta nie wykazało problemów. Użytkownik zaakceptował wygląd i zamknięcie 2026-09-03.

### Animacje Wrót, Corruption i ataków Gabriela — M121 (`done`)

- Źródłem jest rozmowa z 2026-09-03, bez nowego PRD. Plan na `codex/poprawki-animacji` obejmuje paszczę Maw Beneath the Gate, ogień/kolce Infernal Brood z Corruption, eksplozje Flames of Retaliation i Infernal Artillery, szczelinę/przyciągnięcie Abyssal Dominion oraz cztery ataki Gabriela (`charge`, `wide-strike`, `aura`, `beam`).
- Docelowo zmieniają się kształt i materiał efektu: paszcza gryzie, kolce wyrastają z ziemi, płomienie i wnętrze szczeliny pracują, a promień/cięcie bossa zachowują źródło i kierunek. Punktem odniesienia są M117/M120 i Gluttony/Abyss; samo skalowanie całego obrazu nie stanowi odbioru. Wdrożono sześć osobnych arkuszy oraz animacje A–E w runie i showcase; użytkownik zaakceptował wygląd po końcowym smoke.
- Mechanika, RNG, momenty trafień, pule wpływające na przyjęcie zdarzeń, geometria i audio pozostają zgodne z bazą. Zmiany dotyczą produkcyjnej prezentacji oraz tych samych ścieżek w showcase; pauza i cleanup obejmują pełny cykl VFX. M117/M120 i pozostałe efekty pomiotu pozostają poza zakresem.
- [Kontrakt M121](docs/spec/m121-animation-polish.md) zawiera pięć wymaganych punktów odbioru, kolejność, mapę plików, granice, ryzyka oraz nagrania i smoke potrzebne do oceny. Odbiór użytkownika objął animacje w zwykłym tempie na desktopie i mobile landscape; cały zakres, walidacja i review zostały zakończone.

## Architektura i przepływ danych

- Kod gry znajduje się w `src/`; `src/main.ts` konfiguruje Phaser, a Vite obsługuje lokalny serwer i statyczny build do `dist/`.
- `StartScene` zarządza responsywną warstwą DOM i świadomym wejściem do gry; `RunSession` jest autorytatywnym, niezależnym od Phasera modelem utworzonym dopiero dla runu, `RunScene` zarządza światem i adapterami, `HudScene` prezentuje snapshot oraz modale, a `ResultScene` pokazuje niezmienny wynik.
- Systemy rozgrywki używają typowanych kontraktów, izolowanych strumieni RNG i jawnej kolejki modali; produkcyjna logika nie wywołuje bezpośrednio `Math.random`.
- Lokalna telemetria obserwuje granice domeny w trybie deweloperskim, działa fail-open i nie zmienia stanu runu, RNG ani statycznego buildu produkcyjnego.
- Prezentacja PRD 007 używa typowanego manifestu obrazów i sprite sheetów, priorytetowego kontrolera stanów oraz limitowanych puli VFX; klatki animacji nie sterują logiką ani momentem obrażeń.
- Prezentacja PRD 008 wyznacza bezstanowy wariant bazowego rastra Wrót z `RunSnapshot.gateHp/gateMaxHp`; statyczny obiekt zachowuje pełny korpus `246×228` z offsetem Y `+12` (M113), a `ResultScene` odtwarza zniszczony wariant z niezmiennego wyniku `gate-destroyed`. M119 dodaje niewidoczny prostokąt ze statycznym ciałem `246×80` tylko dla Lewiatana, usuwany przy zamknięciu sceny. W `POST_UPDATE` ustalana jest lokalna relacja postaci do Wrót, bez zmiany geometrii mobków i walki.
- Szczegółowa mapa scen, przepływ danych, kontrakty wewnętrzne, systemy, reguły brzegowe oraz narzędzia deweloperskie znajdują się w [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).

## Decyzje techniczne

Wiążące uzasadnienia i konsekwencje decyzji znajdują się w [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md). Najważniejsze granice:

- TypeScript, Phaser 3, Vite i npm pozostają jedynym stosem aplikacji.
- `RunSession` i typowane definicje danych są oddzielone od scen Phaser; gameplay używa seedowanych, izolowanych strumieni RNG.
- Projekt używa Arcade Physics, poolingu i profili desktop/mobile; PRD 006 dopuszcza wyłącznie lokalny zapis runów przez deweloperski plugin Vite, bez zmiany statycznego artefaktu produkcyjnego.
- Gate Fortifications mają osobny stan i domenę RNG, a przejścia faz respektują kolejkę modali.
- M80 łagodzi pierwsze sześć minut danymi spawnów, zachowując rampę napastników Wrót.
- Realne runy używają osobnego, wersjonowanego `BalanceRunTraceV1`; lokalny analyzer TypeScript jest uruchamiany przez dev dependency `tsx`, a format nie zależy od biblioteki walidacyjnej runtime.
- M86 zachowuje zasadę jednej spójnej zmiany na iterację: po liczbowym v3 kandydat v4 nie stroi obrażeń ani fortyfikacji, lecz w izolowanym streamie `gate` wybiera dokładnie jedną z dwóch oznaczonych odpowiedzi defensywnych pierwszego draftu i wymaga osobnego `balanceRevision` oraz zgodnej kohorty obu wariantów.
- PRD 007 nie dodaje zależności runtime: Phaser ładuje sprite sheety i prowadzi tweens, a deweloperski showcase korzysta z tych samych definicji prezentacji co normalny run.
- M107 używa natywnego `HTMLAudioElement` poza cyklem scen Phaser, aby zachować ciągłość utworu; nie dodaje zależności runtime ani nie łączy ustawienia muzyki z proceduralnymi efektami.
- M108 dekoduje krótkie OGG przez istniejący `AudioContext`, bez nowej zależności runtime; niezależny gain SFX obejmuje próbki i syntezę awaryjną, a muzyka zachowuje własny `HTMLAudioElement` i ustawienia.
- PRD 008 dodaje cztery rastry `256×256` do obecnego bazowego `gate.png` zamiast mnożyć warianty przez kombinacje fortyfikacji; podmiana tekstury pozostaje oddzielona od fizyki, stanu domenowego i warstw VFX.
- PRD 009 używa `StartScene` z pełnoekranową warstwą DOM, aby zachować czytelność `100dvh` i safe area również w portrait; ponownie wykorzystuje istniejące tło Gate Draft, animuje je lekkim CSS i nie dodaje zależności runtime ani nowego rastra.
- M118 rozszerza tę samą warstwę DOM i politykę wejścia o panele informacyjne oraz indeks slajdu; treści są statyczne, bez tworzenia runu, zapisu postępu, nowych scen Phaser ani zależności.
- M119 rozdziela obrys Wrót gracza od niezmienionego obrysu mobków: collider i resolver ruchu gracza mają wspólną niską geometrię, a dotychczasowy kontrakt pozostaje źródłem dla pozostałych systemów. Warstwy ciała postaci w lokalnym obszarze za Wrotami zachowują wzajemną kolejność między terenem (`0.5`) i Wrotami (`1`); przed nimi wracają do pierwotnych głębokości. Aury podłoża, mobki i samodzielne VFX nie są przestawiane. Działa w WebGL i Canvas bez masek bitmapowych i nowych zależności.
- Statyczny build `dist/` jest publicznie hostowany w Cloudflare Pages pod `hell-must-survive.pages.dev`; push do `main` uruchamia produkcyjny build `npm run build`, natomiast automatyczne preview innych branchy pozostaje wyłączone. Cloudflare Access nie jest obecnie skonfigurowany.

- M120 używa klatkowego rastra i osobnej ograniczonej puli Phaser 3 bez nowej zależności. Dane trafienia z domeny uruchamiają prezentację, nigdy odwrotnie; pełny efekt współdzielą normalny run i showcase. Asset kolców pozostaje odizolowany od indeksów pozostałych akcji Hellspawn.
- M121 wykorzystuje osobne arkusze klatek, lokalne animowane warstwy i ograniczone pule w istniejącym Phaser 3, bez nowych zależności ani ogólnego frameworka VFX. Dłuższy wizualny zanik Corruption nie może wydłużać zajęcia istniejącej puli warunkującej wykonanie trafień; jego cykl życia musi być oddzielony od przyjęcia zdarzenia. Szczegóły w kontrakcie M121.

## Dokumenty szczegółowe

Gdy specyfikacja rośnie, zachowaj tutaj krótki indeks aktualnych dokumentów zamiast kopiować ich pełną treść:

- Kanoniczny koncept pierwszego MVP: [`docs/product/hell-must-survive-mvp.md`](docs/product/hell-must-survive-mvp.md)
- Kontrakty rebalansu PRD 001: [`docs/spec/prd-001-rebalans.md`](docs/spec/prd-001-rebalans.md)
- Kontrakty Corruption PRD 002: [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md)
- Kontrakty uczciwego rebalansu P0 PRD 003: [`docs/spec/prd-003-rebalans-p0-v0-4-0.md`](docs/spec/prd-003-rebalans-p0-v0-4-0.md)
- Kontrakty Gate Fortifications PRD 004: [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md)
- Kontrakty Game Balance PRD 005: [`docs/spec/prd-005-game-balance.md`](docs/spec/prd-005-game-balance.md)
- Kontrakt lokalnej telemetrii balansu PRD 006: [`docs/spec/prd-006-local-balance-telemetry.md`](docs/spec/prd-006-local-balance-telemetry.md)
- Kontrakt animacji, VFX i audio PRD 007: [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md)
- Kontrakt wizualnych stanów uszkodzenia Wrót PRD 008: [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md)
- Kontrakt planszy startowej PRD 009: [`docs/spec/prd-009-start-screen.md`](docs/spec/prd-009-start-screen.md)
- Kontrakt zakładek „Jak grać” i „O grze” M118: [`docs/spec/m118-start-screen-info.md`](docs/spec/m118-start-screen-info.md)
- Kontrakt przejścia Lewiatana za Wrotami M119: [`docs/spec/m119-leviathan-behind-gate.md`](docs/spec/m119-leviathan-behind-gate.md)
- Kontrakt nowej animacji Infernal Spines M120: [`docs/spec/m120-infernal-spines-animation.md`](docs/spec/m120-infernal-spines-animation.md)
- Animacje Wrót, Corruption i ataków Gabriela M121: [`docs/spec/m121-animation-polish.md`](docs/spec/m121-animation-polish.md)
- Architektura, przepływ danych i kontrakty wewnętrzne: [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md)
- Pakiet analityczny i wartości startowe P0: [`docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md`](docs/product/Hell_Must_Survive_Propozycja_Balansu_v0.4.0_2026-08-22.md)
- Obszary domenowe i kontrakty: `docs/spec/`
- Rejestr aktualnych decyzji technicznych: [`docs/decisions/001-technical-decisions.md`](docs/decisions/001-technical-decisions.md)

Dokumenty szczegółowe są częścią aktualnej specyfikacji, a nie archiwum. Linkuj tylko pliki istniejące i potrzebne do zrozumienia systemu.

## Jakość i kryteria akceptacji

- Każdy milestone ma mierzalne kryteria akceptacji.
- Testy nie używają prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Walidacje odpowiadają ryzyku zmiany i są zapisywane w `STATUS.md`.
- Problemy blokujące z review muszą zostać rozwiązane przed publikacją.
- Od Milestone 1 `./scripts/verify.sh` obejmuje kontrolę kontekstu, testy Vitest, typecheck i build produkcyjny.
- Czysta logika ma testy jednostkowe; sceny, wejście, layout i prezentacja mają kontrolowane smoke testy w przeglądarce.
- Mobile MVP jest formalnie walidowane w Chromium przez emulację landscape, dotyku i bezpiecznych obszarów.
- Test na fizycznym telefonie jest obowiązkową bramką przed publicznym demem, ale nie blokuje wewnętrznego MVP.
- Hipoteza wydajnościowa końcowego buildu to 60 FPS na desktopie i minimum 30 FPS w emulacji mobile podczas reprezentatywnej końcówki.
- Co najmniej jeden pełny run jest sprawdzany w normalnym tempie; pozostałe ścieżki i hybrydy mogą używać deweloperskiego przyspieszenia oraz presetów.
- Zakończone bramki PRD 001–006 i M86 pozostają w indeksie `ROADMAP.md`, dokumentach domenowych oraz archiwach milestone'ów; nie są aktywnym planem wykonawczym.
- PRD 007 wymaga aktualnej macierzy pokrycia, smoke każdej rodziny w deweloperskim showcase i normalnej scenie, regresji mechanicznych przy usuwaniu telegraphów oraz końcowego pełnego runu desktop, smoke mobile i pomiaru 60/30 FPS.
- PRD 009 wymaga testów polityki menu, pełnej walidacji repozytorium oraz smoke planszy, credits, audio i przejścia do runu na desktopie, mobile landscape, mobile portrait i gamepadzie.

## Otwarte decyzje i TODO

- TODO: przed publicznym demem wskazać minimalną macierz fizycznych telefonów, przeglądarek i wersji systemów.
- Parametry rozrostu, Impów i limitów Corruption są utrwalone w [`docs/spec/prd-002-corruption.md`](docs/spec/prd-002-corruption.md); dalsze zmiany wymagają danych z kolejnych playtestów.
- Rasterowy kierunek oprawy Corruption został zatwierdzony w Milestone 28: krew i tkanka, kości i szczeliny oraz kolce i ogień, z osobnymi ilustracjami trzech specjalizacji.
- Finalna produkcja pozostałych nagranych efektów audio nadal pozostaje poza pierwszym MVP; M108 obejmuje wyłącznie trzy sygnały walki Priorytetu A.
- TODO po pierwszej serii PRD 006: na podstawie rzeczywistego rozmiaru artefaktów zdecydować o retencji, kompresji i ewentualnych notatkach użytkownika; pierwsza wersja niczego nie usuwa automatycznie.

## Zasady ewolucji

- Zmiany funkcjonalne aktualizują `ROADMAP.md`.
- Trwałe zmiany zachowania lub architektury aktualizują `spec.md`.
- README aktualizuj tylko przy zmianie sposobu użycia, uruchamiania lub konfiguracji.
- Refaktory wykonuj w zakresie bieżącego zadania albo jako osobny milestone.

## Status specyfikacji

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-09-03.
- Bieżący przyrost: M121 (`done`) — pięć punktów odbioru animacji Wrót, Corruption i Gabriela na `codex/poprawki-animacji`. Implementacja, assety, walidacja, review i poprawki są ukończone; użytkownik potwierdził smoke i zamknięcie 2026-09-03.
- Wydanie: `v0.8.5` obejmuje M121 ponad opublikowanym `v0.8.4` (`cf61e13`, merge PR #12). Użytkownik autoryzował pełną publikację: commit, push, PR, merge, usunięcie brancha, tag i GitHub Release.
