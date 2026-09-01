# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

M106 domyka przekrojową walidację oprawy PRD 007. Niezależny, wyłącznie wizualny przyrost PRD 008 został ukończony w M109 bez zmiany mechaniki.

Źródła aktywnego planu: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md), [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md), [`prd/008-wizualne-uszkodzenia-wrot.md`](prd/008-wizualne-uszkodzenia-wrot.md) oraz [`docs/spec/prd-008-gate-damage-states.md`](docs/spec/prd-008-gate-damage-states.md).

### Milestone 106 — Pełne pokrycie i końcowy polish

- **Status:** `in_progress`.
- **Cel:** potwierdzić kompletność PRD 007 w rzeczywistym runie i usunąć pozostałości starej prezentacji.
- **Zakres:** audyt macierzy, usunięcie pozostałych abstrakcyjnych rysunków/telegraphów, strojenie intensywności VFX i miksu proceduralnego audio, końcowe poprawki poolingu oraz preloadu.
- **Kryteria akceptacji:** każdy wymagany wiersz macierzy ma dowód w showcase i grze; brak osieroconych efektów lub brakujących assetów; mechanika i telemetria pozostają zgodne; reprezentatywna końcówka osiąga 60 FPS desktop i minimum 30 FPS mobile.
- **Poza zakresem:** rebalans wynikający z braku telegraphów, muzyka, nagrane audio, wizualne stany uszkodzenia Wrót i tryb ograniczonego ruchu.
- **Walidacja:** pełny run desktop, smoke mobile landscape i Gate Draft portrait, pomiar końcówki, kontrola rozmiaru/preloadu, `./scripts/verify.sh` oraz niezależne review całego PRD 007.
- **Ryzyka i zależności:** zależy od M87–M105; wykryta luka wraca do milestone'u właściciela zamiast być ukrywana przez ogólny fallback.

### Milestone 109 — Odwracalne wizualne uszkodzenia Wrót

- **Status:** `done` — implementacja, walidacja, smoke i poprawki po review zakończone.
- **Cel:** pokazywać bieżącą kondycję Wrót przez pięć natychmiastowych i odwracalnych stanów wizualnych.
- **Zakres:** czyste mapowanie procentu HP na stany `intact/damaged/heavy/critical/destroyed`; cztery nowe rastry zgodne z obecnym `gate.png`; typowany manifest i preload; podmiana tekstury pojedynczego obiektu Wrót przy obrażeniach, leczeniu i restarcie; zachowanie niezależnych warstw fortyfikacji; zniszczony wariant przed VFX końcowym i jako tło porażki `gate-destroyed` w `ResultScene`; kontrolowany harness progów.
- **Kryteria akceptacji:** przedziały `76–100%`, `51–75%`, `26–50%`, `1–25%` i `0%` wybierają pięć rozpoznawalnych stanów; dokładne granice są jednoznaczne; spadek i leczenie przez każdy próg oraz przeskok przez kilka progów natychmiast pokazują stan końcowy; fortyfikacje i Soul Ward pozostają widoczne; `0%` nie znika przed ani pod ekranem porażki; korpus `300×300`, statystyki, leczenie i warunki końca są niezmienione.
- **Poza zakresem:** animowane przejścia, nowe efekty mechaniczne, zmiana HUD-u, redesign Wrót lub fortyfikacji, inne ekrany wyniku i zmiany balansu.
- **Walidacja:** testy mapowania progów i odwracalności, test manifestu assetów, smoke normalnego runu wszystkich stanów z fortyfikacjami i leczeniem, smoke porażki, desktop i mobile landscape, kontrola rozmiaru/preloadu, `./scripts/verify.sh` oraz niezależne review.
- **Ryzyka i zależności:** zależy od istniejącego snapshotu HP i warstw Gate Fortifications; nowe warianty mogą być zbyt subtelne, zasłaniać VFX lub zwiększyć preload; M109 nie rozszerza M106 i ze względu na wspólne pliki prezentacji nie powinien być implementowany z nim równolegle.

## Ukończone milestone'y

- [PRD 000 — Milestone 1–14](docs/archive/roadmap/prd-000-milestones-1-14.md)
- [PRD 001–002 — Milestone 15–31](docs/archive/roadmap/prd-001-002-milestones-15-31.md)
- [PRD 003 — Milestone 33–43](docs/archive/roadmap/prd-003-milestones-33-43.md)
- [PRD 004 — Milestone 44–56](docs/archive/roadmap/prd-004-milestones-44-56.md)
- [PRD 004 — Milestone 57–60](docs/archive/roadmap/prd-004-milestones-57-60.md)
- [PRD 005 — Milestone 61–79](docs/archive/roadmap/prd-005-milestones-61-79.md)
- [PRD 005 — Milestone 80](docs/archive/roadmap/prd-005-milestone-80.md)
- [PRD 006 — Milestone 81–84](docs/archive/roadmap/prd-006-milestones-81-84.md)
- [PRD 006 — Milestone 85](docs/archive/roadmap/prd-006-milestone-85.md)
- [PRD 005 — Milestone 86](docs/archive/roadmap/prd-005-milestone-86.md)
- [PRD 007 — Milestone 87–105](docs/archive/roadmap/prd-007-milestones-87-105.md)
- [Milestone 107–108 — muzyka i nagrane SFX](docs/archive/roadmap/prd-007-milestones-107-108.md)
