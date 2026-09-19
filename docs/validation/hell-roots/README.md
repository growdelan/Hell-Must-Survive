# Żywe Piekło — walidacja techniczna

## Żółciowy Pęcherz (2026-09-15)

Wbudowany ImageGen (skill `imagegen`), nowy raster `public/assets/hell-roots/bile-bladder-v1.png`, oryginalny PNG z alfa, 1 908 955 B na dysku, 1254×1254 (6 290 064 B RGBA). Atlas 2×2 po 627×627: empty/full/burst/puddle. Źródło: `exec-6099faf4-1ccd-415b-995c-7d124d7c2a27.png`, skopiowany bez edycji. Animacja warstw w Phaser; bez nowych zależności i audio.

Finalny prompt:

> Use case: stylized-concept. Asset type: production 2D dark fantasy game sprite atlas, square 1024x1024, exactly 2 columns by 2 rows of equal square cells, genuinely transparent background with alpha, no checkerboard baked in. Reference: painterly visceral dark red tissue, ivory bone ribs and tangled roots of a grounded demonic organ, seen from high three-quarter top-down camera. New subject: Bile Bladder, a squat fleshy sac filled with translucent yellow-olive bile, framed by four curved exposed ribs and red-black roots. Four isolated sprites, each centered at the exact center of its quadrant, identical root footprint and pivot for organ states, plenty of clear padding no crop/no touching cells. TOP LEFT: emptied deflated wrinkled sac in bone/root cradle. TOP RIGHT: same organ fully inflated, taut translucent membrane with distinct luminous yellow-green bubbles visible inside, strong silhouette readable at 130 pixels, grotesque not cartoon. BOTTOM LEFT: same organ contracting and spurting bile radially, clear droplet crown, no detached bones. BOTTOM RIGHT: ONLY an irregular roughly circular shallow puddle of yellow olive bile viewed from above, darker translucent center and thick bubbling irregular edges, no organ, no ground tile. Warm directional light upper left, rich detailed hand painted game asset, grim hell palette, restrained glow without large halo. No text, no labels, no outlines, no borders, no gridlines, no environment, no orange fire, no glossy plastic, no white fringe. All cells have transparent margins approximately 8% per edge. Save PNG alpha.

## Rejestr nowych assetów PRD 017 (2026-09-14)

Metadane produkcyjnych grafik, nie aktualizacja historycznych pomiarów poniżej. Wygenerowane wbudowanym ImageGen, bez CLI/API. Zachowano oryginalny kanał alfa; wybrane pliki skopiowano do repo bez przeskalowania.

- `public/assets/hell-roots/siege-lung-v1.png`: 1774×887 RGBA, 1 608 456 B. Atlas dwóch warstw body/nozzle, po 887×887. Źródło narzędzia `exec-cf3dbd4b-a755-441d-9c11-b4c6f1d2a510.png`.
- `public/assets/hell-roots/forefield-maw-v1.png`: 1254×1254 RGBA, 1 515 163 B. Atlas 2×2: rest/open/closed/puste, po 627×627. Źródło `exec-17281876-f8d6-4f2e-91b7-1282299bf638.png`.
- Łącznie 3 123 619 B na dysku i 12 584 216 B RGBA; wspólna trasa 512×512 dodaje 1 MiB powierzchni. To rozmiary tekstur, nie pomiar procesu/GPU.

Finalny prompt Płuca:

> Use case: stylized-concept. Production sprite atlas on genuine transparent alpha background. Two equal square cells side by side, no borders and no text. LEFT cell: Siege Lung BODY ONLY: squat broad burgundy charred breathing sac with ivory ribs and amber furnace core, tangled roots, NO protruding nozzle. Elevated top-down game camera, painterly dark organic fantasy matching reference. RIGHT cell: single DETACHED short bone-and-flesh trumpet NOZZLE pointing straight right, top-down perspective, amber glowing opening, rotationally symmetric lighting suitable for rotation around its left attachment. Center each component inside its cell with 15 percent transparent padding. Both isolated and fully visible, no shadows or floor. This is a layered game asset: fixed body at left, aimable nozzle at right; never duplicate the body or fuse them. Strong silhouette at 110px.

Finalny prompt Gardzieli:

