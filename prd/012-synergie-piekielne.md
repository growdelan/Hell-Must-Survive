# PRD 012 — Synergie piekielne

Status: pierwszy przyrost wydany w v0.12.0; druga trójka wdrożona w worktree (M159–M161). Pierwotna data: 2026-09-06. Baza: v0.11.2, main d1d5aba. Branch: codex/synergie-piekielne.

## Kontekst i problem

Gra ma kompletną pętlę runu, trzy ścieżki Lewiatana, hybrydy, Wrota i specjalizacje Corruption. Kolejne próby mogą jednak prowadzić do podobnych zestawów decyzji. Potrzebujemy widocznych interakcji istniejących systemów, które nagradzają komponowanie buildu i pozycjonowanie oraz dostarczają zapamiętywalnych momentów mocy.

## Ustalenia i założenia

- Użytkownik zlecił nowy branch, szczegółowy PRD, specyfikację i milestone’y wraz z efektownymi animacjami oraz kompletnym zakresem potrzebnym do działania. Obecne zlecenie obejmuje wyłącznie planowanie.
- Zakres przyjęty z zaakceptowanej propozycji: Rozżarzone Łańcuchy, Uczta Bastionu i Zarodniki Zagłady. Pozostałe trzy pomysły początkowo odłożono; zlecenie z 2026-09-07 włącza je do drugiego przyrostu tego samego PRD (poniżej).
- Założenia projektowe: automatyczna aktywacja po zdobyciu składników, bez waluty i nowego draftu; stały poziom efektu synergii; wszystkie trzy mogą działać jednocześnie.
- Wartości liczbowe i budżety assetów są propozycją startową do implementacji i kwalifikacji, nie wynikiem playtestu ani wcześniejszą decyzją użytkownika.
- Pomiot nie ma obecnie modelu HP: „śmierć” w tej propozycji oznacza naturalne wygaśnięcie dorosłego Hellspawna. Nie dodajemy walki przeciw pomiotowi.

## Odbiorcy i cele

Gracze desktop/mobile web, którzy poznali podstawowe ścieżki i chcą eksperymentować. Cel: rozpoznanie przyczyny nowego efektu, co najmniej trzy odmienne powody budowania zestawów i zachowanie uczciwej presji Wrót.

Sukces jakościowy: w pilotażu co najmniej 4 z 5 graczy po zobaczeniu efektu poprawnie wyjaśnia jego dwa składniki, a co najmniej 3 wskazuje inną synergię, którą chce wypróbować. To próg odbioru małej próby, nie dowód retencji populacji.

## Przepływ gracza

1. Gracz zdobywa pierwszy składnik zwykłym sposobem.
2. Karta drugiego składnika przed wyborem pokazuje nazwę synergii i jednozdaniowy efekt. Dotyczy level-up, Gate Draft i wyboru Corruption, niezależnie od kolejności zakupów.
3. Po wyborze komplet aktywuje się raz. Nie powstaje nowy modal ani dodatkowa pauza; po zamknięciu bieżących wyborów pojawia się krótki komunikat i dźwięk.
4. Gracz uruchamia efekt zachowaniem na arenie; jego przygotowanie i rezultat są widoczne.
5. Pauza pokazuje receptury i aktywne efekty. Wynik pokazuje uruchomione synergie oraz ich rzeczywisty wkład.
6. Nowy run zaczyna bez aktywacji i ładunków. Replay zachowuje seed i konfigurację według dotychczasowych reguł.

## Wymagania funkcjonalne

### F1 — Rozżarzone Łańcuchy

Chains of Damnation I + Hellfire Moat I. Rzeczywiste przeciągnięcie celu przez aktywny obszar fosy podpala go; przez krótki czas ruch celu zostawia ograniczone ślady ognia. Ogień nie rani sojuszników. Samo trafienie łańcuchem i teleport celu nie wystarczają.

### F2 — Uczta Bastionu

Devouring Maw I + Soul Furnace I. Bezpośrednie pożarcia Lewiatana przy Wrotach ładują Piec; po osiągnięciu progu następuje zapowiedziana fala obrażeń i mała osłona Wrót. Pożarcia przez Wrota, hybrydy i wtórne proce nie nabijają licznika.

### F3 — Zarodniki Zagłady

Brood Within I + specjalizacja Infernal Brood. Naturalne wygaśnięcie dorosłego Hellspawna na rzeczywiście skażonym, nietłumionym terenie pozostawia kokon. Kokon wykluwa jednorazową larwę uderzeniową. Nie powstaje samopowielająca armia.

### F4 — Informacja i dostępność

Receptury w pauzie są jawne od początku; aktywne i niekompletne stany odróżnia symbol i tekst. Karta pokazuje tylko synergie faktycznie aktywowane danym wyborem. Komunikat nie zasłania zagrożeń i nie przechwytuje wejścia. Mysz, klawiatura, gamepad i dotyk obsługują całą informację bez hover-only. Nie dodajemy trwałej Księgi Potępienia ani migracji profilu.

