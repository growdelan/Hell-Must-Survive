# Kontrakty rebalansu PRD 001

Dokument uszczegóławia [`PRD 001`](../../prd/001-rebalans-presji-i-progresji.md). Jest aktualną częścią specyfikacji, nie archiwum. Wartości są pierwszym kontraktem implementacyjnym; ich zmiana po walidacji wymaga aktualizacji `spec.md`, tego dokumentu i aktywnego milestone'u.

## Profile i kontrakty danych

- `RunBalanceProfile` skupia `soulsRewardMultiplier`, `incomingLeviathanDamageMultiplier`, `incomingGateDamageMultiplier`, pierwszy próg Souls i liniowy przyrost progu. Produkcyjny run korzysta z jednego jawnego profilu, a testy mogą wstrzyknąć jego kopię.
- `PerformanceProfile` rozszerza limity o wrogie pociski i aktywne strefy oraz wskazuje `CrusadeIntensityProfile` dla desktopu albo mobile.
- `CrusadePhaseDefinition` zachowuje czas i role fazy, ale rozdziela parametry intensywności od katalogu ról. `CrusadeIntensityProfile` zawiera rozmiar regularnej grupy, interwał, falę otwierającą, wagi ról i opcjonalne fale szczytowe.
- `EnemyAbilityDefinition` jest niemutowalnym, typowanym opisem sekwencji `cooldown → telegraph → resolve → active`. Czyste resolvery ustalają trafienie i efekt; `RunScene` tylko zarządza encjami Phaser oraz prezentacją.
- `EnemyAbilityEffect` może zadać obrażenia, zastosować czasowe spowolnienie, stłumić Corruption lub pomiot albo utworzyć pocisk/strefę. Stany mają jawny czas końca i nie pozostają po restarcie.
- `ProgressionTrace` jest wyłącznie deweloperskim zapisem czasów pierwszego level-upu, `Awakens`, `Ascendant` i ukończenia kanonicznego buildu. Nie trafia do produkcyjnego UI ani telemetrii.

## Profil balansu runu

| Parametr | Wartość PRD 001 |
| --- | ---: |
| Pierwszy próg level-upu | 40 Souls |
| Przyrost progu na poziom | 30 Souls |
| Mnożnik nagrody Souls | 0,65 |
| Mnożnik obrażeń Lewiatana | 0,16 |
| Mnożnik obrażeń Wrót | 0,22 |
| Maksymalne HP Lewiatana | 420 |
| Maksymalne HP Wrót | 650 |

Nagroda jest skalowana dokładnie raz po rozstrzygnięciu śmierci, przed utworzeniem encji Souls. Używa `Math.floor(baseSouls * 0.65)` z minimum 1 dla dodatniej nagrody. Dotyczy zwykłych śmierci, Devour, hybryd i efektów pomiotu; resolver wielokrotnej śmierci nadal gwarantuje jedną nagrodę.

## Kanoniczne ukończenie buildu

- Czysty build jest pełny na poziomie 16, gdy wszystkie pięć bazowych kart jednej ścieżki ma rangę 3.
- Hybryda jest pełna na poziomie 14, gdy cztery bazowe karty jej istniejącego presetu mają rangę 3, a właściwa karta hybrydowa rangę 1.
- Preset `Feeding Tentacles` maksymalizuje `Devouring Maw`, `Feast of Flesh`, `Grasp of the Abyss` i `Many-Armed Horror`.
- Preset `Brood Feast` maksymalizuje `Devouring Maw`, `Feast of Flesh`, `Brood Within` i `Parasitic Birth`.
- Preset `Tentacled Brood` maksymalizuje `Grasp of the Abyss`, `Many-Armed Horror`, `Brood Within` i `Parasitic Birth`.

Progi transformacji pozostają 4/10. W sześciu śladach progresji pierwszy level-up ma nastąpić do 1:00, żaden `Awakens` przed 4:00, mediana `Awakens` w 4:30–5:30 i pełny build nie przed 13:00. Trzy czyste buildy osiągają `Ascendant` w 11:00–12:00; kanoniczne hybrydy kończą się na poziomie 14 bez wymogu `Ascendant`.

## Wrota i obwód

- `gateBodyContract` ma szerokość i wysokość `300` jednostek; render i statyczny korpus używają tego samego prostokątnego obrysu.
- Osiem miejsc ataku leży równomiernie na obwodzie, po jednym na środku każdego boku i przy każdym narożniku zewnętrznego pierścienia.
- Odległość kandydata jest liczona do najbliższego punktu obrysu. Wybór zachowuje priorytet machiny oblężniczej, następnie odległość i stabilny identyfikator.
- Limit napastników Wrót rośnie z 5 do 8. Zajęcie miejsca nie pozwala atakować przez korpus; jednostka musi osiągnąć własny legalny dystans ataku do przypisanego punktu.
- Większy korpus nie zmienia bazowych 650 HP. Wskaźnik poza ekranem nadal wskazuje środek Wrót, a kolizje używają ich pełnego obrysu.

