# PRD 011 — Piekielna oprawa UI

- Status: done — wdrożone w M135–M150; zob. [roadmapa](../ROADMAP.md#wcześniej-ukończone-przyrosty) i [aktualny kontrakt](../docs/spec/prd-011-infernal-ui.md). Pierwotna decyzja użytkownika: 2026-09-05.
- Baza: v0.9.0, branch `codex/poprawki-graficzne-ui`.
- Początkowo autoryzowano planowanie; następnie użytkownik zlecił M135 — makiety do oceny bez wdrażania stylu do gry i bez review.

## Problem i cel

Ilustracje Wrót i Lewiatana mają bogaty, groteskowy charakter, natomiast płaskie paski, regularne panele i systemowa typografia słabiej oddają świat gry. Celem jest spójna, czytelna oprawa UI: obsydian, nadpalone żelazo, kość i żar, z organicznym motywem Corruption. To rozwinięcie obecnego kierunku, nie zmiana świata ani mechanik.

## Wymagania

1. Najpierw przygotować do oceny makiety HUD-u i jednej reprezentatywnej karty; ustalić na nich typografię, ramy, materiały, hierarchię i stany interakcji.
2. HUD: odrębne emblematy Lewiatana i Wrót, oprawione paski HP, czytelne Souls i Corruption, uporządkowana hierarchia czasu i ostrzeżeń. Środek pola walki ma zachować widoczność.
3. Wspólna rodzina paneli, przycisków i kart w menu, Kuźni i wyborach podczas runu. Dekoracje oszczędne w walce, bogatsze w ekranach zatrzymujących grę.
4. Kuźnia: większa ekspozycja istniejących ilustracji, rozróżnienie ścieżek, mocny stan wyposażenia. Pakty komunikują koszt i niebezpieczeństwo także przed odblokowaniem; Mistrzostwo zachowuje podgląd koron i porównanie.
5. Typografia: charakterystyczne nagłówki, czytelne opisy i liczby. Stanów nie rozróżnia wyłącznie kolor. Drobne podpisy nie mogą wymagać powiększania strony.
6. Poradnik: istniejące zasady przedstawione krótkimi blokami z ilustracjami przeciwników, celów i sterowania. Zachować całą istotną treść.
7. Audio: dyskretna ikona z rozwijanymi ustawieniami; szczegółowe procenty dostępne po rozwinięciu. Zachować ustawienia, wyciszenie i moment startu muzyki.
8. Pauza i wynik korzystają z tego samego stylu, zachowując bieżące akcje i dane.

## Granice

Bez zmian balansu, cen, zapisów, replayu, odblokowań, sterowania, ekonomii, mechanik, grafiki świata i audio. Bez nowych ekranów produktu, nowego demona/Kręgu, migracji frameworka i szerokiego refaktoru. Nie ujednolicać przy okazji wszystkich nazw PL/EN. Nowe zasoby UI tylko dla brakujących elementów uzgodnionego stylu; preferowane obecne ilustracje. Nie ustalać numeru wydania ani publikacji w tym planie.

## Odbiór

Każdy ekran porównywany z przyjętymi makietami. Czytelność w walce, zachowane akcje i treści, brak obcinania elementów oraz spójność WebGL/Canvas i DOM. Desktop, mobile landscape, pionowe menu, klawiatura, dotyk i gamepad zgodnie z dotychczasowym wsparciem. Makiety wymagają oceny użytkownika przed implementacją stylu. Fizyczny smoke i playtesty ekonomii pozostają oddzielnymi zobowiązaniami przed demem.
