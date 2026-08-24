# Aktualny stan projektu

## Aktualny zakres

- Branch `codex/prd-004` planuje Gate Fortifications z [`prd/prd-004-gate-fortifications.md`](prd/prd-004-gate-fortifications.md) dla rekomendowanego `v0.5.0`.
- Build bazowy `v0.4.0` na `main` oraz Milestone'y 0–54 pozostają ukończone; PRD 004 kontynuuje Milestone'ami 55–60 ze statusem `planned`.
- Zakres obejmuje cztery Gate Drafty przed opening waves, dziewięć ulepszeń Wrót w rangach I–III, osobny stream RNG, runtime'y walki, trwałe Ascension przy 90% Corruption, lokalne podsumowanie wyniku, prezentację oraz ręczną bramkę balansu.
- 13 rastrów Gate Draft, raster Hellfire Moat, rastry fireball/impact Infernal Artillery, segment/hak Chains of Damnation, soul wisp/ward Soul Furnace, burst Flames of Retaliation, ring Infernal Pulse oraz rastry Hellwatchera i jego bolta są podłączone do preloadu i runtime'u; pozostałe 4 assety bojowe oczekują na Milestone'y 55–59.
- Milestone 47 zastąpił funkcjonalny szkielet pełnoekranowym DOM overlayem `100dvh` z rasterami, pełnymi porównaniami liczb, wejściami pointer/klawiatura/gamepad, rune flash i animacją 550 ms; zwarty layout mieści trzy karty bez scrollowania w `360 × 640` portrait i krótkim landscape.
- Milestone 48 dodał wspólny `DamageSource.GateUpgrade` ze szczegółowym `gate_moat`, akumulator faktycznie zadanych obrażeń, tickowany runtime Hellfire Moat liczony od obrysu Wrót, burn bez stackowania, legalne obrażenia Gabriela oraz standardowe rozliczenie śmierci, Souls i Corruption/Exorcism.
- Milestone 49 dodał Infernal Artillery z priorytetem aktywny gate attacker → elita → najbliższy legalny cel, profilowanym cooldownem i zasięgiem, pulą pocisków, śledzeniem ostatniego punktu celu, deduplikowanym direct/splash oraz drugim pociskiem Ascended za 70% przez `gate_artillery`.
- Milestone 50 dodał Chains of Damnation z deterministycznym priorytetem gate attacker → najbliższy cel, profilami 1/2/3 celów, osłabionym pull elit, bezpiecznym zatrzymaniem na obrysie Wrót i granicach świata, odpornym na stackowanie slow Ascended oraz pełną odpornością Gabriela na kontrolę przy legalnym `gate_chains` damage.
- Milestone 51 dodał deduplikowany po ID zgonu Soul Furnace z rangowym zasięgiem i throttlem, leczeniem bez naruszania Souls, overhealem Rank III do Soul Ward 8%/15% Ascended, absorpcją przed HP i porażką Wrót, decay wyłącznie w aktywnym czasie, statystykami `gate_soul_furnace`/absorpcji oraz poolowanym soul wisp i ward VFX.
- Milestone 52 dodał Flames of Retaliation reagujące dokładnie raz na zatwierdzone bezpośrednie trafienie Wrót także przy pełnej absorpcji Soul Ward, z cooldownem 750 ms per attacker, direct/splash bez podwójnego trafienia napastnika, obsługą ranged attackerów i Gabriela, odświeżanym bez stackowania Ascended burnem, `gate_retaliation`, legalną śmiercią/nagrodami oraz poolowanym burst VFX.
- Milestone 53 dodał Infernal Pulse z profilami rang i Ascended, radialnym resolverem o deterministycznym kierunku dla celu w środku, pełnym i osłabionym knockbackiem regularnych/elit, bezpiecznym zatrzymaniem poza bryłą Wrót i granicami świata, odpornością Gabriela na displacement przy legalnym `gate_pulse` damage, statystyką knockback oraz rasterowym ring VFX.
- Milestone 54 dodał Demonic Battlements z jednym lub dwoma niezniszczalnymi, niekolizyjnymi Hellwatcherami przytwierdzonymi do Wrót, niezależnymi cooldownami, priorytetem gate attacker → najbliższy Wrót, rozdzielaniem celów Rank III także przy niesynchronizowanych cooldownach, fallbackiem wspólnego celu, geometrycznym pierce 60% Rank II, pojedynczym Ascended splashem, `gate_battlements`, standardowym rozliczeniem śmierci oraz poolowanym bolt VFX.

## Ostatnia istotna walidacja

