# Aktualny stan projektu

## Bieżący checkpoint

- Faza: `complete`; publikacja `v0.12.0` zakończona. `main` i `origin/main` wskazują scalony commit `0a8d254`; tag oraz GitHub Release istnieją.
- Zakres wydania: PRD 012, M151–M158 oraz dodatkowe dopracowanie fullscreen/pauzy, Soul Ward, prezentacji Chains i kolekcji Build/Synergie z trwałymi odkryciami składników.
- Wszystkie milestone’y M151–M158 mają status `done`. Szczegóły przeniesiono do [archiwum roadmapy](docs/archive/roadmap/v0.12.0-milestones-151-158.md); dowody pozostają w `docs/validation/`.
- `review_base`: `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`; 1 runda poprawek, końcowa samoocena pełnego zakresu `APPROVED`. Użytkownik zwolnił wydanie z niezależnego review.

## Ostatnia istotna walidacja

- 2026-09-07 po kompaktowaniu: lokalne linki, `./scripts/check-context-size.sh`, `./scripts/verify.sh` i `git diff --check` PASS — 102 pliki / 744 testy, oba typechecki i build.
- M157: 31 kontrolowanych prób, 11 par on/off i 9 alternatyw; analyzer bez błędów/unknown, brak alarmu udziału obrażeń >20%, wartości bez zmian.
- M158: kontrole techniczne PASS oraz odbiór docelowych testów potwierdzony przez użytkownika. Nie przypisujemy konkretnych FPS bez surowych metryk i modeli urządzeń.

## Aktywne ryzyka i blokery

- Brak otwartych blokerów dla opublikowanego v0.12.0.
- Ograniczenia dowodów: odbiór sprzętowy M158 opiera się na relacji użytkownika; lokalne serie renderu nie są dowodem wydajności fizycznych telefonów.
- Znane, nieblokujące ostrzeżenie: rozmiar chunka Vite. Starszy balans M132/M133, ceny i M112 nie należą do tego wydania.

## Następny krok

- Brak aktywnego milestone’u. Przed kolejną zmianą wybrać i opisać nowy zakres w [ROADMAP.md](ROADMAP.md), zachowując kontrakty w [spec.md](spec.md).
- Przydatne dokumenty obszaru v0.12.0: [kontrakt synergii](docs/spec/prd-012-synergies.md) i [kontrakt kolekcji](docs/spec/run-collection.md).

## Handoff

- Worktree jest czysty i nie wymaga dalszego odtwarzania poprzedniej sesji.
- Kompakcja usunęła zamkniętą historię z tego pliku; szczegóły audytowe pozostają w Git, raportach walidacji i archiwum roadmapy.