## Zasięgi Lewiatana

| Efekt | Milestone 14 | PRD 001 |
| --- | --- | --- |
| Bazowy autoatak | 270 | 200 |
| `Devouring Maw` rangi 1–3 | 190 / 235 / 285 | 140 / 175 / 210 |
| `Second Mouth` rangi 1–3 | 175 / 215 / 255 | 125 / 155 / 185 |
| `Ruptured Belly` rangi 1–3 | 125 / 165 / 210 | 90 / 120 / 150 |
| Macki: bazowy + `Abyssal Reach` 0–3 | 300 / 390 / 480 / 580 | 210 / 280 / 350 / 420 |
| `The Endless Maw` | 360 | 260 |
| `Beneath All Things`: pozyskanie / skupisko | globalne / 190 | 420 / 140 |
| `Infernal Spines` rangi 1–3 | 175 / 225 / 285 | 125 / 165 / 210 |
| `Parasitic Birth`: dystans od Lewiatana | 230 | 165 |
| `Living Carcass` rangi 1–3 | 90 / 125 / 165 | 65 / 90 / 120 |

Redukcja nie obejmuje promienia Corruption, ruchu autonomicznych Hellspawnów ani zasięgu zbierania Souls. `Beneath All Things` najpierw odrzuca cele poza 420 jednostkami od Lewiatana, a dopiero potem wybiera najlepsze skupisko.

## Role i zdolności

### Bazowe prędkości

| Rola | Prędkość |
| --- | ---: |
| Penitent | 125 |
| Crusader | 95 |
| Longbowman | 90 |
| Templar | 65 |
| Priest | 80 |
| Exorcist | 72 |
| Paladin | 105 |
| Apostolic Siege Engine | 42 |

Mnożnik prędkości faz wynosi kolejno `1,00`, `1,03`, `1,06`, `1,09`, `1,12`. Bonus wsparcia Priesta jest nakładany po mnożniku fazy. Prędkość szarży Paladina pozostaje osobnym parametrem zdolności.

### Skala prezentacji

Penitent, Crusader, Longbowman, Templar, Priest, Exorcist i Paladin używają bazowej szerokości prezentacji 56 px. Przy proporcjach rasterów `192×256` daje to około 75 px wysokości, czyli połowę bazowej wysokości Lewiatana. Promienie kolizji pozostają odpowiednio `12/15/12/18/14/16/19`; mnożniki animacji ataku nie zmieniają logicznego hitboxu. Gabriel i machina oblężnicza zachowują własne większe rozmiary.

### Zdolności wywierające presję

| Rola | Zachowanie | Parametry |
| --- | --- | --- |
| Longbowman | Blokuje pozycję celu, pokazuje linię celowania i wypuszcza pocisk, który może chybić po ruchu gracza. | telegraf 700 ms; prędkość 600; surowe obrażenia 18; dotychczasowy cooldown 1900 ms |
| Priest | Naprzemiennie wykonuje dotychczasowy puls wsparcia i konsekrację pod zapamiętaną pozycją Lewiatana. | telegraf 1000 ms; promień 160; czas 3000 ms; tick 750 ms; surowe obrażenia 12; prędkość gracza ×0,75 |
| Exorcist | Umieszcza egzorcyzm pod zapamiętaną pozycją Lewiatana zamiast wokół siebie. | telegraf 1200 ms; promień 220; czas 4000 ms; tick 800 ms; surowe obrażenia 14; prędkość ×0,70; tłumi Corruption i pomiot |
| Paladin | Zachowuje szarżę na zablokowaną pozycję i kończy ją uderzeniem obszarowym. | telegraf 850 ms; prędkość 620; promień 110; surowe obrażenia 48; prędkość ×0,75 przez 1000 ms |
| Siege Engine | Ostrzał nadal trafia Wrota, ale eksplozja karze Lewiatana pozostającego przy nich. | telegraf 1300 ms; 78 surowych obrażeń Wrót; promień 180; 50 surowych obrażeń Lewiatana |

Spowolnienia nie mnożą się: obowiązuje najsilniejszy aktywny efekt, maksymalnie 30%. Po wygaśnięciu ostatniego efektu wraca pełna prędkość. Obrażenia tickowe przechodzą przez okres ochronny Lewiatana, więc jedna aktualizacja nie nalicza kilku trafień tego samego źródła. Pociski i strefy używają poolingu; przy limicie nowy efekt jest pomijany bez usuwania aktywnego.

## Profile krucjaty

### Intensywność