- 2026-08-24: Milestone 54 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 58 plików testowych, 481 testów, TypeScript i produkcyjny build Vite. Testy pokrywają profile rang, punkty strażników, priorytet i zasięg, target split/fallback także po awansie z niesynchronizowanym cooldownem, geometryczny pierce 60% wraz z opuszczeniem toru, pojedynczy splash bez duplikacji, Gabriela, pauzę, pulę i reset. Lekki smoke `?m54Smoke=1` potwierdził `gate_battlements`, dwa Hellwatchery, direct i Ascended splash, widoczne rastry oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 53 przeszedł `./scripts/verify.sh` — OK, 57 plików testowych, 468 testów, TypeScript i produkcyjny build Vite. Testy pokrywają profile rang i Ascended, promień, cooldown, regular/elite knockback, deterministyczny środek, granice świata/Wrót, odporność Gabriela, pauzę, koniec runu i reset. Lekki smoke `?m53Smoke=1` potwierdził `gate_pulse`, dwa trafienia po 65 damage, dwa odepchnięcia, widoczny raster pierścienia oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 52 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 56 plików testowych, 458 testów, TypeScript i produkcyjny build Vite. Testy pokrywają profile rang, wielu napastników, atomowy snapshot jednoczesnych ataków przed zastosowaniem retaliation, cooldown per attacker, ranged hit, Gabriela, splash i jego zasięg, burn refresh bez stackowania, pauzę, reset oraz trigger przy absorpcji Soul Ward. Lekki smoke `?m52Smoke=1` potwierdził `gate_retaliation`, 30 direct, 18 splash, widoczny raster burst oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 51 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 55 plików testowych, 448 testów, TypeScript i produkcyjny build Vite. Testy pokrywają masowe i powtórzone zgony, throttle, zasięg, pełne HP, cap zwykły/Ascended, przejście istniejącego Ward do 6 s Ascended, absorpcję, decay, pauzę, restart, statystyki i brak zmian Souls. Lekki smoke `?m51Smoke=1` potwierdził `gate_soul_furnace`, Ward 4,875 HP, widoczny raster wisp/ward oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 50 przeszedł `./scripts/verify.sh` — OK, 54 pliki testowe, 439 testów, TypeScript i produkcyjny build Vite. Lekki smoke `?m50Smoke=1` potwierdził raster segmentu/haka, trzy cele, trzy przesunięcia i 30 damage na cel bez błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 49 po poprawce z review klasyfikującej Templara jako elitę przeszedł `./scripts/verify.sh` — OK, 53 pliki testowe, 429 testów, TypeScript i produkcyjny build Vite. Lekki smoke `?m49Smoke=1` potwierdził raster fireball, impact o promieniu 90, dwa trafienia oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 48 przeszedł `./scripts/verify.sh` — OK, 52 pliki testowe, 416 testów, TypeScript i produkcyjny build Vite. Lekki smoke `?m48Smoke=1` potwierdził preload i widoczność rastra fosy wokół Wrót oraz brak błędów/ostrzeżeń konsoli; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- 2026-08-24: Milestone 47 po poprawkach z review przeszedł `./scripts/verify.sh` — OK, 50 plików testowych, 406 testów, TypeScript i produkcyjny build Vite. Lekki smoke desktop, `844 × 390` landscape i `360 × 640` portrait potwierdził komplet kart, liczby, cele ≥48 px, brak overflow oraz wybór kliknięciem i klawiszem; ciężkie i długie E2E pominięto zgodnie z decyzją użytkownika.
- Manualny smoke/E2E `v0.4.0` obejmujący zwycięstwo oraz oba warunki porażki został wykonany pomyślnie; wydanie jest w pełni zweryfikowane i ukończone.

## Aktywne ryzyka i blokery

- Brak blokera dla Milestone'u 55.
- Brak otwartych decyzji lub blokerów dla rozpoczęcia PRD 004.
- Manualny smoke na rzeczywistym urządzeniu mobilnym pozostaje po stronie użytkownika; automatyczna walidacja użyła kontrolowanych viewportów przeglądarki.
- PRD 004 nie zbiera telemetrii; lokalny `GateRunSummary` istnieje wyłącznie przez czas bieżącego runu.
- Integracja Gate Draft i kolejne pociski/VFX mogą pogłębić istniejące ostrzeżenie chunka Vite; po M47 główny chunk ma około 1,40 MB i wymaga pomiaru końcówki.

## Następny krok

Rozpocząć Milestone 55: Maw Beneath the Gate z telegrafowaną egzekucją regularnych, bezpiecznym rozliczeniem elit/Gabriela i Ascended smołą.

## Handoff

- Kanoniczne liczby i zachowanie produktu są w PRD 004, a rozstrzygnięte kontrakty techniczne w [`docs/spec/prd-004-gate-fortifications.md`](docs/spec/prd-004-gate-fortifications.md).
- Fundament M44–54 znajduje się w `src/progression/{GateUpgrades,GateDraft}.ts`, `src/run/{GateFortificationState,PhaseModalQueue,RunSession}.ts`, `src/combat/{GateDamage,HellfireMoat,InfernalArtillery,ChainsOfDamnation,SoulFurnace,FlamesOfRetaliation,InfernalPulse,DemonicBattlements}.ts`, `src/presentation/{GateDraftPresentation,GateDraftOverlay}.ts`, `src/crusade/CrusadeDirector.ts` i scenach; sesja udostępnia bezpieczny wybór, Soul Ward przed HP Wrót i potwierdzenie zaakceptowanego gate hitu, dyrektor osobno przygotowuje i zatwierdza fazę, a kolejne fortyfikacje powinny używać `GateDamagePipeline`.
- Plan wykonania i zależności znajdują się w aktywnej części [`ROADMAP.md`](ROADMAP.md); nie trzeba czytać `docs/archive/`.
- Gate Fortifications pozostaje osobnym systemem runowym, nie czwartą ścieżką Lewiatana ani źródłem automatycznego leczenia między fazami.
- PRD 004 zastępuje dawną regułę „90% bez nowej mocy” cross-systemowym `Hell Reigns Supreme`; progi Corruption 5/20/40/70 nie zmieniają się.
