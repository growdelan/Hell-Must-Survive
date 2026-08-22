# Archiwum roadmapy — PRD 000, Milestone 1–14

Archiwum zachowuje pełne kryteria i walidacje zakończonych Milestone'ów 1–14 pierwszego MVP. Aktualny plan znajduje się w [`ROADMAP.md`](../../../ROADMAP.md).

Milestone można oznaczyć jako `done`, gdy jego kryteria akceptacji są spełnione, adekwatna walidacja przeszła, a problemy blokujące z review zostały rozwiązane.

## Milestone'y pierwszego MVP

### Milestone 1 — sterowalna arena wieloplatformowa

- Status: `done`.
- Cel: uruchomić arenę z Lewiatanem sterowanym przez wspólną warstwę wejścia na desktopie i w emulacji mobile.
- Kryteria akceptacji:
  - `BootScene` przechodzi do `RunScene`, a gracz uzyskuje kontrolę w ciągu 10 sekund.
  - Lewiatan porusza się przez `WASD`/strzałki, gamepad i wirtualny joystick oraz pozostaje w granicach świata.
  - Kamera śledzi Lewiatana, a zmiana aktywnego urządzenia wejścia nie wymaga restartu.
  - Ręczna pauza, blur i portrait są niezależnymi powodami zatrzymania; landscape prawidłowo wznawia grę.
  - Vitest jest skonfigurowany, a `./scripts/verify.sh` uruchamia testy, typecheck i build.
- Zakres: sceny start/run/HUD, `InputVector`, `PauseReason`, arena, kamera, proceduralny placeholder Lewiatana i fundament testów.
- Poza zakresem: przeciwnicy, obrażenia, Souls i upgrade'y.
- Walidacja: `./scripts/verify.sh`, testy normalizacji wejścia i powodów pauzy oraz smoke klawiatury, gamepada, dotyku i portrait.
- Zależności i ryzyka: zależy od Milestone 0; ryzykiem są konflikty wielu źródeł wejścia i wznowienie przy nadal aktywnej blokadzie.

### Milestone 2 — bazowy loop obrony

- Status: `done`.
- Cel: dostarczyć krótką walkę, w której Lewiatan broni siebie i Wrót przed dwoma podstawowymi rolami.
- Kryteria akceptacji:
  - Bazowy autoatak wybiera najbliższego legalnego przeciwnika i może go zabić.
  - Penitent priorytetyzuje Wrota, a Crusader Lewiatana; zablokowany Penitent reaguje na Lewiatana.
  - Lewiatan i Wrota mają HP, czytelne paski oraz osobne przyczyny porażki.
  - Atakowane Wrota poza ekranem generują podstawowe ostrzeżenie kierunkowe.
  - `Run Again` tworzy świeży stan bez encji, timerów i zdarzeń poprzedniego runu.
- Zakres: `RunSession`, obrażenia, HP, bazowy autoatak, Penitent, Crusader, Wrota, HUD i porażka.
- Poza zakresem: Souls, level-up, Corruption i zwycięstwo.
- Walidacja: `./scripts/verify.sh`, testy obrażeń, targetowania, priorytetu zakończeń i restartu oraz smoke obu porażek.
- Zależności i ryzyka: zależy od Milestone 1; ryzykiem są przypadkowe obrażenia Wrót bez czytelnego sygnału.

### Milestone 3 — Souls i pierwsza decyzja buildu

- Status: `done`.
- Cel: zamknąć pierwszą pętlę zabicie → Souls → level-up → wybór → widoczny efekt.
- Kryteria akceptacji:
  - Pokonani przeciwnicy pozostawiają Souls zbierane przez kontakt i bazowy promień przyciągania.
  - Typowy run osiąga pierwszy level-up nie później niż po 60 sekundach.
  - Level-up zatrzymuje aktywny timer i pokazuje trzy różne legalne karty bez reroll, banish i skip.
  - Ten sam seed odtwarza ofertę, karta o maksymalnej randze znika, a kolejne level-upy są kolejkowane osobno.
  - `Devouring Maw` działa w trzech rangach; elita otrzymuje obrażenia zamiast natychmiastowej egzekucji.
