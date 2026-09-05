# M135 — Makiety kierunku UI / propozycja 01

Status: **M135 done**. Użytkownik zaakceptował kierunek 2026-09-05 z jedną poprawką: Lewiatan ma korzystać z aktualnej klatki animacji. Poprawiono emblemat i scenę referencyjną; pełna pierwsza klatka idle (0,0,256,320) jest rysowana jednorazowo z arkusza 1024×1024, bez starego rastra i bez nowego pliku graficznego. Samoocena w głównej rozmowie: APPROVED, jedna uwaga P3 dotycząca skalowania ramki poprawiona i zweryfikowana. Użytkownik wyłączył ponowne review przed publikacją.

## Otwieranie

Otwórz [podgląd](index.html) w przeglądarce. Działa lokalnie jako plik HTML z checkoutu, bez Vite, paczek, Internetu i dostępu do profilu gry. Alternatywnie udostępnij katalog repo zwykłym serwerem statycznym i przejdź do `/docs/design/m135/index.html`.

Podgląd przełącza HUD/kartę, rozmiar i stan. Ramka renderuje rzeczywisty viewport 1280×720, 1920×1080, 844×390, 390×844 lub 320×740, po czym dopasowuje skalę do panelu. Przy ocenie rozmiaru tekstu użyj osobnego widoku i docelowego viewportu; skala podglądu jest jawna. Makiety nie są grą ani testem jej rendererów.

## Proponowane decyzje wizualne

- **HUD:** paski na czarnym żelazie, jasne oszczędne narożniki i rombowe emblematy z istniejącą grafiką Lewiatana/Wrót. Bez dekoracji pod liczbami. HP na górnych bokach, czas i Souls pośrodku, Corruption na dole. Ostrzeżenie pod panelem Wrót zamiast nad centrum areny.
- **Corruption:** nieregularna krawędź i pasma tkanki; zachowane cztery progi 5/20/40/70% oraz osobny podpis bonusu. To szkic materiału w CSS; dopracowanie rysunku w M136 bez nowego zachowania.
- **Karta:** istniejąca ilustracja na dużym polu, tytuł, pełny bieżący opis efektu, cena, warunek i osobna akcja. Krótki tekst klimatyczny jest propozycją redakcyjną, nie opisem nowej mechaniki.
- **Mobile:** pozioma karta przechodzi w ilustrację obok opisu; w pionie jedna kolumna. HUD w pionie zastępuje informacja o obrocie, zgodnie z obecnymi granicami gry. Nie dokładano nowego sterowania; mock nie pokazuje joysticka ani panelu audio, które nie należą do M135.
- **Ornament:** dwa przeciwległe narożniki, warstwowa ramka i emblemat. Bez wszechobecnego złota, mgły pod tekstem, animowanego migotania czy nowej ilustracji tła.
- **Typografia:** Georgia/Times New Roman/serif dla nazw i nagłówków, system-ui/sans-serif dla instrukcji i danych; liczby z tabular-nums. Brak dostarczanego pliku fontu, nowej zależności i licencji do redystrybucji. Korzystamy z zainstalowanego fontu i fallbacku. Skład może różnić się między systemami; sprawdzić podczas implementacji na wspieranych urządzeniach. Próbka polskich liter i cyfr w podglądzie.
- **Skala:** opis karty 15 px (14 px landscape), nagłówek 31/28/26 px; HUD HP 13 px, etykiety 12–18 px, czas 25–32 px. Pomocnicze etykiety HUD mobile 10–12 px są propozycją wymagającą oceny na fizycznym ekranie. Odstępy bazowe 4/8/12/16/24 px. Przycisk karty ma wysokość 48 px.

## Role i stany

| Rola | Wartość / zachowanie |
|---|---|
| Obsydian | `#101012`; bezpieczna ciemna podkładka pod dane |
| Żelazo | `#82786a`; granice panelu i neutralne kontrolki |
| Kość | `#eee1c6`; nagłówki i narożniki |
| Tekst | `#eee7db`; opisy; pomocniczy `#c1b8aa` |
| Żar | `#f4aa68`; cena i akcent działania, nie wszystkie obramowania |
| Krew / Corruption | `#a72f42` / `#b24c76`; HP Lewiatana / żywa materia |
| Neutralny | czytelna ramka, przycisk KUP ULEPSZENIE |
| Hover | jaśniejsze tło akcji; nie zmienia wyposażenia |
| Wciśnięcie | ciemniejsze zagłębienie przycisku i przesunięcie o 1 px |
| Fokus | ciągły jasny obrys `#ffe6ac`, odsunięty od akcji; nie pieczęć |
| Kupiony | osobne WYPOSAŻ; bez automatycznej zmiany wyboru |
| Wyposażony | pieczęć z symbolem ✓, podpis i ciepła ramka |
| Wyposażony + fokus | pieczęć pozostaje, dodatkowy niezależny obrys akcji |
| Zablokowany | wygaszona ilustracja, kłódka, warunek; opis pozostaje czytelny |
| Zagrożenie | ostrzeżenie tekstowe i symbol, lokalny akcent przy Wrotach; brak migotania |

