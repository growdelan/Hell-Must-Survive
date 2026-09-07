# Specyfikacja techniczna

## Cel

- PRD 010 (`implemented`) dodaje poziomą meta-progresję Lewiatana ponad opublikowanym `v0.8.5`: lokalny profil, Żar, sześć wariantów pierwszego Awakens, trzy dobrowolne Pakty oraz fundament wielu Kręgów bez wzmacniania bazowego runu. Kontrolowaną kwalifikację M130 i granice dowodów opisuje [`docs/spec/prd-010-m130-qualification.md`](docs/spec/prd-010-m130-qualification.md).
- Użytkownicy: gracze lubiący krótkie runy, eskalację mocy, eksperymentowanie z buildami, groteskową tematykę oraz grę w przeglądarce na desktopie lub telefonie.
- Oczekiwany rezultat: wymagający, atrakcyjny wizualnie, około 15-minutowy run z trwałą pętlą `run → Żar → odblokowanie → konfiguracja → kolejny run`, która zwiększa regrywalność przez odblokowywane wzmocnienia Awakens i dobrowolną trudność.
- Poza zakresem: drugi demon i arena, faktyczna zawartość Drugiego Kręgu, alternatywne Ascendant, stałe buffy, konta i cloud sync, czwarta główna ścieżka Corruption, `Crusade Adaptation`, pełny gameplay portrait, ręczne ataki, wrapper desktopowy, Steam, natywne wydanie macOS, telemetria publicznych graczy oraz zewnętrzny backend.

