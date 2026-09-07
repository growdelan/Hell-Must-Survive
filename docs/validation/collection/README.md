# Kolekcja buildu i synergii — 2026-09-07

Zakres i kryteria: [kontrakt](../../spec/run-collection.md). Dodatkowe zlecenie, bez zmiany blokad M157–M158 i bez review zbiorczego.

- SynergyDiscovery.test.ts: odkrycia z dwóch runów + reload, brak automatycznej aktywacji combo, zapis wyłącznie przy zmianie, uszkodzone dane/nieznane ID, odmowa zapisu, specjalizacja.
- smoke.cjs: dwa świeże konteksty przeglądarki (1280×720, 667×375), sześć nieznanych składników, częściowe odkrycie i reload, receptura odkryta w dwóch runach lecz nieaktywna, MAX/ASCENDANT, wszystkie ikony wczytane, zamrożenie activeTime, Escape, zachowanie manual pause oraz pierwszeństwo wyboru.
- Klatki partial-*, discovered-* i build-* obejrzane. Panel ma scroll, mieści się w obu viewportach. Pierwsza kontrola obrazów wykryła niedostępne src z tekstur Phaser; finalna wersja używa ścieżek manifestu GameArt i smoke sprawdza naturalWidth.
- Zastąpiono poprzedni SynergyPausePanel. Historyczne smoke pauzy w m155 opisują wcześniejszy etap; nie są kryteriami nowego panelu.
- Serwery użytkownika nie są elementem testów. Nasze 5182/5183 zamknięto na początku; smoke korzysta z tymczasowego 5190, zamykanego po kontroli.
- Test emuluje rozmiar mobilny; fizyczny dotyk/gamepad i odbiór użytkownika nie są nim zastępowane.

Uruchomienie smoke: uruchom dev na 127.0.0.1:5190, ustaw PLAYWRIGHT_MODULE na dostępny moduł Playwright i wykonaj node docs/validation/collection/smoke.cjs. Zapis profilu testu pozostaje w izolowanym kontekście browsera.