- Zakres: Souls, XP, seedowane RNG, `UpgradeDefinition`, oferta kart, UI wyboru i `Devouring Maw`.
- Poza zakresem: pozostałe upgrade'y Gluttony i transformacja końcowa.
- Walidacja: `./scripts/verify.sh`, testy RNG, puli kart, rang, kolejki level-upów i Devour oraz smoke wyboru myszą, klawiaturą, gamepadem i dotykiem.
- Zależności i ryzyka: zależy od Milestone 2; ryzykiem jest rozjazd pauzy HUD-u z autorytatywnym stanem runu.

### Milestone 4 — pełny pionowy slice Gluttony

- Status: `done`.
- Cel: zweryfikować główny wyróżnik gry przez kompletny build Gluttony z proceduralną fizyczną mutacją.
- Kryteria akceptacji:
  - Działają trzy rangi `Devouring Maw`, `Feast of Flesh`, `Bottomless Stomach`, `Ruptured Belly` i `Second Mouth`.
  - Każda ranga dodaje punkt Gluttony; 4 punkty uruchamiają `Gluttony Awakens`, a 10 `The Endless Maw`.
  - Pierwszy `Ascendant` blokuje inne końcowe transformacje bez blokowania dalszych kart.
  - Leczenie nie przekracza maksymalnego HP, wzrost maksymalnego HP zachowuje jawną proporcję, a boss/elite respektują odporności.
  - Zwykłe rangi i oba progi mają czytelne proceduralne warstwy lub VFX bez zmiany hitboxu.
- Zakres: pełna ścieżka Gluttony, punkty ścieżki, `Awakens`, `Ascendant`, capstone i modułowy placeholder Lewiatana.
- Poza zakresem: Corruption jako system, Abyss, Hellspawn i hybrydy.
- Walidacja: `./scripts/verify.sh`, testy progów, leczenia, maksymalnego HP, odporności i capstone oraz przyspieszony seedowany run Gluttony.
- Zależności i ryzyka: zależy od Milestone 3; ryzykiem jest sprzężenie efektów Gluttony z nieistniejącym jeszcze Corruption.

### Milestone 5 — Corruption

- Status: `done`.
- Cel: dodać trwały, wydajny zapis dominacji Lewiatana na arenie i bazową korzyść mechaniczną.
- Kryteria akceptacji:
  - Śmierć przeciwnika zaznacza komórki rzadkiej siatki zależnie od wielkości celu, a skażenie pozostaje do końca runu.
  - Nakładające się obszary renderują się jako spójna powierzchnia, bez osobnych fizycznych obiektów plam.
  - Lewiatan na Corruption otrzymuje dokładnie jeden bonus +20% szybkości ataku niezależnie od liczby nakładających się plam.
  - Corruption nie leczy Wrót, nie osłabia bazowo wrogów i nie tworzy osobnego warunku zwycięstwa.
  - `Ruptured Belly` tworzy większy obszar zgodnie z rangą.
- Zakres: siatka logiczna, `RenderTexture`, zapytanie o komórkę, buff i integracja Gluttony.
- Poza zakresem: interakcje Abyss i Hellspawn.
- Walidacja: `./scripts/verify.sh`, testy siatki, trwałości, braku kumulacji i buffu oraz smoke narastającego skażenia.
- Zależności i ryzyka: zależy od Milestone 4; ryzykiem jest koszt aktualizacji renderera i zbyt szybkie pokrycie areny.

### Milestone 6 — pełna ścieżka Abyss

- Status: `done`.
- Cel: dostarczyć kompletny build kontroli tłumu oparty na mackach i wielu celach.
- Kryteria akceptacji:
  - Działają trzy rangi `Grasp of the Abyss`, `Many-Armed Horror`, `Drag Them Below`, `Abyssal Reach` i `Eyes of the Deep`.
  - Macki rozdzielają cele, respektują zasięg oraz ograniczają bezsensowne skupienie na słabym przeciwniku.
  - Zwykłe cele są przyciągane, elity przesuwane słabiej, a boss pozostaje nieruchomy.
  - 4 punkty uruchamiają `Abyss Awakens`, a 10 `Beneath All Things`, jeśli nie osiągnięto wcześniej innego `Ascendant`.
  - Ścieżka ma czytelne proceduralne macki i oczy bez zmiany logicznego hitboxu.