- M134 (decyzja użytkownika 2026-09-05): profilowe aury zastępują noszone na głowie Korony Zdobywcy (Kość/Ametyst/Żar). Zachowane identyfikatory i progi odblokowań; bez wpływu na mechanikę. Kontrakt: [mistrzostwo i kosmetyka](docs/spec/prd-010-meta-progression.md#mistrzostwo-i-kosmetyka).

## Przyrost PRD 012

- M151: [plan produkcji i materiały do odbioru](docs/validation/m151/README.md), 12 arkuszy / 10,8125 MiB RGBA; kierunek zaakceptowany 2026-09-06; łańcuch wyłącznie Wrota–ofiara, błędne połączenie z Lewiatanem na planszy wyłączone z akceptacji.

- Trzy automatyczne synergie istniejących składników: Rozżarzone Łańcuchy (Chains + Moat), Uczta Bastionu (Devouring Maw + Soul Furnace), Zarodniki Zagłady (Brood Within + Infernal Brood). M151: kierunek odebrany; M152–M158 done; końcowa samoocena w docs/validation/roadmap-review/review-final.md. [Dowody paczki](docs/validation/m152/README.md).
- Cel: różnorodne decyzje buildu i widowiskowe interakcje Wrót, Lewiatana i terenu. Bez nowych kart, ekonomii meta i trwałego katalogu odkryć. Receptury/podgląd w UI, finalne rastry/SFX i pełna kwalifikacja należą do zakresu.
- [Kontrakt mechanik, integracji i walidacji](docs/spec/prd-012-synergies.md), [animacje i audio](docs/spec/prd-012-synergies-presentation.md), [PRD](prd/012-synergie-piekielne.md). Liczby są startową propozycją, nie wynikiem playtestu. Implementacja trzech efektów nie zamyka późniejszych etapów UI, diagnostyki i kwalifikacji.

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
- Bazowa oferta nie zawiera rerolli, banish ani skip; meta-progresja nie dodaje niczego do losowej puli kart.
- Szczegółowy katalog kart, ról przeciwników i faz znajduje się w kanonicznym GDD.

### Meta-progresja Lewiatana PRD 010

- M133: zaakceptowane ulepszenia zastępują sidegrade'y. Warianty za 180/500 dają trwały bonus od pierwszego Awakens do końca runu, również po Ascendant; bazowy run bez zakupów bez zmian. Drugie Serce / Wieczny Głód wzmacniają HP i Devour, Pancerz Otchłani / Władca Głębin dają redukcję obrażeń i dodatkowe macki, Rozkwit Miotu / Piekielny Rój wzmacniają armię. Dokładne wartości i zasady puli opisuje [kontrakt M133](docs/spec/prd-010-meta-progression.md#ulepszenia-m133). Ceny, identyfikatory zakupów i salda zachowane. Dawny budżet M130 jest diagnostyką; `variantBalanceQualified: false` do playtestów.

- M132: bazowy Żar za porażkę wynosi 0 przed 3:00, 5 od 3:00, 10 od 7:00 i 20 po dotarciu do Gabriela; zwycięstwo daje 100. Bonusy pierwszego wyniku/Awakens/Ascendant/zwycięstwa to 5/10/15/20. Pakty zachowują +8% bazy za rangę; ceny 180/500 i istniejące profile pozostają bez zmian. Cel to dłuższy grind premiujący zwycięstwa; dawne cele 2–3 runy / 6 h są historyczne, a nowe tempo wymaga playtestu.

- M131: Kuźnia korzysta z tła Wrót menu, istniejącego portretu Lewiatana i ilustracji kart. Działy Przebudzenia/Pakty/Mistrzostwo rozdzielają zadania; Przebudzenia pokazują trzy warianty jednej wybranej ścieżki. Podsumowanie wyposażenia i Potępienia pozostaje widoczne. Zakupy i zmiana wyposażenia są osobnymi akcjami; ceny i mechaniki pozostają bez zmian. M134 zastępuje panel aury Koroną Zdobywcy: animowany portret idle, podgląd trzech odmian i porównanie bez zmiany wyposażenia; reset postępu ma osobny wyróżniony panel oraz zachowuje potwierdzenie.

- Pierwszy run świeżego profilu zachowuje `Infernal Rebirth`, Potępienie 0 i cały balans `v0.8.5`.
- Formalne zwycięstwo albo porażka rozlicza Żar dokładnie raz; incomplete, odświeżenie i narzędzia deweloperskie nie wypłacają trwałej nagrody.
- Kuźnia odblokowuje się po pierwszym formalnym wyniku. Sześć jawnych wariantów pierwszego Awakens wymaga osiągnięcia ścieżki i trwałego zakupu; zakup nie wyposaża wariantu automatycznie.
- Tylko pierwsza ścieżka osiągająca Awakens uruchamia wybrany efekt mechaniczny. Kolejne Awakens pozostają wizualne, a Ascendant nie zmieniają zachowania.
- Pierwsze zwycięstwo odblokowuje rangę I Paktów `Broken Bastion`, `Blood Price` i `Unbroken Champion` oraz prawo przyszłego Drugiego Kręgu. Potępienie jest sumą rang `0–9`.
- Żar i Pakty są globalne dla przyszłych demonów; warianty, loadout i mistrzostwo są przypisane do demona, a rekordy Potępienia do demona i Kręgu.
- Pełny kontrakt profilu, ekonomii, wariantów, Paktów, replayu i walidacji: [`docs/spec/prd-010-meta-progression.md`](docs/spec/prd-010-meta-progression.md).

### Piekielna oprawa UI — PRD 011 (implemented)

- M135 ma [makiety kierunku UI](docs/design/m135/README.md) zaakceptowane 2026-09-05: Georgia/system-ui, ramy z żelaza i kości, Corruption na dole HUD-u, osobny fokus i wyposażenie; bez nowych rastrów, fontów i zależności. Portret Lewiatana korzysta z pełnej klatki idle aktualnej animacji. Kierunek wdrożony w M136/M137/M144: HUD, karty podczas runu i pauza; M138–M140 obejmują teraz także Kuźnię, Przebudzenia, Pakty i Mistrzostwo. M141–M143 obejmują menu, ilustrowany poradnik z zachowaniem całej treści i zwiniętą do ikony kontrolę audio; ustawienia i odtwarzanie bez zmian. M145–M146 zamykają oprawę wyniku i odbiór UI: osobne panele statystyk/Żaru, wyróżniona wypłata, kontrolki dotykowe i ograniczenie ruchu; bez zmiany settlementu i replayu. [Walidacja i pomiary](docs/spec/prd-011-m145-m146-validation.md), z ograniczeniami sprzętowymi; P2 porównywalności pomiarów z późniejszej samooceny autora poprawione i zweryfikowane, bez ponownego review.
- Plan M135–M146 ujednolica HUD, karty, Kuźnię, menu, poradnik, audio, pauzę i wynik w kierunku obsydianu, nadpalonego żelaza, kości i żaru. Zaakceptowane makiety pozostają wzorcem kolejnych ekranów.
- Bez zmian mechanik, ekonomii, profilu, replayu i sterowania. Phaser 3 i istniejące nakładki DOM pozostają; plan nie dodaje zależności. Kierunek, granice i macierz odbioru: [kontrakt PRD 011](docs/spec/prd-011-infernal-ui.md).

- M147: Władca Głębin (`event-horizon`) używa dwóch lustrzanych organicznych macek PNG zamiast fioletowych łamanych. Grafika współdzielona, bez zmian mechanik; pozostałe warianty mają już oprawę rastrową. [Kontrakt, pochodzenie i walidacja](docs/spec/m147-awakens-tentacles.md).

- M148: duży desktopowy canvas (od 1100 CSS px szerokości) wyświetla stały HUD w skali 78%, zakotwiczony przy krawędziach. Dotyczy HP, czasu/Souls, Corruption i informacji przy Wrotach; w mniejszych oknach skala wynosi 100%. Resize aktualizuje grupy bez zmiany mechanik, kart wyboru i pauzy.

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

### Wydania v0.8.1–v0.8.5 — ukończone poprawki i oprawa

- M112–M117 zamknęły poprawki restartu, geometrię i omijanie Wrót, wycofany wskaźnik zasięgu, oprawę Gate Draft oraz animację Hellfire Moat. Historia wykonawcza: [`docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md`](docs/archive/roadmap/v0.8.1-v0.8.2-milestones-112-117.md); aktualny kontrakt oprawy M116: [`docs/spec/m116-gate-draft-art.md`](docs/spec/m116-gate-draft-art.md), M117: [`docs/spec/m117-hellfire-moat-animation.md`](docs/spec/m117-hellfire-moat-animation.md).
- M118 dodał zakładki `JAK GRAĆ` i `O GRZE`; kontrakt: [`docs/spec/m118-start-screen-info.md`](docs/spec/m118-start-screen-info.md), historia: [`docs/archive/roadmap/v0.8.3-milestone-118.md`](docs/archive/roadmap/v0.8.3-milestone-118.md).
- M119 zachowuje pełny obrys Wrót dla mobków i fortyfikacji, a dla Lewiatana używa podstawy `246×80`, offset Y `+86`, wraz z lokalnym zasłanianiem postaci. M120 dostarcza klatkowe Infernal Spines z osobną pulą, a M121 animacje Wrót, Corruption i ataków Gabriela bez zmian mechaniki. Kontrakty: [`M119`](docs/spec/m119-leviathan-behind-gate.md), [`M120`](docs/spec/m120-infernal-spines-animation.md), [`M121`](docs/spec/m121-animation-polish.md).
- Szczegóły wykonania, walidacji i publikacji `v0.8.4–v0.8.5`: [`docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md`](docs/archive/roadmap/v0.8.4-v0.8.5-milestones-119-121.md).

## Architektura i przepływ danych

- Kod gry znajduje się w `src/`; `src/main.ts` konfiguruje Phaser, a Vite obsługuje lokalny serwer i statyczny build do `dist/`.
- `StartScene` zarządza responsywną warstwą DOM i świadomym wejściem do gry; `MetaScene` oddziela Kuźnię i przygotowanie od menu startowego. `RunSession` pozostaje autorytatywnym, niezależnym od Phasera modelem, `RunScene` zarządza światem i adapterami, `HudScene` prezentuje snapshot oraz modale, a `ResultScene` pokazuje i rozlicza niezmienny wynik.
- Systemy rozgrywki używają typowanych kontraktów, izolowanych strumieni RNG i jawnej kolejki modali; produkcyjna logika nie wywołuje bezpośrednio `Math.random`.
- `MetaProfileV1` i settlement są czystą domeną w `src/meta/`; adapter `Storage` zapisuje jedną wersjonowaną wartość, działa fail-open i jest udostępniany scenom przez kontroler aplikacyjny. `RunMetaConfig` jest niezmiennym wejściem runu, a profil nie jest czytany przez logikę walki.
- Istniejący numeryczny `RunSession.runId` pozostaje lokalnym identyfikatorem domeny; osobny losowy `settlementId` chroni trwałe rozliczenie przed powtórzeniem. Replay kopiuje pełną konfigurację i seed, lecz otrzymuje nowy settlement.
- Lokalna telemetria obserwuje granice domeny w trybie deweloperskim, działa fail-open i nie zmienia stanu runu, RNG ani statycznego buildu produkcyjnego.
- Prezentacja PRD 007 używa typowanego manifestu obrazów i sprite sheetów, priorytetowego kontrolera stanów oraz limitowanych puli VFX; klatki animacji nie sterują logiką ani momentem obrażeń.
- Prezentacja PRD 008 wyznacza bezstanowy wariant bazowego rastra Wrót z `RunSnapshot.gateHp/gateMaxHp`; statyczny obiekt zachowuje pełny korpus `246×228` z offsetem Y `+12` (M113), a `ResultScene` odtwarza zniszczony wariant z niezmiennego wyniku `gate-destroyed`. M119 dodaje niewidoczny prostokąt ze statycznym ciałem `246×80` tylko dla Lewiatana, usuwany przy zamknięciu sceny. W `POST_UPDATE` ustalana jest lokalna relacja postaci do Wrót, bez zmiany geometrii mobków i walki.
- Szczegółowa mapa scen, przepływ danych, kontrakty wewnętrzne, systemy, reguły brzegowe oraz narzędzia deweloperskie znajdują się w [`docs/spec/system-architecture.md`](docs/spec/system-architecture.md).

- Dodatkowy zakres 2026-09-07: [panele Build/Synergie i trwałe odkrycia](docs/spec/run-collection.md) zastępują tekstową listę buildu i katalog w pauzie; odkrycia sumują się między runami, aktywność wymaga bieżącego combo.

## Decyzje techniczne

- M155–M156 (v0.12.0, końcowa samoocena APPROVED): wspólny katalog/evaluator zasila podgląd kart i panel Synergie; po dodatkowym zleceniu katalog maskuje nieodkryte składniki i zapisuje odkrycia między runami, rozróżniając je od aktualnego posiadania; wynik kopiuje liczniki synergii. Trace v1 ma kompatybilne rozszerzenie `enemy-damage`/`synergies`, kohorta `prd-012-m156-v1`, jedno skuteczne trafienie na hitId i oddzielne grupowanie synergii. Brand zawiera się w trafieniu, bez ponownego dodania do rejestru obrażeń zadanych. Starsze trace ujawniają brak danych. Developerskie `?synergies=off` oraz cztery presety służą porównaniom; produkcja ignoruje przełącznik. Developerskie `?synergyPreset=chains` daje na starcie obie fortyfikacje I rangi do ręcznej próby Rozżarzonych Łańcuchów. Bez nowych zależności. [Kontrakt diagnostyki i dowody](docs/validation/m156/README.md).
- M157: po 31 kontrolowanych próbach i potwierdzonym pilotażu pięciu osób zachowujemy wartości synergii; brak alarmu udziału obrażeń >20% i permanentnej osłony. Nie rozszerzamy tego wyniku na globalny balans bazowych fortyfikacji. [Kwalifikacja i ograniczenia](docs/validation/m157/README.md).

- Synergie: zasięg Uczty korzysta z obrysu Wrót jak bazowy Piec; osłona jest dodawana po rozliczeniu obrażeń kroku. Boss używa istniejących skal źródeł Gate dla Łańcuchów/Uczty i spawned-autonomous dla larwy. Efektywne obrażenia wraz z Brand należą do pojedynczego licznika synergii, bez dodatkowego zapisu Gate. Finalne PNG/OGG w `public/assets/synergies/`, bez nowych zależności runtime; źródła, prompty i pakowanie w raporcie M152.

- PRD 012 (M152–M154 implemented): mały typowany evaluator i runtime synergii przy istniejącej domenie progresji, bez nowych zależności. Zdarzenia wyników akcji sterują logiką i prezentacją; osobne ograniczone pule logiczne/VFX, provenance bez rekurencji, brak dodatkowych losowań i zmian profilu meta. Szczegóły w kontrakcie PRD 012.

- M150 / v0.11.1: efekty podłoża mają warstwę 0.55 (grunt fosy 0.53), pod ciałem Lewiatana także za Wrotami. Zasłanianie wymaga przecięcia aktualnych obwiedni rastrów i położenia powyżej podstawy Wrót. Korekta v0.11.2: Wrota zachowują pełną nieprzezroczystość i mogą zasłaniać gracza; kolizje i mechanika pozostają bez zmian.

- M149: pełny ekran przez natywny Fullscreen API (fallback WebKit), bez zależności. Celem jest `document.documentElement`, aby objąć canvas, panele DOM i globalne audio. Jeden globalny przycisk przy głośniku, dostępny w menu, runie, pauzie i panelach, uruchamianie wyłącznie po geście użytkownika; stan z wydarzeń przeglądarki, obsługa odmowy i niedostępności. Bez automatycznego wznowienia runu, blokady orientacji i PWA. Phaser FIT zachowuje proporcje 16:9; po zmianie fullscreen odświeżamy skalę. Kontener gry przycina przepełnienie, aby stary rozmiar canvasa nie rozszerzał mobilnego viewportu podczas obrotu. Przełączenie i odmowa zachowują fokus przycisku; przycisk ma wyłącznie ikonę 44×44 px z zachowaną nazwą dostępną, obok głośnika (8 px odstępu po jego lewej stronie), we wszystkich scenach i rozmiarach widoku. Globalny kontroler jest usuwany przy zamknięciu aplikacji, a nie przy zmianie sceny. Esc pozostaje systemowym wyjściem z fullscreen; wyjście ustawia ręczną pauzę runu, również gdy przeglądarka nie dostarczy klawisza do gry. P przełącza pauzę także w fullscreen; wejście nie zmienia pauzy. Fizyczne urządzenia iOS wymagają odbioru sprzętowego.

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
- PRD 010 używa natywnego `localStorage` przez wstrzykiwany adapter i nie dodaje zależności runtime. Zakup lub settlement tworzy cały nowy profil i zapisuje go jednym `setItem`; błąd pozostawia poprzedni snapshot autorytatywny.
- Stabilne identyfikatory `demonId`, `circleId` i `arenaId` są danymi profilu oraz wyniku, ale PRD 010 nie buduje ogólnego frameworka aren. UI wyboru Kręgu pojawi się dopiero po zarejestrowaniu co najmniej dwóch dostępnych par.
- Produkcja nie przechowuje obecnie wiarygodnego zwycięstwa; prawo Drugiego Kręgu obejmuje wyłącznie wyniki zapisane od wdrożenia profilu meta.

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
- Kontrakt meta-progresji Lewiatana PRD 010: [`docs/spec/prd-010-meta-progression.md`](docs/spec/prd-010-meta-progression.md)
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
- PRD 010 wymaga regresji identycznego baseline, testów profilu/settlementu/zakupów, smoke Kuźni i przygotowania na wszystkich wejściach, sparowanych prób sześciu wariantów, wszystkich rang Paktów, replayu pełnej konfiguracji i kontroli wypłat M132 i ponownego playtestu tempa odblokowań.

## Otwarte decyzje i TODO

- M130 zakwalifikował startowe liczby Żaru, wariantów i Paktów bez korekty w kontrolowanym modelu domenowym; normalnotempowe sparowane playtesty i sprzętowy smoke pozostają bramką przed publicznym demem.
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
- Ostatnia aktualizacja: 2026-09-06.
- Bieżący plan: PRD 012, M151 odebrany, M152–M158 done; branch `codex/synergie-piekielne`.
- Aktualna baza gry: v0.11.2; PRD 010/011 i M122–M150 wdrożone. Poprzednie wydania pozostają w indeksie ROADMAP.md.
