# M160 — Żywa Artyleria

Dostarczono jajo na realnym impact, identyfikatory instancji pocisków, osobną pulę 6 jaj/obrońców, dojrzewanie/atak/wygaśnięcie/Exorcism, provenance bez wtórnych narodzin, oprawę kapsuły i obrońcy, kolekcję, wynik oraz diagnostykę. Preset `?synergyPreset=artillery` inicjuje legalny próg specjalizacji i skażony teren.

verify.log PASS: 750 testów, oba typechecki i build. smoke.json PASS: WebGL/Canvas 1280×720 i 844×390, dotyk/reduced motion. Prawdziwy pocisk sceny daje jedno jajo; wykluty obrońca zadaje 8 skutecznych obrażeń, wyłączenie synergii zatrzymuje jej damage. Kolekcja ujawnia właściwą recepturę; brak pageerror. Testy chronią odwróconą kolejność impactów, recykling slotów, pełną pulę, oczyszczenie, lifecycle i cooldown po zmianie celu. Regresja bazowego resolvera Brood chroni przed narodzinami od zabójstwa obrońcy.

Smoke przez Playwright przy Vite 5182; PLAYWRIGHT_MODULE wskazuje moduł. Klatki obok, emulacja bez deklarowania FPS fizycznego urządzenia. Końcowe pary porównawcze, pauza/restart i wspólna integracja należą do M161. Końcowa samoocena całego przebiegu: APPROVED; raport w ../roadmap-review-prd012-next/.
