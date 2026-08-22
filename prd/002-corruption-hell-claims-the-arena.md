# PRD 002 — Corruption: Hell Claims the Arena

## Status dokumentu

- Typ: przyrostowy PRD istniejącego MVP.
- Zakres produktu: Corruption jako uniwersalny system pomocniczy, przestrzenny cel runu i widoczna przemiana areny.
- Poprzedzające dokumenty: [`000-initial-prd.md`](000-initial-prd.md) oraz [`001-rebalans-presji-i-progresji.md`](001-rebalans-presji-i-progresji.md).

## Kontekst i problem

Obecny run ma trzy główne buildy i ich hybrydy, ale Corruption pozostaje mało czytelnym dodatkiem. Arena nie pokazuje dostatecznie, że Lewiatan przejmuje świat, a gracz nie ma przestrzennego celu niezależnego od przetrwania i obrony Wrót. Ręczny playtest po PRD 001 wykazał również bardzo wysoką presję pierwszych minut, przy której gracz dociera najwyżej około trzeciej minuty.

Corruption ma zamieniać konsekwencje każdej śmierci w trwały zapis dominacji. Zwykła arena stopniowo przechodzi przez krew, tkankę, szczeliny, kości, kolce i ogień, aż w końcówce wygląda jak teren całkowicie przejęty przez Piekło. Przejęcie nie może być wyłącznie dekoracją: ma zapewniać wyraźną przewagę, wymagać walki w różnych częściach mapy i tworzyć drugi prosty cel: „chcę zarazić całą arenę”.

## Odbiorcy

- Gracze survivors-like oczekujący wyraźnej eskalacji mocy i czytelnego wpływu buildu na świat.
- Gracze obecnego wewnętrznego MVP, dla których początek runu jest obecnie zbyt brutalny.
- Odbiorcy ceniący groteskową przemianę otoczenia, synergie buildów i dodatkowy cel przestrzenny bez zarządzania bazą.

## Cele

- Uczynić przejmowanie areny równie czytelnym elementem progresji jak mutacje Lewiatana.
- Zapewnić odczuwalną przewagę od pierwszych minut bez zastępowania trzech głównych buildów.
- Nagradzać walkę i przemieszczanie się przez rozrost świeżych miejsc śmierci.
- Dodać jeden osobny wybór specjalizacji Corruption, który nie rozcieńcza standardowych ofert level-upu.
- Doprowadzić typowy aktywny run od pierwszych plam do co najmniej 90% pokrycia około piętnastej minuty.
- Przywrócić docelową trudność 3–4 zwycięstw na 6 reprezentatywnych ręcznych runów.

## Poza zakresem

- Czwarta główna ścieżka, nowe progi `Awakens` albo `Ascendant`.
- Alternatywny warunek zwycięstwa za przejęcie mapy.
- Leczenie Wrót przez Corruption.
- Meta-progresja, trwałe odblokowania i zapis między runami.
- Nowa mapa, nowi przeciwnicy, nowe fazy Gabriela i publiczne demo.
- Reroll, skip albo zmiana raz wybranej specjalizacji Corruption.

## Główny przepływ użytkownika

1. Run zaczyna się na zwykłej arenie bez trwałego postępu Corruption.
2. Każdy pokonany przeciwnik pozostawia plamę zależną od rozmiaru celu.
3. Lewiatan stojący na aktywnym skażeniu otrzymuje bazowy mnożnik szybkości bezpośrednich ataków `×1,2`.
4. HUD stale pokazuje procent przejętej mapy, pasek oraz progi `5/20/40/70%`.
5. Przy pierwszym osiągnięciu 5% gra zatrzymuje się i pokazuje trzy zawsze dostępne specjalizacje Corruption.
6. Gracz wybiera jedną specjalizację bez skipu i bez możliwości późniejszej zmiany.
7. Przy 20% i 40% kolejne moce wybranej specjalizacji odblokowują się automatycznie, bez następnego wyboru.
8. Po osiągnięciu 70% `Hell Claims All` globalizuje bazowy bonus i efekty specjalizacji oraz podwaja wskazane wartości specjalizacji.
9. Walka w nowych częściach areny tworzy świeże źródła rozrostu; bez nowych śmierci pasywny rozrost ustaje.
10. Ekran wyniku pokazuje specjalizację, najwyższy etap oraz końcowe i maksymalne pokrycie.

