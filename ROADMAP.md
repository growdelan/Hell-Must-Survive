# Roadmapa

Roadmapa opisuje możliwe do zweryfikowania przyrosty produktu. Dozwolone statusy: `planned`, `in_progress`, `done`, `blocked`.

Milestone można oznaczyć jako `done`, gdy kryteria akceptacji są spełnione, `./scripts/verify.sh` przechodzi, a problemy blokujące z review zostały rozwiązane.

## Aktualny plan

PRD 007 dodaje pełną, prostą oprawę animacji, VFX i proceduralnego audio bez redesignu istniejących assetów i bez zmiany mechaniki. Geometryczne telegraphy są usuwane wyłącznie razem z gotowym zastępującym VFX; zachowanie ich mechanicznych timerów jest obowiązkową regresją.

Źródła planu: [`prd/007-animacje-vfx-i-audio.md`](prd/007-animacje-vfx-i-audio.md) oraz [`docs/spec/prd-007-animation-vfx-audio.md`](docs/spec/prd-007-animation-vfx-audio.md). Milestone'y 87–105 są ukończone po automatycznej walidacji, review i zaakceptowanym ręcznym smoke; M106 jest `in_progress`.

### Milestone 106 — Pełne pokrycie i końcowy polish

- **Status:** `in_progress`.
- **Cel:** potwierdzić kompletność PRD 007 w rzeczywistym runie i usunąć pozostałości starej prezentacji.
- **Zakres:** audyt macierzy, usunięcie pozostałych abstrakcyjnych rysunków/telegraphów, strojenie intensywności VFX i miksu proceduralnego audio, końcowe poprawki poolingu oraz preloadu.
- **Kryteria akceptacji:** każdy wymagany wiersz macierzy ma dowód w showcase i grze; brak osieroconych efektów lub brakujących assetów; mechanika i telemetria pozostają zgodne; reprezentatywna końcówka osiąga 60 FPS desktop i minimum 30 FPS mobile.
- **Poza zakresem:** rebalans wynikający z braku telegraphów, muzyka, nagrane audio i tryb ograniczonego ruchu.
- **Walidacja:** pełny run desktop, smoke mobile landscape i Gate Draft portrait, pomiar końcówki, kontrola rozmiaru/preloadu, `./scripts/verify.sh` oraz niezależne review całego PRD 007.
- **Ryzyka i zależności:** zależy od M87–M105; wykryta luka wraca do milestone'u właściciela zamiast być ukrywana przez ogólny fallback.

### Milestone 107 — Zapętlona muzyka tła

- **Status:** `done`.
- **Cel:** dodać dostarczony utwór `Ash Crown March` jako stałe tło muzyczne bez naruszania miksu proceduralnych efektów.
- **Zakres:** pojedynczy asset MP3, globalny kontroler muzyki z domyślną głośnością `5%`, zapętlenie, start po geście, panel HUD w prawym dolnym rogu mapy, suwak `1–100%`, pełne wyciszenie oraz skrót `M`, trwałość ustawień w `localStorage`.
- **Kryteria akceptacji:** muzyka nie restartuje się między scenami i pauzami; głośność można zmienić natychmiast, a muzykę całkowicie wyciszyć i wznowić; oba ustawienia przetrwają odświeżenie; nie powstają nakładające się instancje; pętla nie ma słyszalnej przerwy.
- **Poza zakresem:** playlista, muzyka zależna od fazy, zmiana miksu efektów i edycja kompozycji.
- **Walidacja:** test kontrolera, głośności i pamięci ustawień, `./scripts/verify.sh`, smoke panelu desktop/mobile oraz końcowa akceptacja użytkownika.
- **Ryzyka i zależności:** polityka autoplay wymaga pierwszego gestu użytkownika; M107 jest niezależnym przyrostem i nie zamyka audytu M106.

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