> Use case: stylized-concept. Create a NEW square game sprite atlas, genuine transparent RGBA background, 2x2 grid with four equal square cells, no borders. In top-left: resting low wide rootbound flesh maw with interlocking ivory teeth. In top-right: SAME maw fully opened, red-black oval pit surrounded by opposing ivory teeth. In bottom-left: SAME maw shut after bite. In bottom-right: empty alpha transparency. All three sprites centered at identical pivot and same scale within their cell with generous 18% clear margins. Painterly grotesque dark fantasy, elevated top-down camera, burgundy leathery flesh, pale ivory teeth, thin black roots, no face no eyes. Flat low mound in earth shape but NO ground or scenery. Strong game silhouette. Absolutely no checkerboard or colored background, actually transparent image. Square canvas, 1024x1024 preferred.

## Historyczny przebieg PRD 015

Przebieg M186–M206, baza `c1627862388030408ba34956f0e9603ece1b843d`, pomiary wykonano przed commitem. Muzyka i SFX wyciszone w przeglądarce. Macmini9,1 / Apple M1 / 16 GiB, macOS 26.6.2, Node 24.13.1, Chromium w przeglądarce Codex. Fizyczne telefony/gamepad, pełne mecze i badanie uczestników: NIEZBADANE.

## Uruchomienie i eksport

`npm ci`, `npm run dev`, następnie przycisk „Test Żywego Piekła”. Prywatny build: `VITE_HELL_ROOTS_PRIVATE=1 npm run build`; domyślny build pozostaje off. Wybierz condition, seed i pseudonim; start/restart uruchamia osobną próbę. Eksport sesji zapisuje wszystkie próby; „Pokaż pełny JSON / kopia” udostępnia kompletny tekst bez zależności od clipboard API. Dane istnieją tylko w pamięci strony. „Zwykła gra (off)” zachowuje bufor do eksportu i wyłącza eksperyment.

`npx tsx tools/hell-roots/analyze.ts export.json report.md` sprawdza format i generuje raport. Niekompletne próby pozostają w raporcie poza porównaniami. Obserwacje pozostają `unobserved`, dopóki nie zapisze ich moderator. Dane techniczne nie są wynikami uczestników.

Identyfikator treści w Vite jest obliczany przy starcie serwera/builda: po zmianach kodu należy zrestartować serwer przed kwalifikowaną sesją. Wcześniejsze lokalne pomiary E0 wykonano z HMR; zapisany fingerprint opisuje uruchomienie serwera, nie późniejsze poprawki cache. Ta seria jest kwalifikacją roboczą; końcowy pomiar M206 powtórzy porównanie na świeżym serwerze.

## E0 — dotychczasowe wyniki

- [Preflight](preflight.md), bazowe wyniki starego Pulse w `src/combat/InfernalPulseBaseline.ts`: sześć profili porównanych różnicowo; testy PASS.
- [Rzeczywista próba techniczna](e0-technical-smoke.json) i [raport analyzera](e0-technical-smoke.md): N1/41001, 130,58 s do zniszczenia Wrót, 9 castów / 23 trafienia / 370 damage / 6 zabójstw. Gracz nieruchomy, brak połączenia; brak podstaw do oceny preferencji i balansu. Format kompletny PASS.
- [20 restartów](e0-restarts.json): jeden canvas i HUD, 163 tekstury, DOM 125; brak trendu wzrostu. Liczniki obiektów/tweenów są odczytywane podczas shutdown po cleanupie Phaser, nie oznaczają zerowych alokacji w walce. Ostatni z 20 runów zakończony przy rozpoczęciu kontroli w następnej serii.
- [Klatki C0/N1](e0-frame-measurements.json): WebGL 1280×720, ten sam seed/fixture, bez ruchu, po odrzuceniu pierwszych 30 klatek C0 n=868 i N1 n=1556; p95 obu 16,86 ms (przyrost 0 ms). To krótkie lokalne okna, nie p95 pełnego meczu/telefonów.
- [Surowy benchmark sieci](network-measurements.json): `npx tsx tools/hell-roots/measure-network.ts wynik.json`, 200 warmup + 2000 próbek na przypadek. Zmiana rewizji tłumienia przy istniejącej topologii: fixture 12 komórek p95 0,0015 ms / p99 0,0023 ms; pełne 2400 komórek p95 0,413 ms / p99 0,708 ms. Rzeczywista przebudowa geometrii i pomiar w rendererze wymagają osobnego wyniku końcowego.
- Krótki smoke WebGL: C0 bez aktywnego HUD-u, N1 z prawdziwą luką, P1/41002 bez fikcyjnej żyły. EN/PL, 1280×720 i 844×390 czytelne; 360×640 i 390×844 przewijają formularz, zamknięcie panelu zachowuje blokadę portrait. Muzyka/SFX pozostały wyciszone. Interakcje klawiatury formularza i focus sprawdzone; fizyczne wejścia NIEZBADANE.
- M199: oba seedy w teście rzeczywistych trzech plam penitentów zamykają lukę; po dwóch nadal brak drogi. Fixture `e0-1`, balans `hell-roots-1`; wspólny presetHash i harmonogram bez gałęzi warunku. Dwa okna presji zapisane w planie spawnów, egzorcysta 110 s. Ocena trudności przez ludzi NIEZBADANA.