Jeżeli próg 5% zostanie przekroczony podczas standardowego level-upu, aktualnie widoczny wybór karty jest rozstrzygany pierwszy. Wybór Corruption pojawia się bezpośrednio po nim i przed kolejnymi zakolejkowanymi level-upami. Aktywny czas runu nie płynie podczas żadnego z tych wyborów.

## Etapy przejęcia

| Pokrycie | Etap | Wspólne zachowanie | Docelowe okno |
| --- | --- | --- | --- |
| Od pierwszej śmierci | Corruption | Trwałe plamy oraz `×1,2` szybkości bezpośrednich ataków podczas stania na aktywnym skażeniu. | Natychmiast po pierwszym zabójstwie. |
| 5% | `Blood Soil` | Obowiązkowy wybór jednej z trzech specjalizacji. | Około 1:00. |
| 20% | `Living Hell` | Świeże miejsca śmierci rozrastają się przez ograniczony czas. | Około 4:00. |
| 40% | `Infernal Growth` | Trzeci poziom specjalizacji oraz wyraźna warstwa kości, szczelin, kolców i ognia. | Około 8:00. |
| 70% | `Hell Claims All` | Bazowy bonus działa globalnie, warunki terenowe specjalizacji obejmują całą arenę, a wskazane wartości specjalizacji są podwojone. | Około 12:00–13:00. |
| 90% | Pełne przejęcie | Zwykły teren jest tylko pozostałością, bez kolejnego progu mocy ani osobnego zwycięstwa. | Około 15:00. |

Progi są nieodwracalne w obrębie runu. Gabriel może usunąć część aktualnego skażenia i obniżyć procent, ale nie odbiera specjalizacji ani już odblokowanych etapów. Exorcism lokalnie tłumi bazowy bonus oraz efekty wybranej specjalizacji także po `Hell Claims All`.

## Specjalizacje

Wszystkie trzy specjalizacje są zawsze dostępne niezależnie od punktów Gluttony, Abyss i Hellspawn. Są samodzielnie użyteczne, ale tematycznie odpowiadają istniejącym buildom.

### `Crimson Dominion`

- 5%: Lewiatan regeneruje `0,4%` maksymalnego HP na sekundę podczas przebywania na aktywnym Corruption.
- 20%: plamy śmierci mają o `35%` większą powierzchnię; śmierć na aktywnym Corruption leczy `0,5%` maksymalnego HP, najwyżej raz na `0,5 s`.
- 40%: obrażenia otrzymywane przez Lewiatana na aktywnym Corruption maleją o `15%`.
- 70%: efekty działają globalnie; regeneracja rośnie do `0,8%`, powierzchnia plam do `+70%`, leczenie do `1%`, a redukcja obrażeń do `30%`.
- Specjalizacja nie leczy Wrót i nie zwiększa maksymalnego HP.

### `Abyssal Dominion`

- 5%: bezpośrednie ataki Lewiatana mają o `15%` większy zasięg podczas przebywania na aktywnym Corruption.
- 20%: zwykli przeciwnicy na aktywnym Corruption są spowolnieni o `12%`, elity o `6%`; Gabriel pozostaje odporny.
- 40%: co `3 s` skażona szczelina wybiera legalne skupisko, zadaje `40` surowych obrażeń oraz przyciąga zwykłych przeciwników o `60`, a elity o `20` jednostek. Gabriel jest odporny na przyciągnięcie.
- 70%: efekty działają globalnie; zasięg rośnie do `+30%`, spowolnienie do `24%/12%`, obrażenia szczeliny do `80`, a przyciągnięcie do `120/40`. Interwał pozostaje `3 s`.

### `Infernal Brood`

- 5%: przeciwnicy na aktywnym Corruption otrzymują `6` surowych obrażeń ognia na sekundę.
- 20%: śmierć na aktywnym Corruption ma `15%` szansy stworzyć ośmiosekundowego Impa respektującego limity pomiotu.
- 40%: co `2,5 s` kolce uderzają skażonego przeciwnika w promieniu `90` za `32` surowe obrażenia.
- 70%: efekty działają globalnie; ogień zadaje `12` obrażeń na sekundę, szansa Impa wynosi `30%`, a obrażenia Impów i kolców są podwojone. Interwały oraz limity pozostają bez zmian.

