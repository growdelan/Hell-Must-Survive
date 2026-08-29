# PRD 006 — Lokalna telemetria balansu

## Status dokumentu

- Typ: przyrostowy PRD dla istniejącego projektu.
- Źródło potrzeby: analiza lokalnego runu nagranego 2026-08-29 od około `6:00`.
- Odbiorcy: użytkownik wykonujący playtesty oraz Codex analizujący zapisane runy.
- Zakres dokumentu: zbieranie i przygotowanie danych diagnostycznych; bez strojenia wartości balansu.

## Kontekst i problem

Po zamknięciu Milestone'u 80 wczesne `0:00–6:00` jest grywalne, ale pojedynczy run pokazuje silną, trudną do wyjaśnienia degradację po wejściu fazy The Inquisition:

- około `6:06` Wrota mają `399/650 HP`, a Lewiatan `308/420 HP`;
- od około `6:20` ostrzeżenie o ataku Wrót jest niemal ciągłe;
- Wrota spadają z około `404 HP` przy `6:20` do `165 HP` przy `7:40`;
- przed Gate Draftem z `9:00` pozostaje około `42 HP`, a run kończy się upadkiem Wrót przy `9:24`;
- ekran wyniku pokazuje poziom 15, 855 pokonanych przeciwników, 79% Corruption, `119/420 HP` Lewiatana, 3678 zebranych z 5298 wyprodukowanych Souls oraz 1620 Souls pozostających na arenie;
- fortyfikacje `Maw Beneath the Gate I` i `Soul Furnace II` zadały odpowiednio 632 obrażeń i wyleczyły 178,1 HP, lecz obecne podsumowanie nie wskazuje, które role, zdolności, fale ani przedziały czasu odpowiadały za utratę HP Wrót.

Pojedyncze nagranie pozwala stwierdzić występowanie skumulowanej presji, ale nie rozdziela jej na przyczyny. Dalsze zmiany wartości bez źródłowej telemetrii grożą strojeniem pod jeden build, seed albo styl ruchu.

## Odbiorcy

- Użytkownik uruchamia lokalne runy i nie powinien wykonywać dodatkowych czynności, aby je zapisać.
- Codex odczytuje artefakty runów z lokalnego workspace, porównuje przebiegi i wskazuje najbardziej prawdopodobne źródła problemów balansowych.
- Deweloper korzysta z tych samych danych do walidacji zmian przed i po strojeniu.

## Cele

1. Automatycznie zapisywać każdy lokalnie rozpoczęty run użytkownika.
2. Odtwarzać z danych, kiedy i dlaczego Lewiatan albo Wrota tracą HP.
3. Rozdzielać presję według fazy, rodzaju fali, roli przeciwnika, zdolności i aktualnego celu przeciwnika.
4. Łączyć presję z pozycją gracza względem Wrót, populacją przeciwników, tempem zabójstw, Souls i progresją buildu.
5. Dostarczać surowy zapis oraz zwarte, maszynowo czytelne podsumowanie jednego lub wielu runów.
6. Umożliwić porównanie kolejnych iteracji balansu bez zewnętrznej usługi analitycznej.

## Poza zakresem

- Zmiana obrażeń, HP, liczebności fal, limitów napastników, ekonomii Souls lub innych wartości balansu.
- Automatyczne podejmowanie decyzji balansowych na podstawie jednego runu.
- Zewnętrzny backend, konto użytkownika, chmura, wysyłanie danych albo telemetria publicznych graczy.
- Panel analityczny, wykresy i rozbudowany interfejs dla człowieka.
- Nagrywanie obrazu, dźwięku, wejścia klawiatury lub danych osobowych.
- Pełny replay klatka po klatce i zastąpienie istniejącego systemu seed/replay.
- Telemetria wydajności niezwiązana bezpośrednio z wiarygodnością danych balansowych.

## Przepływ użytkownika

1. Użytkownik uruchamia grę lokalnie w trybie playtestowym.
2. Rozpoczęcie runu automatycznie tworzy nowy identyfikator i zapisuje metadane konfiguracji.
3. Podczas aktywnej gry system zapisuje zdarzenia bojowe oraz okresowe migawki stanu bez interakcji użytkownika.
4. Pauzy i ekrany decyzji nie zwiększają aktywnego czasu telemetrii.
5. Zwycięstwo albo porażka finalizuje artefakt i zwarte podsumowanie runu.
6. Wykrywalne przerwanie runu zachowuje ostatni spójny checkpoint i oznacza run jako nieukończony.
7. Po jednym lub kilku runach Codex odczytuje lokalne artefakty, porównuje fazy i wskazuje źródła strat, progresji oraz przeciążenia.