- Zakres: pięć upgrade'ów, wielocelowe macki, kontrola, transformacje i wizualne źródła na Corruption.
- Poza zakresem: Hellspawn i hybrydy.
- Walidacja: `./scripts/verify.sh`, testy wyboru celów, zasięgu, przyciągania, odporności i progów oraz przyspieszony run Abyss.
- Zależności i ryzyka: zależy od Milestone 5; ryzykiem jest koszt wielu równoczesnych wyszukiwań celów.

### Milestone 7 — pełna ścieżka Hellspawn

- Status: `done`.
- Cel: dostarczyć kompletny build pomiotu z kontrolowanym lifecycle i wydajnością.
- Kryteria akceptacji:
  - Działają trzy rangi `Brood Within`, `Parasitic Birth`, `Infernal Spines`, `Living Carcass` i `Broodmother`.
  - Larwy, pasożyty i Hellspawny mają jawny lifecycle, korzystają z poolingu i wspólnych limitów.
  - Osiągnięcie limitu pomija nowy spawn bez usuwania aktywnej jednostki i bez błędu.
  - Eksplozje nie tworzą nieograniczonej rekurencji i prawidłowo dodają Corruption.
  - 4 punkty uruchamiają `Hellspawn Awakens`, a 10 `Father of Vermin`, jeśli capstone jest nadal dostępny.
- Zakres: pięć upgrade'ów, lifecycle pomiotu, pooling, limity, transformacje i interakcje Corruption.
- Poza zakresem: hybrydy między ścieżkami.
- Walidacja: `./scripts/verify.sh`, testy spawnów, limitów, eksplozji, recyklingu i Corruption oraz przyspieszony run Hellspawn.
- Zależności i ryzyka: zależy od Milestone 5 i kontraktów Milestone 3; ryzykiem są kaskady spawnów oraz przeciążenie końcówki.

### Milestone 8 — trzy buildy hybrydowe

- Status: `done`.
- Cel: domknąć katalog 18 kart i zweryfikować interakcje między każdą parą ścieżek.
- Kryteria akceptacji:
  - Próg 3+3 odblokowuje właściwą hybrydę, a karta pojawia się co najmniej raz w ciągu trzech kolejnych level-upów.
  - `Feeding Tentacles` przekazuje zwykłe cele do Devour, a elity tylko przyciąga i rani.
  - `Brood Feast` może utworzyć Hellspawna z pożartego celu.
  - `Tentacled Brood` zakaża trafiony cel i tworzy Hellspawna po jego śmierci.
  - Hybrydy mają jedną rangę, nie dodają punktów ścieżki i respektują limity pomiotu.
- Zakres: trzy hybrydy, gwarancja ofert, interakcje systemów i kompletna pula 18 kart.
- Poza zakresem: nowe karty i osobna ścieżka Corruption.
- Walidacja: `./scripts/verify.sh`, testy eligibility, gwarancji ofert i efektów oraz trzy przyspieszone seedowane runy hybrydowe.
- Zależności i ryzyka: zależy od Milestone 6 i 7; ryzykiem są podwójne naliczenia śmierci, Souls i efektów Devour.

### Milestone 9 — pierwsze dwie krucjaty

- Status: `done`.
- Cel: zbudować ciągły, sześciominutowy dyrektor walki z pierwszymi czterema rolami przeciwników.
- Kryteria akceptacji:
  - `The First Crusade` działa od 0:00 do 3:00 z Penitents i Crusaders.
  - `The Consecrated Host` działa od 3:00 do 6:00 i dodaje Longbowmen oraz Templars bez czyszczenia areny.
  - Longbowman utrzymuje dystans i pokazuje tor ataku, a Templar osłania linię frontu jako opancerzony przeciwnik.
  - HUD pokazuje aktywny timer i nazwę fazy, a przejście jest zapowiedziane bez zatrzymywania rozgrywki.
  - Ten sam seed i aktywny czas odtwarzają harmonogram spawnów.