## Reguły rozrostu i reakcji łańcuchowych

- Każda śmierć człowieka pozostawia zwykłą trwałą plamę i należne Souls niezależnie od źródła obrażeń.
- Od `Living Hell` tylko świeże miejsca śmierci aktywnie rosną przez ograniczony czas. Rozrost całej granicy skażenia bez nowych zabójstw jest niedozwolony.
- Szybkie przejęcie wymaga tworzenia miejsc śmierci w różnych częściach areny; camping przy Wrotach nie może samodzielnie doprowadzić do 70%.
- Zabójstwo przez ogień, szczelinę, kolce albo Impa tworzy zwykłą plamę i Souls, ale ta plama nie jest aktywnie rosnącym źródłem.
- Takie zabójstwo nie może stworzyć kolejnego Impa ani uruchomić następnej generacji efektów Corruption.
- Nakładające się plamy nie kumulują bazowego bonusu ani pokrycia tych samych fragmentów mapy.

## Prezentacja i informacja zwrotna

- Pasek HUD pokazuje aktualny procent i znaczniki `5/20/40/70%` przez cały aktywny run.
- Krótki komunikat ogłasza każdy nowy etap; tylko pierwszy wybór specjalizacji zatrzymuje grę.
- Aktywny bonus i lokalne tłumienie są jednoznacznie widoczne w HUD.
- Arena przechodzi przez warstwy: rozproszone plamy krwi i tkanki, łączące się kości i szczeliny, kolce oraz ogień, a następnie niemal pełne Piekło.
- Specjalizacje dodają własny język wizualny: krwawą tkankę, fioletowe szczeliny albo ogień, kolce i Impy.
- Warstwy Corruption nie zasłaniają przeciwników, Souls, telegrafów, stref Exorcism ani ostrzeżeń Wrót.
- Produkcyjna prezentacja używa rasterowych warstw terenu i trzech ilustracji specjalizacji; proceduralny odpowiednik pozostaje wyłącznie fallbackiem debugowym.

## Wymagania funkcjonalne

- **FR-01:** Każdy pokonany przeciwnik tworzy trwałe Corruption zależne od jego wielkości.
- **FR-02:** Pokrycie jest liczone bez podwójnego naliczania nakładających się plam i zeruje się po restarcie.
- **FR-03:** Bazowy mnożnik `×1,2` obejmuje wszystkie bezpośrednie ataki Lewiatana i nie obejmuje autonomicznych ataków pomiotu.
- **FR-04:** Standardowe oferty level-upu zachowują trzy miejsca i nie zawierają kart Corruption.
- **FR-05:** Próg 5% uruchamia jeden obowiązkowy, wieloplatformowy wybór spośród trzech specjalizacji.
- **FR-06:** Progi 20%, 40% i 70% automatycznie rozwijają wybraną specjalizację.
- **FR-07:** Wszystkie trzy specjalizacje realizują wartości i odporności opisane w tym PRD.
- **FR-08:** `Living Hell` rozwija tylko świeże miejsca śmierci i nie umożliwia biernego przejęcia mapy.
- **FR-09:** Efekty Corruption respektują Exorcism, odporności elit i Gabriela oraz limity obiektów.
- **FR-10:** Pochodzenie zabójstwa zapobiega niedozwolonym reakcjom łańcuchowym.
- **FR-11:** HUD i wynik runu pokazują postęp, specjalizację i najwyższy osiągnięty etap.
- **FR-12:** Seed odtwarza rozrost, wybór celów szczelin i kolców oraz spawny Impów.

## Kryteria akceptacji