## Wymagania funkcjonalne

### 1. Zakres zapisu

- Każdy run rozpoczęty w lokalnym trybie playtestowym jest rejestrowany automatycznie.
- Run ma stabilny identyfikator, wersję schematu i status: aktywny, wygrany, przegrany albo nieukończony.
- Metadane zawierają co najmniej seed, profil desktop/mobile, wersję aplikacji, identyfikator konfiguracji balansu, wynik, przyczynę zakończenia i aktywny czas.
- Niedostępna wartość nie może znikać bez śladu; zapis używa jawnej wartości `unknown` albo równoważnego znacznika.

### 2. Oś czasu i fazy

- Wszystkie rekordy używają aktywnego czasu runu wspólnego z logiką gry.
- Rejestrowane są przejścia faz, opening waves, regularne grupy, peak waves, Gate Drafty oraz wejście Gabriela.
- Okresowe migawki pozwalają zlokalizować zmianę HP, populacji i presji co najmniej w jednosekundowych przedziałach aktywnej gry.
- Pauzy, wybory kart i inne zatrzymania są rozpoznawalne, ale nie zniekształcają tempa aktywnej rozgrywki.

### 3. Obrażenia, leczenie i kontrola

- Każde obrażenie Lewiatana albo Wrót zapisuje cel, końcową wartość, rolę źródła, zdolność lub typ ataku, fazę i rodzaj fali, jeśli są znane.
- Obrażenia Wrót wskazują, czy napastnik był przypisany do Wrót i czy gracz znajdował się w zdefiniowanym sąsiedztwie Wrót.
- Rejestrowane są leczenie, absorpcja, utracona absorpcja, kontrola, devour oraz obrażenia każdej fortyfikacji.
- Surowe sumy muszą dać się uzgodnić z bilansem HP i istniejącym ekranem wyniku z uwzględnieniem jawnie opisanych zaokrągleń lub wyjątków.

### 4. Presja przeciwników

- Migawki zawierają liczbę żywych przeciwników według roli i klasy celu.
- Osobno zapisywana jest liczba przeciwników aktualnie przypisanych do ataku na Wrota, znajdujących się przy Wrotach i zdolnych w danym momencie zadać im obrażenia.
- Zdarzenia spawn i usunięcia przeciwnika rozróżniają regularną grupę, opening wave, peak wave, fallback limitu roli oraz inne istniejące źródła spawnu.
- Podsumowanie fazy pokazuje maksymalną i średnią liczbę napastników Wrót, czas ciągłej presji oraz główne role zadające obrażenia.

### 5. Progresja i ekonomia

- Rejestrowane są Souls wyprodukowane, zebrane, pozostające na arenie i utracone oraz ich bilans w czasie.
- Zapis obejmuje level-upy, przedstawione oferty, wybory, Awakens, Ascendant, hybrydy, progi i specjalizację Corruption oraz Gate Drafty.
- Podsumowanie pokazuje czas zdobycia poziomów i kluczowych progów, build końcowy oraz stan progresji na granicach faz.

### 6. Artefakty do analizy

- Każdy run pozostawia surowy, ustrukturyzowany zapis oraz mniejsze podsumowanie maszynowe.
- Podsumowanie zawiera agregaty per faza, szeregi HP, najważniejsze źródła obrażeń, populację i napastników Wrót, ekonomię Souls, progresję oraz wkład fortyfikacji.
- Lokalne narzędzie potrafi zweryfikować schemat, uzgodnić sumy i przygotować porównanie wskazanych runów.
- Artefakty są przechowywane w jednym przewidywalnym katalogu ignorowanym przez Git i łatwym do wskazania Codexowi.
- Analiza nie wymaga ręcznego kopiowania tekstu z ekranu wyniku ani oglądania nagrania.

### 7. Izolacja od gry

- Telemetria nie wykonuje połączeń do usług zewnętrznych.
- Zbieranie danych nie zmienia RNG, kolejności zdarzeń domenowych, aktywnego czasu ani wyniku runu.
- Brak lub błąd warstwy zapisu nie może zatrzymać gry ani zmienić jej zachowania.
- Format jest wersjonowany, aby późniejsze zmiany schematu nie powodowały błędnej interpretacji starszych runów.

## Kryteria akceptacji

