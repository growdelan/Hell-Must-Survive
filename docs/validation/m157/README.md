# M157 — kwalifikacja synergii

Stan końcowy: milestone done; końcowe potwierdzenie docelowych testów użytkownika i samoocena APPROVED, 1 runda poprawek. [Raport zbiorczy](../roadmap-review/review-final.md). Poniższe wyniki i starsze wzmianki o blokadach/review dokumentują wcześniejsze etapy.


Wynik: 31 terminalnych prób, 11 par on/off oraz 9 prób alternatywnych fortyfikacji. Analyzer bez błędów, bez nieznanych źródeł obrażeń; zgodność początkowych buildów i fingerprintu w każdej parze. Powtórzone identyczne konfiguracje alternatywne Gluttony mają identyczny czas końca, obrażenia i checkpointy HP Wrót. [Tabela wyników](controlled-report.md), [metryki](qualification.json), [odbiór pięciu graczy](user-acceptance.md).

## Protokół

`controlled-runs.cjs` uruchamia pełną scenę i fizykę krokiem 1/60 s do naturalnego końca. Render jest pomijany dla przyspieszenia. Limit 20 minut bez wyniku końcowego oznacza błąd, nie zaliczenie. Brak nietykalności, leczenia w trakcie próby, ręcznych trafień i wymuszonego wyniku. Pełny run obejmuje też naturalną porażkę przed bossem.

Seedy 15701/15702/15703 dla każdej pojedynczej synergii × on/off/alternatywa oraz 15701/15702 dla wspólnego buildu × on/off. Wszystkie upgrade’y wybranej ścieżki o maxRank=3 otrzymują tę rangę od startu. Pozostałe oferty są wyłączone, cztery legalne inwestycje we Wrota ustalone od początku; HP startuje na naturalnym maksimum buildu. To kontrola wpływu synergii przy ustalonym buildzie, nie test tempa progresji kart.

| Preset | Ścieżki | Cztery inwestycje | Alternatywa |
| --- | --- | --- | --- |
| chains | Gluttony | Łańcuchy II + Fosa II | Artyleria II + Blanki II |
| feast | Gluttony | Piec II + Artyleria II | Artyleria II + Blanki II |
| spores | Hellspawn + Infernal Brood | Artyleria II + Blanki II | Artyleria II + Piec II |
| all | Gluttony + Hellspawn + Infernal Brood | Łańcuchy/Fosa/Piec/Artyleria I | — |

Hellspawn otrzymuje identyczne początkowe skażenie terenu (`addCorruption(gate,1500)`) w on/off. Wejście jest stałą orbitą przy Wrotach, bez adaptacji do wyniku walki. Logiczne mechaniki i bazowe obrażenia pozostają niezmienione. Metadata zawiera HEAD, wersję balansu i SHA256 źródeł z worktree.

Uruchomienie przy Vite na 127.0.0.1:5190: `PLAYWRIGHT_MODULE=/ścieżka/do/playwright node docs/validation/m157/controlled-runs.cjs`, następnie `node docs/validation/m157/summarize.cjs`. `runs/*/events.jsonl.gz` zawierają pełny trace; po rozpakowaniu do events.jsonl działają z repozytoryjnym analyzerem. Ponowne podsumowanie rozpakowuje i kompresuje trace’y. Harness pomija końcowe zdarzenia gate-contribution generowane podczas przejścia do ekranu wyniku — ograniczenie opisane w tabeli wyników; ledger skutecznych trafień i HP/souls nadal przechodzą analizę.

## Decyzja o balansie

Pozostawiamy wartości startowe. Udział obrażeń: Łańcuchy 0,63–0,78%, Uczta 4,55–5,62%, Zarodniki 0,91–1,00%, wspólny build 1,03–1,08%. Żadna z 11 par nie przekracza alarmu 20%. Uczta poprawia przeżycie w tej orbicie o 19–190 s, lecz dodatni Soul Ward występuje tylko w 12,9–15,9% próbek, więc nie jest permanentną pełną osłoną. Wspólny build wygrywa również z efektami off; niewielkie różnice czasu zwycięstwa nie są miarą gorszej przeżywalności.

Alternatywy potwierdzają, że zasadnicza siła zależy od bazowej ścieżki i fortyfikacji: przewaga Pieca nad alternatywą występuje również przy wyłączonej synergii. Nie uzasadnia to zmiany bazowego Pieca w tym przyroście. Mała kontrolowana próba i nieruchomy schemat wejścia nie dowodzą globalnej równowagi wszystkich buildów. Wynik pilotażu i zaakceptowane ręczne runy uzupełniają tę kontrolę o zrozumiałość i odbiór gry.

M157: implemented_pending_review; ostateczne done dopiero po review całego przebiegu. Nie zmieniono liczb ani kodu gry w ramach tej kwalifikacji.
