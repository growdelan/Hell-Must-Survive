# PRD 009 — Plansza startowa i wejście do gry

## Kontekst i problem

Gra rozpoczyna obecnie run natychmiast po załadowaniu strony. Gracz nie otrzymuje przed wejściem na arenę miejsca, które przedstawia tytuł, podstawowe sterowanie ani autora gry. Instrukcja ruchu oraz informacja o aktywnym urządzeniu wejścia zajmują przestrzeń HUD-u przez cały run, chociaż są najbardziej potrzebne przed jego rozpoczęciem.

PRD dodaje klimatyczną planszę startową spójną z oprawą gry. Plansza ma świadomie oddzielić uruchomienie aplikacji od rozpoczęcia runu, przekazać pełne sterowanie, udostępnić credits i pozwolić usunąć stałe instrukcje z HUD-u.

## Odbiorcy

- Nowi gracze, którzy po raz pierwszy poznają zasady sterowania.
- Powracający gracze uruchamiający grę na desktopie albo mobile web.
- Osoby oceniające spójność i kompletność prezentacji buildu.

## Cele

- Zatrzymać automatyczny start runu do czasu świadomej akcji gracza.
- Przedstawić tytuł i klimat gry przed wejściem na arenę.
- Pokazać kompletne sterowanie dla klawiatury, gamepada i urządzeń dotykowych.
- Udostępnić czytelną informację o twórcy gry.
- Zwolnić miejsce w HUD-zie przez usunięcie stałych opisów sterowania i aktywnego wejścia.
- Zachować ciągłość istniejącej muzyki oraz globalnych ustawień audio.

## Poza zakresem

- Zmiany mechaniki, balansu, seeda, sterowania albo reguł runu.
- Dodatkowe ustawienia, wybór postaci lub builda, tutorial krokowy i meta-progresja.
- Powrót do planszy startowej po zakończeniu runu.
- Zmiana akcji `Nowy run` i `Powtórz ten seed` na ekranie wyniku.
- Redesign panelu muzyki i SFX.
- Nowa muzyka, nowe SFX albo dodatkowe zasługi niepotwierdzonych osób.

## Główne przepływy użytkownika

### Rozpoczęcie gry

1. Gracz otwiera albo odświeża stronę.
2. Po załadowaniu wymaganych zasobów widzi planszę startową zamiast aktywnego runu.
3. Plansza przedstawia tytuł, monumentalne Wrota, pełne sterowanie oraz akcje `START` i `TWÓRCY`.
4. Gracz wybiera `START` kliknięciem, tapnięciem, Enterem, Spacją albo przyciskiem A na gamepadzie.
5. W desktopie lub mobile landscape plansza znika i rozpoczyna się dokładnie jeden nowy run.
6. Po wyniku akcje `Nowy run` i `Powtórz ten seed` nadal uruchamiają kolejne runy bez powrotu do planszy startowej.

### Credits

1. Gracz wybiera `TWÓRCY`.
2. Plansza pokazuje panel credits i blokuje akcję uruchomienia runu.
3. Gracz zamyka panel przez `POWRÓT`, Esc albo przycisk B na gamepadzie.
4. Kliknięcie poza panelem nie zamyka go i nie uruchamia gry.

### Mobile portrait

1. Plansza startowa i panel credits pozostają czytelne na telefonie trzymanym pionowo.
2. Próba użycia `START` wyświetla komunikat o konieczności obrócenia urządzenia do landscape i nie rozpoczyna runu.
3. Po obrocie komunikat znika, ale run nie startuje automatycznie.
4. Gracz ponownie wybiera `START`, aby rozpocząć run w landscape.

## Wymagania funkcjonalne

### Kompozycja i oprawa

- Tytuł planszy brzmi `HELL MUST SURVIVE`.
- Centralnym motywem są monumentalne Wrota Piekła zgodne z rasterowym, piekielnym stylem obecnej gry.
- Plansza korzysta z subtelnego ruchu światła, żaru i dymu; animacja nie może utrudniać odczytania interfejsu.
- Główne akcje są jednoznacznie podpisane `START` i `TWÓRCY`.
- Plansza i jej warstwy muszą być czytelne na desktopie, mobile landscape i mobile portrait.

### Sterowanie

- Sekcja sterowania stale pokazuje:
  - ruch klawiaturą: `WASD` albo strzałki;
  - ruch gamepadem: lewy drążek albo D-pad;
  - ruch na mobile: joystick dotykowy;
  - pauzę: Esc albo Menu;
  - informację, że ataki wykonywane są automatycznie.
- `START` obsługuje kliknięcie, tapnięcie, Enter, Spację i przycisk A na gamepadzie.
- Jedna akcja użytkownika nie może uruchomić więcej niż jednego runu.
- Wejścia przypisane do startu są ignorowane, gdy panel credits jest otwarty.

### Credits

- Panel ma nagłówek `TWÓRCY` i pokazuje:
  - `Twórca — Daniel Wyrzyński`;
  - `Projekt i realizacja gry — Daniel Wyrzyński`;
  - `Stworzone przy użyciu TypeScript, Phaser 3 i Vite`.
- Panel ma widoczną akcję `POWRÓT`.
- Panel można zamknąć kliknięciem lub tapnięciem `POWRÓT`, klawiszem Esc albo przyciskiem B na gamepadzie.
- Kliknięcie tła nie zamyka panelu i nie wywołuje żadnej akcji planszy głównej.

