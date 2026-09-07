# Handoff częściowego przebiegu M155–M158

Baza review: `2fda64c7cf9ea974d9ad5eaf4322c1be48d4c2b2`. Początkowe zmiany użytkownika: brak. Bez stagingu/commita/pusha; HEAD niezmieniony.

M155 i M156: implemented_pending_review, ROADMAP in_progress. M157 blocked — wymagane playtesty ludzi nie są dostępne; pełne 22 kontrolowane runy i alternatywne fortyfikacje też pozostają otwarte. M158 blocked zależnością, nie rozpoczęty.

Review zbiorcze: nieodbyte; brak DECISION. Rundy poprawek: 0. Zgodnie z run-roadmap przy blokadzie nie przechodzono do review częściowej implementacji. Nie używać poprzedniego APPROVED M152–M154 jako oceny tego diffu. Publikacja nie jest jeszcze gotowa.

Walidacja: verify 101 plików / 741 testów, dwa typechecki, build PASS; diff-check PASS. Smoke UI i 12 krótkich prób diagnostyki PASS; produkcja bez żądań collectora. Raporty M155/M156 opisują zakres i ograniczenia dowodów. Headless/gamepad emulowany nie zastępuje ludzi ani sprzętu. Kompakcja nie jest wymagana.

Do synchronizacji przy publish: usunąć stare wzmianki o lokalności M152–M154, opisać UI i developerską diagnostykę w docelowym README/kontrakcie po odbiorze M157–M158. Decyzja o kompatybilnym trace i grupowaniu obrażeń już zapisana w spec.md. Zachować tę bazę i wyniki; nie implementować ponownie M155–M156.

## Zmienione pliki

- `ROADMAP.md`
- `STATUS.md`
- `spec.md`
- `src/presentation/GateDraftOverlay.ts`
- `src/presentation/RunResultPresentation.test.ts`
- `src/presentation/RunResultPresentation.ts`
- `src/presentation/StartScreenContent.ts`
- `src/presentation/SynergyPresentation.ts`
- `src/progression/Synergies.test.ts`
- `src/progression/Synergies.ts`
- `src/run/RunSession.ts`
- `src/scenes/HudScene.ts`
- `src/scenes/ResultScene.ts`
- `src/scenes/RunScene.ts`
- `src/style.css`
- `src/telemetry/BalanceRunAnalyzer.ts`
- `src/telemetry/BalanceRunTrace.ts`

## Nowe pliki

