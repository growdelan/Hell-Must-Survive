# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/poprawki-graficzne-ui`, baza v0.9.0 (`925cbb5`). Pakiet M138/M139/M140 następuje po commicie `b2e1b37` zamykającym M136/M137/M144. Użytkownik autoryzował commit i push pakietu.
- PRD 011: M135–M140 oraz M144 `done`. Kuźnia, Przebudzenia, Pakty i Mistrzostwo otrzymały wspólną oprawę z HUD-em. Pozostają M141–M143 i M145–M146 `planned`.
- M138: większe ilustracje, role materiałów i typografii, czytelne wymagania i osobne wyposażenie/fokus. M139: działanie zablokowanych Paktów, wszystkie rangi z blokadą, aktywny Pakt i warunek dalszego odblokowania. M140: karty koron, podgląd i wyposażenie oznaczone osobno, oprawa rekordów i resetu.
- Mechaniki, ceny 180/500, profil, wypłaty i odblokowania pozostają bez zmian. Brak nowych rastrów, fontów lub zależności.
- Review M138–M140 wykonano następnie na polecenie użytkownika tutaj, bez subagenta: samoocena autora APPROVED, bez problemów blokujących. Użytkownik zlecił commit i push bez ponownego review.

## Ostatnia istotna walidacja

- 2026-09-05, M138–M140: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build. Rozszerzenie testu prezentacji Paktów chroni opis ryzyka przed odblokowaniem; test zerowej rangi zachowany.
- Chromium, izolowany MetaOverlay z produkcyjnym kontrolerem i magazynem w pamięci: 1280×720, 1920×1080, 844×390, 390×844, 320×740. Trzy działy, klatki przed/po, brak overflow X i pageerror PASS.
- Zakup bez automatycznego wyposażenia, wyposażenie, trzy ścieżki, rangi I–III wszystkich Paktów do Potępienia 9, trzy korony, porównanie bez zmiany wyposażenia, zdjęcie korony, anulowanie resetu i callbacki start/powrót PASS. Sprawdzono świeży i odblokowany profil; ograniczenie ruchu zatrzymuje klatkę podglądu.
- Rzeczywista gra Chromium WebGL/Canvas 1280×720 na izolowanym profilu: menu → Kuźnia → powrót → Kuźnia → run PASS; działy, emulowany dotyk, fokus klawiatury i anulowanie resetu PASS. Brak pageerror. Początkowy harness wymagał uzupełnienia znacznika `first-formal-result`, zanim menu mogło udostępnić Kuźnię.
- Dodatkowa walidacja podczas review: rozmiary kontrolek i brak obcięcia tekstu w trzech działach / pięciu viewportach PASS; przewijanie fokusu używane przez gamepad w 320×740 i 844×390 PASS.
- `git diff --check` i limity kontekstu PASS. Szczegóły: [kontrakt UI](docs/spec/prd-011-infernal-ui.md#wdrożenie-m138--m139--m140--2026-09-05). Bez testu fizycznego sprzętu i pełnego naturalnego runu.

## Aktywne ryzyka i blokery

- Brak blokera bieżącego pakietu. Przed demem nadal potrzebne fizyczne telefony, Safari i gamepad; małe fonty skalowanego canvasa wymagają oceny na sprzęcie.
- Balans M132/M133 i opłacalność cen wymagają normalnotempowych sparowanych playtestów. Model M130 nie kwalifikuje tempa ani siły ulepszeń dla rzeczywistych graczy.
- M112: ruch po restarcie do ponownej diagnozy; próby Chromium przeszły, WebKit nie uruchomił się z powodu brakującego zgodnego silnika.
- Znane ostrzeżenie Vite o dużym chunku (JS około 1,645 MB); pomiary mediany/p95 klatki przewidziane w M146.
- Historyczny TypeError MutationObserver w przeglądarce makiet M135 nie został zdiagnozowany; nie wystąpił jako pageerror w obecnym smoke gry Chromium.

## Następny krok

Po osobnym zleceniu rozpocząć M141 — Menu główne w stylu Wrót.

## Handoff

- [ROADMAP.md](ROADMAP.md) — bieżące milestone’y i indeks historii.
- [Kontrakt UI](docs/spec/prd-011-infernal-ui.md) — zakres, mapa plików i walidacja.
- [Makiety M135](docs/design/m135/README.md) — zaakceptowany kierunek.
- [Kontrakt meta-progresji](docs/spec/prd-010-meta-progression.md) — zachowania zachowane przez zmianę oprawy.
