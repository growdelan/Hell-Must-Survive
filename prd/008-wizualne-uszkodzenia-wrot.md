# PRD 008 — Wizualne stany uszkodzenia Wrót

## Kontekst i problem

Wrota Piekła zachowują obecnie ten sam wygląd niezależnie od pozostałych punktów życia. Gracz widzi zmianę wartości HP w interfejsie, ale sam obiekt świata nie komunikuje narastających uszkodzeń ani naprawy. Osłabia to wizualną informację zwrotną podczas obrony Wrót i sprawia, że ich zniszczenie nie ma odpowiednio wyraźnego rezultatu na arenie.

PRD rozszerza istniejącą prezentację Wrót o pięć stanów zależnych wyłącznie od bieżącego procentu HP. Zmiana nie wpływa na mechanikę runu.

## Odbiorcy

- Gracze obecnego buildu na desktopie i mobile web.
- Osoby oceniające czytelność stanu Wrót podczas playtestów.

## Cele

- Pokazać kondycję Wrót bez konieczności odczytywania wartości HP z HUD-u.
- Stopniowo zwiększać widoczne uszkodzenia wraz ze spadkiem HP.
- Symetrycznie przywracać wcześniejszy wygląd, gdy fortyfikacja lub inny istniejący efekt leczy Wrota.
- Zachować widoczność posiadanych Gate Fortifications w każdym stanie uszkodzenia.
- Pozostawić całkowicie zniszczone Wrota widoczne pod ekranem porażki.

## Poza zakresem

- Zmiana maksymalnego HP, obrażeń, leczenia, odporności albo innych statystyk Wrót.
- Wpływ stopnia uszkodzenia na działanie Gate Fortifications lub pozostałe mechaniki.
- Nowe progi mechaniczne, kary, premie albo zdarzenia rozgrywki.
- Animowane przejścia, sekwencje rozpadu lub odbudowy pomiędzy stanami.
- Redesign Wrót, fortyfikacji, HUD-u albo ekranu porażki.
- Zmiana istniejących zasad zakończenia runu.

## Główny przepływ gracza

1. Run rozpoczyna się z Wrotami w stanie nienaruszonym.
2. Otrzymywane obrażenia obniżają HP Wrót.
3. Po wejściu w niższy przedział HP wygląd Wrót natychmiast zmienia się na odpowiadający mu poziom uszkodzenia.
4. Jeśli istniejący efekt ulepszenia leczy Wrota i podnosi je do wyższego przedziału, wygląd natychmiast wraca do odpowiednio mniej uszkodzonego stanu.
5. Przy `0%` HP Wrota przyjmują wygląd całkowicie zniszczony i pozostają widoczne pod ekranem porażki.

## Wymagania funkcjonalne

### Progi wyglądu

- `76–100%` HP — Wrota nienaruszone, wygląd zgodny z obecnym stanem produkcyjnym.
- `51–75%` HP — Wrota lekko uszkodzone.
- `26–50%` HP — Wrota mocno uszkodzone.
- `1–25%` HP — Wrota krytycznie uszkodzone.
- `0%` HP — Wrota całkowicie zniszczone.
- Procent jest wyznaczany z bieżącego i maksymalnego HP Wrót.
- Dokładne wartości graniczne należą do wskazanego wyżej przedziału, bez dodatkowej histerezy.

### Zmiana i odwracalność stanu

- Wygląd zmienia się natychmiast po przekroczeniu progu, bez animacji przejścia.
- Ta sama reguła działa przy spadku i wzroście HP.
- Leczenie może przywrócić dowolny wcześniejszy stan, również nienaruszony.
- Wielokrotne przekroczenie kilku progów w jednej zmianie HP od razu wybiera stan odpowiadający wartości końcowej.
- Zmiana wyglądu nie może modyfikować HP ani uruchamiać dodatkowego efektu rozgrywki.

### Fortyfikacje i pozostałe warstwy prezentacji

