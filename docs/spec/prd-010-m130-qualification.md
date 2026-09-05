# Kwalifikacja M130 — ekonomia i balans PRD 010

> Wyniki poniżej są historycznym odbiorem M130 sprzed M132. Od 2026-09-05 obowiązują niższe wypłaty opisane w [aktualnym kontrakcie Żaru](prd-010-meta-progression.md#checkpointy-bazowe); dawne cele tempa nie stanowią już bramki, a nowe tempo graczy nie jest jeszcze zakwalifikowane.

## Decyzja

Kontrolowana bramka M130 przechodzi bez zmiany wartości PRD. Wynik `npm run meta:qualify` to `passed: true`. Jest to kwalifikacja modelu domenowego i lekkiego smoke wewnętrznego MVP, nie zastępstwo dla kohorty prawdziwych graczy.

## Wyniki

| Obszar | Wynik | Próg | Status |
| --- | ---: | ---: | --- |
| Pierwszy wariant po 2–3 runach | 90% profili osiągających Awakens | co najmniej 80% | PASS |
| Sześć wariantów w 4–6 h | 90% kompetentnych profili | co najmniej 80% | PASS |
| Ranga III trzech Paktów w 4–6 h | 90% kompetentnych profili | co najmniej 80% | PASS |
| Najlepsza farma porażek przed 3:00 | 18% uczciwego Żaru/min przy checkpointcie 9:00 | poniżej 20% | PASS |
| Sparowane warianty | 20 unikalnych seedów na każdy z 6 wariantów; maks. 15 pp modelowanego przeżycia i 52,3 s do Ascendant | maks. 15 pp i 60 s | PASS proxy |
| Potępienie | 3 różne profile ekspozycji buildów, poziomy 0/3/6/9 | ściśle rosnąca trudność modelowa | PASS proxy |
| Baseline | 32 seedy | identyczne RNG, próbki spawnów, karty i ekonomia runu | PASS |

Kohorta ekonomii jest wyliczana przez produkcyjne `settleRun`, katalog cen i wymagania zakupu. Nie są to ręcznie wpisane salda. Dwa profile graniczne celowo wypadają poza cel, dzięki czemu próg 80% nie jest tautologią.

Sparowane wyniki wariantów powstają w lekkim harnessie z produkcyjnych resolverów recovery, `FeedingFrenzyWindow`, `BroodSystem` i `RunSession`. Dla każdego z 20 unikalnych seedów model porównuje identyczną presję po Awakens, a wynik przeżycia jest proxy zwycięstwa. Zmiana leczenia, ochrony, displacementu, okna Feeding Frenzy, spawnu Brood Bloom lub boostu Molting Brood zmienia wynik wejściowy kwalifikatora. Czas Ascendant jest chwilą, w której produkcyjny `RunSession` osiąga 10 punktów ścieżki po faktycznym zebraniu Souls i wyborze ofert. Bazowy harmonogram zabójstw jest wspólny dla pary, Feeding Frenzy zmienia harmonogram Devour przez własny cooldown, a pomiot generuje Souls dopiero po rzeczywistych trafieniach z `BroodSystem`; nie ma przeliczników typu piksele/larwy na sekundy. Nadal nie jest to nagranie pełnych meczów i nie uprawnia do twierdzenia o rzeczywistym win-rate graczy.

Macierz Potępienia używa trzech różnych profili ekspozycji: Gluttony akcentuje Gabriela, Abyss presję na Wrota, a hybryda presję zwykłych przeciwników. Wynik jest liczony z produkcyjnych mnożników HP Wrót, obrażeń przeciwników oraz HP i obrażeń Gabriela; to kwalifikacja monotoniczności współczynników w reprezentatywnych profilach, nie wynik pełnego AI-gracza.

## Baseline, smoke i wydajność

- Regresja 32 seedów używa wspólnego produkcyjnego `createRunInitialization`, z którego korzysta `RunScene`, i porównuje go z jawnym baseline `RunSession`. Potwierdza brak przesunięcia sześciu strumieni RNG, próbek strumienia spawnów, ofert kart, progów Souls i parametrów Potępienia 0.
- Lekki harness `?metaSmoke=1` otworzył Kuźnię w WebGL i `?metaSmoke=1&renderer=canvas` w Canvas. Układ portretowy był czytelny; szybki harness nawigacyjny doszedł od startu do wyniku bez rozegrania pełnego meczu.
- Desktop, mobile landscape i gamepad pozostają chronione przez istniejące polityki layoutu/wejścia i testy jednostkowe. Te pozycje nie są stałymi flagami automatycznego kwalifikatora. Nie wykonano sprzętowego smoke fizycznego gamepada ani telefonu.
- Mikrobenchmark 700 000 rozstrzygnięć planu transformacji: 63,0 ms łącznie, p95 około 0,127 µs na rozstrzygnięcie na Apple M1. Nie wykazał regresji kosztu samego resolvera.
- `./scripts/verify.sh` obejmuje typecheck, całą baterię Vitest i build Vite. Ciężkie E2E wymagające rozegrania pełnego meczu zostało pominięte zgodnie z decyzją użytkownika.

## Ryzyka pozostające przed publicznym demem

- Normalnotempowe, sparowane mecze prawdziwych graczy mogą dać inne win-rate i czasy Ascendant niż model proxy.
- Czytelność aury wymaga jeszcze odbioru na fizycznym telefonie i w Safari.
- Fizyczny gamepad i zachowanie bezpiecznych obszarów wymagają sprzętowej kwalifikacji.

Te punkty nie blokują wewnętrznego MVP M130, ale są obowiązkową bramką przed publicznym demem.
