# Oprawa Gate Draftu — M116

## Zasoby i prezentacja

- Dziewięć ikon: `public/assets/ui/gate-upgrades/pixel-v1/icon_<id>.png`, każda `112×112`. Motywy pozostają zgodne z oryginalnymi `icon_<id>.png`; wzorcem stylu jest `public/assets/cards/devouring-maw.png`.
- Wspólne tło: `public/assets/ui/gate-draft/gate_draft_background.webp`, ta sama ilustracja Wrót co w menu. Decyzją użytkownika z 2026-09-02 zastępuje pikselowy wariant `320×180`. `gateDraftArtPaths.background` korzysta z `startScreenArtPaths.background`; jeden wpis w `gameArtAssets` zachowuje preload przed pokazaniem menu. Tło jest skalowane normalnie, bez `image-rendering: pixelated`.
- Ilustracje i tło powstały we wbudowanym ImageGen jako transfer stylu z istniejących zasobów. Eksport do rozmiaru docelowego: ImageMagick `-sample 112x112!` / `-sample 320x180!`, bez wygładzania; oryginały zachowane.
- Obramowania i narożniki kart są rysowane w CSS w kolorach zwykłych kart (`#211827`, `#72566f`, `#ffd36a`). Nie rozciągają rastra ramki nad treścią. Stara ramka nie jest już katalogowana ani pobierana podczas startu.
- Ozdobna runa wyboru to natywny SVG `gate_selection_rune.svg` na siatce `64×64` z `shape-rendering="crispEdges"`. Dotychczasowa runa używana przez Ascension pozostaje bez zmian.
- Ikony i runa mają `image-rendering: pixelated`; tekst pozostaje natywnym tekstem DOM. Efekty używają `steps()`, przesunięć i zmiany obramowania bez skalowania tekstu. `prefers-reduced-motion` wyłącza błysk runy.
- Kontrakt ofert, wartości, rang, układu kart, safe area i wyboru pozostaje określony w `prd-004-gate-fortifications.md`.
- Podczas aktywnego modala ukryty canvas ma `max-width: 100%`. Bez tego po obrocie z landscape do `360×640` jego szerokość około 555 px powiększała layout viewport i wymuszała skalę strony około 0,65. Regresję sprawdzono w Chromium: otwarcie draftu → obrót → viewport `360×640`, skala 1, brak poziomego overflow → tap → powrót do landscape i ruch. Układ samych kart pozostaje bez zmian.

## Prompty produkcyjne

Każda ikona powstawała w osobnym wywołaniu, z oryginalną ikoną jako obrazem 1 i `devouring-maw.png` jako obrazem 2. W poniższym szablonie `<motyw>` oznacza identyfikator ikony z podkreśleniami zastąpionymi spacjami: `brand of ruin`, `flames of retaliation`, `infernal artillery`, `demonic battlements`, `maw beneath gate`, `soul furnace`, `infernal pulse`, `chains of damnation`.

```text
Use case: style-transfer. Production game upgrade icon, square. Image 1 is the edit target: preserve its exact subject and composition, <motyw>. Image 2 is the style reference only. Repaint image 1 as a readable 112x112 pixel-art inventory card icon, enlarged with nearest-neighbor if a larger output is required. Match image 2's low-resolution dark fantasy pixel art, restrained palette, sharp chunky pixel clusters, thin ornate bone-gold square border with four dark red corner gems. Keep the same motif as image 1. Subject fills square within thin frame; near-black opaque background, no empty outer margins, no text or lettering. Must look hand-pixelled like image 2, no soft gradients, no blur, no smooth painting. No changes to subject theme.
```

Pierwsza ikona, `hellfire_moat`:

```text
Use case: style-transfer. Create a production game upgrade icon, square. Image 1 is the edit target: preserve exactly its subject, a suspended chained hellfire moat platform. Image 2 is the style reference only: match its low-resolution pixel art, restrained palette, sharp pixel clusters, dark crimson/bone-gold ornate thin square border. Repaint image 1 as a readable 112x112 pixel-art inventory card icon, enlarged with nearest-neighbor if a larger output is required. Subject fills the square within the thin border, dark near-black opaque background, no empty outer margins, no text, no lettering, no extra objects. This must look hand-pixelled like image 2, not a smooth painting or blurry downscaled illustration. Keep subject and orange fire recognizable.
```

Odrzucony wariant pikselowego tła (zachowany jako plik źródłowy, nie jest używany ani preładowany), z `gate_draft_background.webp` jako obrazem 1 i `devouring-maw.png` jako obrazem 2:

```text
Use case: style-transfer. Edit target image 1: preserve the composition and subject of monumental hell gates, central fiery circular portal, black stone towers and chains. Style reference image 2: low-resolution dark fantasy pixel art. Create a distinct 16:9 background variant for the Gate Draft overlay. Render as authentic coarse 320x180 pixel-art scene, upscale nearest-neighbor if needed. Hard visible pixel clusters, limited charcoal, dark brown, crimson and ember-orange palette, stepped edges. No blur, no smooth painting. Keep center gate recognizable, towers and side chains. Dim peripheral masonry; central portal warm but not white. No interface, text, cards, border, or additional subjects. It will sit behind transparent dark UI shading. Do not copy the mouth from image 2.
```
