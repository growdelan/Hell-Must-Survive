# Kontrolowane porównania M157

Runy od 0 do naturalnego terminalnego wyniku, stały build, 4 legalne inwestycje we Wrota, 60 kroków/s, normalne HP/obrażenia. Pełna scena i fizyka; render pominięty dla przyspieszenia. Pełny run oznacza tu dotarcie do naturalnego końca, także porażki, nie wymuszone 20 minut ani zwycięstwo.

| Build | Seed | ON (s) | OFF (s) | Różnica przeżycia (s) | Damage synergii | Alternatywa (s) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| all | 15701 | 875.0 | 877.6 | -2.6 | 1.08% | — |
| all | 15702 | 877.4 | 887.7 | -10.3 | 1.03% | — |
| chains | 15701 | 513.3 | 499.7 | 13.6 | 0.63% | 481.4 |
| chains | 15702 | 497.4 | 486.6 | 10.8 | 0.70% | 454.4 |
| chains | 15703 | 508.9 | 509.7 | -0.8 | 0.78% | 502.7 |
| feast | 15701 | 1059.1 | 868.7 | 190.4 | 4.55% | 481.4 |
| feast | 15702 | 779.7 | 760.5 | 19.2 | 4.88% | 454.4 |
| feast | 15703 | 898.9 | 811.8 | 87.1 | 5.62% | 502.7 |
| spores | 15701 | 879.6 | 882.5 | -2.9 | 1.00% | 845.0 |
| spores | 15702 | 860.7 | 867.4 | -6.7 | 0.91% | 839.3 |
| spores | 15703 | 887.4 | 882.5 | 4.8 | 0.96% | 880.1 |

Szczegóły: qualification.json (proci, wardAdded, pierwsze aktywacje, odrzucenia, HP Wrót przy fazach), runs/*/summary.json i skompresowane events.jsonl.gz. Trace można rozpakować do events.jsonl i uruchomić npm run balance:analyze.

Te pomiary izolują wpływ synergii przy z góry nadanym buildzie i nie oceniają losowania/progresji zbierania składników. Nadane rangi są legalnymi rangami, ale dostępne od początku próby. Obie wersje dostają identyczne wejścia: orbita przy Wrotach, bez reakcji na wynik walki. Brak ochrony HP, wskrzeszania, ręcznego zadawania obrażeń lub wymuszonej śmierci bossa.

Ponieważ harness zatrzymuje przejście na ekran wyniku, dodatkowe zdarzenia gate-contribution z ekranu końca nie są emitowane. Końcowe liczniki fortyfikacji pozostają w snapshotcie; pełny ledger skutecznych trafień i HP/souls są uzgadniane przez analyzer. Współczynnik gateReconciliationError odnoszący się do nieobecnych zdarzeń końcowych nie jest używany jako pomiar synergii.
