# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

PRD 007 dodaje pełną, prostą oprawę animacji, VFX i proceduralnego audio bez redesignu istniejących assetów i bez zmiany mechaniki. Realizacja zaczyna się od Lewiatana i standardowych przeciwników, następnie obejmuje pomiot i Gabriela, Corruption, Gate Fortifications, UI oraz arenę. Geometryczne telegraphy są usuwane wyłącznie razem z gotowym zastępującym VFX; zachowanie ich mechanicznych timerów jest obowiązkową regresją.

Źródła planu: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md) oraz [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md). Milestone'y 87–105 są ukończone po automatycznej walidacji, review i zaakceptowanym ręcznym smoke; M106 jest `planned`.

### Milestone 87 — Animowany Lewiatan i fundament prezentacji

- **Status:** `done`.
- **Cel:** dostarczyć pierwszy kompletnie animowany aktor jako pionowy przekrój wspólnego runtime'u.
- **Zakres:** typowany manifest obrazów/sprite sheetów, definicje animacji, priorytet stanów, reset poolingu, showcase deweloperski oraz idle/move/bazowy attack/hit/death Lewiatana z VFX i audio.
- **Kryteria akceptacji:** showcase wymusza pięć stanów; pauza i restart nie zostawiają tweenów ani cue; bazowy atak zachowuje obecny moment trafienia, obrażenia i hitbox.
- **Poza zakresem:** upgrade'y ścieżek, przeciwnicy i finalne UI.
- **Walidacja:** celowane testy manifestu, priorytetu/resetu/pauzy, smoke desktop i mobile showcase oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** bazuje na statycznej sylwetce Lewiatana; wspólny kontrakt nie może wymusić identycznej liczby klatek na kolejnych rodzinach.

### Milestone 88 — Gluttony

- **Status:** `done`.
- **Cel:** zastąpić abstrakcyjne efekty całej rodziny Gluttony spójną animacją, VFX i audio.
- **Zakres:** Devouring Maw, Feast of Flesh, Bottomless Stomach, Ruptured Belly i Second Mouth wraz z rangami, Awakens/Ascendant i warstwami mutacji.
- **Kryteria akceptacji:** każda dyskretna akcja ma wykonanie i rezultat; pasywne progi mają reakcję; wielocelowy Devour nadal tworzy jeden batch i nie zmienia obecnych liczb.
- **Poza zakresem:** Feeding Tentacles i Brood Feast, realizowane z rodzinami zależnymi.
- **Walidacja:** showcase wszystkich rang, regresja Devour batch/timing, ręczny smoke Gluttony oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; VFX nie może zasłaniać stożka działania bardziej niż wymaga akcja.

### Milestone 89 — Abyss

- **Status:** `done`.
- **Cel:** nadać pełną oprawę atakom macek i ich wariantom.
- **Zakres:** Grasp of the Abyss, Many-Armed Horror, Drag Them Below, Abyssal Reach, Eyes of the Deep i Feeding Tentacles wraz z Awakens/Ascendant.
- **Kryteria akceptacji:** liczba widocznych ataków odpowiada aktywnym mackom; chwyt, przyciągnięcie i przekazanie do paszczy są odrębne; targety, cooldowny i displacement pozostają bez zmian.
- **Poza zakresem:** Tentacled Brood oraz ofensywa Abyssal Dominion.
- **Walidacja:** showcase rang i hybrydy, regresja celów/cooldownu/przyciągnięcia, smoke pełnego Abyss oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87 i integruje Feeding Tentacles z efektami M88 bez duplikowania Devour.

### Milestone 90 — Piechota krucjaty

- **Status:** `done`.
- **Cel:** ożywić stale obecne role kontaktowe.
- **Zakres:** Penitent, Crusader i Templar: idle, move, atak na Lewiatana/Wrota, hit i death oraz rodzinne cue.
- **Kryteria akceptacji:** trzy role mają komplet występujących stanów; Templar zachowuje klasę elite i odporności; pooling resetuje śmierć i hit flash.
- **Poza zakresem:** role dystansowe, Paladin, Siege Engine i Gabriel.
- **Walidacja:** showcase trzech ról, smoke ataku obu celów, test resetu puli i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; animacja śmierci nie może opóźnić nagrody Souls ani zwolnienia logicznego celu.

### Milestone 91 — Longbowman

