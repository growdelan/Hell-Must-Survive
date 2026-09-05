# Kontrakt PRD 011 — Piekielna oprawa UI

## Status i źródło

Plan na podstawie [PRD 011](../../prd/011-piekielna-oprawa-ui.md) i przeglądu z 2026-09-05. Nie jest opisem już wdrożonego UI. Baza v0.9.0; realizacja M135–M146 w ROADMAP.md. Przegląd wizualny objął menu, poradnik, początkowy HUD oraz Kuźnię; pozostałe ekrany wymagają własnego stanu bazowego przed zmianą.

## Kierunek i bramka projektu

- Obsydian i nadpalone żelazo jako powierzchnie; kość jako jasny detal, żar jako akcent akcji. Corruption pozostaje organiczne. Bogatsze narożniki i emblematy zamiast ornamentu pod tekstem.
- Jeden zestaw ról koloru, typografii, odstępów, ramek, ikon oraz stanów: neutralny, hover, fokus, aktywny, wyposażony, zablokowany i zagrożenie. Fokus nie jest stanem wyposażenia.
- M135 dostarcza makiety HUD-u i jednej karty wraz z wariantami stanów oraz widokiem mobile. Użytkownik ocenia konkretny projekt przed M136 i dalszą implementacją. Samo zapisanie planu nie zatwierdza wyglądu niewidzianych makiet.
- M135: [makiety i propozycje decyzji](../design/m135/README.md) zaakceptowane przez użytkownika 2026-09-05 po wskazaniu poprawki portretu, którą wykonano. Georgia/system-ui, oszczędne narożniki i rombowe emblematy, istniejące rastry; zero nowych fontów i zależności. Lewiatan w emblemacie ma korzystać z pełnej klatki idle aktualnej animacji (256×320), nie ze starego rastra. M135 done; wdrożenie pozostaje zakresem M136 i dalszych.

## Granice techniczne

- TypeScript, Phaser 3 i Vite pozostają. Zachować obecny podział: HUD/wybory/wynik w Phaserze, nakładki menu/Kuźni/Gate Draft i audio w istniejących komponentach DOM. Bez migracji rendererów lub frameworka UI.
- Wspólne role wizualne odwzorować w CSS i ustawieniach Phasera. Ewentualny mały moduł stylu ma obsługiwać faktycznie używane elementy; nie budować ogólnego frameworka komponentów.
- Najpierw wykorzystać istniejące rastry i ikony. Nowe ramy/tekstury skalować bez rozciągania narożników. Assety w `public/assets/ui/`; kod w `src/`; żadnego `dist/` w Git.
- Plan nie wprowadza zależności. Jeśli potrzebny nowy font, sprawdzić licencję, polskie znaki, cyfry, lokalne ładowanie i fallback; decyzję oraz koszt zapisać w spec.md przed dodaniem.
- Nie zmieniać wejścia/wyjścia scen, progów, wartości, settlementu, seedów, profilu, loadoutu, resetu ani replayu. Dekoracja nie przechwytuje wejścia i nie rozszerza blokad modalnych.
- Zachować pauzę aktywnego czasu, blokady wielokrotnego wyboru, powrót fokusu, semantykę DOM i etykiety dostępności. Stan wyjaśniony także tekstem, ikoną lub obramowaniem.
- Brak nowego ciągłego renderowania nakładek DOM. Subtelne efekty bez migotania; respektować ograniczenie ruchu. Zasoby dekoracyjne nie mogą przykrywać przeciwników i ostrzeżeń.

## Mapa implementacji

- HUD, pauza i wybory: `src/scenes/HudScene.ts`, `src/presentation/HudPresentation.ts`, `UpgradeCardPresentation.ts`, `CorruptionChoicePresentation.ts`.
- Gate Draft: `src/presentation/GateDraftOverlay.ts`, `GateDraftPresentation.ts` i `src/style.css`.
- Kuźnia: `src/presentation/MetaOverlay.ts`, `LeviathanTrophyPreview.ts`, `MetaPactPresentation.ts` i `src/style.css`.
- Menu i poradnik: `src/presentation/StartScreenOverlay.ts`, `StartScreenContent.ts` i `src/style.css`.
- Audio: `src/audio/MusicController.ts` (część UI), `src/style.css` i istniejące punkty osadzenia; bez zmian syntezy i odtwarzania.
- Wynik: `src/scenes/ResultScene.ts` i `src/presentation/RunResultPresentation.ts`.

## Wspólna walidacja ekranów

- Dla zmienianego ekranu zebrać stan przed/po: 1280×720 i 1920×1080 oraz 844×390. Dla menu/nakładek obsługujących pion dodatkowo 390×844 i 320×740. Rozgrywka w pionie zachowuje komunikat obrotu i dotychczasową pauzę.
- Brak poziomego overflow, obciętych opisów, zasłoniętych przycisków i znikającego fokusu. Dłuższa legalna treść pozostaje dostępna przez przewijanie tam, gdzie jest ono obsługiwane.
- Tekst opisowy i wartości: kontrast co najmniej 4,5:1 względem powierzchni pod tekstem; duże nagłówki i istotne obramowania/fokus co najmniej 3:1. Przy ilustracji mierzyć najgorsze tło lub zastosować stabilną podkładkę.
- Kontrolki dotykowe mają obszar co najmniej 44×44 CSS px; zweryfikować rzeczywisty obszar po skalowaniu canvasa. Dekoracyjne ikony nie muszą mieć tego rozmiaru.
- Smoke myszą, klawiaturą i dotykiem; sprawdzić ścieżkę nawigacji gamepada, a brak fizycznego urządzenia jawnie zapisać. Nie utożsamiać emulacji z testem sprzętu.
- Dla zmian Phasera WebGL i Canvas; dla DOM sprawdzić współpracę z oboma rendererami. Brak nowych błędów konsoli i regresji pauzy, wyboru czy replayu.
- `./scripts/verify.sh` i `git diff --check` dla milestone’ów implementacyjnych. Nowe testy tylko dla konkretnego ryzyka regresji, nie dla kolorów, stałych i getterów. Po większej zmianie niezależne review zgodnie z AGENTS.md.
- M146 porównuje ten sam reprezentatywny scenariusz walki przed/po na tym samym urządzeniu, rendererze i rozmiarze; zapisuje czas klatki oraz wagę assetów. Cel: zachować około 60 FPS na dotychczasowym desktopie M1, bez nowych skoków czasu klatki od UI. Regresję powyżej 10% mediany lub p95 zbadać, zamiast uznać kosmetykę za automatycznie bezkosztową.

## Niezależne ryzyka

Balans M132/M133, fizyczne telefony/Safari/gamepad, diagnoza M112 i budżet istniejących assetów nie są rozwiązane zmianą oprawy. Smoke UI nie stanowi kwalifikacji ekonomii ani pełnego runu.
