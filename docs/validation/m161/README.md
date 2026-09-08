# M161 — Głód Ruiny i integracja M159–M161

## Dostarczony zakres

Transfer po bezpośrednim Devour, opcjonalny rzeczywisty obszar Ruptured Belly wokół Lewiatana, ograniczone czasowe piętna, premia bez kumulacji z aurą Brand, pojedynczy wpis trafienia z atrybucją bonusu, animacje/SFX, wynik i kolekcja sześciu receptur. Presety DEV: maw, artillery, hunger, all. Zwykły run nadal ma cztery Gate Drafty; pełna szóstka wymaga developerskiego presetu, który nie działa w produkcji.

## Walidacja

- verify.log: PASS, 105 plików / 756 testów, oba typechecki i produkcyjny build. Znane ostrzeżenie dużego chunka Vite pozostaje.
- smoke.json: PASS, WebGL/Canvas × 1280×720/844×390 (dotyk i reduced motion na mobile). Sześć aktywacji, kontrolowane scenariusze on/off o tych samych pozycjach i akcjach, przeniesienie piętna, bonus HP, analyzer bez błędów/unknown i zgodne sumy; kolekcja zatrzymuje czas, restart czyści nowe stany. To kontrolowane fragmenty walki, nie pełne naturalne runy ani dowód globalnego balansu/frajdy; próg 20% całego runu nie jest stosowany do krótkiego fixture.
- ui.json: PASS, nowe podglądy Gate Draft 667×375 i 360×640, wybór dotykiem i emulowane przesunięcie gamepadem. Portrait bez scrollowania kart; wybrana karta w landscape ma dekoracyjne powiększenie o 8 px, treść i karta mieszczą się w ekranie. Wynik sześciu synergii mieści się w ramce; tekst jest widoczny po animacji. Fixture wznawia scenę przed zakończeniem runu, żeby nie przenieść testowej pauzy na przejście.
- production.json: skompilowany build ignoruje synergyPreset=all i synergies=off; brak startowych rang, brak synergii, atlas wczytany, brak pageerror. Sprawdzona widoczność tekstu wyniku zwykłego runu.
- performance/comparison.json: osiem wariantów renderera/rozmiaru/reduced motion; po trzy serie po rozgrzewce, 80 próbek/serię. Mediana p95 render cost: WebGL około 0,9 ms, Canvas około 12,1–12,2 ms. Żaden wzrost nie przekracza 10% względem tej samej kontrolowanej sceny bazowego commita. Pełne dane bazy i dodatku oraz renderer/user agent zapisane obok. To render nieruchomej sceny z nasyconymi pulami trwałych efektów (bez jednoczesnego nasycenia wszystkich krótkich smug/burstów), bez symulacji pełnego runu i bez deklarowania FPS fizycznych telefonów.
- Atlas: 16 klatek RGBA, 2 222 250 B, 6 290 064 B rozkodowania; budżety zachowane. Źródła obrazu/audio: public/assets/synergies/next-manifest.json. Zrzuty w katalogach m159–m161, oglądane pod kątem warstw i czytelności.

## Odtworzenie

Lokalny Vite na 5182, preview produkcji na 5184; PLAYWRIGHT_MODULE wskazuje dostępny moduł Playwright. Uruchomić smoke.cjs, ui.cjs, production.cjs. performance.cjs uruchamiać osobno od testów i innych pomiarów; GAME_URL wybiera build, OUTPUT_DIR katalog dowodów. Bazę odtworzono z git archive 1525f31b02d8490a303511877863df9f6e055e53 w katalogu tymczasowym, bez zmiany brancha i indeksu.

Niezależne review przed publikacją jest osobnym wymaganiem. Ten przebieg wykonuje samoocenę całego zakresu w tym samym wątku; raport w ../roadmap-review-prd012-next/.