Przycisk karty symuluje tylko przejście zakup → kupiona → wyposażona w pamięci strony. Nie pobiera Żaru ani nie zapisuje czegokolwiek. Selektor „fokus” pokazuje wygląd stanu; rzeczywisty fokus klawiatury pozostaje osobnym mechanizmem `:focus-visible`. Znak kłódki jest placeholderem systemowym; przed wdrożeniem zastąpić go jednobarwnym, spójnym symbolem.

## Minimalny zestaw zasobów

| Zasób | Źródło / decyzja |
|---|---|
| Arena | `public/assets/world/arena.png`, istniejący raster w scenie referencyjnej |
| Wrota | `public/assets/world/gate.png`, statyczny odpowiednik; animacje gry bez zmian |
| Lewiatan i przeciwnicy | Lewiatan: `public/assets/characters/animated/leviathan-sheet-v1.png`, pierwsza klatka idle 256×320; przeciwnicy: istniejące `public/assets/characters/{templar,crusader,penitent}.png` |
| Drugie Serce | `public/assets/cards/living-carcass.png`, zgodnie z mapowaniem MetaOverlay |
| Tło karty | istniejące `public/assets/ui/gate-draft/gate_draft_background.webp` |
| Ramka, narożniki, emblemat | CSS w makiecie; produkcyjnie odwzorować w DOM/Phaser bez rozciągania narożników |
| Corruption i stan wyposażenia | CSS/tekst w makiecie; decyzja o rastrze dopiero jeśli prymitywy nie dają zaakceptowanego efektu |

**Nowe rastry i fonty na tym etapie: 0.** Nie dodano zasobów do public ani kodu do src. Produkcyjny pakiet assetów nie jest wynikiem M135.

## Walidacja 2026-09-05

- P3 z samooceny: poprawiono skalę ramki, odejmując padding kontenera zamiast stałej korekty. Smoke podglądu 320×740 przy szerokościach strony 320/390/844/1280: bez poziomego overflow; na 320 px ramka 288 px, prawa krawędź 304 px.

- Wizualnie sprawdzono HUD desktop, krytyczne Wrota w 844×390, pionowy komunikat obrotu oraz kartę z wyposażeniem/fokusem w landscape i zablokowaną kartę 320×740 (także dolną część).
- Pomiary DOM: karta we wszystkich pięciu rozmiarach bez overflow osi X/Y; przycisk 48 px wysokości, mieści się w każdym viewportcie (320×740: dół 642,64 px). HUD: pięć rozmiarów bez overflow, w pionie komunikat obrotu; widoczne panele mieszczą się na ekranie. Wszystkie badane obrazki załadowane.
- Przełączenie HUD/karta, rozmiaru i stanu działa; zakup i wyposażenie to dwa osobne kroki w lokalnej symulacji. Zablokowany przycisk nieaktywny. Brak zewnętrznych połączeń, trwałego zapisu i animacji.
- Kontrola kontrastu wybranych par sRGB: opis na panelu 14,39:1; tekst pomocniczy na najjaśniejszym żelazie 7,63:1; nagłówek 11,56:1; fokus 12,23:1; ramka 3,45:1; ostrzeżenie 13,12:1; przycisk hover 5,76:1. To pomiar tokenów, nie pełny audyt każdego piksela i urządzenia.
- Wbudowana przeglądarka zgłasza przy otwarciu `TypeError: Failed to execute observe on MutationObserver`. Makiety nie wywołują tego API; źródła nie ustalono. Błąd wystąpił także w świeżej karcie; nie oznaczono konsoli jako PASS. Sprawdzone interakcje i renderowanie działają.
- Walidacja repo: verify PASS — 99 plików / 721 testów, oba typechecki i build. Linki/zasoby, składnia JS, limity i diff-check PASS; znane ostrzeżenie Vite o dużym chunku pozostaje. Bez nowych testów jednostkowych — zakres to makieta i decyzje projektowe.

## Do oceny użytkownika

1. Czy ramki i emblematy mają odpowiednią ilość ornamentu?
2. Czy przeniesienie Corruption na dół i ostrzeżenia przy Wrotach poprawia hierarchię?
3. Czy kierunek karty i Georgia są wystarczająco charakterystyczne dla gry?

Użytkownik zaakceptował powyższy kierunek i zgłosił jedynie stary/ucięty portret Lewiatana. Poprawkę sprawdzono wizualnie w 1280×720 i 844×390. M135 zamknięto po tej korekcie; M136 nie rozpoczęto. Nie wykonywano niezależnego review zgodnie z poleceniem użytkownika.