- **AC-01:** Kontrolowane ślady osiągają 5% około 1:00, 20% około 4:00, 40% około 8:00, 70% około 12:00–13:00 i co najmniej 90% około 15:00.
- **AC-02:** Bez nowych miejsc śmierci rozrost ustaje i nieruchomy scenariusz przy Wrotach nadal przegrywa przed 9:00.
- **AC-03:** Bazowy bonus przyspiesza każdy bezpośredni cooldown dokładnie `×1,2`, nie kumuluje się i jest lokalnie tłumiony przez Exorcism.
- **AC-04:** Każda specjalizacja przechodzi wszystkie trzy poziomy oraz `Hell Claims All` z wartościami zgodnymi z PRD.
- **AC-05:** Zabójstwa wywołane przez Corruption dają Souls i zwykłą plamę, ale nie tworzą niedozwolonej kolejnej generacji.
- **AC-06:** Wybór Corruption działa myszą, klawiaturą, gamepadem i dotykiem oraz nie koliduje z kolejką level-upów ani powodami pauzy.
- **AC-07:** Gabriel może obniżyć bieżące pokrycie bez odebrania odblokowanych etapów, a restart usuwa cały stan poprzedniego runu.
- **AC-08:** Etapy terenu są rozpoznawalne na desktopie i mobile landscape bez pogorszenia czytelności walki.
- **AC-09:** Reprezentatywna końcówka utrzymuje około `60 FPS` desktop i minimum `30 FPS` mobile bez przekroczenia limitów obiektów.
- **AC-10:** Sześć ręcznych runów obejmuje trzy czyste i trzy hybrydowe buildy, każda specjalizacja występuje dwa razy, a dokładnie 3–4 runy kończą się zwycięstwem.
- **AC-11:** Ekran wyniku pokazuje specjalizację, najwyższy etap oraz końcowe i maksymalne pokrycie.

## Ograniczenia

- TypeScript, Phaser 3, Vite i npm pozostają obowiązującym stosem.
- Logika rozrostu i efektów wpływających na walkę musi być seedowana i testowalna bez renderera.
- Corruption pozostaje rzadką siatką i renderowaną zbiorczo powierzchnią; komórki nie mogą stać się osobnymi obiektami fizycznymi.
- Impy, szczeliny, kolce i warstwy prezentacji muszą mieć jawne limity odpowiednie dla profili desktop/mobile.
- Produkcyjny build nie wymaga backendu, telemetrii ani sekretów.

## Ryzyka

- Dodatnie sprzężenie zabójstwo → skażenie → obrażenia → zabójstwo może ponownie uczynić końcówkę zbyt łatwą.
- `Crimson Dominion` może zdominować wybory, jeżeli regeneracja i redukcja obrażeń usuną koszt błędnego pozycjonowania.
- Globalne spowolnienie `Abyssal Dominion` może odwrócić wymaganie regularnego ruchu.
- Impy i kolce mogą przekroczyć budżet końcówki albo pogorszyć czytelność telegrafów.
- Pasywny rozrost może przywrócić camping, jeśli zbyt długo działa bez świeżych zabójstw.
- Nowe warstwy rastra mogą zasłonić cele i efekty albo zwiększyć koszt renderowania na mobile.
- Osobny wybór Corruption może wejść w konflikt z wieloma zakolejkowanymi level-upami i nakładającymi się powodami pauzy.

## Założenia

- Corruption jest uniwersalnym systemem pomocniczym, nie czwartą ścieżką punktów.
- Wszystkie trzy specjalizacje są zawsze legalne i wybierane dokładnie raz.
- Progi są trwałymi osiągnięciami bieżącego runu, a aktualny procent może spadać.
- `Hell Claims All` wzmacnia run, ale nie kończy go automatycznie.
- Docelowe wartości są świadomymi hipotezami balansowymi podlegającymi walidacji całej macierzy.

## Otwarte pytania do etapu planowania

- TODO: ustalić dokładny, seedowany budżet wzrostu świeżej plamy dla etapów 20%, 40% i 70%, tak aby osiągnąć docelowe okna bez biernego campingu.
- TODO: ustalić statystyki ataku Impa oraz jego podlimit w profilach desktop i mobile przy zachowaniu wspólnego limitu pomiotu.
- TODO: wskazać pełny katalog „bezpośrednich ataków Lewiatana” objętych bazową szybkością i zasięgiem `Abyssal Dominion`.
- TODO: ustalić minimalny zestaw rasterowych warstw terenu i sposób rozróżnienia trzech specjalizacji bez pogorszenia czytelności.

## Następny krok

Użyć `$codex-flow-plan-from-prd`, aby wprowadzić trwałe kontrakty do `spec.md`, podzielić zakres na małe milestone'y w `ROADMAP.md` oraz rozwiązać albo jawnie przenieść otwarte pytania techniczne.