- `docs/validation/m155/README.md`
- `docs/validation/m155/corruption-1280.png`
- `docs/validation/m155/corruption-1920.png`
- `docs/validation/m155/corruption-667.png`
- `docs/validation/m155/gate-1280.png`
- `docs/validation/m155/gate-1920.png`
- `docs/validation/m155/gate-360.png`
- `docs/validation/m155/gate-667.png`
- `docs/validation/m155/pause-1280.png`
- `docs/validation/m155/pause-1920.png`
- `docs/validation/m155/pause-360.png`
- `docs/validation/m155/pause-667.png`
- `docs/validation/m155/result-1280.png`
- `docs/validation/m155/result-1920.png`
- `docs/validation/m155/result-667.png`
- `docs/validation/m155/smoke.cjs`
- `docs/validation/m155/smoke.json`
- `docs/validation/m155/two-lines-1280.png`
- `docs/validation/m155/two-lines-1920.png`
- `docs/validation/m155/two-lines-360.png`
- `docs/validation/m155/two-lines-667.png`
- `docs/validation/m155/upgrade-1280.png`
- `docs/validation/m155/upgrade-1920.png`
- `docs/validation/m155/upgrade-667.png`
- `docs/validation/m155/verify.log`
- `docs/validation/m156/README.md`
- `docs/validation/m156/all-off/events.jsonl`
- `docs/validation/m156/all-off/metadata.json`
- `docs/validation/m156/all-off/summary.json`
- `docs/validation/m156/all-on/events.jsonl`
- `docs/validation/m156/all-on/metadata.json`
- `docs/validation/m156/all-on/summary.json`
- `docs/validation/m156/all-repeat/events.jsonl`
- `docs/validation/m156/all-repeat/metadata.json`
- `docs/validation/m156/all-repeat/summary.json`
- `docs/validation/m156/chains-off/events.jsonl`
- `docs/validation/m156/chains-off/metadata.json`
- `docs/validation/m156/chains-off/summary.json`
- `docs/validation/m156/chains-on/events.jsonl`
- `docs/validation/m156/chains-on/metadata.json`
- `docs/validation/m156/chains-on/summary.json`
- `docs/validation/m156/chains-repeat/events.jsonl`
- `docs/validation/m156/chains-repeat/metadata.json`
- `docs/validation/m156/chains-repeat/summary.json`
- `docs/validation/m156/feast-off/events.jsonl`
- `docs/validation/m156/feast-off/metadata.json`
- `docs/validation/m156/feast-off/summary.json`
- `docs/validation/m156/feast-on/events.jsonl`
- `docs/validation/m156/feast-on/metadata.json`
- `docs/validation/m156/feast-on/summary.json`
- `docs/validation/m156/feast-repeat/events.jsonl`
- `docs/validation/m156/feast-repeat/metadata.json`
- `docs/validation/m156/feast-repeat/summary.json`
- `docs/validation/m156/production.cjs`
- `docs/validation/m156/production.json`
- `docs/validation/m156/replay.cjs`
- `docs/validation/m156/replay.json`
- `docs/validation/m156/run-roadmap-handoff.md`
- `docs/validation/m156/spores-off/events.jsonl`
- `docs/validation/m156/spores-off/metadata.json`
- `docs/validation/m156/spores-off/summary.json`
- `docs/validation/m156/spores-on/events.jsonl`
- `docs/validation/m156/spores-on/metadata.json`
- `docs/validation/m156/spores-on/summary.json`
- `docs/validation/m156/spores-repeat/events.jsonl`
- `docs/validation/m156/spores-repeat/metadata.json`
- `docs/validation/m156/spores-repeat/summary.json`
- `docs/validation/m156/verify.log`
- `src/playtest/SynergyPresets.ts`
- `src/presentation/SynergyUi.ts`
- `src/progression/SynergyCatalog.ts`
- `src/telemetry/SynergyDiagnostics.test.ts`
- `src/telemetry/SynergyDiagnostics.ts`

## Dodatkowa poprawka zgłoszona przez użytkownika

Soul Ward: RunScene używa docelowego rozmiaru 390×390 mnożonego przez puls, zamiast resetować skalę do natywnych 1024×1024. Browser regression przed zmianą FAIL, po zmianie PASS dla I/III i wielokrotnych faz; verify 741 testów/typechecki/build PASS. Nowe dowody: soul-ward-scale.cjs, soul-ward-scale.json, soul-ward-scale.png, soul-ward-verify.log w tym katalogu. Wcześniejsze trace są dowodami poprzedniej wersji wizualnej; mechanika bez zmian. Baza review i licznik rund bez zmian, review nadal niewykonane.

## Ikony receptur w pauzie — dodatkowe zlecenie użytkownika

Zmiany w HudScene.ts i SynergyUi.ts oraz nowy src/presentation/SynergyPausePanel.ts. Spec.md i STATUS.md zaktualizowane. Ikony/nazwy/statusy każdego składnika, zachowane wyzwolenia i stany synergii. Dowody w docs/validation/m155/: pause-icons.cjs, pause-icons.json, pause-icons-mixed/all-{1280,667,844}.png, pause-icons-verify.log, pause-icons-concurrent-timeout.log. Smoke PASS; samodzielny verify 741 testów/typechecki/build PASS po timeoutcie istniejącego testu atlasu w próbie współbieżnej. Baza review i licznik rund bez zmian, review zbiorcze nadal niewykonane.

