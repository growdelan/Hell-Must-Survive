# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/poprawki-graficzne-ui`, baza v0.9.0 (`925cbb5`, merge PR #14).
- PRD 011 i M135–M146 są `planned`: spójna piekielna oprawa HUD-u, kart, Kuźni, menu, poradnika, audio, pauzy i wyniku. Zlecono wyłącznie plan; kod i zasoby aplikacji nie zostały zmienione.
- M135: makiety HUD-u i jednej karty oraz stany interakcji/mobile do oceny użytkownika przed implementacją stylu.
- M122–M134 ukończone: profil meta, Żar, Kuźnia, sześć trwałych ulepszeń Awakens, Pakty i Korony Zdobywcy. Historia w indeksie ROADMAP.md.
- Aktualne ceny 180/500; wypłaty M132: porażka 0/5/10/20, zwycięstwo 100, bonusy 5/10/15/20. M133 daje bonus od pierwszego Awakens do końca runu także po Ascendant. M134 zachowuje stare odblokowania i replay.

## Ostatnia istotna walidacja

- Plan PRD 011, 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 721 testów, oba typechecki i build; lokalne linki, `git diff --check` i limity kontekstu PASS. Zmiany wyłącznie dokumentacyjne; znane ostrzeżenie dużego chunka Vite pozostaje.
- Baza v0.9.0, 2026-09-05: verify PASS (721 testów, oba typechecki, build), `meta:qualify` PASS. `cadenceQualified: false` i `variantBalanceQualified: false`: model nie kwalifikuje tempa ani siły ulepszeń dla rzeczywistych graczy.
- M134: smoke Kuźni 1280×720, 390×844, 320×740 i 844×390, podgląd/porównanie/blokady/wyposażenie, osiem klatek i zasłanianie przez Wrota oraz trzy buildy Ascendant PASS. WebGL/Canvas i ograniczenie ruchu PASS. Niezależne review APPROVED po poprawkach. Fizyczny gamepad do sprawdzenia.
- Przegląd UI: obejrzano menu, poradnik, początkowy HUD i Kuźnię; nie jest to pełny smoke wszystkich ekranów.

## Aktywne ryzyka i blokery

- Brak blokera planowania. Dokładny font, ornament i nowe assety UI ustalić na makietach M135; dalsza implementacja wymaga oceny ich wyglądu przez użytkownika.
- Balans M133 i opłacalność cen przy wypłatach M132 wymagają normalnotempowych sparowanych playtestów.
- Przed publicznym demem: fizyczne telefony, Safari i gamepad oraz ustalenie minimalnej macierzy wsparcia.
- M112: zgłoszenie ruchu po restarcie do ponownej diagnozy; próby Chromium przeszły, WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Prawo Drugiego Kręgu może uwzględniać dopiero zwycięstwa zapisane po wdrożeniu profilu meta; wcześniej nie zapisywano trwałego sygnału zwycięstwa.
- Znane ostrzeżenie Vite: główny chunk około 1,58 MB; animowane rastry/VFX około 20 MB, audio około 5,7 MB. Nowa oprawa musi kontrolować dodatkowy koszt.

## Następny krok

Po zleceniu realizacji przygotować M135: makiety HUD-u i jednej karty. Nie rozpoczynać implementacji w ramach obecnego polecenia. Niezależnie pozostają playtesty ekonomii i sprzętowy smoke przed demem.

## Handoff

- [PRD 011](prd/011-piekielna-oprawa-ui.md) — zaakceptowany zakres planowania UI.
- [Kontrakt UI](docs/spec/prd-011-infernal-ui.md) — kierunek, mapa plików, granice i walidacja.
- [ROADMAP.md](ROADMAP.md) — milestone’y M135–M146 i historia ukończonych prac.
- [spec.md](spec.md) — indeks aktualnej prawdy i planu.
- [Kontrakt meta-progresji](docs/spec/prd-010-meta-progression.md) — zachowania, których oprawa nie zmienia.
