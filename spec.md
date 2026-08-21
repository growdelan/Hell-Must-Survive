# Specyfikacja techniczna

## Cel

- Problem:
- Użytkownicy:
- Oczekiwany rezultat:
- Poza zakresem:

## Zakres funkcjonalny

Opisz najważniejsze przypadki użycia, przepływy oraz jawne ograniczenia bez niepotrzebnych szczegółów implementacyjnych.

## Architektura i przepływ danych

- Plik `index.html` i konfiguracja npm znajdują się w katalogu głównym repozytorium.
- Kod gry znajduje się w `src/`; modułem wejściowym jest `src/main.ts`.
- Vite uruchamia serwer deweloperski i generuje statyczny build produkcyjny w ignorowanym katalogu `dist/`.

## Decyzje techniczne

- Decyzja: używać TypeScriptu, Phaser 3 i Vite; nie przechodzić na Phaser 4 bez osobnej decyzji.
- Uzasadnienie: stos jest przeglądarkowy, typowany i oparty na stabilnej linii Phaser 3.
- Konsekwencje: gra jest rozwijana jako aplikacja webowa, a zależności muszą zachować zgodność z Phaser 3.
- Dotyczy PRD / milestone'u: Milestone 0.

- Decyzja: używać npm jako jedynego menedżera pakietów i utrzymywać `package-lock.json`.
- Uzasadnienie: jeden deterministyczny workflow upraszcza instalację lokalną i CI.
- Konsekwencje: zależności instaluje się przez `npm install` lub `npm ci`, a komendy projektu przez skrypty npm.
- Dotyczy PRD / milestone'u: Milestone 0.

- Decyzja: podstawowym artefaktem jest statyczny build webowy generowany przez Vite.
- Uzasadnienie: build można uruchamiać w przeglądarce i wdrażać na statycznym hostingu.
- Konsekwencje: ewentualny wrapper desktopowy i integracja Steam wymagają późniejszej, jawnej decyzji technicznej.
- Dotyczy PRD / milestone'u: Milestone 0.

## Dokumenty szczegółowe

Gdy specyfikacja rośnie, zachowaj tutaj krótki indeks aktualnych dokumentów zamiast kopiować ich pełną treść:

- Obszary domenowe i kontrakty: `docs/spec/`
- Samodzielne decyzje techniczne: `docs/decisions/`

Dokumenty szczegółowe są częścią aktualnej specyfikacji, a nie archiwum. Linkuj tylko pliki istniejące i potrzebne do zrozumienia systemu.

## Jakość i kryteria akceptacji

- Każdy milestone ma mierzalne kryteria akceptacji.
- Testy nie używają prawdziwych sekretów ani niestabilnych usług zewnętrznych.
- Walidacje odpowiadają ryzyku zmiany i są zapisywane w `STATUS.md`.
- Problemy blokujące z review muszą zostać rozwiązane przed publikacją.

## Zasady ewolucji

- Zmiany funkcjonalne aktualizują `ROADMAP.md`.
- Trwałe zmiany zachowania lub architektury aktualizują `spec.md`.
- README aktualizuj tylko przy zmianie sposobu użycia, uruchamiania lub konfiguracji.
- Refaktory wykonuj w zakresie bieżącego zadania albo jako osobny milestone.

## Status specyfikacji

- Data utworzenia: 2026-08-21.
- Ostatnia aktualizacja: 2026-08-21.
- Aktualny zakres obowiązywania: webowy fundament TypeScript + Phaser 3 + Vite; wymagania produktowe pozostają do uzupełnienia w PRD.