### Poprawka fullscreen / pauza (2026-09-07)

Na dodatkowe zlecenie użytkownika RunScene obserwuje standardowe i WebKit fullscreenchange: rzeczywiste wyjście ustawia manual pause, wejście zachowuje stan. P działa również w fullscreen. Escape w fullscreen pozostaje gestem przeglądarki; po wyjściu krótka osłona 250 ms zapobiega cofnięciu pauzy przez ten sam klawisz dostarczony także do Phaser. Listenery usuwane przy shutdown, stan resetowany przy create. README/spec zsynchronizowane. Verify i browser regression PASS: ../m155/fullscreen-*. Pierwsza próba smoke używała natychmiastowych keydown/keyup i zgubiła drugie Escape; finalny test trzyma klawisze przez 60 ms, aby objąć klatkę gry. Fizyczny gest Escape wymaga ręcznego potwierdzenia. Bez zmian blokad, review_base i licznika review.

### Ręczny preset łańcuchów

Dev URL `?synergyPreset=chains` nadaje Łańcuchy Potępienia I i Piekielną Fosę I przy tworzeniu sesji. Normalny start oraz produkcja zachowują dotychczasowe zasady. Browser smoke preset/normal PASS, pełny verify PASS; dowody chains-*. Nie zastępuje prób M157.

### Czytelność łańcuchów po nagraniu 18.21.46

Dodatkowe zlecenie użytkownika: ChainsPresentation wydziela rasterowy VFX z RunScene. 90/200/170 ms: wysunięcie, przeciągnięcie i zanik. Powtarzane ogniwa i kontrastujący rdzeń, hak przy ofierze. Logika przesunięcia/obrażeń niezmieniona; wizualna kopia wroga interpoluje do aktualnej pozycji fizycznej, a jego bazowy sprite odzyskuje alpha po animacji/śmierci/destroy. Żar korzysta z pozycji prezentacyjnej ofiary. Reduced motion pomija ruch. Statyczny test M59 uwzględnia nowy moduł. Browser regression chains-vfx.cjs i klatki dokumentują desktop/mobile, pauzę, śmierć oraz niezmienione HP/pozycję fizyczną. Brak zmian blokad i statusu review roadmapy.

### Śmiertelne trafienia łańcuchów (nagranie 18.35.37)

Łańcuchy kończą efekt także po śmierci ofiary, zachowując ostatni punkt prezentacji lub pierwotny punkt trafienia przy natychmiastowym zabiciu. Martwa sylwetka nie jest odtwarzana. Hook/ogniwa wygasają po 460 ms, brak zmian HP, położenia fizycznego i proców. Test chains-lethal.cjs używa biegnącego świata z fosą, normalnego penitenta 45 HP i rannego 12 HP. Test chains-vfx.cjs obejmuje również śmierć w trakcie efektu, pauzę i reduced motion.

### Panele kolekcji i odkrycia między runami

Dodatkowe zlecenie użytkownika po zakończeniu prób łańcuchów: RunCollectionPanel zastępuje upgradesText i SynergyPausePanel. Build pokazuje rangi/przemiany/fortyfikacje/specjalizację. SynergyDiscovery obserwuje snapshoty, przechowuje whitelist składników w osobnym localStorage i ujawnia recepturę po zdobyciu obu kiedykolwiek (jawny wybór użytkownika); nie aktywuje mechaniki. Unknowns nie ujawniają nazw/ikon, podgląd kart filtruje niepoznane receptury. Nowy powód collection nie usuwa manual pause; wybory i portrait mają pierwszeństwo. Dokładny kontrakt docs/spec/run-collection.md, walidacja docs/validation/collection/. Ten zakres zastępuje wcześniejszy katalog pauzy M155, nie zmienia review_base ani blokad. Wszystkie nasze serwery testowe zamykane na prośbę użytkownika.
