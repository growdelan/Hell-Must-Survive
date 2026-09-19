# Build i trwałe odkrywanie synergii

Uzgodnienie z użytkownikiem 2026-09-07: zamiast prawej listy tekstowej dwa przyciski Build/Synergie. Panel rozwija się w lewo od przycisków. Przyciski i panel są pozycjonowane względem rzeczywistego prostokąta canvasu, także przy czarnych pasach i zmianie rozmiaru okna. Pokazuje przewijaną listę ikon, nazw i poziomów umiejętności/MAX, trzy ścieżki z punktami i wyróżnieniem wiodących, AWAKENS/formę końcową ASCENDANT, fortyfikacje z ascension oraz specjalizację Corruption.

Otwarcie dodaje osobny powód pauzy collection. Zamknięcie przyciskiem, Esc/P lub gamepad Menu usuwa wyłącznie ten powód. Zamknięcie nie wznawia wcześniejszej ręcznej pauzy. Wybory ulepszeń/fortyfikacji, ascension i portrait mają pierwszeństwo; kolekcja jest wtedy zamknięta i niedostępna. Panel obsługuje klawiaturę, focus, dotyk, przewijanie i reduced motion. Zastępuje też wcześniejszy katalog w ręcznej pauzie.

## Oprawa przycisków

Uzgodnienie 2026-09-10: ciemne metalowe przyciski z mosiężnym obramowaniem, szeryfowymi etykietami i istniejącymi ikonami fortyfikacji/łańcuchów. Etykiety pozostają tekstem DOM oddzielonym od grafiki, gotowym do podpięcia tłumaczeń. Szerokość dopasowuje się do tekstu do limitu ekranu, dłuższy tekst zawija się bez obcinania; pozycja panelu uwzględnia zmierzoną szerokość przycisków. Zachowane stany hover, focus i otwarcia oraz minimum 44 px wysokości celu dotykowego.

## Podgląd podczas trzymania klawisza

Q pokazuje Build, E pokazuje Synergie. Puszczenie klawisza zamyka chwilowy podgląd; w panelu otwartym kliknięciem skróty podglądu ustępują nawigacji Tab/Shift+Tab. Przy obu klawiszach ostatnio naciśnięty ma pierwszeństwo, a jego zwolnienie odsłania nadal trzymany. Kliknięcie przejmuje zwykłe sterowanie panelem. Esc/P, utrata fokusu i ukrycie dokumentu czyszczą chwilowy podgląd. Skróty respektują blokady kolekcji i nie przechwytują edycji pól tekstowych ani kombinacji Ctrl/Alt/Meta. Przyciski działają jak wcześniej. Otwarty podgląd używa tej samej pauzy collection. Tab podczas walki przechodzi między widocznymi ikonami cooldownów Wrót bez pauzy.

## Odkrycia

- Pierwszy start: dwanaście pozycji składników w sześciu recepturach (dziesięć różnych mocy); kwadrat z ?, brak nazwy, ikony i opisu nieznanego składnika.
- Zdobycie składnika w bieżącym snapshotcie zapisuje odkrycie od razu. Przerwanie runu lub porażka nie cofa odkrycia.
- Użytkownik jawnie wybrał sumowanie odkryć między runami: zdobycie obu składników kiedykolwiek ujawnia pełną nazwę i opis synergii. Nie trzeba wcześniej uruchomić combo w jednym runie.
- Odkryte składniki pokazują ikonę i status „W tym runie”/„Brak w tym runie”. Znajomość receptury nie aktywuje mechaniki: potrzebne oba składniki obecnego buildu.
- Podgląd synergii na kartach filtruje niepoznane receptury, aby nie zdradzać nazw podczas odkrywania.
- Zapis w localStorage pod hell-must-survive:synergy-discoveries:v1, whitelist identyfikatorów i wersja 1. Odkrycia dotyczą tej przeglądarki/originu, niezależnie od rozliczenia nagród meta. Bez zapisu pozostają w pamięci sesji; panel informuje o ograniczeniu.
- Brak retroaktywnego odtwarzania dawnych nieudokumentowanych wyborów. Aktualnie posiadany składnik jest odkrywany. Reset profilu meta dotyczy profilu meta; katalog odkryć jest osobny.

## Kryteria i walidacja

Nowy profil widzi dwanaście ?, częściowe odkrycie zachowuje się po reloadzie, drugi składnik w kolejnym runie ujawnia recepturę bez aktywacji combo. Ikony muszą faktycznie się wczytać. Build rozróżnia rangi, MAX, AWAKENS i formę końcową. Pauza nie upływa przy otwartym panelu; zamknięcie zachowuje inne powody pauzy. Widoki 1280×720 i 667×375 mieszczą panel i pozwalają przewijać zawartość.

Bez nowych zależności i nowych rastrów. Źródłem ikon jest istniejący manifest GameArt. Zakres na dodatkowe zlecenie użytkownika, bez odblokowywania M157–M158 ani zmiany bazy review.