- Posiadane Gate Fortifications, ich rangi oraz stan Ascended pozostają widoczne w każdym stanie uszkodzenia.
- Stan uszkodzenia dotyczy bazowego wyglądu Wrót albo zgodnej warstwy uszkodzeń i nie zastępuje prezentacji ulepszeń.
- Efekty akcji, trafienia, leczenia i fortyfikacji nadal działają niezależnie od bieżącego stanu uszkodzenia.
- Stan zniszczony pozostaje widoczny na arenie po osiągnięciu `0%` HP, również pod wyświetlonym ekranem porażki.

## Kryteria akceptacji

1. Wrota mają pięć rozpoznawalnych stanów zgodnych z przedziałami `76–100%`, `51–75%`, `26–50%`, `1–25%` i `0%` HP.
2. Stan `76–100%` zachowuje obecny wygląd nieuszkodzonych Wrót.
3. Obniżenie HP przez każdy kolejny próg natychmiast pokazuje właściwy, coraz bardziej uszkodzony stan.
4. Leczenie przez każdy próg natychmiast przywraca właściwy, mniej uszkodzony stan, włącznie z wyglądem nienaruszonym.
5. Dokładne wartości graniczne `75%`, `50%`, `25%` i `0%` wybierają jednoznacznie przypisane stany.
6. Przeskok przez kilka progów w ramach jednej zmiany HP pokazuje stan wartości końcowej bez pozostawienia starej warstwy.
7. Wszystkie posiadane fortyfikacje pozostają widoczne i rozpoznawalne w każdym stanie, także podczas leczenia.
8. Przy `0%` Wrota nie znikają; ich zniszczony wygląd pozostaje widoczny pod ekranem porażki.
9. Nowa prezentacja nie zmienia statystyk, logiki obrażeń, leczenia, fortyfikacji ani warunków porażki.
10. Każdy stan zostaje ręcznie sprawdzony na desktopie i mobile landscape, a automatyczna walidacja chroni mapowanie progów oraz odwracalność zmian.

## Ograniczenia

- Obowiązuje istniejący stos TypeScript, Phaser 3, Vite i npm.
- Nowe warianty muszą zachować rasterowy styl, sylwetkę, skalę i czytelność obecnych Wrót.
- Prezentacja musi działać z istniejącymi wariantami Gate Fortifications bez zwielokrotniania kompletnego zestawu kombinacji assetów.
- Zmiana musi respektować istniejące profile desktop i mobile oraz nie może zwiększyć kosztu renderowania w sposób naruszający aktualne cele wydajnościowe.

## Ryzyka

- Warstwa uszkodzeń może zasłonić elementy fortyfikacji lub utrudnić rozpoznanie ich rang.
- Zbyt subtelne warianty nie przekażą kondycji Wrót, a zbyt duże różnice mogą wyglądać jak redesign lub zmiana mechaniczna.
- Nieprawidłowa kolejność warstw może pozostawić ślady poprzedniego stanu albo ukryć stan zniszczony pod ekranem porażki.
- Zaokrąglanie procentu może powodować rozbieżność pomiędzy wyglądem Wrót a wartością pokazywaną przez HUD, jeśli mapowanie nie korzysta z jednego jednoznacznego kontraktu.

## Ustalone decyzje

- Zmiana jest wyłącznie wizualna.
- Obowiązuje pięć dokładnie zdefiniowanych przedziałów HP.
- Przejścia są natychmiastowe i działają w obu kierunkach.
- Fortyfikacje pozostają widoczne niezależnie od stanu uszkodzenia.
- Zniszczone Wrota pozostają widoczne pod ekranem porażki.

## Założenia do zweryfikowania podczas planowania

- Sposób produkcji wariantów lub warstw uszkodzeń zostanie dobrany po audycie obecnego assetu Wrót i kompozycji Gate Fortifications.
- Planowanie określi najmniejszy zestaw testów i showcase pozwalający sprawdzić wszystkie progi, leczenie, nakładanie fortyfikacji i stan porażki.

## Otwarte pytania

- Brak otwartych decyzji produktowych blokujących planowanie.
