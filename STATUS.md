# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/poprawki-graficzne-ui`, baza v0.9.0 (`925cbb5`, merge PR #14).
- PRD 011: M135 `done`, M136–M146 `planned`. Użytkownik zaakceptował makiety; poprawiono zgłoszony portret Lewiatana; kod i zasoby aplikacji nie zostały zmienione.
- M135: [podgląd](docs/design/m135/index.html) i [decyzje/walidacja](docs/design/m135/README.md). HUD (spokojny/atak/krytyczny), karta (zakup, hover, wciśnięcie, fokus, kupiona, wyposażona, wyposażona+fokus, blokada), pięć rozmiarów i lista assetów. Bez nowych rastrów/fontów. Samoocena w głównej rozmowie: APPROVED, jedna uwaga P3 dotycząca skalowania ramki poprawiona i zweryfikowana. Użytkownik wyłączył ponowne review przed publikacją.
- M122–M134 ukończone: profil meta, Żar, Kuźnia, sześć trwałych ulepszeń Awakens, Pakty i Korony Zdobywcy. Historia w indeksie ROADMAP.md.
- Aktualne ceny 180/500; wypłaty M132: porażka 0/5/10/20, zwycięstwo 100, bonusy 5/10/15/20. M133 daje bonus od pierwszego Awakens do końca runu także po Ascendant. M134 zachowuje stare odblokowania i replay.

## Ostatnia istotna walidacja

- Poprawka P3 po samoocenie M135: skalowanie podglądu odejmuje rzeczywisty padding kontenera. Smoke DOM przy szerokościach 320/390/844/1280 PASS — scrollWidth równy viewportowi; dla 320 px ramka ma 288 px i kończy się na 304 px. Zmiana wyłącznie w przeglądarce makiet; pełnego verify nie powtarzano, brak wpływu na aplikację.

- Korekta odbiorowa M135, 2026-09-05: pełna klatka idle w emblemacie i scenie, wizualny smoke 1280×720 i 844×390 PASS. Ponowne verify PASS (721 testów, oba typechecki, build); diff-check PASS.
- M135, 2026-09-05: wizualna i DOM kontrola makiet PASS; karta/HUD w pięciu rozmiarach, rozdzielony zakup/wyposażenie, kontrast tokenów. `./scripts/verify.sh` PASS: 99 plików / 721 testów, oba typechecki i build; linki/zasoby, składnia JS, limity i diff-check PASS. Nie jest to test działającej gry, fizycznego telefonu ani gamepada.

- Plan PRD 011, 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 721 testów, oba typechecki i build; lokalne linki, `git diff --check` i limity kontekstu PASS. Zmiany wyłącznie dokumentacyjne; znane ostrzeżenie dużego chunka Vite pozostaje.
- Baza v0.9.0, 2026-09-05: verify PASS (721 testów, oba typechecki, build), `meta:qualify` PASS. `cadenceQualified: false` i `variantBalanceQualified: false`: model nie kwalifikuje tempa ani siły ulepszeń dla rzeczywistych graczy.
- M134: smoke Kuźni 1280×720, 390×844, 320×740 i 844×390, podgląd/porównanie/blokady/wyposażenie, osiem klatek i zasłanianie przez Wrota oraz trzy buildy Ascendant PASS. WebGL/Canvas i ograniczenie ruchu PASS. Niezależne review APPROVED po poprawkach. Fizyczny gamepad do sprawdzenia.
- Przegląd UI: obejrzano menu, poradnik, początkowy HUD i Kuźnię; nie jest to pełny smoke wszystkich ekranów.

## Aktywne ryzyka i blokery

- Wbudowana przeglądarka przy otwarciu podglądu raportuje TypeError MutationObserver (źródło nieustalone; makiety nie używają tego API). Podgląd i sprawdzone interakcje działają; nie oznaczono kontroli konsoli jako PASS.
- M135 odebrany: zaakceptowano ornament, typografię i układ; emblemat oraz scena referencyjna używają pełnej klatki idle z aktualnego arkusza animacji.
- Balans M133 i opłacalność cen przy wypłatach M132 wymagają normalnotempowych sparowanych playtestów.
- Przed publicznym demem: fizyczne telefony, Safari i gamepad oraz ustalenie minimalnej macierzy wsparcia.
- M112: zgłoszenie ruchu po restarcie do ponownej diagnozy; próby Chromium przeszły, WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Prawo Drugiego Kręgu może uwzględniać dopiero zwycięstwa zapisane po wdrożeniu profilu meta; wcześniej nie zapisywano trwałego sygnału zwycięstwa.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB; animowane rastry/VFX około 20 MB, audio około 5,7 MB. Nowa oprawa musi kontrolować dodatkowy koszt.

## Następny krok

Po osobnym zleceniu rozpocząć M136 na podstawie odebranych makiet. Nie rozpoczynać M136 w ramach poprawki M135. Niezależnie pozostają playtesty ekonomii i sprzętowy smoke przed demem.

## Handoff

- [PRD 011](prd/011-piekielna-oprawa-ui.md) — zaakceptowany zakres planowania UI.
- [Kontrakt UI](docs/spec/prd-011-infernal-ui.md) — kierunek, mapa plików, granice i walidacja.
- [ROADMAP.md](ROADMAP.md) — milestone’y M135–M146 i historia ukończonych prac.
- [spec.md](spec.md) — indeks aktualnej prawdy i planu.
- [Kontrakt meta-progresji](docs/spec/prd-010-meta-progression.md) — zachowania, których oprawa nie zmienia.