- Zakres: `CrusadePhaseDefinition`, dyrektor, cztery role, UI fazy i ciągłe przejście.
- Poza zakresem: Priest, Exorcist, Paladin, oblężenie i boss.
- Walidacja: `./scripts/verify.sh`, testy harmonogramu, aktywnego timera i priorytetów celów oraz sześciominutowy smoke.
- Zależności i ryzyka: funkcjonalnie zależy od Milestone 2 i integruje się po Milestone 8; ryzykiem jest nierównomierne spiętrzenie spawnów na granicy faz.

### Milestone 10 — pełny roster i The Last Crusade

- Status: `done`.
- Cel: rozszerzyć dyrektora do pięciu faz i pełnych ośmiu ról przed wejściem bossa.
- Kryteria akceptacji:
  - `The Inquisition`, `The Holy War Machine` i `The Last Crusade` zaczynają się odpowiednio około 6:00, 9:00 i 12:00.
  - Priest czytelnie leczy lub wzmacnia ludzi, a Exorcist zapowiada obszar czasowo tłumiący pomiot i bonus Corruption.
  - Paladin używa telegrafowanej szarży, a Apostolic Siege Engine zawsze priorytetyzuje Wrota i sygnalizuje silny atak.
  - Stały pasek, kierunek i progi 50%/25% ostrzegają o stanie Wrót.
  - Limit napastników przy Wrotach zapobiega nieczytelnej, natychmiastowej utracie celu.
- Zakres: cztery późne role, fazy 3–5, ostrzeżenia Wrót, telegrafy i skalowanie do 14:00.
- Poza zakresem: finałowy boss, ekran zwycięstwa i rasterowy art pass.
- Walidacja: `./scripts/verify.sh`, testy pięciu faz, ośmiu ról, egzorcyzmu, oblężenia i limitu napastników oraz przyspieszony run do 14:00.
- Zależności i ryzyka: zależy od Milestone 8 i 9; ryzykiem jest niesprawiedliwa presja poza ekranem oraz zbyt kosztowne wsparcie grup.

### Milestone 11 — Gabriel i kompletny wynik runu

- Status: `done`.
- Cel: dostarczyć pełny około 15-minutowy run z finałowym bossem, zwycięstwem i podsumowaniem.
- Kryteria akceptacji:
  - `Sir Gabriel, the Unbroken` pojawia się około 14:00 i ma dwie fazy zgodne z GDD.
  - Szarża, szerokie uderzenie, aura i promień są telegrafowane oraz możliwe do uniknięcia samym ruchem.
  - Boss jest odporny na egzekucję i przemieszczenie; poniżej 50% HP czyści część Corruption i przywołuje eskortę.
  - Zwycięstwo następuje tylko po śmierci bossa, a jednoczesna śmierć Lewiatana albo Wrót ma pierwszeństwo jako porażka.
  - `RunResult` i `ResultScene` pokazują wynik, czas, seed, build, statystyki, HP oraz działające `Run Again`.
- Zakres: boss, jego fazy, stan zwycięstwa, pełny wynik i restart.
- Poza zakresem: rasterowa oprawa, finalne audio i strojenie wydajności.
- Walidacja: `./scripts/verify.sh`, testy odporności, faz, priorytetu zakończeń i wyniku oraz jeden pełny 15-minutowy smoke.
- Zależności i ryzyka: zależy od Milestone 10; ryzykiem jest nieczytelność bossa podczas aktywnej końcowej hordy.

### Milestone 12 — rasterowa oprawa playtestowa