- **Status:** `done`.
- **Cel:** dostarczyć kompletny wzorzec animowanego przeciwnika dystansowego.
- **Zakres:** idle/move/attack/hit/death, naciągnięcie i strzał, rasterowy pocisk, trafienie oraz zastąpienie liniowego telegraphu.
- **Kryteria akceptacji:** brak starej linii ostrzegawczej; pocisk ma osobny start i impakt; `telegraphMs`, trajektoria, obrażenia i limity puli pozostają identyczne.
- **Poza zakresem:** strefy Priest/Exorcist i pozostałe role.
- **Walidacja:** showcase, regresja wykonania po `850 ms`, smoke dużej liczby pocisków desktop/mobile i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; zaakceptowany brak czytelnego telegraphu zwiększa trudność uniku.

### Milestone 92 — Priest i Exorcist

- **Status:** `done`.
- **Cel:** zastąpić abstrakcyjne strefy dwóch ról wsparcia pełną prezentacją casterów.
- **Zakres:** komplet stanów obu ról, Priest support/consecration, Exorcism, utrzymujące się VFX stref, rezultaty oraz audio.
- **Kryteria akceptacji:** support, consecration i Exorcism są odrębne; stare okręgi ostrzegawcze znikają; czas, promień, ticki, suppression i limity stref są niezmienione.
- **Poza zakresem:** Corruption VFX i Paladin.
- **Walidacja:** showcase trzech zdolności, regresje stref/suppression, smoke nakładania limitów i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; utrzymujący się VFX nie może sugerować innego promienia działania.

### Milestone 93 — Paladin i Siege Engine

- **Status:** `done`.
- **Cel:** ożywić ciężkie role i ich akcje o dużym wpływie.
- **Zakres:** komplet stanów Paladina i machiny, charge-impact, siege-impact, smugi, impakty, zastąpienie telegraphów i audio.
- **Kryteria akceptacji:** szarża oraz ostrzał są rozpoznawalne; stare linie/okręgi znikają; czasy, zasięgi, slow, obrażenia Lewiatana/Wrót i moment impaktu pozostają bez zmian.
- **Poza zakresem:** Gabriel i fortyfikacje Wrót.
- **Walidacja:** showcase obu ról, regresje charge/siege, smoke ataku Wrót i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; duże impakty muszą zachować czytelność przy wielu przeciwnikach.

### Milestone 94 — Cykl życia pomiotu

- **Status:** `done`.
- **Cel:** zastąpić współdzieloną ikonę czterema żywymi typami jednostek pomiotu.
- **Zakres:** Larva, Parasite, Hellspawn i Imp; maturing/seeking/hunting, narodziny, ruch, atak, hit, death/despawn oraz Brood Within, Parasitic Birth i Broodmother.
- **Kryteria akceptacji:** każdy typ ma odrębny asset i właściwe stany; limity, infekcja, dojrzewanie i suppression pozostają bez zmian; pooling resetuje typ i animację.
- **Poza zakresem:** ofensywne upgrade'y i hybrydy domykane w M95.
- **Walidacja:** showcase czterech typów, regresje lifecycle/poolingu/suppression, smoke mobile limitu pomiotu i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87 oraz ukończenia standardowych przeciwników M90–M93 zgodnie z kolejnością produktu.

### Milestone 95 — Ofensywa Hellspawn i hybrydy

