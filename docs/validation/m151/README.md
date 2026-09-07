# M151 — kierunek wizualny synergii

2026-09-06, baza `65ab3be` / gra v0.11.2. Status: **done — kierunek odebrany przez użytkownika**. Kod gry i finalne arkusze pozostają poza zakresem. Nie wykonano niezależnego review, zgodnie z poleceniem użytkownika.

Otwórz [prezentację](index.html): trzy storyboardy desktop/mobile, studia materiałów, reduced motion i trzy odtwarzalne próbki SFX. [Kontrakt oprawy](../../spec/prd-012-synergies-presentation.md) oraz [mechaniki](../../spec/prd-012-synergies.md) pozostają nadrzędne dla geometrii i czasu.

## Kierunek i sekwencje

| Rodzina | Przygotowanie | Rezultat | Zanik | Reduced motion |
| --- | --- | --- | --- | --- |
| Rozżarzone Łańcuchy | Istniejący łańcuch Wrót przeciąga cel przez rzeczywisty obszar fosy | 320 ms niewielkiego zapłonu, następnie żar na ofierze przez domenowe 2400 ms; ślady promienia 24 | Ślad: 200 ms wejścia, żar do 1400 ms, zanik do 1600 ms | Statyczny żar ofiary i widoczny obszar plamy; bez dekoracyjnych smug |
| Uczta Bastionu | Jeden dopływ krwi na batch; cztery węzły, czwarty uruchamia wdech i obrys przez 450 ms | Pojedyncze rozliczenie całego promienia 180 w 450 ms; splot tarczy tylko przy dodatnim wardAdded | Impuls wygasa 300 ms, węzły przygaszone przez 8000 ms cooldownu | Nieruchome węzły i cienki stały obrys; bez strug, nadal czytelne przygotowanie |
| Zarodniki Zagłady | Naturalny timeout Hellspawna na nietłumionym skażeniu: narośl 150 ms, puls do 750 ms, pękanie do 900 ms | W 900 ms bojowa larwa; pierwszy kontakt: wybuch promienia 45 i 320 ms rozprysku | Oczyszczenie kokonu: suchy rozpad 250 ms; timeout larwy bez wybuchu | Kokon bez pulsowania, widoczna zmiana stanu, larwa nadal porusza się mechanicznie, rozpad skrócony do 100 ms |

Storyboardy to interpretacje graficzne zrzutów, nie klatki zaimplementowanej synergii ani pomiar hitboxów. Generator może reinterpretować drobny tekst HUD; nie przenosić go do produkcji. Oryginalne zrzuty są dołączone osobno. Wariant mobile przedstawia landscape 667×375; portrait nie jest nowym trybem walki.

## Inwentaryzacja i produkcja

Ścieżki poniżej względem `public/assets/`. Manifest runtime: `src/presentation/GameArt.ts`; w M151 nie zmieniany. Szczegółowe wymiary/pivots/skale: [asset-plan.json](asset-plan.json).

| Rodzina | Reuse bez nowego arkusza | Nowe rastry po odbiorze |
| --- | --- | --- |
| Łańcuchy | `fx/gate/chain_segment.png`, `chain_hook.png`, `hellfire_moat_flames_v1.png`: bazowa trasa, hak i fosa | Rozżarzony segment, zapłon, ślad; odrębna ikona |
| Uczta | `fx/gate/soul_ward_arc.png`: utrzymanie istniejącego Soul Ward; `soul_wisp.png`: referencja ruchu, nie finalna krwista struga | Krwista struga, węzły, impuls, początkowy splot tarczy; ikona |
| Zarodniki | `characters/animated/brood/hellspawn-sheet-v1.png`: istniejący dorosły pomiot; `larva-sheet-v1.png`: referencja kontrastowa | Kokon, suchy rozpad, bojowa larwa z ciemnym rdzeniem i ostrym przodem, rozprysk; ikona |

Warstwy: ślady i obrys impulsu pod najniższą warstwą Lewiatana (0.72), nad gruntem; wrogie telegrafy nad dekoracją. Kokony i larwy korzystają z istniejącego zasłaniania jednostek przy Wrotach. Wrota zawsze alpha=1. Węzły przy bocznych filarach, nie nad sylwetką gracza; splot tarczy używa istniejącej warstwy Soul Ward. Zapłon ograniczony do sylwetki ofiary. Nie wprowadzać nowych globalnych wartości depth bez sprawdzenia integracji M150.

Atlasowanie: osobny równy arkusz na animację, układ w asset-plan.json, krawędź <=2048. Ikony w jednym pasie trzech klatek. Bez trimowania klatek; transparentny margines wewnątrz każdej klatki. Skala w jednostkach świata, niezależna od viewportu; kamera skaluje ten sam efekt na mobile. Promienie mechaniczne określają aktywny obszar, nie dekoracyjny obrys całego pliku. Pivot (0.5, 0.5), segment w osi +X, larwa przodem w +X; obrót larwy według ruchu. Przy produkcji sprawdzić stabilność pivotu wszystkich klatek.

Budżety produkcyjne: grafika <=4 MiB skompresowana, audio <=0.5 MiB, nowe tekstury <=32 MiB RGBA. Wymiary arkuszy pozwalają policzyć pamięć przed produkcją; rozmiaru PNG nie da się potwierdzić storyboardem. Limity: 16 podpaleń, 12 śladów, 8 kokonów/larw, 8 burstów, 4 strugi, po 1 impulsie/tarczy. Reprezentacja aktywnego obszaru zarezerwowana nawet przy pełnej puli dekoracji. Storyboardy dokumentacyjne nie są ładowane przez grę i nie wchodzą do tego budżetu.

