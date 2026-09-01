# PRD 007 — Milestone 106

## Milestone 106 — Pełne pokrycie i końcowy polish

- **Status:** `done` — zakres zamknięty do wydania `v0.7.0` po pełnej walidacji automatycznej, końcowych pomiarach wydajności i review bez problemów blokujących.
- **Cel:** potwierdzić kompletność PRD 007 w rzeczywistym runie i usunąć pozostałości starej prezentacji.
- **Zakres:** audyt macierzy, zastąpienie abstrakcyjnych telegraphów, strojenie intensywności VFX i ograniczonego miksu, poprawki warstw aur, czytelności Infernal Pulse, poolingu, preloadu oraz układu alarmu Wrót.
- **Kryteria akceptacji:** macierz PRD 007 jest pokryta przez showcase, testy i smoke poszczególnych rodzin; brak brakujących assetów; mechanika i telemetria pozostają zgodne; reprezentatywna końcówka spełnia cele 60/30 FPS.
- **Walidacja:** `./scripts/verify.sh` — 81 plików i 620 testów, oba typechecki i build produkcyjny; pomiary końcówki `meetsHypothesis: true` przy średnio 60 FPS dla profili desktop i mobile; smoke alarmu Wrót przy `1280×720` i `844×390`; review pełnego diffu bez problemów blokujących.
- **Zaakceptowane ryzyko:** użytkownik zatwierdził zamknięcie bez ponownego zbiorczego pełnego runu, wspólnego smoke stref Kapłana/Egzorcysty i ponownego odsłuchu miksu. Wcześniejsze smoke i review poszczególnych rodzin pozostają dowodem cząstkowym.
- **Budżet zasobów:** animowane rastry i VFX zajmują około 20 MB, audio około 5,7 MB, a produkcyjny główny chunk JS około 1,56 MB i nadal wywołuje ostrzeżenie Vite.
