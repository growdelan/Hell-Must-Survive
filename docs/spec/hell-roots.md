# Żywe Piekło — kontrakt przyrostu PRD 015

Źródło: [PRD 015 v1.0](../../prd/015-zywe-pieklo.md). Plan: [M186–M206](../../ROADMAP.md#aktywny-plan). Stan: M186–M206 wdrożone i zweryfikowane lokalnie; produkcyjne V1 domyślnie włączone, z rollbackiem `VITE_HELL_ROOTS_ENABLED=0`. [Dowody i ograniczenia](../validation/hell-roots/README.md). Baza kodu PRD: `88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0`, pakiet `0.21.1`. Aktualny HEAD przy planowaniu: `dfc6ba9` (import PRD i kompakcja dokumentacji, bez zmian kodu). Te identyfikatory opisują stan analizy; bazę przyszłego przebiegu ustala się z bieżącego HEAD dopiero przy rozpoczęciu implementacji.

## Cel i granice

Wdrożone rozszerzenie: [PRD 017 / M213–M219](hell-roots-organs.md). O17-D01 zastępuje poniższe ograniczenie jednego organu o artylerię i paszczę; O17-D02–D07 określają ich odmienne interakcje, oprawę i wspólne cykle. Poniższy kontrakt nadal opisuje V1/Pulse. Dawne odroczenie dalszych organów LATER dotyczy teraz tylko zakresu poza PRD 017; NEXT-B pozostaje odroczony.

Wdrożyć wybraną przez użytkownika sieć skażenia do normalnej gry. C0/P1 pozostają technicznymi wariantami porównawczymi harnessu. Jeden nieruchomy organ przedpola, jedna projektowana fortyfikacja, jeden emiter i jeden właściciel cooldownu. Lewiatan pozostaje jedynym sterowanym bohaterem; ruch wybiera miejsce obrony, bez nowego przycisku.

- F0 / M186–M188: rozpoznanie i baseline, zgodne progi UI oraz bezpieczny kontekst eksperymentu.
- E0 / M189–M198: mechanika i prywatny harness trzech porównywalnych wariantów. M199–M200: techniczna kwalifikacja fixture’a i gotowości integracji.
- V1 / M201–M206: integracja sieci z normalnym runem w tym samym przebiegu po technicznej walidacji E0, bez osobnego zlecenia ani decyzji GO.
- M186–M206 nie obejmowały NEXT. NEXT-A (synergie i portret końcowego buildu) został później doprecyzowany w [osobnym kontrakcie M207–M209](hell-roots-next-a.md); NEXT-B (zamiar krucjaty) i LATER (dalsze organy/funkcje/finał) pozostają odroczonymi kierunkami z [§25 PRD](../../prd/015-zywe-pieklo.md#sec-25).
- Bez nowej waluty, kart, ekonomii, HP/aggro/collidera organu, nowych przeciwników, globalnego strojenia wzrostu lub presji, redesignu Lewiatana, migracji profilu, silnika i zależności npm.

## Doprecyzowania i pierwszeństwo kontraktów

| ID | Decyzja / relacja do istniejących wymagań | Skutek dla planu |
| --- | --- | --- |
| HR-D01 | Decyzja użytkownika 2026-09-13: „tylko w landscape”. Zastępuje wymaganie aktywnej walki portrait w §15 i metadanych PRD 015 dla E0 oraz V1. | Nie powstaje nowy tryb portrait. 360×640 i 390×844 sprawdzają menu, eksport, blokadę obrotu i bezpieczną pauzę; walka w 844×390 i 1280×720. Istniejące dostępne modale portrait pozostają dostępne. |
| HR-D02 | Identyfikator etapu Corruption `living-hell` pozostaje etapem od 20%. | Nowy moduł używa przestrzeni `hellRoots`; bez zmiany zapisanych identyfikatorów. |
| HR-D03 | Reguła „Exorcism nie tłumi fortyfikacji” pozostaje prawdziwa dla ich działania przy Wrotach. Nowy wyjątek dotyczy dostępności projekcji, nie statystyk Pulse. | Tłumienie odcina emiter organu i wraca do Wrót; nie zabiera rangi, Ascension ani cooldownu. Nowy warunek uzupełnia PRD 002/004, nie przenosi tłumienia na lokalny Pulse. |
| HR-D04 | Dotychczasowe narzędzia debug pozostają DEV-only. PRD 015 dopuszcza dodatkowo jawny prywatny build eksperymentu. Produkcyjne V1 zostało włączone decyzją użytkownika 2026-09-14. | Tymczasowa oprawa i harness mogą działać w prywatnym buildzie statycznym; zwykły build uruchamia wyłącznie V1 i ignoruje parametry E0. `VITE_HELL_ROOTS_ENABLED=0` pozostaje testowanym rollbackiem. |
| HR-D05 | Rangi/parametry Pulse i progi przemian pochodzą z bieżących modułów domenowych. | UI nie kopiuje progów ani tabel balansu. F0 poprawia tekst, nie warunki przemian. |
| HR-D06 | Jeden przebieg symulacji rozlicza najwyżej jeden cast. | Routing i świeżość sieci są rozstrzygane przed jedynym `advance`; animacja, ponowne połączenie i on-kill nie tworzą dodatkowego ataku. |
| HR-D07 | Użytkownik wybrał docelowo sieć skażenia (N1 → V1). Wybór wariantu jest rozstrzygnięty i nie wymaga ponownego potwierdzenia. | C0/P1 pozostają wariantami porównawczymi E0. Początkowe zachowanie bramki badania zostało zastąpione decyzją HR-D08; wybór nie jest dowodem wyników badania. |
| HR-D08 | Użytkownik zlecił usunięcie interwencji podczas realizacji M186–M206. Zastępuje bramki pilota, 12 osób/36 prób, GO, osobnego zlecenia V1 i ręcznych odbiorów w PRD 015 §18 oraz §21–23 i wcześniejszym planie. | Jeden przebieg wykonuje F0/E0/V1 bez potwierdzania etapów. M199–M200 są kwalifikacją techniczną, M206 końcową walidacją integracji. Rutynowe wybory i lokalne pomiary wykonuje agent. Pełne playtesty, ciężkie E2E i fizyczny sprzęt pozostają poza przebiegiem, jako jawne ograniczenia; nie blokują `done`. Publikacja i sprzętowa bramka publicznego dema pozostają osobnym etapem. |
| HR-D09 | Po pełnym playteście 2026-09-14 użytkownik zaakceptował mechanikę i odrzucił stały pierścień oraz tekstowy stan organu jako zbędne i tandetne. | Produkcyjne V1 pokazuje organ i żyłę bez stałego obrysu oraz podpisu stanu. HUD zachowuje emiter i cooldown bez słów `połączony`/`tłumiony`; techniczny harness może zachować diagnostyczne oznaczenia. |

Aktualne zasady portrait [planszy startowej](prd-009-start-screen.md) i [profilu](prd-010-meta-progression.md) są zachowane. Oprawa E0 jest celowym wyjątkiem od produkcyjnego wymogu rastrów, ograniczonym do harnessu. Pozostała gra i produkcyjny V1 zachowują obecny pipeline assetów.

## Rozpoznane punkty integracji

Odczyt planistyczny nie zastępuje preflightu i baseline M186; nie deklaruje pełnego audytu sceny.

| Istniejący punkt | Potwierdzony fakt / potrzebna adaptacja |
| --- | --- |
| [CorruptionGrid](../../src/corruption/CorruptionGrid.ts) | Faktyczny Set komórek, `addCell`, `addCircle`, `removeCircle`; brak rewizji. Rewizję trzeba dodać wewnątrz legalnych mutacji tylko przy realnej zmianie. |
| [CorruptionGrowth](../../src/corruption/CorruptionGrowth.ts), [CorruptionProgression](../../src/corruption/CorruptionProgression.ts) | Osobne budżety wzrostu i high-water mark 5/20/40/70; nie nadają wirtualnej drogi przy 70%. |
| [InfernalPulse](../../src/combat/InfernalPulse.ts) | Jeden prywatny zegar, cele sortowane po ID, brak celu nie zużywa gotowości. Brak publicznego snapshotu cooldownu; dodać odczyt, nie drugi zegar. |
| [GateGeometry](../../src/combat/GateGeometry.ts) | Wrót `246×228`, offset Y +12; oddzielny korpus gracza `246×80`. Sieć i Pulse używają rzeczywistego pełnego GateBounds, nie sprite’a ani podstawy gracza. |
| [GateUpgrades](../../src/progression/GateUpgrades.ts) | Jedyny katalog parametrów; projekcja korzysta z `getInfernalPulseProfile`. |
| [RunScene](../../src/scenes/RunScene.ts) | `updateInfernalPulse` → `applyGateDamage` i knockback. `isCorruptionSuppressedAt` łączy strefy zdolności z `terrainEvents.suppresses`; nie wolno obsłużyć tylko egzorcysty. |
| [TerrainCollision](../../src/events/TerrainCollision.ts) | Istnieją przeszkody wydarzeń; obecna funkcja separacji prostokątów nie jest gotowym sweepem dla projekcji. Adapter ma wskazać rzeczywiste przeszkody, bez budowania nowego pathfindingu. |
| [RunSession](../../src/run/RunSession.ts), [ResultScene](../../src/scenes/ResultScene.ts), [MetaProfileController](../../src/meta/MetaProfileController.ts) | Wynik bez settlementu uruchamia rozliczenie w ResultScene. Samo pominięcie jednego zapisu na końcu nie izoluje E0; sprawdzić też odkrycia kolekcji, rekordy i próby. |
| [PhaseModalQueue](../../src/run/PhaseModalQueue.ts), [MobileOrientation](../../src/playtest/MobileOrientation.ts) | Zachować kolejność modali i politykę landscape; overlay nie może wznowić świata z innym aktywnym powodem pauzy. |
| [BalanceTelemetrySink](../../src/telemetry/BalanceTelemetrySink.ts) | Istnieją Noop i lokalny endpoint, nie ma gotowego publicznego collectora ani eksportu E0. |
| [RunCollectionPanel](../../src/presentation/RunCollectionPanel.ts), [Gluttony](../../src/progression/Gluttony.ts), [Abyss](../../src/progression/Abyss.ts), [Hellspawn](../../src/progression/Hellspawn.ts) | Panel ma literal `/10 do AWAKENS`; runtime’y mają Awakens 4, Ascendant 10. M187 usuwa rozjazd dla wszystkich ścieżek i EN/PL. |
| [Upgrades](../../src/progression/Upgrades.ts) | ID fixture’a: `grasp-of-the-abyss`; specjalizacja Corruption to `abyssal-dominion`, nie nazwa ścieżki upgrade’ów. |

## Sieć — M189

Jedyną prawdą jest CorruptionGrid. Źródła: istniejące skażone prostokąty komórek dotykające/przecinające rzeczywisty GateBounds. Odbiornik: przecięcie osiągalnej komórki z kołem kontaktu organu (32 jednostki świata DO TESTU). Brak darmowych komórek i kontaktu przez ozdobny margines.

Dwa deterministyczne przeszukiwania czterokierunkowe: topologiczne po wszystkich komórkach i operacyjne po nietłumionych. Tłumienie komórki oceniamy w jej środku; osobno sprawdzamy środek organu. Legalne obejście utrzymuje połączenie. Przeszkody nie tworzą dodatkowej maski żyły, jeżeli rzeczywiste skażenie pod nimi istnieje.

Rewizje siatki i tłumienia są oddzielne. Ruch, aktywacja, wygaśnięcie/usunięcie stref zdolności lub tłumienia wydarzeń, zmiana źródeł albo organu unieważniają właściwy cache. Źródła, sąsiedzi i remisy mają ustalony porządek; renderer dostaje jedną stabilną poprawną trasę. Niepełna droga daje jedną szeroką użyteczną lukę, a nie migające pojedyncze piksele.

Odświeżanie aktywnego stanu najwyżej co 100 ms, bez bezwarunkowego BFS co klatkę. Bezpośrednio przed castem wymagane są aktualne rewizje. Brak postępu w pauzie i nadrabiania po uśpieniu karty.

## Organ i routing — M190, M201

Organ nie ma HP, collidera, aggro, ekonomii, własnego ataku ani timera. Jeden stały punkt do końca runu. Snapshot zawiera `mode`, stan organu, oba wyniki sieci, `projectionAvailable`, wybrany emiter, rewizje, aktywny czas, pozycję oraz odczyt wspólnego cooldownu. Model nie zależy od Phaser ani DOM.

| Tryb | Dostępność projekcji |
| --- | --- |
| `off` / `control` | false; control dopuszcza identyczną nieaktywną dekorację fixture’a |
| `projection` / P1 | organ istnieje, Pulse jest posiadany i punkt organu nie jest tłumiony |
| `network` / N1 i V1 | organ istnieje, Pulse jest posiadany i sieć jest operacyjnie połączona |

Surowe wyniki sieci w P1 nadal opisują rzeczywistą siatkę. P1 nie pokazuje fikcyjnej żyły ani porad o zabijaniu w luce; C0 nie pokazuje aktywnej strefy wyboru i wskazówek organu.

Domyślnie `gate`. Wejście środka gracza w ≤72 przez nieprzerwane 150 ms aktywnego czasu wybiera `organ`; >96 wybiera `gate`; pasmo 72–96 utrzymuje poprzedni wybór, ale nie kredytuje nieprzerwanego pobytu wewnątrz 72. Utrata dostępności natychmiast przy najbliższej aktualizacji logicznej wraca do Wrót. Po odzyskaniu dostępności stojący w ≤72 gracz nalicza 150 ms od nowa. Brak celu przy wybranym organie pozostawia Pulse gotowy, bez autopilota do Wrót. Zmiana emitera nigdy nie zmienia cooldownu, HP, aggro, RNG i zasobów.

Stany `hidden`, `disconnected`, `suppressed`, `connected`, `selected` są projekcją mechaniki; gotowość cooldownu jest odrębna. Dla P1 stan widoczny wynika z dostępności punktu projekcji. Szczegóły: [§6–8 PRD](../../prd/015-zywe-pieklo.md#sec-6).

## Jedna emisja Pulse — M191–M192

- Istniejący InfernalPulseRuntime pozostaje jedynym właścicielem cooldownu i czyta aktualny profil rangi/Ascension. Ranga 0, pauza, brak celu i aktualizacja rangi zachowują dotychczasową semantykę. Snapshot tylko odczytuje zegar.
- `gate`: dotychczasowy zasięg od obrysu, selekcja, damage, odrzut i momenty castów. `off` oraz `gate` przy włączonej sieci przechodzą porównanie różnicowe z bazą. Niezależne usterki bazowego resolvera zgłasza się osobno.
- `organ`: koło o promieniu `roundToNearest5(sqrt((2*r*(w+h)+π*r²)/π))`, gdzie w/h pochodzą z aktualnych GateBounds, r z profilu. Wnętrze Wrót nie wchodzi do budżetu pola. Referencje DO TESTU: 160/200/235, z Ascension 190/225/260; E0 używa 160 dla rangi I. Nie kopiować sześciu wierszy profilu jako drugiego balansu. Selekcja po pozycji żywego celu, bez dodawania collisionRadius do zasięgu.
- Projekcja odrzuca radialnie od organu, z mniejszą wartością dla elit i zerową dla bossa. Sweep od pozycji celu do końca, rozszerzony o promień kolizji, zatrzymuje przed prawdziwymi Wrotami i obsługiwanymi nieprzekraczalnymi przeszkodami; uwzględnia świat. Brak teleportu do innej krawędzi, deterministyczny kierunek dla zera odległości. Prawdziwe GateBounds są osobnym wejściem resolvera, nigdy fałszywą bramą przy organie.
- Emiter, profil i uporządkowane cele są zamrożone dla jednego `castId`. `DamageSource.GateUpgrade` i `sourceId=gate_pulse` nie zmieniają się. `emitterId` jest atrybucją, nie drugim źródłem damage. Jedna śmierć w rzeczywistej pozycji → jeden ledger, Souls, on-kill i ocena rozrostu.
- Kolejność: świat/wejście → zatwierdzone zmiany siatki i tłumienia → aktualne połączenie → routing → jedno advance/cast → obecne trafienia/śmierci/nagrody → oznaczenie nowej rewizji → snapshot/telemetria. Odłączenie zatwierdzone przed castem ma pierwszeństwo; plama z castu nie wyzwala kolejnego. Koniec runu finalizuje się raz i blokuje dalsze ataki.

## Zachowane systemy i normalny run — M201–M202

Pierwsze legalne zdobycie Pulse przygotowuje organ z kuratorowanej puli punktów, osobnym pochodnym RNG. Punkt w świecie, osiągalny, poza wnętrzem przeszkód i ważnymi znacznikami; referencja 320 od najbliższego obrysu Wrót, kandydaci 280–360 DO TESTU. Rozdzielczość nie wpływa na wybór. Brak legalnego punktu daje `placement_failed`, zwykły Pulse i brak nieskończonych ponowień.

Organ ujawnia się po obowiązkowych modalach, ≤1,2 s aktywnego czasu, bez nowego PauseReason, wyboru i darmowego ataku. Ujawnienie w pauzie czeka na aktywny run. Brak Pulse/`off` oznacza brak organu, BFS, nowego HUD-u i pustego miejsca na karcie. Kolejne rangi nie tworzą nowego organu. Nie przyznajemy korytarza skażenia ani zmienionej oferty Pulse.

Normalne progi 5/20/40/70 i maksimum pokrycia pozostają; 70% nie tworzy wirtualnej sieci. Ascension fortyfikacji nadal trwale od 90%, niezależne od odłączenia. Wzrost, pochodzenie zabójstw i wszystkie inne fortyfikacje działają w rzeczywistych pozycjach; daleka projekcja nie teleportuje zasięgu Soul Furnace ani nie przenosi Moat, Chains, Brand lub Maw.

Zachować kolejność Gate Draft → Corruption → Transformation → Level Up → Notification, recovery, pauzę i reset, pełny settlement V1 bez nowych nagród. Istniejące wydarzenia i Gabriel nie zmieniają reguł; wymagane kwalifikacje trzech ścieżek, rang I–III/Ascension, źródeł obrażeń, bossowego braku odrzutu, końca runu i replaya. Nie deklarujemy deterministycznego replaya całej starej gry na podstawie testu nowego modułu. Jeśli istnieje trwałe wznawianie, utrwalić stan albo jawnie wyłączyć je dla E0; samo odtworzenie organu nie daje gotowego ataku.

## UX, oprawa i dostępność — M194, M203–M204

Trzy informacje: dostępność organu, emiter, wspólna gotowość. Oddzielić strefę wyboru od zasięgu damage. Pokazać jedną prawdziwą trasę/lukę i rozpoznawalne tłumienie, wybrany emiter oraz spokojne „gotowy — czeka na cel”. Bez nowego stałego panelu sieci, ukrytego autopilota i fałszywego „ocalonego HP”.

Hierarchia: koniec runu/krytyczne Wrota → telegraphy → obowiązkowe modale → emiter/tłumienie → wskazówki/statystyki. Maksymalnie trzy kontekstowe wskazówki na ekspozycję, około 4 s aktywnego czasu lub do wykonania warunku; bez zaległej kolejki po menu. Rejestrować ekspozycję i pomoc moderatora, pamięć nauki E0 odrębna od profilu i kolejnej próby. Mikrocopy EN/PL z [§13 PRD](../../prd/015-zywe-pieklo.md#sec-13), przez aktualną lokalizację, bez tekstów w runtime.

E0: proste tymczasowe kształty i istniejący Pulse, produkcja atlasu należy do M203. V1: organiczny organ i żyła bez stałego pierścienia oraz tekstowej etykiety stanu; działanie pozostaje sygnalizowane reakcją organu i żyły, krótkimi hintami, VFX castu oraz pojedynczymi dźwiękami. Mute i reduced motion zachowują czytelną reprezentację. Nie przemalowywać areny ani anatomii.

V1 dodaje krótki wiersz na karcie Pulse, kompaktowy odczyt emitera/cooldownu i podporządkowany Wrotom znacznik organu poza ekranem. HUD nie powtarza tekstowo stanu połączenia ani tłumienia. Kamera nie skacze do połączenia. Opcjonalną statystykę wyniku z §10.6 odkładamy poza obowiązkowy zakres: diagnostyka ma już dane castów, brak osobnego wyniku za spam selekcją.

Doprecyzowanie 2026-09-14: wymóg landscape i blokada obrotu dotyczą rozpoznanych urządzeń mobilnych. Wąskie lub pionowe okno desktopowe nie blokuje startu ani walki, także w E0/V1. Na mobile w portrait techniczna blokada zatrzymuje aktywny czas; obrót nie zmienia punktów świata, cooldownu, seeda ani naliczonego czasu wejścia. Dotyk nie jest przechwytywany przez organ, powrót z modala/orientacji nie powoduje phantom input. Diagnostyczne przyciski ≥44×44 CSS px, tekst skalowalny, poza kciukiem/joystickiem. Fizyczne iOS Safari oraz Android Chrome pozostają bramką V1.

## Parametry, bezpieczeństwo i walidacja

Jedna centralna konfiguracja nowych parametrów i `balanceRevision`; kolejność strojenia: czytelność/ergonomia → położenie/luka/geometria → efekt bojowy. Jedna rodzina parametrów na rewizję z uzasadnieniem. Bez dodatkowego damage, cooldownu, kosztu i pasywnego zanikania żył.

Tryb ustalany przed startem, niemutowalny w próbie. Zwykły build `off` do odbioru V1, z minimalną kompatybilną ścieżką Pulse. E0 izoluje wszystkie produkcyjne nagrody, rekordy, odkrycia i próby; nie zmienia schematu profilu. Nie dodaje zależności, backendu i telemetrii publicznych graczy.

Pełne wymagania eksperymentu, pomiarów i przypisanie T01–T44: [kontrakt badania i walidacji](hell-roots-experiment.md). Każdy milestone wymaga adekwatnej walidacji, a cały przebieg końcowej walidacji integracji. Zamieszczony w PRD przykładowy blok wykonawczy nie uruchamia implementacji ani subagentów podczas planowania. Brak wymaganych dostępnych kontroli lub nierozwiązane regresje nie pozwalają nadać `done`; zewnętrzne badania i fizyczny sprzęt są poza przebiegiem według HR-D08.