### Audio i przejście do runu

- Istniejący utwór może rozpocząć odtwarzanie po pierwszej dozwolonej interakcji użytkownika z planszą.
- Muzyka nie restartuje się przy rozpoczęciu runu.
- Obecny globalny panel muzyki i SFX pozostaje dostępny na planszy i zachowuje ustawienia.
- Po prawidłowym `START` tworzony jest świeży run zgodnie z istniejącymi zasadami.
- Automatyczny start po załadowaniu strony zostaje usunięty, ale przepływ restartu i replay z ekranu wyniku nie ulega zmianie.

### Uproszczenie HUD-u

- Z HUD-u zostaje usunięty tekst `Ruch: WASD / strzałki / gamepad / dotyk   •   Pauza: Esc / Menu` spod HP Lewiatana.
- Z HUD-u zostaje usunięty tekst `WEJŚCIE: KLAWIATURA/GAMEPAD/DOTYK` spod HP Wrót wraz z jego dynamiczną aktualizacją.
- Paski HP, wartości HP, obsługa wejścia oraz przełączanie aktywnego urządzenia pozostają bez zmian.

## Kryteria akceptacji

1. Po wejściu albo odświeżeniu strony nie powstaje aktywny run, dopóki gracz świadomie nie wybierze `START`.
2. Plansza pokazuje tytuł, monumentalne Wrota, akcje `START` i `TWÓRCY` oraz kompletne, zgodne z grą sterowanie.
3. Kliknięcie, tapnięcie, Enter, Spacja i przycisk A gamepada uruchamiają dokładnie jeden świeży run.
4. Credits pokazują wszystkie ustalone informacje i można je otworzyć oraz zamknąć myszą, dotykiem, klawiaturą i gamepadem.
5. Gdy credits są otwarte, wejście startu nie rozpoczyna runu, a kliknięcie tła nie zamyka panelu.
6. Plansza jest czytelna i funkcjonalna na desktopie, mobile landscape oraz mobile portrait.
7. Próba startu w rozpoznanym mobile portrait pokazuje komunikat obrotu i nie tworzy runu; po obrocie wymagane jest ponowne użycie `START`.
8. Subtelne światło, żar i dym są widoczne, spójne z grą i nie utrudniają odczytania treści.
9. Muzyka może ruszyć po pierwszej interakcji, nie restartuje się po starcie, a globalne ustawienia audio pozostają dostępne i trwałe.
10. `Nowy run` i `Powtórz ten seed` z ekranu wyniku zachowują dotychczasowe bezpośrednie działanie.
11. Instrukcja ruchu i wskaźnik aktywnego wejścia nie są już widoczne w HUD-zie, a paski HP i faktyczne sterowanie działają bez zmian.
12. Pełna walidacja repozytorium przechodzi, a smoke test obejmuje desktop, mobile landscape i mobile portrait.

## Ograniczenia

- Obowiązuje istniejący stos TypeScript, Phaser 3, Vite i npm.
- Plansza musi używać istniejącego modelu skalowania aplikacji i respektować safe area na urządzeniach mobilnych.
- Oprawa nie może naruszyć obecnych celów wydajnościowych 60 FPS na desktopie i minimum 30 FPS w profilu mobile.
- Implementacja nie może wprowadzić nowej zależności runtime bez osobnej decyzji technicznej.
- Etykiety menu są polskie, a tytuł gry pozostaje angielski.

## Ryzyka

- Natychmiastowy skrót klawiaturowy lub gamepad może ominąć panel credits albo uruchomić run wielokrotnie, jeśli wejścia nie będą rozdzielone stanem planszy.
- Obsługa portrait może niechcący rozpocząć run po samym obrocie urządzenia, jeśli zamiar startu zostanie zachowany.
- Nowa ilustracja lub VFX mogą zwiększyć czas ładowania albo koszt renderowania przy już dużym pakiecie rasterów.
- Globalne przechwytywanie pierwszej interakcji przez audio może kolidować z akcjami planszy, jeśli przepływ nie zachowa pojedynczej odpowiedzialności wejścia.
- Istniejąca plansza blokady orientacji może wejść w konflikt z nową obsługą portrait przed rozpoczęciem runu.

## Ustalone decyzje

- Plansza pojawia się wyłącznie przy wejściu lub odświeżeniu strony.
- Centralnym motywem są monumentalne Wrota z subtelną animacją.
- Plansza pokazuje wszystkie wspierane warianty sterowania.
- Credits są osobnym panelem i wskazują Daniela Wyrzyńskiego jako twórcę oraz autora projektu i realizacji.
- Start jest wielowejściowy, ale zablokowany podczas credits i w mobile portrait.
- Obrót do landscape nie uruchamia runu automatycznie.
- Globalne kontrolki audio pozostają dostępne.
- Dwa stałe opisy wejścia zostają usunięte z HUD-u.

## Założenia do zweryfikowania podczas planowania

- Planowanie wybierze najmniejszy kontrakt scen i przejść, który oddzieli załadowanie assetów od świadomego rozpoczęcia runu.
- Planowanie określi, czy dedykowany raster planszy będzie nowym assetem, czy kompozycją istniejących elementów, bez zmiany ustalonego motywu Wrót.
- Planowanie dobierze reprezentatywne testy automatyczne dla polityki wejścia i minimalny smoke dla layoutów.

## Otwarte pytania

- Brak otwartych decyzji produktowych blokujących planowanie.
