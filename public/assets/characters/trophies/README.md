# Korona Zdobywcy — M134

- Plik produkcyjny: `conqueror-crown-v1.png`, 384 × 256, RGBA z przezroczystością; zoptymalizowany z oryginału 1536 × 1024.
- Wygenerowany 2026-09-05 wbudowanym narzędziem `image_gen`; bez CLI i nowych zależności.
- Kość/Ametyst/Żar wykorzystują wspólny raster z barwieniem pikseli z `src/presentation/LeviathanTrophy.ts`.
- Raster jest noszoną koroną. Pozycje mocowania do ośmiu klatek są zdefiniowane w kodzie; końcowa klatka śmierci ukrywa trofeum. Podgląd Kuźni wykorzystuje te same mocowania i palety.
- Zachowano pierwszy wynik generatora; wariant kolejnego podejścia do usuwania tła nie jest używany. Sprawdzono kanał alfa i kompozycję na tle Kuźni oraz areny.

## Dokładny prompt wybranego rastra

```text
Use case: stylized-concept. Asset type: single transparent PNG equipment overlay sprite for a dark fantasy pixel-art action game. Draw ONLY an elaborate demonic conqueror's horn crown, no creature, head, face, eyes, body or background. Front view with slight top-down view, bilateral symmetry. Broad low curved hammered antique-gold brow band, central pointed crest with a small deep red inset jewel, two massive ivory outer horns curling outward then up and inward, two smaller jagged inner horns. Strong chunky silhouette and sharp dark outline, hand painted pixel-art shading, burgundy shadows, bone highlights, worn gold metal; fits a grotesque crimson tentacled monster. Crown occupies central 80% of square canvas width and roughly central 55% of height, generous transparent padding all sides. Clearly open negative space between horns. Crisp game sprite, no glow, aura, particles, lettering, pedestal, checkerboard or drop shadow. Genuine transparent alpha background. One crown only.
```
