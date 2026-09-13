# Aktualny stan projektu

## Bieżący zakres i następny krok

- Branch `codex/015-zywe-pieklo`, utworzony z `88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0` (merge PR #29). Brak rozpoczętego milestone’u i nieopublikowanego przebiegu implementacji.
- Użytkownik dostarczył [PRD 015 — Żywe Piekło](prd/015-zywe-pieklo.md); skopiowano go bez zmian ze źródła. PRD i wcześniejsza kompakcja są już w commicie `dfc6ba9`; kod produktu nadal odpowiada bazie PRD. Plan M186–M206 jest zapisany w [ROADMAP](ROADMAP.md#aktywny-plan): F0/E0 i V1 w jednym przebiegu; NEXT/LATER odroczone. Wszystkie milestone’y `planned`, bez implementacji.
- Planowanie zapisano w commicie `7162847`; bieżące zmiany planu ciągłej realizacji pozostają niecommitowane. Następny krok: na zlecenie implementacji rozpocząć M186 (preflight i baseline), następnie wykonać M187–M206 bez potwierdzeń etapów. Punkty wejścia: [kontrakt mechaniki](docs/spec/hell-roots.md), [eksperyment i walidacja](docs/spec/hell-roots-experiment.md), PRD 015 i ROADMAP. Decyzje użytkownika: walka tylko landscape i docelowo sieć skażenia (N1 → V1, HR-D07); wybór wariantu nie wymaga ponownego potwierdzenia. HR-D08 zastępuje pilot, badanie, GO i ręczne odbiory kwalifikacją techniczną; pełne playtesty i fizyczny sprzęt są poza przebiegiem i nie blokują jego ukończenia; nie ma zgody na NEXT ani publikację.
- Brak otwartych uwag do poprzedniego zakresu. Nowa implementacja wymaga własnego zakresu, bazy i licznika; historycznych przebiegów nie wznawiamy.

## Wydanie v0.21.1 — Czyste animacje

- Wersja aplikacji i lockfile: `0.21.1`. [Release v0.21.1](https://github.com/growdelan/Hell-Must-Survive/releases/tag/v0.21.1), tag na `99e3b9b`, integracja do `main` przez [PR #29](https://github.com/growdelan/Hell-Must-Survive/pull/29), merge `88edf17`. Zakres jest commitowany.
- Oczyszczono 12 atlasów Lewiatana i przeciwników: 15204 piksele alfy na 0, bez zmian RGB, pozostałej alfy ani wymiarów. Zachowano celowe odpryski trafienia/śmierci. Usunięto stały organ Devouring Maw we wszystkich rangach; duża animowana paszcza ataku i mechanika zachowane. [Aktualny kontrakt anatomii](docs/spec/leviathan-body-redesign.md).
- Zamówione review całego zakresu zakończone: `No findings.` — samoocena w tym samym wątku. Później tylko `docs-sync` i metadane wersji, bez zmian zachowania. Fingerprint publikowanej treści poza STATUS: `4be5d8595453e8693fe95c63fd565ddbca80fcc026bbf1fb7fb32ada3b1d9ebd`, baza `bf742f31a4b62a39a3f10f474588e3e19ad3c867`; potwierdzony podczas resume przed bieżącą kompakcją, nie jest zatwierdzeniem nowych zmian dokumentacji.
- Ostatnia walidacja wydania: `./scripts/verify.sh` PASS — 830 testów / 117 plików, oba projekty TypeScript, build, harness i diff-check. Porównanie pikseli oraz smoke 128 klatek w Chromium WebGL/Canvas PASS, bez błędów JS; potwierdzono brak stałej szczęki i zachowanie VFX ataku.
- Pełne szczegóły zamkniętego zakresu, odrzuconych wariantów i wcześniejszych odbiorów zachowuje [STATUS przed kompakcją](https://github.com/growdelan/Hell-Must-Survive/blob/88edf17ec235fe43f26bd8cf93ebbcd4c2727ee0/STATUS.md). Starsze ukończone milestone’y i dowody indeksuje [ROADMAP](ROADMAP.md).

## Walidacja i ograniczenia

- Walidacja zmiany planu ciągłej realizacji (HR-D08): `./scripts/verify.sh` PASS — 830 testów / 117 plików, oba typechecki, build, harness i diff-check. Zmieniono wyłącznie dokumentację; bez uruchamiania gry i E2E. Żaden milestone nie został rozpoczęty ani zaliczony.

- Ostatnia walidacja dokumentacji po planowaniu 2026-09-13: `./scripts/verify.sh` PASS — 830 testów / 117 plików, oba typechecki, build, harness i diff-check; kontrola lokalnych linków/kotwic, rozmiarów oraz kompletności pól M186–M206 PASS. PRD źródłowe bez zmian. Bez uruchamiania gry i E2E; wynik dotyczy dokumentacji i nie potwierdza implementacji Żywego Piekła.

- v0.21.0: anatomia M182–M185 odebrana przez użytkownika po meczu każdym buildem; samoocena APPROVED po jednej rundzie (naprawiono impuls leczenia Feast of Flesh). Smoke WebGL/Canvas obejmował 48 wariantów, mieszane buildy, recovery, EN/PL, reduced motion i trzy restarty bez wzrostu liczby obiektów. Pełny checkpoint i fingerprinty: [STATUS wydania v0.21.0](https://github.com/growdelan/Hell-Must-Survive/blob/9c637cc8532d5c9a21efef993189a40eb5067bba/STATUS.md).
- Ciężkich E2E, pełnej macierzy urządzeń, fizycznego dotyku/gamepada, iOS i p50/p95 nie wykonywano w ostatnich przebiegach. Smoke atlasów nie obejmował pełnych meczów ani osobnego audytu atlasów VFX i przywołań. Mecze użytkownika i emulacja nie zastępują pomiarów ani fizycznego sprzętu.
- Przed publicznym demem trzeba ustalić minimalną macierz fizycznych telefonów, przeglądarek i systemów oraz wykonać sprzętowy smoke, w tym iOS/fullscreen. Smoke rzeczywistego Safari na macOS z v0.20.0 potwierdza menu przy wejściu/wyjściu z fullscreen, lecz nie obejmuje fizycznego iOS.
- Historyczne kwalifikacje balansu M130, doktryn i synergii dotyczą swoich kohort i zakresów; dalsze strojenie wymaga danych z playtestów. Ostrzeżenie dużego chunka Vite pozostaje.