Pamięć procesu/GPU nie jest dostępna przez narzędzie przeglądarki: NIEZBADANE, nie 0 MB. Liczniki i rozmiary assetów uzupełniają to ograniczenie. Końcowe wyniki V1 i mapowanie T znajdują się poniżej; M186–M206 zakończone; stan publikacji wynika z checkpointu i Git.

## V1 — integracja i ograniczenia

- M201: `?hellRoots=network&hellRootsSmoke=draft&seed=4` skraca wyłącznie czas DEV do pierwszego naturalnego draftu. Legalna oferta zawiera Pulse, przed wyborem brak organu/HUD-u; po animacji wyboru powstaje jeden punkt. Testy placementu obejmują pauzę, brak Pulse, kolizje/znaczniki, brak legalnego kandydata, nieponawianie i osobny seed.
- Krótkie stany DEV: `hellRootsSmoke=connected|selected|suppressed|fallback`, z `hellRoots=network` i seedem. To jawne techniczne przygotowanie świata przez normalne mutacje siatki i runtime stref, nie dane uczestników. `hellRootsReducedMotion=1` wymusza statyczny wariant nowej oprawy w DEV; w normalnym buildzie respektowane jest prefers-reduced-motion. C0 normalnego runu jest dostępne wyłącznie przyciskiem DEV „Kontrola V1 (pomiar)”; publiczny URL control bez E0 pozostaje odrzucany.
- M202: testy trzech specjalizacji potwierdzają zwykłe level-upy, 70% bez magicznej drogi i trwałe Ascension 90%. Istniejące testy GateDamage/Souls/SoulFurnace, końca runu, Gabriela, modali i settlementu pozostają częścią verify. Rozdział domeny nie przenosi innych fortyfikacji na organ. Techniczny smoke wybranego organu zarejestrował rzeczywiste `pulse_resolved`: pierwszy cast 1 trafienie, 15 faktycznego damage, 1 zabójstwo i 0 odrzutów (martwy cel); kolejne casty po jednym trafieniu/20 damage. [Surowa częściowa sesja](v1-casts-technical.json) ma świadomie brak końca i nie służy porównaniu kompletnych prób.
- M203: organ `public/assets/hell-roots/organ-v1.png`, wygenerowany imagegen i przygotowany przez sips do 256×256. Żyła korzysta z istniejącego rastra Corruption na jednej teksturze 512×512; jeden pierścień używa istniejącego assetu Pulse. Dodatkowe powierzchnie tekstur to 1,25 MiB RGBA, bez szacowania całego heapu/GPU i bez eksportu. Stan nie zależy od animacji. Nowe dźwięki stanów używają istniejących cue i ustawienia SFX; testy pozostawiły muzykę oraz SFX wyciszone.
- [20 restartów V1](v1-restarts.json), WebGL, reduced motion, treść `52f10db5cbb28fe2`: wszystkie 20 shutdownów miały 165 tekstur, DOM 129, jeden HUD i 3 przeliczenia BFS. Po powrocie do menu: 0 HUD-ów, jeden canvas, aktywna tylko StartScene. Brak błędów konsoli. Późniejsze zmiany ograniczają się do kontroli pomiarowej C0, eksportu końcowego i dokumentacji; walidacja końcowa obejmuje bieżące źródła.
- [Końcowy benchmark sieci](network-measurements-final.json): po mutacji pełnej siatki p95 0,568 ms / p99 1,016 ms; przy samej rewizji tłumienia p95 0,079 ms / p99 0,178 ms. Zamiana prywatnych kluczy komórek na liczby usuwa koszt parsowania; kolejność i geometria zachowane testami CorruptionGrid.
- [Świeża para E0](e0-frame-measurements-final.json), treść `52f10db5cbb28fe2`: C0 p95 16,77 ms (1658 próbek), N1 16,76 ms (1961), bez pierwszych 30 klatek.
- M205: zwykły build na 4173 ignoruje pełne parametry E0 i pozostaje standardową grą bez harnessu/organu/HUD-u, zero błędów konsoli. Prywatny statyczny build na 4174 uruchamia E0 bez backendu/collectora. [Eksport przerwania](private-build-interrupted.json) i [raport](private-build-interrupted.md): format PASS, próba prawidłowo wykluczona przez `interrupted`, kompletne zachowane dane.

