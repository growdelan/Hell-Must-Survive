# Trzy kierunki menu głównego

Propozycje projektowe z 2026-09-11, przygotowane na prośbę użytkownika po ocenie obecnego menu. Użytkownik zaakceptował **01 — Przed oblężeniem** i zlecił dopasowanie całego UI na nowej gałęzi. Pozostałe dwa kierunki pozostają alternatywami. Wdrożenie śledzi M181; obowiązujący kontrakt jest w [PRD 011](../../spec/prd-011-infernal-ui.md#aktualizacja-przed-oblężeniem--2026-09-11).

Produkcja: `public/assets/ui/start/before-the-siege.webp`, 1672×941, około 303 KiB. Ilustracja powstała z zaakceptowanej makiety przez usunięcie tekstu i kontrolek narzędziem imagegen; została zakodowana jako WebP (`cwebp -q 88 -m 6`). [Prompt produkcyjny](production-prompt.txt) opisuje zachowanie kompozycji. Interfejs jest odrębnym DOM-em, a animacja zmienia wyłącznie lokalny żar. Raster nie zawiera oddzielnych animowanych macek ani płomieni.

## Cel i diagnoza

Pierwszy ekran powinien zapowiadać groteskową grę o mutującym demonie, który broni Wrót przed ludzką krucjatą. O jakości mają decydować kompozycja, charakter ilustracji, czytelność i powściągliwość ruchu.

Obecny układ zestawia wyraźny sprite z miękkim tłem o innej skali i perspektywie. Medalion odrywa Lewiatana od świata i przypomina selektor bohaterów, chociaż dostępna jest jedna postać. Tytuł, portret, dwie duże akcje boczne i przycisk startu konkurują o uwagę. W wysokim oknie start odsuwa się od reszty menu, a szczegółowe sterowanie zajmuje pierwszy plan przed rozpoczęciem gry.

Zakres tych propozycji: układ menu głównego, kierunek ilustracji, hierarchia istniejących akcji, ruch i adaptacja proporcji. Poza zakresem: implementacja, zmiana rozgrywki, nowe tryby lub postacie, przebudowa Kuźni, zmiana blokad progresji i publikacja.

## 01 — Przed oblężeniem

![Przed oblężeniem](01-przed-oblezeniem.png)

**Obietnica:** jesteś potworem stojącym pomiędzy ludzką krucjatą a Wrotami Piekła.

- Asymetryczna kompozycja: około 37% szerokości na spokojne menu po lewej, pozostała część na autorską scenę obrony.
- Tytuł, krótki podtytuł i „Broń Wrót” tworzą jeden zwarty blok. Kuźnia i Księga są skromniejszymi akcjami poniżej, a wybrana krucjata stanowi kontekst startu.
- Lewiatan stoi na ziemi przed Wrotami; obie formy mają wspólne światło, skalę i perspektywę. Ludzka krucjata w oddali wyjaśnia konflikt bez dodatkowego tekstu.
- Ilustracja pozostaje stylizowana i groteskowa, z wyraźnymi sylwetkami. Paleta: sadza, przygaszony karmin, kość i punktowy bursztyn. Unikamy realistycznego horroru.
- Ruch: lokalne płomienie, powolny dym, oszczędny ruch macek. Kamera, brama i pozycja interfejsu są nieruchome. Fokus rozjaśnia akcję bez powiększania jej.
- Wysokie okno: menu pozostaje zwartym blokiem w górnej/lewej części; grafika rozszerza widok w pionie bez rozciągania postaci. Nie rozstawiamy nagłówka i startu na przeciwległych krańcach.
- Wymaga nowej spójnej ilustracji sceny i ewentualnych osobnych warstw do animacji. Sama podmiana CSS nie uzyska takiego efektu.

## 02 — Anatomia potwora

![Anatomia potwora](02-anatomia-potwora.png)

**Obietnica:** najważniejszą atrakcją jest własny, coraz bardziej groteskowy Lewiatan.

- Graficzny dyptyk: około 58% szerokości zajmuje ilustracja na ciepłym podłożu w kolorze kości; prawa część jest niemal czarną kolumną menu.
- Rozpoznawalny Lewiatan otrzymuje autorską interpretację w stylu ryciny bestiariusza: mocny kontur, oszczędna barwa tkanki, jedno żółte oko, czytelna paszcza i macki.
- Duży tytuł i jasny przycisk „Broń Wrót” kontrastują z ciemnym panelem. Kuźnia, Księga oraz kontekst krucjaty pozostają poniżej, na wspólnej osi.
- Nie ma portretowej ramki, selektora bohatera ani scenograficznej bramy. Podpis „Lewiatan — Obrońca Wrót Piekła” wiąże ilustrację z fabułą.
- Ruch: ilustracja zasadniczo statyczna; ewentualny pojedynczy powolny ruch oka. Żadnego kołysania papieru czy oddychania całej powierzchni.
- Wysokie okno: ilustracja przechodzi nad menu, z kontrolowaną wysokością; tytuł i start tworzą zwarty blok. Nie utrzymujemy wąskiej prawej kolumny kosztem czytelności.
- Wymaga nowej ryciny. To najbardziej odrębna identyfikacja wizualna, ale też największe odejście od obecnej oprawy pozostałych ekranów; wybranie tego kierunku wymaga świadomego uzgodnienia tej różnicy.

## 03 — Ostatni bastion

![Ostatni bastion](03-ostatni-bastion.png)

**Obietnica:** wejście do gry pokazuje świat, w którym za chwilę rzeczywiście będziesz walczyć.

- Górna część ekranu przedstawia skomponowany kadr areny z perspektywy zbliżonej do rozgrywki. Tytuł korzysta ze spokojnego fragmentu terenu, a Wrota i mały Lewiatan zachowują wspólną skalę świata.
- Dolny pas grupuje wybór krucjaty, przejścia do Kuźni i Księgi oraz wyraźną akcję „Broń Wrót”. Linki informacyjne, wersja, audio i fullscreen zajmują cienką linię użytkową.
- Oprawa korzysta z czytelnych grup pikseli, ciemnego podłoża, cielistych karminów i pomarańczowego ognia. Nie dodaje HUD-u walki, liczb obrażeń ani aktywnej symulacji runu.
- Ruch: idle Lewiatana, płomienie i ewentualny lokalny żar. Nieruchoma arena. Nieliczne sylwetki krzyżowców na obrzeżach tworzą scenę oczekiwania, bez walki uruchomionej za menu.
- Wysokie okno: pas akcji przechodzi w zwartą sekcję pod sceną, a start staje się pełnoszeroką akcją. Kadr sceny jest ograniczony wysokością, aby akcje pozostały blisko tytułu i grafiki.
- Najbliższy istniejącym zasobom i stylowi rozgrywki. Makieta jest konceptem graficznym; możliwość uzyskania tego samego kadru z obecnych assetów trzeba ocenić przy implementacji. Potrzebna jest świadoma kompozycja i ewentualne uzupełnienie tła, a nie powiększenie obecnej tapety.

## Wspólne zasady wdrożenia do późniejszego uzgodnienia

- Jeden wizualnie dominujący start, spójna kolejność fokusu klawiatury/gamepada i widoczny fokus. Kontekst wybranej krucjaty pozostaje czytelny.
- Makiety pokazują układ dla profilu z dostępną Kuźnią i Księgą. Świeży profil zachowuje istniejące blokady i legalne przejście do runu; nie projektujemy fikcyjnych postępów ani odblokowań.
- Istniejący start otwiera Kuźnię dla profilu po pierwszym formalnym wyniku. Makiety przedstawiają hierarchię akcji; nie zmieniają tego zachowania. Ewentualne skrócenie tej ścieżki jest osobną decyzją.
- Szczegółowa rozpiska sterowania przechodzi do istniejącego „Jak grać”; menu może pokazać krótki kontekst właściwy dla bieżącego wejścia. Nie usuwamy informacji o automatycznych atakach z poradnika.
- Desktop nie zależy od jednej proporcji okna. Mały landscape wymaga zwartego menu i dostępnych akcji; mobile portrait zachowuje istniejący komunikat o obrocie przed runem.
- Drobne animacje respektują `prefers-reduced-motion`. Warstwy ruchu nie przesuwają bramy ani całego tła. Makiety rastrowe nie są dowodem działania animacji lub responsywności.
- Podczas wdrożenia tekst i kontrolki powinny pozostać elementami interfejsu; nie wolno użyć kompletnego obrazu makiety jako klikalnej tapety. Wbudowane w koncept napisy są wzorcem kompozycji.
- Krótkie sprawdzenie wizualne po implementacji powinno objąć świeży i rozwinięty profil, desktop 16:9, wysokie okno, mały landscape, fokus i ograniczony ruch. Bez ciężkich E2E lub pełnych playtestów.

## Rekomendacja projektowa

**Ostatni bastion** najuczciwiej zapowiada obecną rozgrywkę i najlepiej odpowiada potrzebie zgodności menu z grą. **Przed oblężeniem** mocniej przedstawia odwróconą fantazję obrony Piekła i daje większy efekt narracyjny. **Anatomia potwora** ma najbardziej charakterystyczny język graficzny i eksponuje mutacje, ale wymaga większej decyzji o tożsamości oprawy.

Powyższa rekomendacja była oceną projektową przed wyborem, nie wynikiem badania z graczami. Użytkownik wybrał wariant 01 ze względu na jego narrację i wygląd.

## Źródła

- Screen użytkownika: ocena istniejącej kompozycji.
- `spec.md`, aktualny STATUS oraz kod planszy startowej: obecna pętla gry, akcje i blokady.
- `docs/product/hell-must-survive-mvp.md`: ton groteski, odwrócona fantazja, budowanie potwora; historyczny zakres MVP nie zastępuje aktualnej specyfikacji.
- `public/assets/characters/leviathan.png`, `public/assets/world/gate.png`: tożsamość postaci i Wrót.
- `docs/validation/m160/webgl-1280.png`: referencja świata i perspektywy rozgrywki, nie aktualnego HUD-u.

Makiety wykonano wbudowanym narzędziem imagegen. Zestaw promptów znajduje się w `prompts.json`; obrazy są propozycjami, nie gotowymi assetami produkcyjnymi.
