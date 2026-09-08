# M159 — Paszcza Otchłani

Implementacja przekierowania istniejących macek w oknie telegraphu, bez zwiększenia damage/częstotliwości/limitu pożarć. Receptura, odkrycia v1, powiadomienie, wynik, preset `?synergyPreset=maw`, atlas i OGG w normalnej scenie.

Walidacja: verify.log PASS (747 testów), smoke.json PASS: WebGL/Canvas 1280×720 i dotyk 844×390 z reduced motion. Prawdziwy atak sceny wywołuje jeden rzeczywisty pull; licznik damage synergii pozostaje 0. Kolekcja pokazuje odkrytą recepturę, atlas zawiera 16 klatek, Wrota nie tracą nieprzezroczystości. Brak pageerror. Klatki obok; testy domeny chronią kolizję, granicę zamknięcia, elity/bossa i aktywację raz w obu kolejnościach.

Uruchomienie smoke: lokalny Vite na 5182, `PLAYWRIGHT_MODULE` wskazuje dostępny moduł Playwright; `node docs/validation/m159/smoke.cjs`. Emulacja nie stanowi fizycznego odbioru telefonu. Pełna pauza/restart oraz wspólne sześć efektów są dodatkowo sprawdzane w końcowej integracji M161.

Asset: public/assets/synergies/next-atlas.png, provenance w next-manifest.json. Wspólny arkusz zawiera także klatki kolejnych synergii, bez aktywowania ich mechanik w M159. Końcowa samoocena całego przebiegu: APPROVED; raport w ../roadmap-review-prd012-next/.
