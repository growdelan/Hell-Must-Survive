# Kontrakt techniczny PRD 010 — Meta-progresja Lewiatana i fundament wielu Kręgów

## Cel i źródło

Dokument uszczegóławia [PRD 010](../../prd/010-meta-progresja-lewiatana-i-fundament-wielu-kregow.md) na potrzeby implementacji M122–M130. Wprowadza lokalny profil, Żar, warianty pierwszego Awakens, Pakty i lekkie mistrzostwo, zachowując obecny run jako nienaruszalny baseline.

## Rozszerzenie PRD 013

[Doktryny krucjaty](crusade-doctrines.md#d04b--progresja-rekordy-i-powrót-do-gry), M167–M172, rozszerzają konfigurację/replay i lokalny zapis o doktrynę oraz osobne rekordy alternatywnych krucjat. Dotychczasowe rekordy pary pozostają baseline, a Żar, Pakty i mistrzostwo są wspólne. Obie doktryny odblokowują się po pierwszej zapisanej wygranej podstawowej krucjaty, również w starym profilu. Jest to następca zasad identyfikacji rekordów w tym dokumencie; nie zmienia dotychczasowej ekonomii ani kwalifikacji nagród; stan odbioru i publikacji wskazują ROADMAP i STATUS.

## Nienaruszalne granice

- Świeży profil, `Infernal Rebirth` dla każdej ścieżki i Potępienie 0 zachowują mechanikę `v0.8.5`.
- Meta-progresja nie dodaje kart do ofert, nie zużywa Souls, nie zmienia strumieni RNG i nie wchodzi do `RunSession` jako ukryty globalny stan.
- Pierwsze uruchomienie nadal prowadzi z planszy startowej bezpośrednio do runu.
- Tylko pierwsze mechaniczne Awakens w runie uruchamia recovery albo wybrany wariant. Kolejne progi ścieżek pozostają wizualne.
- Ascendant, Corruption i Gate Fortifications pozostają zgodne z obecnymi kontraktami.
- Potępienie 0 nie zmienia HP, obrażeń, czasu, spawnów, Souls, Corruption ani Gabriela.
- Profil działa lokalnie i fail-open; jego błąd nie może zablokować rozgrywki.
- Pierwsza wersja nie zawiera drugiego demona ani areny i nie pokazuje pustego wyboru Kręgów.

## Fakty zastane

- `RunSession` jest czystym modelem domenowym, a `RunScene` dostarcza integrację ze światem Phaser.
- `RunResult` przechowuje numeryczny `runId`, seed, wynik, czas, build i podsumowania, lecz nie zawiera pełnej konfiguracji meta.
- Obecny `RunRestartPolicy` przekazuje do replayu wyłącznie seed.
- `TransformationRecoveryQueue` już gwarantuje pojedynczy mechaniczny efekt pierwszego Awakens i osobny efekt pierwszego Ascendant.
- `StartScene` używa responsywnej warstwy DOM, natomiast `ResultScene` prezentuje wynik w Phaserze.
- `localStorage` przechowuje ustawienia audio, ale produkcja nie zachowuje wiarygodnego sygnału wcześniejszego zwycięstwa. Nie można automatycznie odtworzyć ukończeń sprzed wdrożenia PRD 010.
- Deweloperska telemetria balansu jest lokalna, fail-open i nie występuje w statycznym buildzie produkcyjnym.

## Identyfikatory i konfiguracja runu

### Stabilne identyfikatory startowe

| Rodzaj | Wartość startowa |
| --- | --- |
| Demon | `leviathan` |
| Krąg | `hell-gate` |
| Arena | `hell-gate-arena` |
| Wariant domyślny | `infernal-rebirth` |
| Pakty | `broken-bastion`, `blood-price`, `unbroken-champion` |

Identyfikatory są trwałymi danymi profilu. Zmiana etykiety widocznej dla gracza nie może zmienić identyfikatora ani utracić odblokowania.

### RunMetaConfig

Każdy run otrzymuje niezmienną konfigurację zawierającą co najmniej:

- nowy `settlementId` niezależny od numerycznego `RunSession.runId`;
- `demonId`, `circleId` i `arenaId`;
- seed i źródło seeda;
- `contentRevision` i aktualną rewizję balansu;
- po jednym `AwakensVariantId` dla Gluttony, Abyss i Hellspawn;
- rangi trzech Paktów w zakresie `0–3`;
- wybrany wariant kosmetyczny, jeżeli istnieje.

`RunSession.runId` pozostaje identyfikatorem pojedynczej instancji domeny i lokalnej telemetrii. `settlementId` jest losowym, trudnym do przypadkowego powtórzenia tokenem tworzonym dla każdego świeżego runu i replayu. Replay kopiuje konfigurację zakończonego runu, ale otrzymuje nowy `settlementId`.

Konfiguracja jest przekazywana jawnie przez dane startowe sceny i zapisywana w `RunResult`. Domeny rozgrywki nie czytają profilu ani `localStorage` bezpośrednio.

## Profil meta

### MetaProfileV1

Wersja startowa przechowuje:

- `schemaVersion: 1`;
- saldo, łączny przychód i łączne wydatki Żaru;
- globalnie odblokowane rangi Paktów;
- globalne prawa do Kręgów, w tym `second-circle-entitlement`;
- dla każdego demona: osiągnięte Awakens/Ascendant, zakupione warianty, bieżący loadout i kosmetyka;
- dla każdego Kręgu i pary demon–arena: liczbę ukończeń, zwycięstw, najwyższe zwycięskie Potępienie oraz rekordy;
- ukończone wyzwania i znaczniki mistrzostwa;
- ograniczony rejestr ostatnio rozliczonych `settlementId`;
- ostatnią legalną konfigurację przygotowania runu dla dostępnej pary.

Żar i odblokowane rangi Paktów są globalne. Warianty transformacji, loadout, kosmetyka i mistrzostwo są przypisane do demona. Rekordy Potępienia są przypisane do demona i Kręgu.

### Warstwa domenowa i adapter

- Czyste funkcje odpowiadają za domyślny profil, walidację, migrację, zakup, settlement, reset i wyprowadzenie odblokowań.
- Adapter `Storage` odpowiada wyłącznie za serializację i pojedynczy zapis całego nowego profilu pod osobnym kluczem meta.
- Ustawienia audio pozostają pod dotychczasowymi kluczami i nie są częścią resetu profilu.
- Kontroler aplikacyjny trzyma ostatni poprawny profil w pamięci i udostępnia scenom niezmienne snapshoty oraz jawne komendy.
- Kontroler jest własnością bootstrapu aplikacji i jest przekazywany scenom przez typowany wpis rejestru, a nie przez bezpośredni globalny singleton domenowy.

### Zapis i błędy

- Aktualizacja zakupu albo settlement tworzy cały nowy profil i wykonuje jeden zapis wartości.
- Jeżeli zapis rzuci wyjątek, poprzedni profil pozostaje autorytatywny, a UI otrzymuje błąd bez fałszywego potwierdzenia nagrody lub zakupu.
- Uszkodzony JSON, nieobsługiwana wersja albo nielegalne wartości nie mogą trafić do runu. Legalne fragmenty są odzyskiwane tylko wtedy, gdy wynik jest jednoznaczny; w innym przypadku używany jest bezpieczny profil domyślny i ostrzeżenie.
- Nieznane identyfikatory zawartości pozostają nieaktywne i nie odblokowują brakujących elementów.
- Rejestr settlementów jest ograniczony do ostatnich 128 wpisów. Wynik nie jest utrwalany jako ponownie wykonywalne żądanie, więc starszego identyfikatora nie można legalnie ponownie przesłać po opuszczeniu sceny wyniku.
- Brak `localStorage`, tryb prywatny albo quota nie blokują runu. Sesja może działać z profilem w pamięci, ale wyraźnie informuje, że postęp zniknie po zamknięciu strony.

### Reset

- Reset usuwa wyłącznie profil meta i odtwarza `MetaProfileV1`.
- Reset wymaga osobnego potwierdzenia w warstwie UI.
- Audio, sterowanie i niezależne preferencje pozostają bez zmian.

## Rozliczenie runu i Żar

### Settlement

`settleRun(profile, result)` jest czystą, idempotentną operacją zwracającą nowy profil oraz `SettlementReceipt`. Receipt zawiera:

- checkpoint bazowy i bazowy Żar;
- aktywne oraz nagrodowe Potępienie;
- bonus Potępienia;
- listę pierwszorazowych bonusów;
- końcową wypłatę;
- nowe odblokowania i rekordy;
- informację, czy identyfikator był już wcześniej rozliczony.

Wynik zapisu nie jest częścią czystego receiptu. Kontroler aplikacyjny zapisuje zwrócony profil i dopiero po powodzeniu udostępnia receipt jako trwałe rozliczenie; błąd adaptera pozostawia poprzedni profil autorytatywnym i jest prezentowany osobno.

`settlementId` znajdujący się już w profilu zwraca poprzednio rozstrzygnięty stan bez drugiej wypłaty. Wielokrotne utworzenie `ResultScene`, szybkie wejście, restart i podwójna obsługa inputu nie mogą rozliczyć runu drugi raz.

### Checkpointy bazowe

| Najwyższy checkpoint | Żar |
| --- | ---: |
| Porażka przed 3:00 | 0 |
| Porażka od 3:00 do 6:59 | 5 |
| Porażka od 7:00, przed dotarciem do Gabriela | 10 |
| Dotarcie do Gabriela i porażka | 20 |
| Zwycięstwo | 100 |

M132 (decyzja użytkownika 2026-09-05) zastępuje startowe wypłaty PRD 010. Próg 7:00 oznacza połowę 14-minutowego etapu przed wejściem Gabriela. Nagroda wynika z najwyższego osiągniętego checkpointu, nie z sumy progów. Limit 20/100 dotyczy bazy; Pakty i jednorazowe bonusy mogą zwiększyć wypłatę. Run `incomplete` i run deweloperski nie są rozliczane do trwałego profilu.

### Bonusy pierwszorazowe

- Pierwszy formalnie zakończony run: `+5` (także przy porażce przed 3:00).
- Pierwsze Awakens każdej ścieżki: `+10`.
- Pierwszy Ascendant każdej ścieżki: `+15`.
- Pierwsze zwycięstwo w Pierwszym Kręgu: `+20`.

Bonusy nie są mnożone przez Potępienie. Ukończenia ścieżek wynikają z końcowego wyniku i nieodwracalnych progów zapisanych w runie. Zmiana nie odbiera istniejącego Żaru i odblokowań ani nie wypłaca ponownie już odebranych bonusów.

### Potępienie nagrodowe

- Aktywne Potępienie jest sumą rang Paktów i mieści się w `0–9`.
- Nagrodowe Potępienie wyłącza rangę `Unbroken Champion`, jeżeli run nie wszedł do walki z Gabrielem.
- Bonus bazowej wypłaty wynosi `8% × nagrodowe Potępienie`, maksymalnie 72%, i jest zaokrąglany w dół.
- Kille, Souls, Corruption, poziom i czas po wejściu Gabriela nie zwiększają Żaru.

### Zakupy

- Zakup wymaga warunku mistrzostwa, wystarczającego salda i nieposiadanego identyfikatora.
- Operacja jest idempotentna i zapisuje odjęcie Żaru oraz odblokowanie w jednej nowej wartości profilu.
- Ponowny zakup nie pobiera Żaru.
- Zakup nie zmienia loadoutu automatycznie.
- Nie istnieją consumables, refund pojedynczego zakupu ani płatność za wyposażenie.

## Warianty pierwszego Awakens

### Kontrakt zdarzenia

Kolejka transformacji przekazuje dla pierwszego Awakens ścieżkę i wybrany wariant z `RunMetaConfig`. Resolver zwraca plan recovery oraz opcjonalny, typowany efekt ścieżki. `RunScene` wykonuje plan w pierwszej aktywnej klatce po opróżnieniu kolejki modali.

Każdy wariant:

- usuwa chwilowe slow;
- nie leczy ani nie chroni Wrót;
- nie zadaje bezpośrednich obrażeń, jeśli katalog nie mówi inaczej;
- nie przyznaje Souls, Corruption, punktów ani rang;
- kończy timery i stan przy wyniku, restarcie albo replayu;
- kolejne Awakens nie uruchamiają drugiego wariantu; istniejący bonus M133 pozostaje aktywny po Ascendant.

### Infernal Rebirth

- Leczenie: 12% maksymalnego HP.
- Ochrona: 900 ms.
- Promień odepchnięcia: 200.
- Zwykli: 80; elity: 20; Gabriel: 0.

### Ulepszenia M133

Decyzja użytkownika 2026-09-05 zastępuje równorzędne warianty trwałymi wzmocnieniami: 180 Żaru kupuje użyteczny bonus, 500 mocniejszą specjalizację. Ceny, wymagania Awakens/Ascendant i identyfikatory zapisanych zakupów pozostają bez zmian. Wyposażony wariant uruchamia wyłącznie pierwsza przebudzona ścieżka; bonus trwa do końca runu, również po Ascendant. Nowy run/replay zaczyna bez aktywnego bonusu i uruchamia go ponownie przy pierwszym Awakens. Warianty nie sumują się.

Wszystkie płatne warianty zachowują bazowe odepchnięcie, leczenie co najmniej 12% maks. HP i ochronę co najmniej 900 ms. Pancerz wydłuża ochronę do 2 s, Drugie Serce zwiększa leczenie do 30%.

| Identyfikator / nazwa | Cena | Efekt od pierwszego Awakens do końca runu |
| --- | ---: | --- |
| `second-heart` / Drugie Serce | 180 | Jednorazowo dodaje 15% maks. HP z chwili aktywacji i uzupełnia ten przyrost; recovery leczy 30% nowego maksimum. |
| `feeding-frenzy` / Wieczny Głód | 500 | Devour i Endless Maw mają cooldown ×0,75 i obrażenia elit/Gabriela ×1,30. Udany atak leczy raz 2% maks. HP, niezależnie od liczby trafionych celów. |
| `void-shelter` / Pancerz Otchłani | 180 | Obrażenia otrzymywane przez Lewiatana ×0,90; Wrota bez zmian. |
| `event-horizon` / Władca Głębin | 500 | Dwie dodatkowe atakujące macki ponad limit kart i zasięg zwykłych macek ×1,20. Macki mogą skupić się na jednym celu, w tym Gabrielu; zachowują istniejącą regułę obrażeń kolejnych trafień. |
| `brood-bloom` / Rozkwit Miotu | 180 | Tworzy do trzech larw, respektując tłumienie narodzin. Limit pomiotu i pula rosną o trzy; obecne i przyszłe jednostki ścieżki żyją ×1,25, także po dojrzewaniu larwy. Czas dojrzewania i Impy bez zmian. |
| `molting-brood` / Piekielny Rój | 500 | Natychmiast tworzy trzech dorosłych przywołańców na osobnych miejscach ponad zwykłą pulą. Żyją standardowe 11 s i wykonują eksplozję końca życia, jeśli build ją posiada; po stracie odtwarza jednego co 6 s aktywnego czasu. Cały pomiot ścieżki, w tym eksplozje, zadaje obrażenia ×1,25; Impy bez zmian. |

Trójka Piekielnego Roju jest gwarantowana także bez wcześniejszej armii i przy pełnym limicie. Tłumienie nie blokuje jej odtworzenia, ale zachowuje normalne osłabienie aktywności jednostek. Nie powstaje zapas odtworzeń, gdy trójka jest kompletna. Pula renderowania uwzględnia trzy dodatkowe miejsca.

### Granice kwalifikacji M133

Historyczny budżet M130 (15 pp / 60 s) pozostaje wyłącznie diagnostyką, ponieważ ograniczał siłę sidegrade'ów. `meta:qualify` sprawdza wypłaty, kompletność i skończoność danych proxy, Pakty oraz baseline, ale jawnie zwraca `variantBalanceQualified: false`. Proxy nie modeluje pełnego wpływu trwałych ulepszeń ani rzeczywistego win-rate. Nowy balans i tempo odblokowań wymagają sparowanych playtestów.

## Pakty

### Profil wykonawczy

Z `RunMetaConfig` wyprowadzany jest bezstanowy `PactRunProfile`. Wartości nie są odczytywane z profilu w trakcie runu i nie mogą się zmienić po starcie.

### Broken Bastion

- Rangi 1/2/3 obniżają bazowe maksymalne i początkowe HP Wrót o 10/20/30%.
- `RunSession` otrzymuje już obliczone `gateMaxHp`; bieżące HP startuje z tym samym maksimum.
- Współczynniki procentowe leczenia i Soul Ward pozostają bez zmian, więc ich wartości absolutne maleją razem z maksimum.

### Blood Price

- Rangi 1/2/3 zwiększają obrażenia przeciwników i Gabriela zadawane Lewiatanowi o 10/20/30%.
- Modyfikator działa na centralnej granicy przyjęcia obrażeń Lewiatana.
- Nie obejmuje obrażeń Wrót, kosztów własnych ani przyszłego friendly fire.

### Unbroken Champion

- Rangi 1/2/3 zwiększają maksymalne i początkowe HP Gabriela o 15/30/45%.
- Zwiększają obrażenia Gabriela o 8/16/24%.
- Nie zmieniają czasu wejścia, cooldownów, telegraphów, liczby ataków ani odporności.
- Premia obrażeń Gabriela sumuje się addytywnie z `Blood Price`. Obie rangi III dają łącznie `+54%` względem wartości bazowej.

### Odblokowanie rang

- Pierwsze zwycięstwo w Pierwszym Kręgu odblokowuje rangę I wszystkich Paktów.
- Zwycięstwo z aktywną rangą I danego Paktu odblokowuje rangę II.
- Zwycięstwo z aktywną rangą II odblokowuje rangę III.
- Jeden wynik może odblokować następną rangę kilku Paktów.
- Wyższa ranga zastępuje niższą; wartości jednego Paktu nie sumują się.

## Kuźnia, przygotowanie i nawigacja

### MetaScene

Dedykowana `MetaScene` zarządza responsywną warstwą DOM dla Kuźni i przygotowania runu. Rozdziela rozbudowaną nawigację meta od istniejącej polityki planszy startowej i świata runu.

- Przed pierwszym formalnym wynikiem `START` nadal uruchamia run bezpośrednio.
- Po odblokowaniu Kuźni plansza startowa udostępnia `GRAJ` oraz `KUŹNIA`.
- `GRAJ` przechodzi do przygotowania. Akceptacja domyślnych ustawień wymaga jednej akcji.
- Wynik udostępnia przejście do Kuźni/przygotowania oraz bezpośredni replay zapisanej konfiguracji.
- Kuźnia pokazuje saldo, wymagania, koszty, mistrzostwo, Pakty i kosmetykę.
- Wszystkie sześć wariantów jest widocznych po odblokowaniu Kuźni. Niezaimplementowany wariant nie może być wystawiony w wydaniu produkcyjnym.
- Reset wymaga osobnego panelu potwierdzenia.

UI obsługuje pointer, dotyk, klawiaturę i gamepad. Menu działa w mobile portrait z `100dvh` i safe area; aktywny run nadal wymaga landscape na rozpoznanym mobile.

## Mistrzostwo i kosmetyka

- M134 zastępuje profilowe aury Koroną Zdobywcy, noszonym na głowie trofeum o dużych zakrzywionych rogach. Pierwsze zwycięstwo z Gluttony/Abyss/Hellspawn Ascendant odblokowuje odpowiednio odmianę Kość/Ametyst/Żar. Trzy odmiany wykorzystują wspólny raster 384×256 (122 KB) i odmienne wykończenie kolorystyczne. Kolory są utrwalane w pikselach tekstur z cache, wspólną funkcją dla podglądu i gry; oba renderery zachowują odmiany bez zależności od tintu WebGL.
- Historyczne identyfikatory `aura-gluttony`, `aura-abyss`, `aura-hellspawn` pozostają kontraktem zapisu: wcześniejsze odblokowania, wyposażenie i replay automatycznie wskazują korony. Nie ma migracji ani utraty postępu.
- Korona działa od początku runu, ma osobne mocowania dla idle/ruchu/ataku/trafienia i podąża za transformacją oraz przezroczystością postaci. Jest zasłaniana przez Wrota razem z ciałem, pozostaje widoczna przy Awakens/Ascendant; znika na końcowej klatce śmierci. Nie dodaje efektu na ziemi ani światła.
- Kuźnia pokazuje animowany podgląd wszystkich odmian, także zablokowanych, z warunkiem zdobycia. Podgląd i porównanie „bez trofeum” nie zmieniają wyposażenia. Osobna akcja wyposaża zdobyte trofeum; można też je zdjąć. Podgląd rysuje tylko zmienione klatki idle (3 FPS) lub zmianę porównania; przy ograniczeniu ruchu pozostaje statyczny.
- Zwycięstwo przy Potępieniu 3/6/9 odblokowuje znaczniki mistrzostwa wykorzystujące istniejące ikony.
- Kosmetyka jest oddzielona od wariantu Awakens, nie zmienia geometrii kolizji, parametrów ani RNG i jest jawnie zapisana w `RunMetaConfig` wyłącznie dla spójnej prezentacji.
- Palety muszą zachować kontrast postaci, zagrożeń, Corruption i Gate VFX w WebGL oraz Canvas.

## Fundament wielu Kręgów

- Rejestr zawartości opisuje dostępne kanoniczne pary `demonId + circleId + arenaId` i wspierane Pakty.
- Profil przechowuje globalne prawa oraz rekordy per demon/Krąg, ale nie implementuje ogólnego frameworka zasad areny.
- Pierwsze zwycięstwo zapisane przez PRD 010 nadaje `second-circle-entitlement`.
- Zwycięstw sprzed wdrożenia nie można wiarygodnie wykryć i nie są migrowane.
- Dopóki rejestr zawiera jedną parę, UI nie pokazuje wyboru Kręgów.
- Przyszłe dodanie drugiej zarejestrowanej pary automatycznie respektuje istniejące prawo, bez migracji salda Żaru i Paktów.

## Replay i rewizje

- `RunResult` przechowuje pełny `RunMetaConfig`, `firstAwakenedPath`, osiągnięte ścieżki Awakens, fakt wejścia Gabriela oraz rozliczenie.
- `Powtórz seed` kopiuje seed, parę zawartości, warianty, Pakty i kosmetykę, ale tworzy nowy settlement.
- W tej samej rewizji replay ma zachować dotychczasową deterministyczność RNG i gameplayu.
- Po aktualizacji gra nie emuluje starego kodu. Jeżeli rewizja wyniku różni się od aktualnej, UI informuje o użyciu obecnego balansu.

## Walidacja

### Automatyczna

- Codec i migracje profilu: brak danych, poprawne V1, uszkodzony JSON, nielegalne liczby, nieznane identyfikatory, niedostępny storage i quota.
- Settlement: każdy checkpoint, pierwszorazowe bonusy, Potępienie nagrodowe, `Unbroken Champion` przed/po Gabrielu, duplicate `settlementId`, incomplete, DEV/smoke i powtórzony seed.
- Zakupy: warunki, saldo, idempotencja, błąd zapisu, brak auto-equip i reset bez naruszenia audio.
- Awakens: tylko pierwszy efekt, każde recovery, klasy przeciwników, granice świata/Wrót, timery, pauza, restart i cleanup.
- Hellspawn: trzy dodatkowe miejsca przy pełnej puli, odtwarzanie pojedynczej straty co 6 s, lifetime po dojrzewaniu, provenance i wyłączenie Impów z bonusów.
- Pakty: rangi, łączenie addytywne obrażeń Gabriela, granice źródeł obrażeń, unlock chain i brak zmian Potępienia 0.
- Replay: pełna konfiguracja, nowy settlement, ten sam seed i brak przesunięcia strumieni RNG.
- `./scripts/verify.sh` po każdym milestone.

### Smoke i odbiór

- Świeży profil, pierwszy loss/win, reload, quota/error, reset i odzyskanie profilu.
- Kuźnia i przygotowanie na desktopie, mobile landscape, mobile portrait oraz gamepadzie.
- Wszystkie sześć wariantów w czystym i reprezentatywnym hybrydowym buildzie, także przy pauzie i Gate Draft.
- Wszystkie rangi Paktów osobno i w kombinacji; porażka przed Gabrielem nie otrzymuje bonusu `Unbroken Champion`.
- Replay po zmianie bieżącego loadoutu nadal używa konfiguracji wyniku.
- Kosmetyka w WebGL i Canvas bez pogorszenia czytelności.
- M132 kontroluje bazowe wypłaty i brak powtarzalnej nagrody przed 3:00. Przy cenach 180/500 zakup wymaga 2/5 zwycięstw albo 9/25 porażek przy Gabrielu, bez bonusów i wydatków po drodze. Dawne cele 2–3 runy / pełny katalog do 6 h nie są już kryteriami odbioru; tempo rzeczywistych graczy wymaga ponownego playtestu.
- Sparowane seedy dostarczają diagnostyki; M133 wymaga rzeczywistych playtestów trwałych ulepszeń, a historyczny budżet sidegrade nie jest bramką.

## Poza zakresem technicznym

- Konto, backend, cloud sync, eksport/import i ochrona kryptograficzna profilu.
- Publiczna telemetria lub wysyłka profilu.
- Drugi demon, druga arena, boss i reguły Drugiego Kręgu.
- Alternatywne Ascendant, nowe karty, stałe buffy i consumables.
- Emulacja starych wersji gry dla replayu.
- Ogólny edytor demonów, aren albo Kręgów.

## Wynik kwalifikacji M130

Kontrolowana kwalifikacja, dokładne wyniki i ograniczenia dowodów są zapisane w [raporcie M130](prd-010-m130-qualification.md). Komenda `npm run meta:qualify` uruchamia powtarzalny audyt na produkcyjnych regułach settlementu, zakupów, Paktów, inicjalizacji runu i resolverach wariantów. Automatyczny wynik nie zawiera ręcznie ustawionych flag smoke. M132 zmienia Żar. Raport zachowuje pomiary kohorty względem dawnych progów jako `historicalCohort`, bez używania ich jako bramki nowych wypłat; `cadenceQualified: false` jawnie oznacza brak ponownej kwalifikacji tempa graczy. Kontrola bieżącej ekonomii obejmuje wypłaty, zakupy za bazowe nagrody i brak farmy przed 3:00, a kwalifikacja mechanik wariantów oraz baseline pozostaje bez zmian.

Macierz proxy nie zastępuje kohorty prawdziwych graczy. Przed publicznym demem nadal wymagane są normalnotempowe sparowane playtesty wariantów oraz sprzętowy smoke telefonu, Safari i fizycznego gamepada.
