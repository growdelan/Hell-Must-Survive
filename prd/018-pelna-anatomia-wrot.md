# PRD 018 — Pełna anatomia Wrót

## Kontekst i cel

Zlecenie użytkownika 2026-09-17: dobrać i ukończyć organy dla pozostałych elementów rozwoju Wrót, z różnymi sensownymi interakcjami, dobrą grafiką i animacją. Zaplanować i wykonać wszystkie milestone’y bez bramek zatwierdzania. Na końcu review w tym samym oknie, poprawki i ponowne review aż brak uwag; bez nowego agenta. Testy gry wyciszone.

Odbiorca: gracz obecnego Hell Must Survive. Cztery istniejące organy obsługują Pulse, Artillery, Maw i Moat. Pozostałe pięć ma zamienić przedpole w rozpoznawalną anatomię, zachowując automatyczną walkę, sieć skażenia i ograniczoną liczbę wyborów Wrót.

## Zakres i przepływ

1. Zdobycie Chains / Furnace / Retaliation / Battlements / Brand ujawnia odpowiednio Ścięgno Kajdan / Komorę Dusz / Nerw Odwetu / Oko Czatujące / Język Piętna.
2. Gracz łączy organ rzeczywistym skażeniem. Pułapka reaguje na grupę, Komora na pobliskie zabójstwa i podejście gracza, Nerw na obrażenia gracza, Oko samodzielnie namierza, Język jest ręcznie wyzwalany jak Pęcherz.
3. Rangi I–III rozwijają funkcję bez mnożenia obiektów. Ataki Wrót pozostają niezależne. Opis karty/kolekcji wyjaśnia lokalną funkcję; grafika sygnalizuje gotowość, aktywację i odłączenie bez stałych napisów.
4. Presety DEV pozwalają od razu sprawdzić każdy organ oraz komplet, bez zmiany produkcyjnych draftów.

## Wymagania i odbiór

- Jeden organ na każde z dziewięciu ulepszeń, bez dodatkowych kart/walut. Zachować stare organy, pozycje już umieszczonych obiektów i odizolowany RNG.
- Pięć nowych produkcyjnych rastrów z animacją i transparentnym tłem; odrębne sylwetki, sensowna skala, reduced motion, brak zależności informacji od dźwięku.
- Własne ograniczone cykle i limity efektów, jedna atrybucja obrażeń/śmierci, brak rekurencji nagród. Pauza/reset/odłączenie/rollback działają.
- Testy istotnych brzegów, verify, krótki wyciszony smoke PL/EN w WebGL/Canvas, desktop/mobile landscape. Review/fix/review w tym oknie.
- Dokładne parametry i geometria są decyzjami projektowymi agenta w specyfikacji, nie wynikami pełnego playtestu. Nie wymagają kolejnych akceptacji.

## Poza zakresem i ryzyka

Nowe receptury synergii, meta, arena, statystyki globalne, nowe podstawowe sterowanie atakiem, zmiana draftów, pełny balans, ciężkie E2E, fizyczny sprzęt i publikacja. Ryzyka: zatłoczenie sieci/obrazu, nadmiar premii, utrata czytelności i podwójne nagrody. Ograniczyć liczbę efektów, scalanie CC/Brand i działanie do realnej pozycji. Brak otwartych pytań blokujących; projektowe założenia wynikają z delegacji użytkownika.
