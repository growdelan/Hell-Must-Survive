# PRD 008 — Milestone 109

## Milestone 109 — Odwracalne wizualne uszkodzenia Wrót

- **Status:** `done` — implementacja, walidacja, smoke i poprawki po review zakończone.
- **Cel:** pokazywać bieżącą kondycję Wrót przez pięć natychmiastowych i odwracalnych stanów wizualnych.
- **Zakres:** mapowanie procentu HP na `intact/damaged/heavy/critical/destroyed`; cztery nowe rastry; typowany manifest i preload; podmiana tekstury Wrót przy obrażeniach, leczeniu i restarcie; zachowanie warstw fortyfikacji; zniszczony wariant podczas końcowego VFX i na ekranie porażki.
- **Kryteria akceptacji:** dokładne granice `76/51/26/1/0%` są jednoznaczne, przeskoki i leczenie natychmiast wybierają stan końcowy, fortyfikacje pozostają widoczne, a mechanika Wrót jest niezmieniona.
- **Walidacja:** testy mapowania, odwracalności i manifestu assetów; smoke wszystkich stanów na desktopie i mobile landscape z fortyfikacjami, Soul Ward i leczeniem; smoke porażki; `./scripts/verify.sh`; review bez nierozwiązanych uwag.
