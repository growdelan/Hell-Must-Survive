# M155 — UI synergii

Stan końcowy: milestone done; końcowe potwierdzenie docelowych testów użytkownika i samoocena APPROVED, 1 runda poprawek. [Raport zbiorczy](../roadmap-review/review-final.md). Poniższe wyniki i starsze wzmianki o blokadach/review dokumentują wcześniejsze etapy.


Zakres: podgląd drugiego składnika na kartach ulepszeń, Gate Draft i Corruption przez wspólny evaluator; trzy jawne receptury w pauzie; wynik z efektywnym damage, wyzwoleniami, wykluciami i **dodaną** osłoną. Komunikaty czekają na kolejkę modali i komunikat odblokowania rdzenia; liczony aktywny czas 2200 ms pozostaje bez zmian. Poradnik uzupełniony.

Walidacja 2026-09-07: `./scripts/verify.sh` PASS (100 plików, 739 testów, dwa typechecki, build). Znane ostrzeżenie dużego chunka. Test podglądu obejmuje obie kolejności składników i ponowną rangę; test wyniku rozróżnia osłonę dodaną od absorpcji i bazowego damage.

`smoke.cjs` uruchamia lokalny Vite na 5182; moduł Playwright przekazany przez `PLAYWRIGHT_MODULE`. Fixture używa prawdziwych kart i metod scen, kontrolowanych składników oraz wymuszonego końca. Obejmuje Gate Draft 1280×720, 1920×1080, 667×375, 360×640, brak scrolla portrait, wybór klawiaturą/dotykiem, pauzę, podgląd ulepszeń i Corruption, emulowany gamepad, wynik i restart. Wyniki w `smoke.json`, klatki obok. Emulacja gamepada nie jest odbiorem fizycznego kontrolera.

Obecne receptury mają rozłączne pary, więc żadna realna karta nie aktywuje dwóch synergii jednocześnie. UI renderuje listę podglądów bez ograniczenia do pierwszego wiersza. Syntetyczna próba dwóch wierszy (two-lines-*.png) sprawdza układ bez dodawania sztucznej receptury do gry. Dodatkowa kontrola klatek wykryła ucięcie kart 667×375; zmniejszono ilustracje i parametry w niskim landscape, smoke po poprawce PASS.

Review zbiorcze przebiegu M155–M158 jeszcze nieodbyte; M155 pozostaje in_progress do rozstrzygnięcia całości. Niezależne review sprzed tej bazy nie obejmuje zmian M155.

## Ikony składników — rozszerzenie zlecone przez użytkownika

Pauza prezentuje trzy receptury jako pary ikon z tych samych zasobów co karty ulepszeń, fortyfikacji i Corruption. Każdy składnik ma własną nazwę i tekstowy stan Zdobyte/Brakuje, dodatkowo jasność ikony i obrys; opis wyzwolenia oraz status całej synergii pozostają widoczne. Bez nowych assetów i zależności. Panel nie przejmuje fokusu; wybory i pozostałe powody pauzy zachowują własną obsługę.

`pause-icons.cjs` sprawdza rzeczywisty panel Phaser: sześć ikon, mieszany i kompletny build, poprawne liczniki oznaczeń, granice panelu i ukrycie po wznowieniu. Viewporty 1280×720, 667×375 i 844×390; klatki `pause-icons-*.png` obejrzane. Wyniki: `pause-icons.json`. Pełny verify: `pause-icons-verify.log`; pierwsza współbieżna próba miała timeout istniejącego testu atlasu M121, zachowany w `pause-icons-concurrent-timeout.log`.