- **Status:** `done`.
- **Cel:** domknąć oprawę ścieżki Hellspawn oraz hybryd zależnych od pomiotu.
- **Zakres:** Infernal Spines, Living Carcass, Brood Feast, Tentacled Brood, ataki pomiotu, infekcja, eksplozja śmierci oraz Awakens/Ascendant.
- **Kryteria akceptacji:** kolec, infekcja, narodziny i eksplozja mają odrębne VFX/cue; provenance, liczba celów, szanse, obrażenia i Corruption pozostają bez zmian.
- **Poza zakresem:** Infernal Brood jako specjalizacja Corruption.
- **Walidacja:** showcase wszystkich akcji, regresje provenance/limitów, smoke czystego i hybrydowego buildu oraz `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M89 i M94; reakcje łańcuchowe wymagają limitowania VFX i audio.

### Milestone 96 — Sir Gabriel

- **Status:** `done`.
- **Cel:** nadać bossowi pełną oprawę wejścia, walki, przejścia fazy i śmierci.
- **Zakres:** entry, idle/move/hit/death, charge, wide-strike, aura, beam, escort, phase-two purge i rodzinne audio.
- **Kryteria akceptacji:** cztery ataki i purge są odrębne; stare geometryczne telegraphy znikają; sekwencja, `telegraphMs`, obrażenia, immunitety, escort i wynik runu pozostają bez zmian.
- **Poza zakresem:** rebalans bossa i nowe ataki.
- **Walidacja:** showcase obu faz, regresje czterech ataków/purge/defeat finalizer, smoke walki i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87 i standardowych ról eskorty M90–M93; brak telegraphów może mocno podnieść trudność finału.

### Milestone 97 — Crimson Dominion

- **Status:** `done`.
- **Cel:** zwizualizować wszystkie aktywne rezultaty krwawej specjalizacji.
- **Zakres:** aktywność na Corruption, regen, leczenie po śmierci, redukcja obrażeń i przejście progu 70% wraz z audio.
- **Kryteria akceptacji:** leczenie ciągłe i po śmierci są rozróżnialne; VFX respektuje Exorcism i progi; wartości oraz cooldown leczenia pozostają bez zmian.
- **Poza zakresem:** dwie pozostałe specjalizacje i bazowa animacja areny.
- **Walidacja:** showcase progów 5/20/40/70, regresja leczenia/tłumienia, smoke Crimson i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; częste leczenie wymaga grupowania cue.

### Milestone 98 — Abyssal Dominion

- **Status:** `done`.
- **Cel:** zastąpić abstrakcyjne szczeliny i wpływ Otchłani pełną oprawą.
- **Zakres:** aktywność zasięgu/ruchu, rift, przyciągnięcie i próg 70% wraz z VFX i audio.
- **Kryteria akceptacji:** rift ma narodziny, aktywność i zanik; stary okrąg znika; promień, tick, pull, odporności i limity puli pozostają bez zmian.
- **Poza zakresem:** Abyss jako ścieżka upgrade'ów z M89.
- **Walidacja:** showcase progów i riftu, regresja poolingu/pull, smoke Abyssal i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; VFX szczeliny nie ma obowiązku ujawniać dokładnego promienia.

### Milestone 99 — Infernal Brood Corruption

- **Status:** `done`.
- **Cel:** nadać pełną oprawę ogniowi, Impom i kolcom specjalizacji Corruption.
- **Zakres:** ogień na Corruption, narodziny Impa po śmierci, spikes i próg 70% wraz z VFX/audio.
- **Kryteria akceptacji:** ogień, narodziny i spikes są odrębne; stary rysunek kolców znika; szanse, obrażenia, progi, suppression i limity są niezmienione.
- **Poza zakresem:** upgrade'y Hellspawn z M94–M95.
- **Walidacja:** showcase progów i trzech efektów, regresje spawnów/limitów, smoke Infernal i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M94; równoczesne Impy i spikes muszą mieścić się w budżecie mobile.

### Milestone 100 — Ogniste fortyfikacje Wrót

- **Status:** `done`.
- **Cel:** ożywić obszarowe fortyfikacje ognia.
- **Zakres:** Hellfire Moat, Flames of Retaliation i Infernal Pulse dla rang I–III oraz Ascended, z VFX i audio.
- **Kryteria akceptacji:** trzy fortyfikacje są rozpoznawalne; rangi/Ascended zmieniają intensywność zgodnie z działaniem; cooldowny, obrażenia, zasięgi i targety pozostają bez zmian.
- **Poza zakresem:** Artillery, Hellwatcher i fortyfikacje kontroli.
- **Walidacja:** showcase wszystkich rang, regresje runtime'ów, smoke nakładania efektów i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; duże obszary wymagają kontroli overdraw.

### Milestone 101 — Artyleria i Hellwatcher

- **Status:** `done`.
- **Cel:** domknąć oprawę dwóch fortyfikacji pociskowych.
- **Zakres:** Infernal Artillery i Demonic Battlements/Hellwatcher: aktywacja, pociski, trafienia, rangi, Ascended i audio.
- **Kryteria akceptacji:** oba źródła pocisków są odrębne; liczba pocisków odpowiada randze; targety, obrażenia, cooldowny i limity puli są niezmienione.
- **Poza zakresem:** standardowy Longbowman i pozostałe fortyfikacje.
- **Walidacja:** showcase rang, regresje targetowania/liczby pocisków, smoke końcówki i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87 i może współdzielić infrastrukturę pocisków z M91 bez współdzielenia stylu.

### Milestone 102 — Kontrola i sustain Wrót

- **Status:** `done`.
- **Cel:** ożywić fortyfikacje kontroli, leczenia i absorpcji.
- **Zakres:** Chains of Damnation i Soul Furnace wraz z soul wisp, leczeniem, Soul Ward, rangami, Ascended i audio.
- **Kryteria akceptacji:** łańcuch, wisp, leczenie i absorpcja są odrębne; targety, slow, wartości leczenia/wardu i aktywny czas pozostają bez zmian.
- **Poza zakresem:** pierwszy Gate Draft i jego zasady oferty.
- **Walidacja:** showcase rang i wardu, regresje slow/heal/absorption, smoke ataku Wrót i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; powtarzalne leczenie i damage cue wymagają limitowania miksu.

### Milestone 103 — Maw, Brand i stan Wrót

- **Status:** `done`.
- **Cel:** domknąć ofensywę Wrót oraz animację samego celu obrony.
- **Zakres:** Maw Beneath the Gate, Brand of Ruin, reakcja Wrót na trafienie/zniszczenie oraz wspólna Ascension.
- **Kryteria akceptacji:** Maw zastępuje stary telegraph i ma zamknięcie; Brand pokazuje mark/proc; Wrota reagują bez zmiany body; timery, target class, obrażenia i devour pozostają bez zmian.
- **Poza zakresem:** UI Gate Draftu z M104.
- **Walidacja:** showcase rang/Ascended, regresje Maw/Brand/body, smoke zniszczenia Wrót i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87; usunięcie czytelnego telegraphu Maw jest zaakceptowaną zmianą trudności.

### Milestone 104 — Animowany HUD i modale

- **Status:** `done` — implementacja, poprawki z review, automatyczna walidacja, review `APPROVED` i ręczny smoke ukończone.
- **Cel:** ożywić interfejs bez zmiany przepływu decyzji.
- **Zakres:** reakcje HUD, level-up, Corruption choice, Gate Draft, pauza, transformacja, phase announcement i ResultScene.
- **Kryteria akceptacji:** każdy ekran ma wejście/reakcję/wyjście odpowiednio do przepływu; wejście jest dostępne bez dodatkowego potwierdzenia; mobile portrait Gate Draft zachowuje `100dvh`, safe area i priorytet.
- **Poza zakresem:** redesign layoutu i nowe opcje ustawień.
- **Walidacja:** kontrolowane smoke klawiatury/gamepada/touch, desktop/mobile portrait/landscape, test kolejki modali i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M87 i M100–M103 dla pełnej prezentacji Wrót; tweens nie mogą blokować interakcji.

### Milestone 105 — Żywa arena i obiekty świata

- **Status:** `done` — implementacja, poprawki z review, automatyczna walidacja, review `APPROVED` i ręczny smoke ukończone.
- **Cel:** ożywić tło runu i domknąć wspólne elementy środowiska.
- **Zakres:** subtelna atmosfera areny, ruch Souls, Corruption terrain i przejścia Living Hell/Infernal Growth/Hell Claims All.
- **Kryteria akceptacji:** tło i obiekty świata wyraźnie żyją, ale nie zasłaniają walki; Souls zachowują pooling/ledger; progi Corruption nie zmieniają pokrycia ani czasu aktywnego.
- **Poza zakresem:** nowa mapa, pogoda wpływająca na mechanikę i redesign areny.
- **Walidacja:** showcase progów i Souls, smoke pełnego przejęcia areny, pomiar reprezentatywnego overdraw desktop/mobile i `./scripts/verify.sh`.
- **Ryzyka i zależności:** zależy od M97–M99; stały ruch tła musi mieć najniższy koszt i priorytet wizualny.

### Milestone 106 — Pełne pokrycie i końcowy polish

- **Status:** `planned`.
- **Cel:** potwierdzić kompletność PRD 007 w rzeczywistym runie i usunąć pozostałości starej prezentacji.
- **Zakres:** audyt macierzy, usunięcie pozostałych abstrakcyjnych rysunków/telegraphów, strojenie intensywności VFX i miksu proceduralnego audio, końcowe poprawki poolingu oraz preloadu.
- **Kryteria akceptacji:** każdy wymagany wiersz macierzy ma dowód w showcase i grze; brak osieroconych efektów lub brakujących assetów; mechanika i telemetria pozostają zgodne; reprezentatywna końcówka osiąga 60 FPS desktop i minimum 30 FPS mobile.
- **Poza zakresem:** rebalans wynikający z braku telegraphów, muzyka, nagrane audio i tryb ograniczonego ruchu.
- **Walidacja:** pełny run desktop, smoke mobile landscape i Gate Draft portrait, pomiar końcówki, kontrola rozmiaru/preloadu, `./scripts/verify.sh` oraz niezależne review całego PRD 007.
- **Ryzyka i zależności:** zależy od M87–M105; wykryta luka wraca do milestone'u właściciela zamiast być ukrywana przez ogólny fallback.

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
