# Aktualny stan projektu

- Wersja pakietu: `v0.13.0`; zakres zatwierdzony do PR, scalenia, tagu i release 2026-09-08.
- M159–M161: done — Paszcza Otchłani, Żywa Artyleria, Głód Ruiny; oprawa, kolekcja i diagnostyka.
- Poprawki kolekcji: chwilowy Build na Tab i Synergie na lewym Shifcie, nawigacja Tab/Shift+Tab w panelu otwartym kliknięciem, pozycjonowanie względem canvasu.
- Walidacja: 756 testów, typechecki i build PASS; test przeglądarkowy skrótów i rozmiarów 1000×1000, 1600×600, 667×375, 1280×720 PASS. Serwer developerski wyłączony na polecenie użytkownika.
- Baza przebiegu M159–M161: `1525f31b02d8490a303511877863df9f6e055e53`; samoocena APPROVED, 0 rund poprawek. [Raport](docs/validation/roadmap-review-prd012-next/README.md). Poprawka skrótów: P2 naprawione, ponowna samoocena APPROVED.
- Brak znanych blokerów. Znane ostrzeżenie dużego chunka Vite; pomiary emulowane nie dowodzą FPS sprzętu ani globalnego balansu.
- Pełna szóstka synergii dostępna w presecie DEV; zwykły run zachowuje cztery Gate Drafty.
- Następny krok: zakończenie publikacji v0.13.0 przez PR na main, usunięcie brancha roboczego i release zgodnie z poleceniem użytkownika.