## Proweniencja i dźwięk

- Zrzuty: własny lokalny build repozytorium; `capture.cjs` oparty na harnessie M150, Chromium WebGL, pauza i wymuszona fosa dla porównywalnej kompozycji. Nie dowodzą wydajności ani zachowania synergii.
- Nowe plansze/studia: wbudowane narzędzie imagegen OpenAI, 2026-09-06; pełne prompty i ścieżki źródłowe w [prompts.json](prompts.json). Materiały wygenerowane na potrzeby tego projektu, bez pobieranych zasobów stockowych. Nie przypisujemy im fikcyjnej licencji CC ani autorstwa człowieka; warunki użycia usługi obowiązują. To próbki kierunku, nie finalne transparentne sprite sheety.
- Reuse: istniejące pliki repozytorium, bez importu nowych cudzych materiałów. Wskazanie repo jest proweniencją techniczną; nie stanowi niezależnego audytu praw do historycznych assetów. Zachować dotychczasowe informacje o prawach, nie dopisywać domniemanej licencji.
- Audio: oryginalna synteza offline w `generate-audio.py` (seed 151, bez próbek zewnętrznych), kod i próbki jako wkład do projektu; Python stdlib + lokalny FFmpeg/libvorbis. Bez nowej zależności runtime. Chains 280 ms, Feast 780 ms z impulsem po 450 ms, Spores 190 ms. Mono 44.1 kHz; szczyt PCM przed kodowaniem -9.12 dBFS.
- Audio jest szkicem barwy do odsłuchu, nie finalnym foley. Po odbiorze produkcja osobnych wariantów: aktywacja <=700 ms, zapłon 2×<=300 ms, ładunek 2×<=200 ms, przygotowanie/impuls <=800 ms, wyklucie 2×<=200 ms, trafienie 2×<=200 ms. Osobne cue przygotowania i impulsu sterowane czasem domeny. Kalibracja w miksie względem `leviathan-hit-01.ogg` i `gate-damage-01.ogg` pozostaje M152–M154; kierunek SFX zaakceptowany przez użytkownika 2026-09-06.
- Maksymalnie 3 nowe głosy; ostrzeżenia mają pierwszeństwo. Odstępy: łańcuch 500 ms, wyklucie 300 ms, trafienie 250 ms. Mute/restart/pauza nie odkładają cue do odtworzenia później.

## Odbiór i walidacja

Odbiór użytkownika: **zaakceptowany**. 2026-09-06: użytkownik zaakceptował pozostałą oprawę i SFX po wyjaśnieniu błędu planszy Łańcuchów. Obowiązuje wyłącznie łańcuch Wrota–ofiara; połączenie z Lewiatanem i dodatkowy ukośny odcinek nie są zaakceptowane do implementacji. Akceptacja zamyka kierunek M151, nie stanowi walidacji przyszłej implementacji ani kalibracji miksu w grze.

2026-09-06: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build. Znane ostrzeżenie dużego chunka Vite. Linki lokalne, limity kontekstu, wymiary atlasów, budżet RGBA i `git diff --check` PASS. `capture.cjs`: Chromium WebGL 1280×720 i 667×375 PASS (alpha Wrót, warstwy, brak pageerror). `check-presentation.cjs`: 1440/390 px PASS — wszystkie obrazy załadowane, trzy OGG z poprawnymi metadanymi, brak overflow/pageerror. Oględziny plansz i mobilnej prezentacji wykonane; pełne plansze można otworzyć osobno do powiększenia. Użytkownik zaakceptował kierunek SFX; miks w grze pozostaje do sprawdzenia. Bez nowych testów jednostkowych: zmiana obejmuje materiały i dokumentację, nie zachowanie gry.

Ograniczenie planszy Łańcuchów: korekta dodała właściwe mocowanie przy Wrotach, lecz pozostawiła dodatkowy ukośny odcinek dekoracyjny przy graczu (także w reduced motion). Nie jest on częścią uzgodnionej trasy; runtime ma pojedynczy łańcuch Wrota–ofiara. Plansza służy odbiorowi barwy i materiału, nie dokładnego przebiegu łańcucha. Pierwszą korektę odrzucono z powodu usunięcia postaci.

Ograniczenie planszy Uczty: studium powiększa węzły i upraszcza widok fosy podczas impulsu. Nie jest to propozycja usunięcia fosy ani powiększenia węzłów runtime; obowiązuje wielkość 16 jednostek i zachowanie bazowej fosy. Wartości kontraktu i planu produkcji są nadrzędne. Kierunek został odebrany, a zgodność finalnych efektów w walce pozostaje M152–M154.

Plan arkuszy: 10,8125 MiB RGBA bez mipmap; maksymalny arkusz 1536×1152. Pamięć wynika z wymiarów, nie z pomiaru istniejących tekstur. Walidacja techniczna nie zastępuje odbioru użytkownika ani niezależnego review.

Odtwarzanie zrzutów: uruchom Vite na 127.0.0.1:5180, następnie `PLAYWRIGHT_MODULE=/ścieżka/do/playwright node docs/validation/m151/capture.cjs`. Audio: `python3 docs/validation/m151/generate-audio.py` z FFmpeg w PATH. Prezentacja: serwuj katalog repo lokalnym HTTP i otwórz `docs/validation/m151/index.html`.