### Mapowanie dostępnych kontroli

| Kryteria | Dowód techniczny |
| --- | --- |
| T01–T10 | HellRootsConnectivity.test: komórki, źródła pełnych Wrót, kontakt, diagonalne przerwy, obie rewizje, alternatywna droga, cache. Adapter sceny obejmuje strefy egzorcysty oraz reliquary. |
| T11–T16 | HellRootsRuntime.test: granice 72/96, dokładne 150 ms, pauza, utrata/odzyskanie, C0/P1/N1. |
| T17–T25 | InfernalPulse.test + zamrożony baseline sześciu profili; HellRootsIntegration.test; rzeczywisty cast organu w smoke. Jedyny advance, brak autopilota, sweep Wrót/przeszkód/świata i boss bez odrzutu. |
| T26–T29 | Wspólny GateDamage/Souls/SoulFurnace i testy normalnej progresji trzech specjalizacji; rzeczywiste zabójstwo castem w telemetryce. |
| T30–T31 | Placement.test, Context.test, smoke legalnego draftu, brak UI w zwykłym buildzie; istniejące testy priorytetów PhaseModalQueue. |
| T32–T34 | Runtime.test, PauseReasons/PhaseModalQueue, InputVectorMixer/TouchJoystick; krótki obrót formularza i pauzy portrait w przeglądarce. Fizyczny dotyk, sprzętowy gamepad i realne uśpienie mobilnej karty NIEZBADANE. |
| T35–T38 | Telemetry.test, AnalyzeHellRoots.test, Fixture.test, MetaProfileStorage.test; rzeczywisty eksport pełnej próby i przerwania na statycznym prywatnym buildzie, fallback tekstowy. |
| T39 | Dwie serie 20 restartów, liczniki i konsola. |
| T40 | Placement.test i kontrolowany `organ_unavailable: placement_failed`; Pulse pozostaje przy Wrotach. |
| T41 | Jednokrotna finalizacja istniejącego RunSession, guard przed advance Pulse i przed E0 180 s; rzeczywisty koniec E0 bez ResultScene/settlementu. |
| T42 | EN/PL, stany WebGL/Canvas, statyczna oprawa reduced motion, mute, symbole i wspólny cooldown. |
| T43–T44 | Oba seedy z rzeczywistymi promieniami trzech plam; odrzucanie parametrów, nielegalnych punktów, błędnego czasu i uszkodzonego payloadu analyzera. |

Macierz nie udaje fizycznych testów ani pełnych meczów. Faktycznie sprawdzono dostępne adaptery wejścia i krótkie UI, nie sprzętowe zdarzenia dotyku/gamepada. Nie przeprowadzono ludzkiej oceny ergonomii/zabawy, pełnego replaya ani wydajności na iOS/Androidzie. Przed publicznym demem pozostaje sprzętowa kwalifikacja określona w AGENTS/spec.


### Końcowy wynik pomiarów i kontroli

[Normalny run C0/N1](v1-frame-measurements.json), treść `d853079947900d3b`, WebGL 1280×720, seed 4, przygotowany ten sam Pulse I / pozycja gracza / siatka / cel, reduced motion: po pominięciu 30 klatek po 900 próbek z początku runu. C0 p95 16,73 ms, N1 p95 16,76 ms, przyrost 0,03 ms < 2 ms. Okna są krótką kwalifikacją lokalną, nie testem całego meczu.

[Smoke fallbacku](fallback-technical.json) potwierdza dokładnie jedno `organ_unavailable` z `placement_failed` w czasie aktywnym 0; brak organu/HUD-u, zwykły Pulse działa przy Wrotach. Naprawiono utratę tego zdarzenia przy inicjalizacji wcześniejszej od bufora. Jest to celowo częściowy eksport diagnostyczny, nie kompletna próba uczestnika.

