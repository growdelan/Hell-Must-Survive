# PRD 012 — kontrakt synergii

Źródło: [PRD 012](../../prd/012-synergie-piekielne.md). Baza v0.11.2 / d1d5aba. Wydanie v0.12.0 obejmuje zakończone M151–M158: trzy efekty, UI, rozszerzenie trace, kwalifikację i odbiór. [Raport implementacji](../validation/m152/README.md). Wartości poniżej są wartościami zakwalifikowanego kontraktu. Zasady paneli Build/Synergie i trwałych odkryć znajdują się w [kontrakcie kolekcji](run-collection.md). Jednostki przestrzeni: jednostki świata gry, czas: aktywne milisekundy.

Plan kontynuacji M159–M161: [druga trójka synergii](prd-012-next-synergies.md). Jej odrębne zasady realizacji zastępują dla nowego zakresu historyczne bramki ręcznego odbioru z sekcji 8; kontrakt wydanych efektów pozostaje bez zmian.

## 1. Aktywacja i wspólne reguły

| ID | Nazwa | Wszystkie wymagania |
| --- | --- | --- |
| scorched-chains | Rozżarzone Łańcuchy | chains_of_damnation >= I i hellfire_moat >= I |
| bastion-feast | Uczta Bastionu | devouring-maw >= I i soul_furnace >= I |
| doom-spores | Zarodniki Zagłady | brood-within >= I i wybrana specjalizacja `infernal-brood` |

- Aktywacja po zatwierdzeniu dowolnego składnika; jeden wpis stanu i zdarzenie na ID/run. Wszystkie receptury mogą działać naraz. Nie ma punktów ścieżki, kosztu, losowania, dodatkowej oferty ani rozcieńczania obecnej puli.
- Rangi składników nadal rozwijają bazowe zachowanie. Parametry synergii mają jeden poziom; nie mnożą się przez Awakens, Ascendant ani 90% Corruption. Większy bazowy zasięg fosy/Pieca zmienia ich geometrię działania zgodnie z opisem.
- Spadek pokrycia nie wyłącza odblokowanej receptury. Wymagania lokalnego terenu sprawdzane są oddzielnie. Nie występuje usuwanie kart w runie.
- Logika korzysta wyłącznie z aktywnego czasu, stabilnej kolejności zdarzeń i istniejących strumieni RNG; nowe efekty nie potrzebują losowości. Remis celów rozstrzyga stabilne ID.
- Wszystkie obrażenia przechodzą przez istniejący resolver i odporności, w tym zwykłe modyfikatory otrzymywanych obrażeń; nie są ponownie mnożone premiami źródła bazowego. Osobny provenance dla każdej synergii, zachowany przez DOT i śmierć.
- Zabójstwo synergii przyznaje zwykłe Souls i zwykłą plamę zgodnie z obecnymi regułami tłumienia, ale nie inicjuje wtórnych efektów śmierci: narodzin, eksplozji Brand, Corruption ani kolejnej synergii. Nie zmienia to proców źródeł bazowych.
- Brak ratowania zakończonego runu: istniejące pierwszeństwo porażki i zakaz obrażeń/spawnów po końcu obowiązują. Wynik zamyka liczniki raz.

## 2. Rozżarzone Łańcuchy

### Wyzwolenie

Po rozliczeniu przemieszczenia Chains of Damnation zbadać rzeczywiście przebytą trasę środka celu względem aktualnego obszaru obrażeń Hellfire Moat, używając tej samej geometrii co bazowa fosa. Jeśli ruch jest podzielony kolizją, sprawdzić rzeczywiste odcinki, nie prostą przez przeszkodę. Przesunięcie > 1 jednostki i przecięcie/zawieranie w fosie zapala cel. Jeden proc na cel/akcję łańcucha. Boss bez przemieszczenia nie zostaje zapalony; poruszona elita może. Zwykłe chodzenie przez fosę bez łańcucha nie aktywuje synergii.

### Efekt i limity

