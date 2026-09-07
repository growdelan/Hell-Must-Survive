# M152–M154 — implementacja synergii

Baza: `7d0558d`, branch `codex/synergie-piekielne`. Commit i push paczki zlecone przez użytkownika po zakończeniu walidacji i review. Liczby startowe z PRD 012; kwalifikacja balansu pozostaje M157, odbiór fizycznego sprzętu M158.

## Dostarczony zakres

- M152: wspólny evaluator i stan w RunSession, jednorazowe powiadomienia, rzeczywista trasa przeciągnięcia przez geometrię fosy, podpalenie i ograniczone ślady. Odświeżenie nie resetuje DPS ani budżetu śladów; okna deduplikacji zachowują cztery ticki niezależnie od fazy powstania plamy.
- M153: jeden ładunek na bezpośredni batch Devour, zasięg od obrysu Wrót identyczny jak bazowy Piec, przygotowanie/impuls/cooldown, wspólny Soul Ward 2/6/10%. Dodanie osłony następuje po rozliczeniu obrażeń tego kroku. Węzły w świecie i licznik w pauzie.
- M154: zdarzenie timeout/contact pomiotu z monotonicznym ID instancji i pozycją przed recyklingiem, filtr źródeł, kokon/larwa w puli ośmiu slotów, tłumienie/oczyszczanie, legalny ruch i jednorazowy wybuch. Bazowy Living Carcass pozostaje niezależny.
- Trafienia synergii przechodzą przez istniejące odporności i Brand; liczniki zapisują efektywne obrażenia. Zabójstwo ma oddzielny provenance, zwykłe Souls i plamę, bez wtórnych narodzin, Brand i efektów Corruption. Rozbudowa trace/analyzera oraz wynikowego UI pozostaje M155–M156.
- Dwanaście arkuszy z kanałem alpha, jedenaście OGG, ograniczone pule prezentacji i animacje sterowane aktywnym czasem. Limit trzech dodatkowych głosów, przerwanie na pauzę/mute/shutdown, ostrzeżenia mają pierwszeństwo. Kolejne ładunki podnoszą ton próbki.

## Dowody i odtwarzanie

- `smoke.cjs`: kontrolowany showcase w prawdziwym RunScene. WebGL/Canvas, desktop 1280×720 i landscape 844×390, dodatkowo reduced motion + mute. Każda konfiguracja obejmuje trzy kolejne wyzwolenia każdego efektu, pauzę przygotowania i restart. Krótki odcinek zwykłej pętli gry sprawdza integrację. Showcase przyspiesza aktywny czas i ustawia loadout/pozycje oraz kończący się czas Hellspawna; nie jest normalnotempowym playtestem ani pomiarem FPS.
- `smoke.json`: wyniki i liczniki; harness używa pojedynczego wpisu celu i asercji dokładnie 72 obrażeń z trzech wybuchów larwy oraz co najmniej 120 obrażeń trzech impulsów Uczty. Klatki `*-chains-active.png`, `*-feast-active.png`, `*-spores.png`; nagrania w `videos/`.
- W fazie showcase harness wywołuje te same metody domeny/prezentacji co walka. Doładowanie po impulsie jest odtwarzane jawnie; kolejność porażki sprawdza osobna regresja RunSession. Brak fizycznych urządzeń i gamepada nie jest zastępowany emulacją.
- Uruchom Vite bez HMR (aby kolejne edycje nie przerywały nagrania), potem `GAME_URL=http://127.0.0.1:5183 PLAYWRIGHT_MODULE=/ścieżka/do/playwright node docs/validation/m152/smoke.cjs`.
- `saturation.cjs` / `saturation.json`: fixture pełnych pul (16 podpaleń, 12 śladów, 8 kokonów), kontrola widoczności każdego logicznego obszaru i warstw gruntu przed/za Wrotami, także reduced motion. Fixture ustawia wiek kokonów dla nasycenia; nie dowodzi naturalnej częstotliwości narodzin ani wydajności sprzętowej.
- `generate-audio.py`: oryginalna synteza offline, Python stdlib i FFmpeg/libvorbis, mono 44,1 kHz, peak PCM -9,12 dBFS; z zaakceptowanego kierunku M151, bez zewnętrznych próbek. Gain nowych rodzin 0,3; ostrzeżenia trafienia mają wyższy gain i przerywają głosy synergii.
- `pack-assets.cjs`: deterministyczne przygotowanie równych arkuszy, bez modyfikowania kanału alpha. Źródła imagegen pozostają w lokalnym katalogu generacji; finalne arkusze znajdują się w `public/assets/synergies/`. Manifest zapisuje źródła, wymiary, pivot, liczbę klatek, rozmiary i zasady pochodzenia; dokładne prompty w `prompts.json`. Budżety z `asset-check.json`: PNG 3 204 454 B, RGBA 11 337 728 B, OGG 68 521 B — wszystkie w limitach.

## Walidacja

2026-09-06: **PASS** — `./scripts/verify.sh`, 100 plików / 737 testów, oba typechecki i build. Końcowy log: [verify.log](verify.log). Znane ostrzeżenie Vite o dużym chunku pozostaje. Jeden wcześniejszy timeout niezmienianego testu atlasu M121 wystąpił podczas równoległych nagrań; samodzielne pełne verify przeszło bez zwiększania limitów. [Log próby równoległej](verify-concurrent-timeout.log).

**Browser PASS:** pięć konfiguracji z `smoke.json`, trzy proce każdej synergii, dokładnie 72 obrażenia z trzech wybuchów larwy i 120 z trzech impulsów Uczty, dodatnie wardAdded, pauza, reset i brak pageerror. WebGL=2, Canvas=1 potwierdzone w wynikach. `saturation.json`: pełne pule, widoczność i warstwy PASS w WebGL desktop oraz Canvas mobile, również reduced motion. Oględziny arkuszy/klatek: alpha bez prostokątnego tła, odrębny kierunek larwy, warstwy gruntu poniżej Lewiatana i alpha Wrót=1. Odbiór fizycznego sprzętu i pomiary frame time pozostają M158.

**Niezależne review: APPROVED**, brak otwartych uwag blokujących. [Zakres i zamknięte ustalenia](review.md). [Hashe kodu i zasobów](source-hashes.json).

## Nagrania

- [Podgląd trzech synergii — desktop](videos/webgl-1280-showcase.webm).
- Macierz: [WebGL desktop](videos/webgl-1280.webm), [WebGL mobile](videos/webgl-844.webm), [Canvas desktop](videos/canvas-1280.webm), [Canvas mobile](videos/canvas-844.webm), [Canvas reduced motion/mute](videos/canvas-844-reduced-muted.webm).

Macierz izoluje zegar nowych synergii w zatrzymanej scenie; niektóre bazowe VFX mogą pozostawać na klatce. Osobny podgląd przesuwa też ich zegary (`SHOWCASE_ONLY=1`, wynik `showcase.json`), zachowując te same asercje mechanik. Nagrania Playwright dokumentują obraz; próbki OGG są dostarczone osobno. Nie zastępują odbioru miksu na docelowych urządzeniach.
