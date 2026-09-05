# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/poprawki-graficzne-ui`, baza v0.9.0 (`925cbb5`, merge PR #14). Pakiet M136/M137/M144 następuje po commicie `ee60cea` zamykającym M135.
- PRD 011: M135, M136, M137 i M144 `done`. Wdrożono piekielny HUD, karty level-up/Corruption/Gate Draft i pauzę. M138–M143 oraz M145–M146 `planned`.
- M135: wygląd zaakceptowany; emblemat używa pełnej klatki idle Lewiatana. Produkcja korzysta z istniejących assetów, Georgia/system-ui i prymitywów; zero nowych rastrów, fontów lub zależności.
- Samoocena bez subagenta: pierwszy przegląd CHANGES_REQUIRED (P2 przewijania Gate Draft), poprawka wdrożona, ponowny przegląd APPROVED. Użytkownik zlecił commit i push pakietu bez kolejnego review.
- M122–M134 ukończone: profil meta, Żar, Kuźnia, sześć ulepszeń Awakens, Pakty i Korony Zdobywcy. Ceny 180/500 i wypłaty M132 pozostają bez zmian.

## Ostatnia istotna walidacja

- Poprawka P2: test przeglądarkowy `tools/playtest/gate-draft-scroll.html` w 320×740 — FAIL bez poprawki, PASS po poprawce. W grze strzałki przewijają do trzeciej karty, symulowany gamepad wraca do pierwszej z widocznym fokusem; hover nie przewija. Ponowne verify PASS (721 testów, oba typechecki, build).
- 2026-09-05, M136/M137/M144: `./scripts/verify.sh` PASS — 99 plików / 721 testów, oba typechecki i build. Test regresyjny widoczności pauzy pod kartami i aktualizacja testu pełnych opisów Gate Draft. Rzeczywiste pomiary tekstu zastępują dawny szacunkowy test wysokości Corruption.
- Chromium WebGL/Canvas: 1280×720, 1920×1080 i 844×390 — HUD, krytyczne HP, ostrzeżenie Wrót, snapshot końcówki, trzy typy wyborów i pauza PASS. Porównawcze klatki z bazy `ee60cea`; brak błędów pageerror w sesjach smoke.
- Wszystkie 48 wariantów opisów rang 18 ulepszeń i trzy specjalizacje Corruption mieszczą się w kartach. Gate Draft 390×844 / 320×740: pełne opisy i brak overflow X PASS. Klawiatura, mysz, emulowany dotyk, obrót, blur/focus, symulowane wejście gamepada i ograniczenie ruchu PASS. Pauza zamraża czas i blokuje wybór aż do wznowienia.
- Szczegóły i granice dowodów: [kontrakt PRD 011](docs/spec/prd-011-infernal-ui.md#wdrożenie-m136--m137--m144--2026-09-05). Nie jest to test fizycznego sprzętu ani pełnego naturalnego runu.

## Aktywne ryzyka i blokery

- Brak blokera bieżącego pakietu. Przed demem nadal potrzebne fizyczne telefony, Safari i gamepad; małe fonty skalowanego canvasa wymagają oceny na sprzęcie.
- Balans M132/M133 i opłacalność cen wymagają normalnotempowych sparowanych playtestów. Model M130 nie kwalifikuje tempa ani siły ulepszeń dla rzeczywistych graczy.
- M112: ruch po restarcie do ponownej diagnozy; próby Chromium przeszły, WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Znane ostrzeżenie Vite o dużym chunku (JS około 1,645 MB); pomiary mediany/p95 klatki przewidziane w M146.
- Historyczny TypeError MutationObserver w przeglądarce makiet M135 nie został zdiagnozowany; nie wystąpił jako pageerror w obecnym smoke gry Chromium.

## Następny krok

Po osobnym zleceniu rozpocząć M138 — Kuźnia: oprawa i Przebudzenia. M139/M140 zależą od M138; M141 jest również wykonalny po M136.

## Handoff

- [ROADMAP.md](ROADMAP.md) — bieżące milestone’y i indeks historii.
- [Kontrakt UI](docs/spec/prd-011-infernal-ui.md) — zakres, mapa plików i walidacja.
- [Makiety M135](docs/design/m135/README.md) — zaakceptowany kierunek.
- [Kontrakt meta-progresji](docs/spec/prd-010-meta-progression.md) — zachowania zachowane przez zmianę oprawy.
