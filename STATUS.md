# Aktualny stan projektu

## Bieżący checkpoint

- Faza: `planned`; kontynuacja PRD 012, M159–M161: Paszcza Otchłani, Żywa Artyleria, Głód Ruiny. Zlecenie z 2026-09-07 obejmuje tylko planowanie; implementacja nie rozpoczęta.
- Baza kodu: v0.12.0 (`0a8d254`) plus kompakcja dokumentacji `9777123`; branch `main`. Plan pozostaje w worktree, bez commita/pusha.
- M151–M158 pozostają `done`. Ich historyczne `review_base`: `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`, 1 runda poprawek, samoocena `APPROVED`; użytkownik zwolnił tamtą publikację z niezależnego review. Nie jest to review nowego planu ani przyszłej implementacji.
- Nowy przebieg implementacyjny nie został uruchomiony: brak jego `review_base`, wyników implementacji i review; licznik rund nie rozpoczęty. Ustalić stałą bazę dopiero przy rozpoczęciu przebiegu.

## Ostatnia istotna walidacja

- Plan 2026-09-07: sprawdzono pomysły w zadaniu źródłowym, kontrakty i punkty integracji w kodzie; kontrola rozmiaru, lokalnych linków zmienionych dokumentów i `git diff --check` PASS. Zmiany wyłącznie dokumentacyjne, bez ponawiania testów gry.
- Ostatnia walidacja kodu zapisana po kompakcji: `./scripts/verify.sh` PASS — 102 pliki / 744 testy, oba typechecki i build.

## Aktywne ryzyka i blokery

- Brak blokujących decyzji użytkownika w M159–M161. Parametry są startowe; walidacja i ewentualne korekty dodatku należą do implementującego agenta.
- Paszcza wymaga zgodności kolejności telegraphu i pull; Artyleria osobnej puli/generacji impactu; Głód czasowych piętn i poprawnej atrybucji bez podwójnego Brand.
- Ręczne testy użytkownika po całości nie są bramką milestone’ów. Brak fizycznego sprzętu/testerów dokumentować jako ograniczenie dowodów, bez oczekiwania na użytkownika. Nie deklarować sprzętowych FPS na podstawie emulacji.
- Znane ostrzeżenie rozmiaru chunka Vite; publikacja i bramka sprzętowa publicznego dema poza tym planem.

## Następny krok

- Po osobnym zleceniu implementacji rozpocząć M159 i kontynuować według [ROADMAP.md](ROADMAP.md); obecne zlecenie kończy się na planie.
- Czytać [kontrakt dodatku](docs/spec/prd-012-next-synergies.md), [PRD 012](prd/012-synergie-piekielne.md), [bazowe synergie](docs/spec/prd-012-synergies.md) i [kolekcję](docs/spec/run-collection.md).