| Faza | Desktop: grupa / interwał / otwarcie | Mobile: grupa / interwał / otwarcie | Mnożnik prędkości |
| --- | --- | --- | ---: |
| First Crusade | 3–4 / 2,0–2,4 s / 6 | 2–3 / 2,0–2,4 s / 6 | 1,00 |
| Consecrated Host | 4–5 / 1,75–2,05 s / 10 | 3–4 / 1,8–2,1 s / 8 | 1,03 |
| Inquisition | 5–6 / 1,45–1,75 s / 14 | 4–5 / 1,55–1,85 s / 10 | 1,06 |
| Holy War Machine | 6–8 / 1,15–1,4 s / 20 | 5–6 / 1,3–1,55 s / 14 | 1,09 |
| Last Crusade | 8–10 / 0,9–1,1 s / 28 | 6–7 / 1,05–1,25 s / 20 | 1,12 |

`Last Crusade` dodaje trzy fale szczytowe o 12:30, 13:10 i 13:50. Każda liczy 28 jednostek desktop albo 20 mobile i nie przesuwa harmonogramu regularnych grup.

### Wagi ról

Wagi są zapisane w kolejności `Penitent, Crusader, Longbowman, Templar, Priest, Exorcist, Paladin, Siege Engine`; brak roli oznacza wagę 0.

| Faza | Desktop | Mobile |
| --- | --- | --- |
| First Crusade | 3, 1, 0, 0, 0, 0, 0, 0 | 3, 1, 0, 0, 0, 0, 0, 0 |
| Consecrated Host | 3, 2, 2, 1, 0, 0, 0, 0 | 2, 2, 3, 2, 0, 0, 0, 0 |
| Inquisition | 2, 2, 3, 1, 2, 2, 0, 0 | 1, 1, 3, 2, 3, 2, 0, 0 |
| Holy War Machine | 0, 1, 3, 2, 2, 2, 3, 1 | 0, 1, 3, 2, 2, 3, 3, 2 |
| Last Crusade | 0, 1, 3, 2, 2, 3, 3, 2 | 0, 1, 3, 2, 2, 3, 4, 3 |

Mobile generuje mniej jednostek, ale większa część losowań przypada na role dystansowe, kontrolne i elitarne. Limity profili wynoszą:

| Profil | Przeciwnicy | Souls | Pomiot | Wrogie pociski | Aktywne strefy |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop | 96 | 144 | 24 | 96 | 24 |
| Mobile | 60 | 96 | 18 | 64 | 16 |

## Gabriel

- Maksymalne HP rośnie z 2400 do 3000; próg fazy drugiej pozostaje przy 50%.
- Cooldown po ataku wynosi 2200 ms w fazie pierwszej i 1500 ms w drugiej. Telegrafy pozostają: charge 1200 ms, wide strike 1000 ms, beam 1500 ms, aura 1500 ms.
- Surowe obrażenia charge/wide strike/beam/aura wynoszą `70/54/86/36` przed mnożnikiem Lewiatana.
- Przy wejściu, wejściu w fazę drugą i następnie najwyżej raz na 35 sekund Gabriel próbuje przywołać eskortę. Okresowa eskorta powstaje tylko przy liczbie aktywnych wrogów poniżej 40% limitu.
- Eskorta liczy cztery jednostki w kolejności Paladin, Longbowman, Exorcist, Paladin; brakujące miejsca przy limicie są pomijane.
- Dotychczasowe odporności, czyszczenie Corruption, priorytet porażki i warunek zwycięstwa pozostają bez zmian.

## Walidacja i reguły brzegowe

- Seed obejmuje wybór profilu fazy, regularne grupy, fale otwierające i szczytowe oraz role jednostek. Pauza i level-up nie przesuwają żadnego harmonogramu.
- Scenariusz antycampingowy ustawia Lewiatana w legalnej pozycji przy Wrotach, automatycznie wybiera karty presetu, nie porusza postacią i nie włącza ochrony ani autokilla. Każdy czysty preset ma przegrać przed 9:00.
- Macierz bossa korzysta z sześciu kanonicznych presetów i rzeczywistych obrażeń po obu stronach. Ochrona runu i wymuszona śmierć bossa są niedozwolone w walidacji.
- `ProgressionTrace` odróżnia czas aktywny od czasu level-upu i pauzy. Każda nagroda zapisuje wartość bazową i końcową, aby wykryć podwójne skalowanie.
- Końcowy pomiar obejmuje ostatnie 30 sekund krucjaty wraz z falą 13:50 oraz walkę z Gabrielem. Próg to około 60 FPS desktop i minimum 30 FPS mobile.
- Ręczna bramka po technicznej walidacji obejmuje sześć runów w normalnym tempie. Akceptacja wymaga 3–4 zwycięstw, właściwych okien progresji, możliwych do wyjaśnienia porażek i potwierdzonego apogeum.
