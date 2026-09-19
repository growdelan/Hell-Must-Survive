# Preflight Żywego Piekła — M186

Baza: `c1627862388030408ba34956f0e9603ece1b843d`, 0.21.1. Początkowy worktree i indeks czyste. Implementacja Pulse na tej bazie pozostaje referencją różnicową M191/M205; odtworzyć przez `git show c162786:src/combat/InfernalPulse.ts` bez podmiany worktree.

## Adaptery i charakterystyka

- `src/combat/InfernalPulse.ts`: jeden zegar; ranga 0 zeruje go wyłącznie podczas aktywnej aktualizacji. Pauza nie odlicza. Brak żywego celu zachowuje gotowość. Duża delta daje najwyżej jeden burst; zmiana rangi nie resetuje pozostałego czasu. Cele sortowane po ID.
- `getInfernalPulseProfile` czyta `GateUpgrades`: I/II/III: cooldown 14000/12000/10000 ms, radius 70/100/130, raw damage 20/35/50, knockback regular 85/105/125 i elite 20/30/40. Ascension: cooldown ×0.8, radius +20, damage +15. Boss nie przemieszcza się.
- `GateGeometry.getGateBounds`: pełne 246×228, offset Y +12; korpus kolizji gracza 246×80 nie jest geometrią sieci. Stary resolver sprawdza koniec displacement i projektuje z centrum Wrót; zachować go dla gate. Projekcja wymaga osobnego sweepu.
- `RunScene.updateCombat`: skażenie/zdolności/ataki → jeden `updateInfernalPulse` → damage i knockback → zebranie martwych i `handleEnemyDeath` z rzeczywistą pozycją. `applyGateDamage` używa ledgeru; źródło GateUpgrade / gate_pulse. Nie tworzyć drugiej ścieżki nagród.
- `isCorruptionSuppressedAt`: `terrainEvents.suppresses` OR aktywne `abilityZonePool` z suppressesCorruption; obejmuje wygasanie i ruch. Rewizja musi uwzględniać oba adaptery.
- `CorruptionGrid`: mutacje addCell/addCircle/removeCircle; brak rewizji na bazie. Growth i high-water mark progresji są oddzielne.
- `RunScene.update` odcina walkę przez pauzę i koniec; PhaseModalQueue / PauseReasons / MobileOrientation utrzymują landscape oraz aktywny czas. Nie dodawać zegara czasu ściennego.

## Trwałe dane do odizolowania

- `ResultScene.create` wywołuje `MetaProfileController.settle`, gdy wynik nie ma settlementu. To obejmuje Żar, rekordy, zwycięstwa, historię i TrialBook. Samo pominięcie settlementu w RunScene jest niewystarczające.
- `MetaProfileController.replaceProfile` / MetaProfileStorage zapisują profil; start pobiera wybór użytkownika i pacty. E0 musi mieć własny kontekst bez tych bonusów.
- `RunCollectionPanel.update` wywołuje singleton `SynergyDiscovery.observe`, zapisujący odkrycia już w trakcie runu. Izolować również stan RAM, aby późniejszy normalny run nie utrwalił eksperymentalnych odkryć.
- Audio/Music i Language mają odrębne preferencje localStorage; nie są nagrodami, nie należy kasować ani migrować profilu przy próbie. Brak trwałego zapisu aktywnego runu; replay tworzy nową sesję.

## Walidacja i baseline

`./scripts/verify.sh` bazy PASS: 830 testów / 117 plików, oba typechecki, build i harness. Dodana charakterystyka chroni brak celu, rangę zero, zmianę rangi i duże delty; jej wynik zapisywany w STATUS po kontroli.

Środowisko: Macmini9,1 / Apple M1, 16 GiB RAM, macOS 26.6.2 (25G83), Node 24.13.1. Lokalny Vite na 127.0.0.1:5173; dostępny Codex in-app browser. Smoke ekranu startowego potwierdził renderowanie gry. To nie jest pomiar wydajności walki.

Reprodukowalny plan porównania M206: ten sam seed 41001/41002, viewport 1280×720, renderer WebGL i Canvas osobno, te same ustawienia, odpowiadający control/off i network, rozgrzewka oraz jednakowe krótkie okna aktywnych klatek. Zapisać surowe delty, p95 i liczniki zasobów; dla starego Pulse porównać pełne wyniki domenowe z wersją bazową. Nie porównywać menu z walką ani różnych fixture’ów. Metrykę pamięci raportować tylko przy dostępnym API; liczniki nie są MB.

P95/p99 klatek i pamięć walki: NIEZBADANE na etapie preflightu, przygotowana metodologia nie jest wynikiem. Fizyczne telefony, pełne runy i ciężkie E2E poza przebiegiem. Ostrzeżenie dużego chunka Vite pozostaje.
