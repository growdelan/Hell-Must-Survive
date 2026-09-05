# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/poprawki-graficzne-ui`, baza pakietu `dc5a9f1`; pakiet M141–M143 zakończony; użytkownik autoryzował commit i push.
- PRD 011: M135–M144 `done`. Menu ma oprawę HUD-u/Kuźni; cztery slajdy poradnika zachowują pełną treść i dodają podpisane ilustracje; audio zwija się do ikony we wszystkich dotychczasowych miejscach.
- Mechaniki, nawigacja, profil, zapis ustawień i start muzyki zachowane. Brak nowych zależności, fontów i rastrów.
- Późniejsza samoocena autora na polecenie użytkownika, bez subagenta: CHANGES_REQUIRED (P2: audio zasłania Twórców; P3: zbyt słaba asercja fokusu). Obie uwagi poprawione i zweryfikowane; ponowna samoocena całego diffu APPROVED. Użytkownik zlecił commit i push bez kolejnego review.

## Ostatnia istotna walidacja

- 2026-09-05: `./scripts/verify.sh` PASS — 99 plików / 722 testy, oba typechecki i build. Istniejący test audio rozszerzony o powrót fokusu i propagację klawiszy po zamknięciu.
- Chromium WebGL: menu, wszystkie cztery slajdy, O grze/Twórcy/powrót, suwaki, Escape i fokus w pięciu viewportach od 320×740 do 1920×1080 PASS. Świeży profil → run PASS. Brak pageerror i overflow X treści.
- Chromium Canvas: powracający profil → Kuźnia, dotyk, przewijanie klawiaturą, audio w poradniku i zapis głośności po reload PASS. Kontrola klatek z ograniczeniem ruchu; poprawiony odstęp audio od Powrotu na 320 px.
- Po poprawkach review: test audio 6/6 PASS, pełne `verify.sh` 722/722 PASS. Chromium: audio bez kolizji i wyjścia paneli poza viewport w Jak grać/O grze/Twórcy na pięciu rozmiarach; Escape/fokus i powrót PASS, brak pageerror. `git diff --check` PASS.
- Szczegóły: [kontrakt UI](docs/spec/prd-011-infernal-ui.md#wdrożenie-m141--m142--m143--2026-09-05). Bez fizycznego sprzętu, Safari i pełnego runu.

## Aktywne ryzyka i blokery

- Brak blokera pakietu. Przed demem potrzebne fizyczne telefony, Safari i gamepad; czytelność skalowanego canvasa wymaga oceny na sprzęcie.
- Balans M132/M133 i ceny wymagają normalnotempowych sparowanych playtestów.
- M112: ruch po restarcie do ponownej diagnozy; wcześniejsze próby Chromium przeszły, WebKit nie miał zgodnego silnika.
- Znane ostrzeżenie Vite o dużym chunku (JS około 1,647 MB); pomiary mediany/p95 klatki przewidziane w M146.
- Historyczny TypeError MutationObserver w przeglądarce makiet M135 nie wystąpił w obecnym smoke gry Chromium.

## Następny krok

Po osobnym zleceniu M145 — Klimatyczny ekran wyniku, następnie M146 — odbiór spójności całego UI.

## Handoff

- [ROADMAP.md](ROADMAP.md), [kontrakt UI](docs/spec/prd-011-infernal-ui.md), [makiety M135](docs/design/m135/README.md).
