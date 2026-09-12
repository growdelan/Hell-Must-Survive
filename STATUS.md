# Aktualny stan projektu

## Wydanie v0.18.0 — 2026-09-12

- `v0.18.0` opublikowano na `main`: merge PR #25, commit `b9d31cb`, tag i GitHub Release. W chwili publikacji `main` był zsynchronizowany z `origin/main`; nowe prace opisano poniżej.
- Wydanie obejmuje M181 „Przed oblężeniem”, dopracowanie kart i raportu wyniku, płynną pętlę muzyki oraz centralny dialog ustawień z muzyką, SFX i fullscreen. Szczegóły zakresu i odbioru: [archiwum v0.18.0](docs/archive/roadmap/v0.18.0-milestone-181.md).
- Ostatnia istotna walidacja przed publikacją: `./scripts/verify.sh` PASS — 815 testów / 113 plików, oba projekty TypeScript, build, harness i diff-check. Samoocena pełnego zakresu względem `553458c921b0b3078a1c3c2ed8b152818ce21cce`: APPROVED, bez nowych usterek.
- Smoke Chromium objął menu i poradnik, Kuźnię, rzeczywisty run, wybory, pauzę, wynik, ustawienia, fullscreen oraz układy 1280×720, 844×390 i 320×600. Dialog ustawień zatrzymuje run, izoluje wejście i zachowuje inne powody pauzy; zamknięcie przywraca właściwy fokus.
- Ograniczenia walidacji: brak ciężkich E2E, pełnych runów, fizycznego dotyku, gamepada, Safari/iOS i pomiarów p50/p95. Fizyczny smoke iOS/fullscreen pozostaje bramką przed publicznym demem; znane ostrzeżenie dużego chunka Vite pozostaje.

## Wydanie v0.19.0 — przygotowane do publikacji

- Zakres zlecony bezpośrednio przez użytkownika: branch `codex/english-polish-localization`, zakładka Języki, pełny angielski jako domyślny język i dotychczasowy polski, zapis wyboru. Baza: `353b89def200b5a6e905907e461767a42993f1be`; repo i indeks były czyste przed pracą. Bez nowego milestone'u. Użytkownik zlecił commit, push, PR ze scaleniem, usunięcie brancha oraz tag i GitHub Release v0.19.0.
- Implementacja: katalog EN oraz adaptery DOM/Phaser, natychmiastowe przełączanie bez restartu runu, etykiety dostępności i `html.lang`, przeliczanie raportu wyniku oraz dopasowanie kart. Język zapisuje się osobno od profilu i audio; awaria storage zachowuje wybór w sesji i wyświetla komunikat.
- Walidacja: `./scripts/verify.sh` PASS — 821 testów / 115 plików, oba projekty TypeScript, build, harness i diff-check; końcowa kontrola po uzupełnieniu tłumaczeń również PASS.
- Smoke: domyślny EN, przełączenia EN/PL, zapis PL po reloadzie, cztery slajdy poradnika, Kuźnia/Pakty/mistrzostwo/osiem prób na profilu testowym, HUD i karta zwykłego runu, kolekcja, ustawienia w 1280×720, 844×390 i 320×600. Raport zwycięstwa, przełączanie EN/PL i paginacja sprawdzone krótkim istniejącym `navigationSmoke`, bez pełnego runu; brak błędów konsoli w tym smoke.
- Ograniczenia: bez ciężkich E2E, pełnych playtestów, fizycznego dotyku, gamepada, Safari/iOS i p50/p95. Klawiaturowe sterowanie pauzą niepotwierdzone narzędziem przeglądarkowym; izolację i zachowanie powodów pauzy chroni rozszerzony test ustawień. Znane ostrzeżenie dużego chunka Vite pozostaje.
- Historyczna samoocena EN/PL przed korektą menu: `APPROVED`; nie wykryła rozciągania dialogu na wysokim ekranie zgłoszonego następnie przez użytkownika. Historyczny fingerprint: `5ce973679a3abeff15ae4e74c68ccc6203e1133501e4aa3fa2d09bc33a3ad4b8`. STATUS jest operacyjną pamięcią poza fingerprintem.
- Ocenione ścieżki: `README.md`, `index.html`, `spec.md`, `src/abyss-ui.css`, `src/audio/MusicController.test.ts`, `src/audio/MusicController.ts`, `src/i18n/English.ts`, `src/i18n/Language.test.ts`, `src/i18n/Language.ts`, `src/i18n/LocalizedDom.ts`, `src/i18n/LocalizedText.test.ts`, `src/i18n/LocalizedText.ts`, `src/main.ts`, `src/presentation/DoctrinePresentation.ts`, `src/presentation/SynergyPresentation.ts`, `src/presentation/TerrainEventPresentation.ts`, `src/scenes/HudScene.ts`, `src/scenes/ResultScene.ts`, `src/scenes/RunScene.ts`.

## Korekta kompaktowego menu

- Poprawiono rozciąganie dialogu przez `inset: 0`: wysokość dopasowana do treści i wyrównanie siatki do początku. Zmniejszono szerokość, nagłówek, odstępy i przycisk zamknięcia; zakładki mają postać zwartego przełącznika. Landscape układa nagłówek i zakładki w jednym wierszu.
- Walidacja po korekcie: `./scripts/verify.sh` PASS — 821 testów / 115 plików, TypeScript, build, harness i diff-check. Smoke Chromium: EN/PL, obie zakładki, 1280×720, 844×390 i 320×600; wszystkie kontrolki mieszczą się bez przewijania. Na 1526×2868 pomiar DOM potwierdził panel 440×437 px wyśrodkowany pionowo. Przełącznik fullscreen potwierdzony w DOM; screenshot top layer w fullscreen nie był miarodajny. Brak błędów konsoli; bez fizycznych urządzeń i ciężkich E2E.
- Samoocena korekty CSS i zgodności specyfikacji: brak dalszych usterek. Aktualny fingerprint zakresu EN/PL z korektą: `0d2fe3760a6828957308fa87b3b7b9466c5f242d3806edda05da4eb3753ebda7`; poprzednia ocena dotyczyła starszej treści.

- Kontrola publikacyjna: treść gry zgodna z ocenionym fingerprintem `0d2fe3760a6828957308fa87b3b7b9466c5f242d3806edda05da4eb3753ebda7`; dodatkowo sprawdzono wyłącznie zmianę numeru wydania w `package.json` i `package-lock.json` oraz synchronizację STATUS. Pełne verify dla 0.19.0: PASS (821 testów / 115 plików). Fingerprint rozszerzonego zakresu publikacji: `e17804af063a0454441b36f90c1277a48925173c9331740fe553fb3eb9be43b4`. To kontrola przygotowania wydania, nie nowe niezależne review.

## Następny krok

- Publikacja v0.19.0 przygotowana na branchu `codex/english-polish-localization`; brak blokerów implementacyjnych. Numer w package.json i package-lock.json: 0.19.0. Po commicie: push i PR do main, kontrola PR, merge, usunięcie brancha, tag oraz Release. Wykonanie publikacji potwierdzają Git i GitHub; ten zapis nie deklaruje jej zakończenia.