- Status: `done`.
- Cel: zastąpić podstawową prezentację spójnym zestawem rasterowych assetów wystarczających do oceny fizycznej mutacji.
- Kryteria akceptacji:
  - Zestaw obejmuje bazowego Lewiatana, moduły wszystkich mutacji, osiem ról, Gabriela, Wrota, Souls, arenę i ikony kart.
  - Wszystkie 18 upgrade'ów daje widoczny efekt, a `Awakens` i `Ascendant` wyraźnie zmieniają sylwetkę.
  - Warstwy wizualne nie zmieniają hitboxu i nie zasłaniają Wrót, Souls ani głównych telegraphów.
  - Assety ładują się z `public/assets` bez błędów; proceduralny fallback pozostaje dostępny wyłącznie w debug.
  - Widoki desktop i mobile landscape zachowują czytelność oraz spójny styl groteski z czarnym humorem.
- Zakres: wygenerowanie assetów przez skill `imagegen`, przygotowanie plików, preload, mapowanie prezentacji i kontrola wizualna.
- Poza zakresem: finalna oprawa publicznego dema, marketing i pełna produkcja audio.
- Walidacja: `./scripts/verify.sh`, kontrola preloadu, screenshoty reprezentatywnych buildów desktop/mobile i wizualna weryfikacja wszystkich mutacji.
- Zależności i ryzyka: zależy od Milestone 11; ryzykiem jest niespójność wygenerowanych assetów i eksplozja liczby kombinacji warstw.

### Milestone 13 — build gotowy do wewnętrznego playtestu

- Status: `done`.
- Cel: ustabilizować kompletny build, czytelność, sygnały audio i wydajność przed wewnętrznym testem produktu.
- Kryteria akceptacji:
  - Proceduralne sygnały audio obejmują Souls, level-up, `Awakens`, `Ascendant`, obrażenia Wrót, zmianę fazy, oblężenie, bossa, zwycięstwo i porażkę.
  - HUD respektuje safe areas, dotyk i landscape, a wszystkie ważne zagrożenia pozostają czytelne w końcówce.
  - Pooling, limity i profile balansu utrzymują hipotezę 60 FPS desktop i minimum 30 FPS w emulacji mobile podczas reprezentatywnej końcówki.
  - Jeden pełny run działa w normalnym tempie, a trzy czyste i trzy hybrydowe buildy przechodzą przyspieszone scenariusze.
  - Klawiatura, gamepad i emulowany dotyk umożliwiają pełny run; portrait zatrzymuje i zachowuje sesję.
  - Tester może rozpoznać build, przyczynę wyniku i rozpocząć kolejny run jednym działaniem.
- Zakres: proceduralne audio, HUD, safe areas, telegraphy, pomiary, limity, balans i kompletna macierz scenariuszy MVP.
- Poza zakresem: fizyczne mobile QA, meta-progresja, publiczne demo, muzyka finalna, Steam i wrapper desktopowy.
- Walidacja: `./scripts/verify.sh`, normalny smoke desktop i touch-emulation, smoke gamepada, sześć przyspieszonych presetów oraz pomiar reprezentatywnej końcówki.
- Zależności i ryzyka: zależy od Milestone 12; przed ukończeniem wymaga decyzji TODO o liczbie testerów i progu jakościowym. Test fizycznego telefonu pozostaje bramką przed publicznym demem.

### Milestone 14 — korekty orientacji, skali ludzi i naporu krucjaty

