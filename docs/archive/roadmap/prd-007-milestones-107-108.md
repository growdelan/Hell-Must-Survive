# Archiwum roadmapy — Milestone'y 107–108

Oba przyrosty są ukończone po automatycznej walidacji, końcowym review `APPROVED` i zaakceptowanym ręcznym smoke. Nie należą do bramki ukończenia M106.

## Milestone 107 — Zapętlona muzyka tła

- **Status:** `done`.
- **Cel:** dodać dostarczony utwór `Ash Crown March` jako stałe tło muzyczne bez naruszania miksu proceduralnych efektów.
- **Zakres:** pojedynczy asset MP3, globalny kontroler muzyki z domyślną głośnością `5%`, zapętlenie, start po geście, panel HUD, suwak `1–100%`, pełne wyciszenie, skrót `M` i trwałość ustawień.
- **Kryteria akceptacji:** muzyka nie restartuje się między scenami i pauzami; poziom i wyciszenie działają natychmiast oraz przetrwają odświeżenie; nie powstają nakładające się instancje ani słyszalna przerwa pętli.
- **Poza zakresem:** playlista, muzyka zależna od fazy, zmiana miksu efektów i edycja kompozycji.
- **Walidacja:** testy kontrolera i ustawień, `./scripts/verify.sh`, smoke desktop/mobile oraz akceptacja użytkownika.
- **Ryzyka i zależności:** start po pierwszym geście respektuje politykę autoplay; kontroler pozostaje niezależny od scen Phaser.

## Milestone 108 — Nagrane SFX Priorytetu A i regulacja efektów

- **Status:** `done`.
- **Cel:** zastąpić proceduralne brzmienie trzech najważniejszych sygnałów walki czytelnymi próbkami i zapewnić niezależną regulację efektów.
- **Zakres:** po cztery wyrównane warianty OGG bezpośredniego ataku Lewiatana, trafienia Lewiatana i trafienia Wrót; rotacja bez natychmiastowego powtarzania, proceduralny fallback, osobny suwak i wyciszenie SFX oraz trwałość ustawień.
- **Kryteria akceptacji:** rodziny próbek, rotacja i fallback działają; gain obejmuje próbki i syntezę awaryjną bez wpływu na muzykę; nie ma preloadu przed gestem ani niekontrolowanej polifonii.
- **Poza zakresem:** pozostałe nagrane cue, master volume, miks zależny od fazy i nowe zdarzenia dźwiękowe.
- **Walidacja:** testy mapowania, rotacji, fallbacku i ustawień; kontrola assetów; `./scripts/verify.sh`; odsłuch oraz smoke panelu desktop/mobile.
- **Ryzyka i zależności:** próbki zostały znormalizowane do około `-18 LUFS` bez przekroczenia `-2 dBTP`; skrót `M` steruje wyłącznie muzyką.