- Podpalenie 2400 ms; 8 raw damage/s, tick co 400 ms, pierwszy po 400 ms. Snapshot obrażeń przy nałożeniu. Ponowne trafienie odświeża czas bez zwiększenia DPS i bez resetu zegara ticków.
- Ruch zapalonego celu zostawia plamę co minimum 400 ms i po przebyciu minimum 24 jednostek od poprzedniej; pierwsza plama na końcu przeciągnięcia. Maksymalnie 4 plamy na pojedyncze nałożenie. Odświeżenie nie odnawia tego budżetu aż do wygaśnięcia aktualnego podpalenia.
- Plama: promień 24, życie 1600 ms, 6 raw damage/s, tick 400 ms. Nakładające się plamy synergii zadają celowi najwyżej jeden tick na wspólny przedział; DOT podpalenia i jedna plama mogą działać łącznie. Bazowa fosa zachowuje własne obrażenia.
- Maksymalnie 12 logicznych plam i 16 zapalonych celów na run, jednakowo desktop/mobile. Przy limicie nowe nałożenie/plama pomijane deterministycznie, bez usuwania istniejących; licznik odrzuceń w diagnostyce. Śmierć celu kończy emisję, istniejące plamy dożywają końca.
- Exorcism nie tłumi tej synergii fortyfikacji. Ogień nie tworzy ani nie usuwa Corruption, nie rani Wrót/pomiotu/Lewiatana.

## 3. Uczta Bastionu

### Ładowanie

- Kwalifikuje faktyczna egzekucja zwykłego przeciwnika przez bezpośredni Devour Lewiatana (w tym bezpośredni Devour Ascendant), gdy pozycja ofiary w chwili egzekucji jest w aktualnym zasięgu Soul Furnace. Nie wystarcza damage w elitę/bossa.
- Wykluczone: Feeding Tentacles, Maw Beneath Gate, wtórne eksplozje, sama śmierć w pobliżu. Nie ma retroaktywnego naliczania.
- Jeden batch Devour daje najwyżej jeden ładunek niezależnie od liczby ofiar. Wymagane 4 ładunki. Ładunki nie wygasają; widoczne cztery węzły przy Piecu i liczba w pauzie.
- Czwarty ładunek zeruje licznik, rozpoczyna przygotowanie 450 ms. W przygotowaniu i późniejszym cooldownie 8000 ms po impulsie nie przyjmujemy ładunków i nie buforujemy pożarć. Cooldown pokazuje przygaszony symbol.

### Impuls i osłona

- Po 450 ms pojedynczy impuls zadaje 40 raw damage wszystkim legalnym wrogom w promieniu 180 od tego samego anchoru Wrót co bazowe efekty Gate. Bez odrzucenia, pożarcia i leczenia HP. Obszar trafienia odpowiada czytelnemu frontowi animacji w chwili rozliczenia.
- Jednocześnie dodaje 2% aktualnego max HP Wrót do wspólnego Soul Ward, bez przekroczenia efektywnego limitu max(bazowy limit Pieca, 2%). Dla Rank I/II synergia udostępnia 2% pojemności, dla Rank III pozostaje 6%, dla Ascended 10%. Nie ma oddzielnego stosu tarczy ani addytywnego zwiększania limitów.
- Stosować istniejący zanik Soul Ward i restart jego opóźnienia przy rzeczywistym dodatnim doładowaniu. Brak przepełnienia w HP. Wrota z HP <= 0 nie dostają osłony.
- Bazowe leczenie Pieca pozostaje niezależne. Exorcism nie tłumi tej synergii. Premie zakupowych wariantów nie mnożą dodatkowo impulsu i tarczy.

## 4. Zarodniki Zagłady

### Koniec życia pomiotu

Obecny BroodSystem nie ma HP jednostek. Kwalifikuje wyłącznie naturalny timeout dorosłego kind=hellspawn ze źródła standard, devour lub awakens-variant. Nie kwalifikują: dojrzewanie larwy, trafienie pasożyta, imp, eternal-swarm, recykling/reset, usunięcie sceny ani jednostka tej synergii. Zdarzenie musi zawierać przyczynę końca życia, ID generacji instancji, źródło i pozycję sprzed zwrotu do puli; recycledIds samo nie wystarcza.

Punkt musi należeć do faktycznie zajętej komórki Corruption i nie podlegać Exorcism. Globalny bonus progu 70% nie zastępuje skażonej komórki. Próg 5%/wybór specjalizacji wystarcza do receptury; dalsze progi nie mnożą efektu.

### Kokon i larwa