Ostatnie `./scripts/verify.sh`: PASS — 875 testów / 126 plików, oba projekty TypeScript, harness, diff-check i build. Ostrzeżenie Vite o dużym chunku pozostaje. Bez stagingu, commita, pusha, publikacji i subagentów.

Końcowy smoke karty Pulse 844×390 potwierdził wiersz projekcji EN/PL i wartość 160; obrót do portrait zachowuje modal oraz blokadę wyboru, powrót do landscape pozwala dokończyć wybór. Canvas pokazuje raster organu i prawdziwą trasę w reduced motion. Obrys 72 oddziela strefę wyboru od promienia ataku; oba kontury są geometryczną warstwą informacji obok rastrów.

Przy zamykaniu wcześniejszego serwera znaleziono niepełny historyczny stos `visibilitychange → setPauseReason → emitSnapshot`, bez zachowanego komunikatu wyjątku. Dodatkowy krótki smoke na świeżym serwerze (uruchomienie N1, druga karta, powrót, przeładowanie i zamknięcie) nie odtworzył błędu; konsola i nowy log Vite pozostały czyste. Przyczyna historycznego śladu pozostaje nieustalona; nie traktujemy tej próby jako testu uśpienia fizycznego urządzenia.

Poprawka po playteście 2026-09-14: wąski desktop nie uruchamia blokady obrotu. Smoke startu oraz resize 600×900 ↔ 1280×720 PASS, bez błędów konsoli, muzyka wyciszona; pełny verify nadal PASS (875 testów). Blokada mobile zachowana przez wspólną politykę MobileOrientation.

## PRD 018 — pięć pozostałych organów (2026-09-19)

Źródło: wbudowany ImageGen, pięć oryginalnych atlasów RGBA 1254×1254, układ 2×2: spoczynek, gotowość, atak, powrót. Bez zewnętrznych stocków. Finalne pliki mają rzeczywistą przezroczystość; dwie wcześniejsze próby Ścięgna z pozorną szachownicą odrzucono. Regeneracja od zera rozwiązała problem, więc zaakceptowana przez użytkownika lokalna ekstrakcja tła nie była potrzebna. Animacja klatek i VFX są realizowane przez OrganAnatomyPresentation; Język używa szerszego wycinka ataku i węższego powrotu, zachowując skalę/pivot oraz końcówkę jęzora.

Łączna pamięć pięciu atlasów po dekodowaniu RGBA: 31 450 320 B (30 MiB), poniżej budżetu 40 MiB. Nie jest to pomiar VRAM ani p95.

### Dokładne prompty

#### shackling-sinew

Plik: [shackling-sinew-v1.png](../../../public/assets/hell-roots/shackling-sinew-v1.png).

```text
Use case: stylized-concept. Asset type: production 2x2 animation sprite atlas for dark infernal top-down game Hell Must Survive. Create ONE square transparent RGBA sprite sheet, four equal square quadrants, absolutely no text or grid lines. Same organ centered at identical scale/pivot in each quadrant with 12% clear padding. Subject: Shackling Sinew, a low nest of six hooked ivory bone fingers threaded with taut burgundy living tendons, rooted into earth but NO ground tile. Distinctive open star-shaped silhouette. Top left dormant relaxed curled fingers, top right prepared raised hooks stretching taut red tendons, bottom left attack hooks closing inward with stretched tendons and small crimson sparks, bottom right recovery fingers loosening. Hand-painted detailed grim gothic game sprite, coarse crisp readable surfaces, aged ivory, wet dark flesh, copper highlights, light upper left, 3/4 overhead perspective. Reference image is STYLE ONLY (same fleshy roots and painted material), NOT a bile bladder: do not copy sac, horns arrangement or yellow fluid. Real transparent background, no checkerboard, no black rectangle, no words, no scene, no characters. Four aligned full organ sprites, each safely inside its quadrant, no cut edges. Atlas at most 2048 square. Generate anew with no reference image. CRITICAL: actual PNG alpha channel. Background transparent, not simulated transparency. Keep the entire silhouettes inside middle 70% of each quadrant.
```

#### soul-vessel

Plik: [soul-vessel-v1.png](../../../public/assets/hell-roots/soul-vessel-v1.png).

