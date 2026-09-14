# PRD 015 NEXT-A — synergie do zagrania i portret końcowego buildu

Źródło: [PRD 015 §25.1 i §25.3](../../prd/015-zywe-pieklo.md#sec-25). Zakres rozwija istniejące sześć synergii i gotowy pipeline anatomii Lewiatana. Nie dodaje kombinacji, kart, walut, nagród ani zmian balansu. Milestone’y M207–M209 są wykonywalne od początku do końca przez agenta; playtest użytkownika po wdrożeniu jest dodatkową oceną ergonomii, nie bramką `done`.

Stan: M207–M209 wdrożone i zweryfikowane 2026-09-14. Stan publikacji potwierdzają checkpoint i Git.

## Cel i granice

NEXT-A ma zmniejszyć różnicę między poznaniem receptury a świadomym uzyskaniem jej efektu. Gracz ma rozpoznać składniki, praktyczny warunek działania i potwierdzenie rzeczywistego proca. Ekran wyniku ma równocześnie pokazać Lewiatana z anatomią faktycznie zbudowaną w zakończonym runie oraz jeden opisowy wyróżnik wyprowadzony z danych tego runu.

W zakresie pozostają wyłącznie: `scorched-chains`, `bastion-feast`, `doom-spores`, `abyssal-maw`, `living-artillery` i `hunger-of-ruin`. Automatyczne cykle, cooldowny, obrażenia, cele, pule, RNG, Corruption, fortyfikacje, settlement i replay nie zmieniają zachowania.

## Decyzje

| ID | Decyzja | Konsekwencja |
| --- | --- | --- |
| NA-D01 | Komunikacja czyta stan z `SynergyState` i istniejących runtime’ów. | UI nie tworzy zegara, nie przewiduje proca i nie rozstrzyga mechaniki. |
| NA-D02 | Każda synergia raportuje skompletowanie receptury, spełnienia praktycznego warunku oraz rzeczywiste wyzwolenia. | Licznik zachowuje `activatedAtMs`, dodaje warunek i nadal używa `firstTriggerAtMs`/`triggers` jako prawdy o efektach. |
| NA-D03 | Nie dodajemy bufora ani synchronizacji automatycznych ataków bez danych wykazujących problem. | NEXT-A poprawia informację, bez ukrytego ataku i bez zmiany balansu. |
| NA-D04 | Podczas walki widoczna jest najwyżej jedna wskazówka aktywnej, jeszcze niewyzwolonej synergii. | Kandydaci rotują deterministycznie według aktywnego czasu; pauza zamraża rotację. |
| NA-D05 | Wskazówka jest zakotwiczona przy miejscu działania. | Synergie Wrót używają anchoru Wrót, a synergie bezpośredniego działania Lewiatana — pozycji Lewiatana; UI nie śledzi wroga i nie przechwytuje wejścia. |
| NA-D06 | Odpalenie potwierdzają istniejące VFX/SFX, a panel i wynik pokazują policzony efekt. | Nie dokładamy pełnoekranowych komunikatów ani nowej kolejki powiadomień. |
| NA-D07 | Portret wyniku używa tego samego resolvera i atlasów anatomii co walka. | `RunResult` zapisuje minimalny końcowy snapshot buildu; nie rekonstruujemy formy z tekstu i nie tworzymy nowego pakietu assetów. |
| NA-D08 | Wyróżnik runu jest opisowy i deterministyczny. | Najpierw wskazuje najczęściej wyzwalaną synergię, z remisem w kolejności katalogu; bez proca pokazuje dominującą ścieżkę, a przy remisie pierwszą Awakens. Nie daje nagrody ani rankingu. |

## Model stanu synergii

`SynergyCounter` zachowuje istniejące pola oraz opcjonalne, kompatybilne pola `conditionsMet` i `firstConditionAtMs`. Nowy counter inicjalizuje `conditionsMet` na zero. Spełnienie warunku jest rejestrowane przed odrzuceniem przez limit logiczny, ale dopiero po potwierdzeniu właściwego zdarzenia domenowego; techniczny tick lub samo posiadanie receptury nie liczy się jako warunek.

Prezentacja rozróżnia:

1. `collecting` — receptura znana, lecz brakuje co najmniej jednego składnika; panel pokazuje własność składników.
2. `ready` — receptura jest skompletowana; panel i wskazówka podają praktyczną akcję. Licznik warunków może pokazać postęp przed pierwszym efektem, np. ładunki Uczty Bastionu.
3. `triggered` — istnieje `firstTriggerAtMs`; panel i wynik pokazują liczbę rzeczywistych wyzwoleń oraz czas od `activatedAtMs` do pierwszego proca.

Brak pierwszego proca do końca runu jest prawidłowym wynikiem „bez odpalenia”, nie błędem i nie zerowym czasem.

## Praktyczne wskazówki

| Synergia | Anchor | Tekst działania |
| --- | --- | --- |
| Rozżarzone Łańcuchy | Wrota | Przeciągnij wroga łańcuchem przez fosę. |
| Uczta Bastionu | Wrota | Pożeraj zwykłych wrogów w zasięgu Soul Furnace. |
| Zarodniki Zagłady | Lewiatan | Utrzymuj Corruption pod wygasającym Hellspawnem. |
| Paszcza Otchłani | Wrota | Traf macką podczas przygotowania paszczy Wrót. |
| Żywa Artyleria | Wrota | Utrzymuj Corruption pod miejscem trafienia artylerii. |
| Głód Ruiny | Lewiatan | Pożeraj wrogów oznaczonych przez Brand of Ruin. |

Wskazówka korzysta z istniejącej ikony, krótkiej nazwy i jednego zdania. Pojawia się dopiero po zamknięciu modali i komunikatu aktywacji receptury, znika po pierwszym realnym proc albo po utracie receptury/resetcie, nie zasłania alarmu Wrót, telegraphów ani joysticka. Rotacja kandydatów odbywa się co 5000 ms aktywnego czasu w stabilnej kolejności katalogu. Reduced motion wyłącza pulsowanie; zmiana języka aktualizuje tekst przez istniejący adapter lokalizacji.

## Wynik i końcowy portret

`RunResult.build` otrzymuje opcjonalne, niemutowalne pola potrzebne do odtworzenia wyglądu: `firstAwakenedPath`, `awakenedPaths` oraz `activeAwakensVariant`. Rangi nadal pochodzą z listy `upgrades`, a rdzeń Ascendant z `ascendantPath`. Pola są opcjonalne, aby prezentacja bezpiecznie obsłużyła starszy obiekt wyniku.

ResultScene zastępuje bazową klatkę statycznym, neutralnym ujęciem z `resolveLeviathanAnatomy`. Używa obecnych atlasów rdzeni i organów oraz mieści się w istniejącej ramie portretu. Nie odtwarza animacji ataku, nie zmienia settlementu i nie wpływa na dane replaya. Pod portretem pozostaje nazwa formy i dokładnie jeden wyróżnik runu według NA-D08.

## Architektura

- `RunSession` pozostaje właścicielem aktywnego czasu, buildu i liczników synergii; snapshot udostępnia ich zamrożoną kopię tylko do odczytu.
- Runtime’y synergii raportują spełnienie warunku w tym samym miejscu, w którym już oceniają realne zdarzenie. Nie emitują zdarzeń na podstawie sprite’ów.
- `SynergyUi` buduje czysty model tekstów i stanów dla panelu, wyniku oraz wskazówki. `SynergyPresentation` jedynie rozmieszcza model w świecie.
- `LeviathanAnatomyPresentation` przyjmuje minimalny kontrakt renderowania wspólny dla RunScene i ResultScene; resolver anatomii pozostaje jednym źródłem prawdy.
- Nowe pola `RunResult` i counterów są addytywne i nie zmieniają schematu profilu gracza ani kluczy `localStorage`.

## Walidacja

- Testy domenowe: wszystkie sześć synergii rejestruje warunek i realny proc bez zmiany dotychczasowych wyników; pauza nie przesuwa czasu; odrzucenie przez limit nie udaje proca.
- Testy prezentera: `collecting`/`ready`/`triggered`, czas do pierwszego proca, liczba kolejnych efektów, brak proca, stabilne remisy wyróżnika i fallback starszego wyniku.
- Test anatomii: mieszany build, pierwsza Awakens, Ascendant, wariant i rangi odtwarzają ten sam stan resolvera z wyniku.
- `./scripts/verify.sh` i `git diff --check`.
- Krótki smoke bez ciężkiego E2E: WebGL desktop 1280×720 i mały landscape 844×390, panel Synergie EN/PL, wskazówka przy Wrotach i Lewiatanie, pauza/reduced motion, zakończenie runu i portret mieszanego buildu. Canvas obejmuje portret i brak błędów renderowania. Fizyczny sprzęt i pełny playtest pozostają ograniczeniem, nie bramką milestone’ów.

## Ryzyka

- Wskazówka może konkurować z walką; ogranicza ją jeden element, priorytet modali/alarmu i zniknięcie po pierwszym procu.
- Spełnienie warunku różni się między runtime’ami; każdy adapter musi rejestrować dokładnie istniejący punkt decyzji, bez wspólnego heurystycznego zgadywania.
- Portret mieszanych buildów może wyjść poza ramę; korzysta z istniejącego limitu 24 warstw i stałej skali dobranej w smoke.
- Dodatkowe wiersze wyniku mogą zwiększyć paginację, ale istniejący paginator pozostaje autorytatywny.