- Globalnie najwyżej jeden przyjęty kokon co 600 ms; brak kolejki zaległych narodzin. Wspólna pula 8 slotów kokon/larwa, oba stany rezerwują ten sam slot aż do końca.
- Kokon nieruchomy, dojrzewanie 900 ms. Oczyszczenie komórki lub tłumienie przed wykluciem niszczy go bez obrażeń/zwrotu. Sprawdzanie w aktywnych krokach i bezpośrednio przed wykluciem. Brak modelu HP kokonu.
- Larwa: do 2200 ms życia, prędkość 200 jednostek/s, najbliższy żywy cel w promieniu 260; ponowny wybór po utracie celu, remisy po ID. Bez celu pozostaje i wygasa. Porusza się po legalnej przestrzeni, respektuje arenę i istniejące przeszkody Wrót, nie tworzy kolizji blokujących gracza.
- Kontakt w promieniu 18 wyzwala jednorazowy wybuch o promieniu 45 i 24 raw damage, po czym zwalnia slot. Brak infekcji, dojrzewania i narodzin potomstwa. Timeout larwy bez wybuchu. Boss/elita otrzymują zwykłe obrażenia, bez egzekucji.
- Po wykluciu larwa nie wymaga Corruption pod sobą; wejście w Exorcism usuwa ją bez wybuchu. Wygasający Hellspawn nadal może wykonać swój bazowy efekt Living Carcass; synergia nie zastępuje go ani nie nalicza drugi raz.
- Slotów synergii nie odejmujemy od bazowej armii; limit 8 jest twardy i identyczny na platformach. Odrzucony kokon nie powoduje usuwania żywej jednostki ani kompensacyjnych Souls.

## 5. Prezentacja i produkcja assetów

Dokładny wykaz produkcyjny i budżety: [oprawa synergii](prd-012-synergies-presentation.md). Każda synergia dostarczana pionowo: logika, finalne rastry, SFX, powiadomienie i kontrola w prawdziwej walce. M151 tworzy wzorzec i inwentaryzację; nie oznacza wyprodukowania wszystkich assetów.

## 6. UI

- Wspólny evaluator receptur dostarcza bieżące aktywacje i podgląd hipotetycznego wyboru. UI nie duplikuje warunków. Pokazuje wyłącznie nowe aktywacje wywołane ofertą, bez obietnicy niedostępnej synergii.
- Karta: ikona łącznika + „Uruchomi: [nazwa]” i krótki opis. Gdy karta uruchamia dwie synergie, dwa zwięzłe wiersze; podstawowy efekt i ranga pozostają widoczne. Sprawdzić Gate Draft portrait 360×640 bez scrollowania.
- Powiadomienie 2200 ms aktywnego czasu; jedna pozycja naraz, kolejka maksymalnie trzech unikalnych ID. Uruchomienie po opróżnieniu istniejących modali; nie zatrzymuje świata i nie odbiera fokusu. Koniec runu usuwa kolejkę.
- Pauza: panel Build/Synergie pokazuje bieżący build, rangi, przemiany, składniki i statusy. Nieznane składniki pozostają zamaskowane, a poznanie receptury nie aktywuje mechaniki bez bieżącego combo. Szczegóły trwałych odkryć i osobnego powodu pauzy są w [kontrakcie kolekcji](run-collection.md).
- Wynik: tylko aktywowane synergie, liczba wyzwoleń, skuteczne obrażenia po redukcji i ograniczeniu do pozostałego HP, efektywna osłona dodana przez Ucztę oraz wyklute larwy. Nie twierdzić, że dodana osłona została w całości zużyta. Brak podwójnego doliczania do sum Gate/Corruption; wspólny ledger ma jeden zapis i osobne grupowanie.
- Krótkie uzupełnienie istniejącego poradnika. Kolekcja odkryć jest osobnym lokalnym zapisem, niezależnym od profilu meta; nie dodaje osiągnięć ani nowych kart.

## 7. Architektura i integracje