### F5 — Oprawa

Każda synergia otrzymuje ikonę, własne rasterowe animacje przygotowania/rezultatu, dźwięki i integrację z istniejącymi warstwami świata. Wspólny styl: organiczna tkanka, obsydian, kości, żar; brak płaskich zastępczych kół w finalnym odbiorze. Ograniczenie ruchu redukuje dekoracje, zachowując informację mechaniczną. Wyciszenie SFX jest respektowane.

### F6 — Niezawodność i dane

Aktywny czas, deterministyczne zdarzenia, limity jednostek, brak wtórnych pętli, prawidłowe źródła obrażeń i pojedyncze nagrody za śmierć. Wyłączenie oprawy lub brak wolnych dekoracji nie zmienia wyniku walki. Restart i koniec runu sprzątają wszystkie stany. Statystyki i lokalna telemetria rozdzielają wkład synergii od bazowych źródeł.

## Kryteria akceptacji

- Każda receptura aktywuje się dokładnie raz i w obu kolejnościach zdobywania składników; wyższa ranga nie tworzy duplikatu.
- Trzy efekty działają według kontraktu domenowego, indywidualnie i wspólnie; nie zmieniają ofert, ekonomii Żaru ani reguł bazowych bez spełnionej receptury.
- W finalnym buildzie są kompletne assety, dźwięki, podgląd receptur, komunikat, wynik i diagnostyka; sama mechanika lub sam showcase nie zamykają przyrostu.
- Smoke WebGL/Canvas desktop/mobile obejmuje aktywację, walkę, pauzę, portrait, restart i wynik; brak pageerror, brak zasłaniania telegrafów.
- Kwalifikacja balansu i wydajności ma zapisany wynik, ograniczenia oraz niezależne review przed publikacją.

## Poza zakresem

Pozostałe synergie, nowe karty bazowe, rangi synergii, rerolle, nowe demony/areny, ekonomia meta, system osiągnięć, cloud save, multiplayer, nowa muzyka, zmiana kolizji Wrót i ich nieprzezroczystości, ogólny edytor reguł. Bez commita/pusha w ramach planowania.

## Ryzyka i otwarte kwestie

- Wzmocnienie obowiązkowego zestawu defensywnego: kwalifikować Ucztę także bez efektu synergii i z alternatywną fortyfikacją.
- Wiele efektów przy Wrotach: osobny odbiór czytelności i warstw M150.
- Dostępność fizycznych urządzeń i testerów: zapisać brak jako ograniczenie, nie zastępować wynikiem headless.
- TODO M151: finalne atlasowanie, wybrane assety źródłowe i licencje/proweniencja audio po inwentaryzacji. Kierunek i funkcje są określone; brak gotowych plików na etapie planu.
- TODO M157: zatwierdzić albo skorygować wartości startowe na podstawie normalnotempowych prób. Zmiany poza synergiami wymagają osobnego zakresu.

Specyfikacja: [kontrakt](../docs/spec/prd-012-synergies.md). Plan: [ROADMAP](../ROADMAP.md).

## Rozszerzenie 2026-09-07 — kolejne trzy synergie

Pierwotne zlecenie obejmowało planowanie M159–M161; późniejsze uruchomienie run-roadmap objęło ich implementację i walidację. Szczegółowy [kontrakt drugiej trójki](../docs/spec/prd-012-next-synergies.md) doprecyzowuje propozycje z zadania „pomysły i PRD012” i jest nadrzędny dla tego dodatku wobec historycznych wyłączeń i bramek odbioru powyżej.

- F7 — Paszcza Otchłani: Drag Them Below I + Maw Beneath the Gate I kierują istniejące przyciągnięcia macek ku przygotowywanemu ugryzieniu.
- F8 — Żywa Artyleria: Infernal Artillery I + Infernal Brood tworzą na skażonym terenie jaja krótkotrwałych obrońców.
- F9 — Głód Ruiny: Devouring Maw I + Brand of Ruin I przenoszą piętno po bezpośrednim pożarciu; Ruptured Belly rozszerza obszar transferu.
- Każda synergia zawiera mechanikę, finalną oprawę, SFX, odkrycia i UI, wynik, diagnostykę oraz walidację techniczną agenta. Zachowujemy wdrożony kontrakt trwałej kolekcji zamiast pierwotnego F4 o jawnych recepturach.
- Nie ma milestone’ów ręcznego odbioru, pilotażu ani zatwierdzania animacji. Testy użytkownika po całej implementacji nie są zależnością ani kryterium ukończenia M159–M161. Techniczne błędy nadal blokują ukończenie; publikacja pozostaje osobnym zakresem.
- Poza zakresem pozostają dalsze synergie, nowe bazowe karty, meta, demony/areny i szeroki balans. Liczby dodatku są propozycją startową do technicznej weryfikacji bez obowiązku oczekiwania na playtest człowieka.
