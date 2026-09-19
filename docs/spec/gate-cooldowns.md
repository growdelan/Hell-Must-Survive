# Czytelne cooldowny Wrót — PRD 016

Źródło: [PRD 016](../../prd/016-czytelne-cooldowny-wrot.md). Plan M210–M212 realizowany bez bramek użytkownika; techniczne decyzje i smoke należą do agenta. Pełne playtesty i fizyczne urządzenia pozostają ograniczeniem walidacji.

## Kontrakt

- HUD pokazuje zdobyte efekty tylko podczas cooldownu, jeśli efektywny cooldown aktualnej rangi przekracza 3000 ms. Kolejność pierwszego zdobycia jest stabilna.
- Audyt: Infernal Artillery, Chains of Damnation, Infernal Pulse i Maw Beneath Gate mają jeden publiczny cykl. Paszcza rozpoczyna go przy rozpoczęciu telegraphu. Impuls uwzględnia Ascension i wspólny emiter Wrót/przedpola.
- Hellfire Moat jest ciągły; Soul Furnace ma throttle; Flames of Retaliation limit 750 ms per napastnik; Brand of Ruin limit 300 ms; Hellwatchery mają niezależne cykle najwyżej 1400 ms. Nie kwalifikują się. Reaktywnych efektów nie wykluczamy kategorią: obecny katalog nie ma reaktywnego publicznego cyklu >3 s; regresja kwalifikacji obejmie taki syntetyczny snapshot.
- Runtime udostępnia tylko do odczytu pozostały czas, długość faktycznie rozpoczętego cyklu i numer aktywacji. Bieżący profil służy kwalifikacji; zmiana rangi nie resetuje rozpoczętego cyklu. HUD nie odlicza mechaniki ani nie wnioskuje aktywacji ze wzrostu pozostałego czasu.
- Ikony istniejących kart z radialnym zaciemnieniem malejącym do zera, bez sekund. Zmiana numeru aktywacji daje 250 ms wyróżnienia w czasie aktywnym; reduced motion używa statycznej obwódki. Gotowość bez celu ukrywa ikonę.
- Kompas jest blisko lewej krawędzi: bezpieczne miejsce po jego prawej stronie jest koniecznym fallbackiem. Szeroki ekran: cztery ikony w rzędzie; mały: dwa rzędy po dwie. Nazwa EN/PL dostępna przez hover, fokus i dotyk przez maksymalnie 2 s; brak pauzy i przechwytywania sterowania ruchem.
- Reset, replay i shutdown usuwają stan prezentacji. Brak zasobu pokazuje bezpieczny symbol. Brak nowych zapisów, nagród, zależności i zmian balansu.

## Walidacja

Kontrolowany preset DEV `?synergyPreset=cooldowns` daje cztery publiczne cykle; `renderer=canvas` wybiera Canvas. Korzysta z istniejącego wejścia presetów, ignorowanego w produkcji. Nazwy fortyfikacji zachowują istniejące nazwy katalogowe także w PL. Obwódka aktywacji jest statyczna w obu trybach ruchu. Ikony mają 34 jednostki na szerokim ekranie i skalę 1,4 na małym; odstęp 40 jednostek skaluje się razem z ikoną.

Testy: granica 3000 ms, gotowość bez celu, aktywacja i ponowienie, zmiana rangi, pauza, reset, stabilna kolejność, snapshot reaktywny i wykluczenia katalogu. Regresje dotychczasowych runtime’ów. Pełne `./scripts/verify.sh` i krótki smoke EN/PL, WebGL/Canvas, 1280×720 i 844×390, pauza/reduced motion i restart. Brak ciężkiego E2E oraz deklaracji wyników fizycznych urządzeń.