- Status: `done`.
- Cel: usunąć błędną blokadę portrait na desktopie, przywrócić monumentalną skalę Lewiatana i przyspieszyć napór ludzi bez utraty uczciwego poziomu trudności.
- Kryteria akceptacji:
  - Blokada portrait działa wyłącznie na rozpoznanym urządzeniu mobilnym; pionowe lub wąskie okno desktopowe pozostaje grywalne, a obrót mobile do landscape wznawia tę samą sesję.
  - Penitent, Crusader, Longbowman, Templar, Priest, Exorcist i Paladin są wizualnie oraz kolizyjnie mniejsi o około 35%; rozmiary Lewiatana, Gabriela i machiny oblężniczej pozostają bez zmian.
  - Pierwsza grupa sześciu ludzi pojawia się po 0,5 s i wchodzi w kontakt z graczem najpóźniej około piątej sekundy.
  - Każda faza utrzymuje stały strumień grup oraz rozpoczyna się większą falą: odpowiednio 6, 8, 10, 12 i 14 ludzi.
  - Regularne grupy i interwały wynoszą kolejno: 2–3 co 2,1–2,6 s; 3 co 1,9–2,3 s; 3–4 co 1,7–2,1 s; 4 co 1,5–1,8 s; 4–5 co 1,25–1,55 s.
  - Limity aktywnych przeciwników wynoszą 64 desktop i 44 mobile, limity Souls 96 i 72, a limity pomiotu pozostają bez zmian.
  - Mnożniki obrażeń otrzymywanych przez Lewiatana i Wrota wynoszą odpowiednio `0,07` i `0,16`; limit pięciu napastników Wrót oraz okres ochronny Lewiatana pozostają bez zmian.
  - Progi level-upu i transformacji 4/10 nie zmieniają się; mnożnik Souls `0,65` wolno zastosować tylko wtedy, gdy trzy kontrolne runy osiągną `Awakens` przed 4:00.
- Zakres: polityka rozpoznawania mobile dla portrait, osobne rozmiary prezentacji i kolizji ludzi, grupowe oraz fazowe spawny, limity profili i mnożniki obrażeń.
- Poza zakresem: nowe role przeciwników, nowe assety, przebudowa progresji, nowe mechaniki, pełna macierz scenariuszy i pomiar wydajności końcówki.
- Walidacja: skupione testy polityki orientacji, deterministycznego harmonogramu grup, rozmiarów postaci, limitów i mnożników; końcową ocenę rozgrywki użytkownik wykonuje samodzielnie po wdrożeniu.
- Zależności i ryzyka: zależy od Milestone 13; większa horda może przyspieszyć progresję Souls i obniżyć czytelność na mobile, dlatego ewentualna korekta nagród jest ograniczona do opisanej reguły.

## Ukończone milestone'y

Zachowuj tutaj tylko krótką listę ukończonych elementów. Pełne szczegóły starszych milestone'ów przenoś do `docs/archive/roadmap/` i dodawaj bezpośredni link do właściwego pliku.

- Milestone 0: fundament projektu webowego (done) — TypeScript, Phaser 3, Vite, walidacja typów, produkcyjny build i smoke test serwera deweloperskiego.
- Milestone 1: sterowalna arena wieloplatformowa (done) — klawiatura, gamepad, dotyk, kamera i niezależne powody pauzy.
- Milestone 2: bazowy loop obrony (done) — autoatak, Wrota, dwie role przeciwników, porażki i czysty restart.
- Milestone 3: Souls i pierwsza decyzja buildu (done) — seedowane oferty, level-up i trzy rangi `Devouring Maw`.
- Milestone 4: pełny pionowy slice Gluttony (done) — pięć kart, progi transformacji i capstone.
- Milestone 5: Corruption (done) — trwała rzadka siatka, zbiorczy renderer i bonus szybkości ataku.
- Milestone 6: pełna ścieżka Abyss (done) — wielocelowe macki, kontrola i transformacje.
- Milestone 7: pełna ścieżka Hellspawn (done) — pooling, limity i lifecycle pomiotu.
- Milestone 8: trzy buildy hybrydowe (done) — kompletna pula 18 kart i gwarancje ofert.
- Milestone 9: pierwsze dwie krucjaty (done) — deterministyczny dyrektor i cztery role.
- Milestone 10: pełny roster i The Last Crusade (done) — pięć faz, osiem ról i ostrzeżenia Wrót.
- Milestone 11: Gabriel i kompletny wynik runu (done) — boss, zwycięstwo, wynik i restart.
- Milestone 12: rasterowa oprawa playtestowa (done) — 55 assetów, preload i debugowy fallback.
- Milestone 13: build gotowy technicznie do wewnętrznego playtestu (done) — audio, safe areas, profile balansu, macierz scenariuszy i pomiary wydajności.
- Milestone 14: korekty orientacji, skali ludzi i naporu krucjaty (done) — portrait tylko na mobile, mniejsze sylwetki ludzi, grupowe fale oraz podniesione limity i presja obrażeń.