1. Rozpoczęcie lokalnego runu tworzy zapis bez dodatkowej akcji użytkownika.
2. Wygrany i przegrany run tworzą poprawnie sfinalizowany artefakt, a wykrywalne przerwanie zachowuje artefakt oznaczony jako nieukończony.
3. Dla runu zakończonego upadkiem Wrót można wskazać przedziały największej utraty HP, role i ataki odpowiadające za obrażenia, rodzaj fali, liczbę napastników oraz odległość gracza od Wrót.
4. Dla każdej fazy raportuje się początkowe i końcowe HP obu celów, obrażenia, leczenie i absorpcję, spawny i zabójstwa, populację, presję na Wrota, Souls oraz stan buildu.
5. Bilans Souls i wkład fortyfikacji zgadzają się z istniejącym wynikiem runu, a bilans HP nie pomija żadnego znanego źródła.
6. Nieprzypisane źródła są widoczne jako `unknown` i powodują nieudaną walidację kompletności, jeśli przekraczają zaakceptowaną przez plan techniczny tolerancję.
7. Narzędzie porównawcze potrafi zestawić co najmniej dwa runy według faz, wyniku, czasu zakończenia, HP, presji, progresji i głównych źródeł obrażeń.
8. Artefakty nie trafiają do Git, nie zawierają danych osobowych i nie są wysyłane poza lokalne środowisko.
9. Włączenie telemetrii nie zmienia seedowanych ofert, spawnów ani innych deterministycznych decyzji domenowych w reprezentatywnym teście regresyjnym.
10. Awaria zapisu jest jawnie zgłaszana diagnostycznie, ale run pozostaje grywalny.

## Ograniczenia

- Projekt pozostaje aplikacją webową w TypeScript, Phaser 3 i Vite, uruchamianą przez npm.
- Przeglądarka nie może otrzymać nieograniczonego dostępu do systemu plików; sposób lokalnego zapisu musi respektować architekturę Vite i działać bez zewnętrznej usługi.
- Surowy zapis musi być wystarczająco szczegółowy do diagnozy, ale ograniczony tak, aby wielokrotne runy nie powodowały niekontrolowanego wzrostu danych ani istotnego narzutu w grze.
- Istniejące ekrany wyniku, seed/replay i deweloperski `ProgressionTrace` mogą dostarczyć część danych, lecz nie potwierdzają obecnie źródeł realnej presji bojowej.
- Telemetria opisuje obserwowane runy; nie dowodzi sama w sobie poprawności balansu całej populacji seedów i buildów.

## Ryzyka

- Zbyt szczegółowy zapis każdego zdarzenia może zwiększyć rozmiar plików i wpływać na płynność.
- Agregacja wykonana zbyt wcześnie może ukryć krótkie, decydujące skoki obrażeń.
- Brak jednoznacznego identyfikatora źródła obrażeń utrudni odróżnienie błędu zachowania od błędu wartości.
- Nagłe zamknięcie karty może uniemożliwić pełną finalizację ostatniego fragmentu runu.
- Zmiany schematu bez wersjonowania mogą uniemożliwić porównanie wcześniejszych i późniejszych iteracji.
- Analiza małej liczby runów może prowadzić do fałszywych wniosków; raport musi odróżniać obserwację od rekomendacji.

## Fakty ustalone z użytkownikiem

- Dane powstają wyłącznie w bieżącym lokalnym środowisku.
- Użytkownik sam wykonuje playtesty.
- Rejestrowane mają być wszystkie rozgrywane runy, bez ręcznego uruchamiania eksportu.
- Artefakty służą przede wszystkim późniejszej analizie przez Codex.
- Użytkownik nie potrzebuje obecnie panelu raportów ani wykresów.
- Telemetria ma obejmować HP, obrażenia i ich źródła, presję przeciwników, Souls, progresję, fortyfikacje oraz kontekst faz i położenia przy Wrotach.

## Założenia do weryfikacji podczas planowania

- „Każdy run” oznacza każdy run rozpoczęty w lokalnym trybie playtestowym, w tym wygrany, przegrany i możliwy do odzyskania run przerwany.
- Zwarte podsumowanie maszynowe jest ważniejsze niż prezentacja wizualna.
- Dokładna metoda lokalnego zapisu, format plików, checkpointy i limit retencji są decyzjami technicznymi, o ile spełniają wymagania automatyzacji i łatwej analizy.
- Pierwsze strojenie po `6:00` nastąpi dopiero po zebraniu reprezentatywnych artefaktów z kilku runów.

## Otwarte pytania

- Jaki limit liczby lub wieku lokalnych runów powinien obowiązywać przed automatyczną rotacją danych?
- Czy po pierwszym użyciu potrzebna będzie opcjonalna krótka notatka użytkownika do runu, np. o odczuwanej przyczynie porażki?
- Jaka tolerancja nieprzypisanych źródeł obrażeń jest dopuszczalna przed uznaniem raportu za niewiarygodny?

