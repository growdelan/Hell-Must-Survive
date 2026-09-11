# Księga Prób — kontrakt PRD 014

Status: M173–M180 zakończone technicznie i wydane w v0.16.0; odbiór i ograniczenia są w [STATUS.md](../../STATUS.md). Źródło: [PRD 014](../../prd/014-ksiega-prob.md), plan: [M173–M180](../../ROADMAP.md#zakończony-plan--księga-prób). Przyrost wychodzi z v0.15.0 (`bc078a0`). Obowiązuje wyłącznie dla Lewiatana / Hell Gate / Hell Gate Arena; nie implementuje Drugiego Kręgu.

## Granice i reguły wspólne

Dokładny katalog ośmiu celów jest w PRD (T01–T08); nie powielamy progów w scenach. Próby jedynie obserwują istniejącą grę. Nie konsumują RNG, nie zmieniają ofert, faz, populacji, obrażeń, nagród ani warunków wygranej. Bez próby zachowanie v0.15.0 pozostaje zgodne. Całe UI dotyczy jednej wybranej próby; pozostałe nie otrzymują postępu przy okazji.

Księga jest nowym działem Kuźni. Zachowuje bramkę Kuźni `first-formal-result`; nowe konto może rozpocząć pierwszy run tak jak dotychczas. Brak próby jest domyślny. Tytuły i odznaki nie korzystają z `AuraCosmeticId`, nie zastępują koron i odznak Potępienia i nie mają wpływu na statystyki.

## Konfiguracja i dostępność

- `TrialSelection`: stabilne ID próby, rewizja katalogu `trials-v1`, a wyłącznie dla T01 wybrane `SynergyId`. Dane katalogowe są niemutowalne. Brak selekcji oznacza zwykły run.
- `RunMetaSelection` pamięta ostatni wybór. START tworzy zamrożony snapshot celu i wyposażonego tytułu w `RunMetaConfig`; przeglądanie/wybór Księgi nie losuje seeda i nie tworzy RunSession.
- T01 udostępnia wyłącznie receptury znane przez `SynergyDiscovery.knowsRecipe`. Pełna receptura znana oznacza posiadanie wszystkich wymaganych odkryć, niekoniecznie wcześniejszą aktywację synergii. Wybór receptury jest ręczny. Nie ujawniamy składników zablokowanej receptury.
- T07/T08 wymagają uprawnienia do doktryny oraz odpowiedniej faktycznej doktryny w konfiguracji. UI wyjaśnia konflikt i umożliwia zmianę, ale samo nie przestawia doktryny. Zmiana doktryny zdejmuje niezgodną próbę z czytelnym komunikatem. T01–T06 dopuszczają wszystkie dostępne doktryny i rangi Paktów.
- Nieznany ID, rewizja, błędne parametry, zablokowana receptura/doktryna: usuń samą próbę z komunikatem. Run, seed, Pakty i legalna doktryna zachowują własne reguły. Nie modyfikuj całej konfiguracji na baseline z powodu błędu próby.
- Dostępność sprawdzamy przy odczycie/wyborze i ponownie przy START oraz replay. Adapter przekazuje do czystego resolvera dostępne receptury; domena nie czyta `window` ani localStorage.
- Nowy run i replay zachowują cel z ukończonej konfiguracji, jeśli nadal legalny. Nowy run losuje seed, replay zachowuje seed; oba tworzą nowy settlement i zerują postęp bieżącego runu. Ukończony cel pozostaje legalny, lecz jest opisany „ukończona — bez ponownej nagrody”.

## Dowody i ocena

Czysty `TrialProgress`/resolver przetwarza snapshoty stanu. `RunSession` posiada postęp; adapter sceny przekazuje fakty, HUD je pokazuje. Jeden współdzielony zestaw reguł służy podglądowi i ostatecznej ocenie. Nie odtwarzamy wydarzeń ze stringów HUD ani logów telemetrii.

| Cel | Wiarygodne źródło danych i reguła |
| --- | --- |
| T01 | Zdarzenie aktywacji wybranej synergii z `SynergyState`; w końcowym wyniku typowany zbiór rzeczywistych aktywacji. Samo posiadanie składników lub licznik o nieznanym znaczeniu nie wystarcza. Odróżnij aktywację od pierwszego trafienia: trafienie nie jest wymagane. |
| T02 | `RunResult.hp.gate.current/max` po rozstrzygnięciu zwycięstwa. Porównanie `current * 2 >= max`, skończone wartości i `max > 0`; bez zaokrąglania procentu z UI. Soul Ward nie liczy się jako HP. Leczenie jest dozwolone; wcześniejszy spadek poniżej progu nie dyskwalifikuje. |
| T03 | `TerrainEventSummary`: `kind=altar`, `outcome=success`, `tier=3`. Samo rozpoczęcie rytuału lub osiągnięcie progu przed anulowaniem nie wystarcza. |
| T04 | `metaAudit.firstAwakenedPath` formalnie wygranego runu. Ascendant, końcowe punkty ścieżek i drugie Awakens nie zmieniają przypisania. Brak pierwszego Awakens oznacza brak nowego kroku. Zapis zawiera zbiór trzech stabilnych ID ścieżek, nie licznik zwycięstw. |
| T05/T06 | Odpowiednio `sinner`/`reliquary` z `outcome=success` w tym runie. Aktywne, pominięte, wygasłe lub anulowane wydarzenie nie kwalifikuje się. |
| T07/T08 | Faktyczne ID doktryny w zamrożonym `RunMetaConfig`, po autoryzacji/fallbacku, i formalne zwycięstwo. |

Wszystkie cele wymagają `outcome=won`, formalnego audytu i poprawnego snapshotu wybranej próby. Brak potrzebnego dowodu w starym lub uszkodzonym wyniku nie daje postępu próby; zwykły settlement Żaru i rekordów nadal może działać na dotychczasowych zasadach. Nie zmieniamy rozstrzygania zwycięstwa przy jednoczesnych obrażeniach.

Podgląd rozróżnia: nie wybrano, w toku, warunek mechaniki spełniony (oczekuje na zwycięstwo), ukończona wcześniej. W wyniku dodatkowo: brak zaliczenia, nowy krok T04, nowa nagroda, powtórka bez nagrody, niekwalifikowany wynik, błąd zapisu. Dla T04 pokazujemy zapisane ścieżki oraz osobno kandydata z obecnego runu; kandydat nie jest trwałym krokiem przed udanym rozliczeniem. T02 może wahać się nad/pod progiem.

## Profil, nagrody i odporność zapisu

- Opcjonalny, walidowany blok `trialBook` w `MetaProfileV1` przechowuje ukończone ID, zbiór ścieżek T04 i opcjonalny wyposażony tytuł. Ostatni wybór należy do `lastRunSelection`, konfiguracja runu do `RunMetaConfig`. Nie używamy istniejącego `completedChallenges` premii Żaru do nowej księgi.
- Każde ukończone ID implikuje jedną odznakę i jeden tytuł z katalogu, bez osobnego, rozbieżnego licznika nagród. Można wyposażyć jeden zdobyty tytuł albo żaden; nie wyposażamy nagrody automatycznie. Wyposażenie zapisuje się lokalnie, tytuł wyniku pochodzi ze snapshotu tego runu. Nowo zdobyty tytuł jest pokazany osobno jako nagroda.
- Brak bloku w starym profilu daje pustą Księgę. Nie kopiujemy historycznych zwycięstw, Awakens, koron ani danych odkryć na ukończenia. Wadliwe pola normalizujemy lokalnie: znane ID, unikalne ścieżki, wyposażenie tylko zdobytej nagrody; reszta profilu pozostaje. Nieznane aktywne wybory usuwamy z komunikatem, bez resetu całego profilu.
- Czysty `settleRun` oblicza postęp i nagrody Księgi razem z resztą profilu; `MetaProfileController.settle` zapisuje wszystko jednym istniejącym zapisem. Nie dokładamy drugiego klucza localStorage ani oddzielnego zapisu odznaki po Żarze.
- Powtórne przetwarzanie tego samego settlementu nie powiela kroków, odznak ani tytułów. Zbiory ukończeń i ścieżek zapewniają idempotencję samej Księgi także po wypadnięciu ID z istniejącego ograniczonego okna settlementów; nie przebudowujemy ogólnego ledgera Żaru.
- Porażka/wyjście/restart/odświeżenie nie zapisują części bieżącej próby. W T04 zachowujemy wyłącznie kroki z wcześniej zapisanych zwycięstw; zmiana śledzonego celu ich nie usuwa.
- Błąd zapisu nie zmienia zatwierdzonego profilu w RAM i nie pokazuje nowej nagrody jako zdobytej. UI wyniku odróżnia spełniony warunek od nieudanego utrwalenia. Nie dodajemy automatycznej pętli ponowień ani fałszywego komunikatu sukcesu. Brak storage pozwala nadal uruchomić zwykły run; zapis wyboru Księgi zgłasza błąd i zachowuje ostatni poprawny wybór.
- Reset profilu usuwa blok Księgi, wybór i wyposażony tytuł w ramach istniejącego resetu. Osobny magazyn `SynergyDiscovery` zachowuje dotychczasowy lifecycle — nie przeprowadzamy jego migracji ani dodatkowego resetu.
- DEV i presety pozostają nieformalne i nie przyznają trwałych nagród. Przypadki rozliczenia testujemy jednostkowo na kontrolowanych danych; smoke UI używa profilu RAM bez zmiany trwałego profilu użytkownika.

## Prezentacja

- Kuźnia: dział „Księga Prób”, osiem kart z warunkiem, nagrodą i statusem; tylko jeden wybór, przycisk „Bez próby”, postęp T04, selektor poznanej receptury T01. Blokady mają tekstową przyczynę. Odznaka to trwałe oznaczenie karty, czytelne bez koloru.
- Zdobyte tytuły: pojedynczy wybór w Księdze, opcja zdjęcia, wybrany tytuł przy tożsamości Lewiatana w Kuźni. Nie tworzymy nowego ekranu ani systemu wyposażenia postaci.
- HUD: zwięzła nazwa i postęp jednego celu, bez stałego nowego przycisku oraz automatycznego otwierania modala. Aktualizacja tekstu dopiero przy zmianie widocznego stanu; brak odczytów/zapisów storage w klatce. Szczegóły warunku dostępne w istniejącej pauzie.
- Pauza i modale ukrywają lub wyciszają HUD próby tak jak doktrynę. Nie dodajemy osobnego powodu pauzy, nie zmieniamy priorytetów draft/Corruption/ascension/portrait. Widoczny podgląd nie ujawnia przyszłego harmonogramu wydarzeń.
- Wynik: krótki blok próby, zapisany postęp T04, nowa nagroda albo przyczyna braku; tytuł runu i nagroda oddzielone od Żaru. Układ uwzględnia najdłuższy wynik z doktryną, wydarzeniami, Paktami i buildem, bez wypychania przycisków restartu.
- Focus, klawiatura, gamepad, dotyk, landscape/fullscreen i reduced motion korzystają z istniejących wzorców. Rozmiar celu dotykowego min. 44 px; brak migania, nowych zależności, nowych skinów lub rasterowych assetów wymaganych do odbioru.

## Walidacja i odbiór tego przyrostu

M173–M179 wymagają adekwatnych regresji i `./scripts/verify.sh`; zmiany UI także krótkiego smoke. M180 obejmuje samoocenę całego PRD 014 i integrację. Są to nowe kryteria PRD 014, nie przeniesienie historycznej zgody D05 z doktryn.

Regresje chronią legalność wyboru/replay, zgodność gry bez celu i brak zużycia RNG, dodatnie/ujemne granice każdej próby, różnicę live/settlement, brak dowodów, deduplikację, stary/uszkodzony profil, zapis atomowy i DEV. Rozszerzamy istniejące testy resolverów/settlementu; nie testujemy frameworka ani prostych przypisań dla liczby testów.

Krótki smoke łączy Księgę → wybór → HUD/pauzę → wynik → nowy run/replay oraz wyposażenie tytułu; desktop i emulowany mobile landscape, profil RAM i kontrolowane okna. Rzeczywiste przyznanie na formalnym wyniku pokrywają testy domeny/kontrolera; UI DEV nie jest dowodem trwałego rozliczenia. Nie uruchamiamy ciężkich E2E ani pełnych runów bez nowego zlecenia.

Pełne playtesty, balans zabawy i szansa skompletowania draftu, p50/p95 oraz fizyczne urządzenia pozostają jawnymi ograniczeniami technicznego odbioru. Bramka fizycznego iOS/fullscreen przed publicznym demem obowiązuje. Nie tworzymy nowego katalogu raportów; wynik i ograniczenia zapisujemy w STATUS.

Kontrolowane profile RAM: w DEV `?metaSmoke=1&doctrineProfile=old&trialBook=two` daje zapisane 2/3 T04, a `trialBook=complete` komplet odznak do smoke wyposażenia. Są to jawne fixture UI; nie zapisują trwałego profilu ani nie dowodzą formalnego zaliczenia.