- Proponowany mały katalog i runtime w src/progression/Synergies.ts (ewentualnie rozdzielić runtime'y trzech efektów); typowane dane, bez ogólnego silnika skryptów i zależności.
- RunSession przechowuje aktywacje i liczniki; istniejący koordynator walki przekazuje realne wyniki Devour, przemieszczeń Gate i końca życia BroodSystem. Nie wyprowadzać zdarzeń ze sprite'ów ani animacji.
- Rozszerzyć najbliższe istniejące kontrakty o pochodzenie synergii, koniec życia jednostki i wynik przemieszczenia tylko tam, gdzie brakuje informacji. Inspekcja kodu w każdym milestone ma potwierdzić właściwe granice; bez szerokiego refaktoru RunScene.
- Fazowanie: zatwierdzenie składników → bazowa akcja → jednorazowe zdarzenie z jej wyniku → aktualizacja synergii → standardowy resolver trafień i końca runu → zdarzenia prezentacji. Idempotencja po actionId/instancji, nie po samym powtarzalnym ID slotu.
- Pula logiczna i dekoracyjna oddzielne; pełny VFX pool może ograniczyć dekoracje, nigdy damage/timery. Obiekty odrzucone przez logiczny limit nie emitują obietnicy efektu.
- Lokalna telemetria: aktywacje, przyjęte/odrzucone wyzwolenia, obrażenia trzech źródeł, wardAdded, kokony/wyklucia, maksymalna zajętość pul. Rozszerzyć schemat/analyzer kompatybilnie i oznaczyć balanceRevision; nie mieszać kohort starej wersji z nową. Produkcja nadal niczego nie wysyła.
- Replay nie zużywa dodatkowych losowań gate/cards/crusade. Ten sam seed, konfiguracja i wejścia dają ten sam rezultat. Sterowane wyłączenie synergii tylko w narzędziach developerskich, nie w UI gracza.
- Reset/restart/scene shutdown unieważnia generację zdarzeń, czyści DOT, kokony, larwy, ładunki, kolejki i audio. Stare callbacki nie wpływają na nowy run.

## 8. Walidacja i kwalifikacja

Każdy milestone implementacyjny: ./scripts/verify.sh, git diff --check, zapis wyników i read-only niezależne review dla istotnego diffu przed publikacją. Nie wymagać sekretów ani usług zewnętrznych. Testować realne ryzyka, rozszerzać istniejące testy, bez testów stałych/getterów.

- Reprezentatywne regresje: obie kolejności receptury i powtórna ranga; realne przecięcie fosy vs ruch zablokowany; nakładanie plam; wieloofiarowy Devour daje jeden ładunek; ward I/III/Ascended; wygaśnięcie vs transformacja/recykling; oczyszczenie przed wykluciem; generacja slotu i zakaz rekurencji; pełna pula; pauza i restart. Dobór najmniejszego zestawu chroniącego te zachowania.
- Kontrolowane smoke: WebGL/Canvas × desktop 1280×720 i mobile 844×390; UI dodatkowo 1920×1080, 667×375 i Gate Draft 360×640 portrait. Klawiatura/dotyk/gamepad, mute/reduced motion, wszystkie synergie razem, koniec runu podczas przygotowania. Fizyczny Android/iOS i gamepad jako jawny odbiór sprzętowy; emulacja nie zastępuje go.
- Balans: dla każdej synergii 3 seedy × para identycznego loadoutu z efektem włączonym/wyłączonym = 18 kontrolowanych runów; wspólny build na 2 seedach × para = 4 dodatkowe. Identyczne wejścia w parze, aktywna wersja balansu i checkpointy. Dodatkowo minimum jeden normalnotempowy run każdej synergii przez człowieka i próby nowego gracza. Sterowany replay jest pomiarem, nie dowodem frajdy.
- Zapisać czas pierwszej aktywacji/proca, damage, wardAdded, HP Wrót przy fazach, outcome, rejected count i faktyczną częstotliwość efektu. Sprawdzić przynajmniej alternatywny legalny zestaw fortyfikacji na tych samych seedach; samo porównanie on/off nie dowodzi różnorodności buildów.
- Startowy próg alarmowy: synergia >20% efektywnych obrażeń całego runu, dominacja kombinacji lub permanentnie pełna tarcza uruchamia analizę i strojenie jej liczb. To sygnał do oceny, nie automatyczny nerf i nie obietnica wyniku.
- Wydajność: porównywalny fragment końcówki przy pełnych pulach, co najmniej 3 pomiary po rozgrzewce per wariant, ta sama liczba bytów logicznych i wejścia; porównać oprawę pełną/ograniczoną. Mediana/p95 frame time bez regresji >10% względem udokumentowanej bazy, cel sprzętowy 60 FPS desktop/30 FPS mobile. Zapisać urządzenie, renderer, build i ograniczenia.
- Dowody w docs/validation/m151/…m158/: raport, harness/presety, klatki lub krótkie nagrania, pomiary i faktyczny wynik review. Brak testerów/sprzętu pozostaje jawnym niezamkniętym kryterium odpowiedniego odbioru.