```text
Use case: stylized-concept. Production game sprite atlas, square 2x2 four equal cells, for dark gothic top-down action game. Subject: Soul Vessel, a TALL NARROW organic lantern grown from a rib cage, six vertical ivory rib arches surround a translucent violet stomach chamber, thin roots below, ghostly pale-blue soul wisps INSIDE the rib cage. It is biological, not metal equipment, no skull head, no mouth, no bile sac. Hand-painted realistic grotesque game art, crisp textured brushwork, crimson sinews, old ivory, amethyst membrane, restrained spectral cyan light. Three-quarter overhead view, lighting upper left. FOUR aligned poses of SAME organ with identical pivot and scale, each centered in its quadrant with generous 15% padding: top-left empty dim chamber, top-right swollen luminous filled chamber, bottom-left chamber compressing and releasing a thin upward stream of blue souls, bottom-right relaxed depleted chamber. Genuine transparent PNG alpha background, NO painted checkerboard, no scenery or ground tiles, no text, no labels or grid lines. Clean silhouette at 150 pixels game size. Maximum atlas 2048x2048.
```

#### revenge-nerve

Plik: [revenge-nerve-v1.png](../../../public/assets/hell-roots/revenge-nerve-v1.png).

```text
Use case: stylized-concept. Create production transparent PNG game sprite sheet, 2x2 aligned animation frames, four equal cells, 1254x1254 square. Subject: Revenge Nerve, an exposed branching crimson nerve ganglion on four curved blackened vertebrae, a central hot red nerve knot with branching thin roots. LOW WIDE branching neural silhouette, not a bladder, not a mouth, no skull. Dark hand-painted gothic infernal game art, wet burgundy tissue, scorched ivory spine segments, warm orange red electric glints, consistent light upper-left, three-quarter overhead. Top left dormant dark nerve, top right taut glowing charged nerve, bottom left nerve flaring with SHORT branching orange arcs within its cell, bottom right cooling contracted nerve. SAME body size and center in all four cells, fit ENTIRE sprite inside middle 70 percent of each cell including effects (15 percent padding EACH edge). Genuine RGBA alpha transparency, no checkerboard or background plane, no text or borders, no characters/scenery. Crisp readable at 150 pixels; maximum atlas2048 square.
```

#### watchful-eye

Plik: [watchful-eye-v1.png](../../../public/assets/hell-roots/watchful-eye-v1.png).

```text
Use case: stylized-concept. Production game sprite atlas on genuine transparent RGBA background: 2x2 four equal square cells. Create the SAME Watchful Eye organ in four animation states, dark hand-painted gothic top-down game asset. A single large amber vertical slit eyeball in a fleshy burgundy eyelid, mounted between two asymmetrical ivory brow horns above a squat knotted root base. NOT a monster body, no mouth, no wings, no metallic armor. Readable strong eye silhouette from 3/4 overhead, consistent upper left lighting, painterly fine detail with crisp edges. Top left eyelid closed, top right eye open and pupil focusing, bottom left pupil brilliant ivory amber with a SHORT compact light flare, bottom right half closed recovering. Body position scale and root pivot identical across all four cells. Keep all sprites including horns and flare entirely in central 70% of their cell, even transparent 15% margins. No text, labels, grid lines, terrain or background shadows. Actual alpha channel, no drawn checkerboard. Intended body display150 pixels, atlas at most2048x2048.
```

#### branding-tongue

Plik: [branding-tongue-v1.png](../../../public/assets/hell-roots/branding-tongue-v1.png).

```text
Use case: stylized-concept. A production transparent RGBA sprite atlas, square image with 2x2 equal cells. Subject: Branding Tongue organ for infernal top-down game, a single long muscular violet-red tongue coiled like a spiral on a small fleshy rooted stalk, with subtle copper rune-like scars carved across its surface. NO mouth, no teeth, no face, no eye, no skull, no sac. The coiled spiral tongue itself is the organ. Grim hand-painted gothic organic style, wet burgundy flesh, violet underside, copper scar highlights and short ivory root spurs. 3/4 overhead angle and upper-left light. Four animation states aligned with identical root-base pivot and SAME scale: top-left tongue tightly coiled and dim; top-right coil loosened with bright scar pattern ready; bottom-left tongue reaching forward in S-curve with a few tiny copper sparks; bottom-right tongue folding back. All ENTIRE sprites including extended tongue must fit in central70% of each cell, 15% transparent padding, do NOT crop ends or let sprites touch cell boundaries. Genuine transparent alpha background, no fake checkerboard, no background scene or terrain, no words/letters/UI/frames/grid. Readable at150px in game, maximum2048 square.
```
