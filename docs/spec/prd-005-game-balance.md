# Kontrakty PRD 005 — Game Balance

## Status i źródło

- Źródło: [`prd/005-GAME_BALANCE_ANALYSIS.md`](../../prd/005-GAME_BALANCE_ANALYSIS.md).
- Zakres rozszerza ukończony build `v0.5.0`; nie zmienia podstawowej pętli runu ani zestawu systemów.
- Wartości oznaczone w analizie jako kandydaci pierwszej iteracji są dla tego planu wiążącym profilem startowym.

## Zakres i wyłączenia

PRD 005 koryguje klasyfikację celów, nieograniczone sprzężenia Devour, krzywe trzech ścieżek, Corruption, Gate Fortifications, ekonomię Souls, końcowe fale, Gabriela i obrażenia wybranych telegraphów. Rewizja M86 rozszerza ten kontrakt o kontrolowane strojenie po kolejnych seriach lokalnej telemetrii.

Poza zakresem pierwotnych M61–M79 pozostają:

- nowe testy i scenariusze testowe opisane w PRD 005;
- integracyjny combat/progression trace, mikro-symulacje, kontrolowane agenty i baseline'y A/B/C;
- telemetria, eksport JSON, ankieta po runie i nowe trwałe lub nietrwałe raportowanie metryk;
- ręczne playtesty, macierze balansowe i ręczne bramki ukończenia;
- warunkowe korekty wymagające danych: Templar `0.65 → 0.70`, Infernal Imp `2.0 → 1.75`, targeting Artillery/Maw, VFX telegraphów i dalsze zmiany limitów mobile;
- nowe waluty, meta-progresja, reroll, banish, skip i globalne skalowanie HP lub obrażeń przeciwników w czasie.

Walidacją techniczną każdego milestone'u pozostaje repozytoryjne `./scripts/verify.sh`. Plan nie dodaje nowego systemu dowodzenia jakości balansu; brak pomiarów i ręcznej oceny jest zaakceptowanym ryzykiem zakresu.

## Zasady docelowego balansu

- Gluttony dominuje egzekucję zwykłych celów i aktywny sustain, ale ma limit wzrostu HP i słabszą konwersję na bossa.
- Abyss zachowuje zasięg i kontrolę, lecz nie łączy ich z najwyższym skupionym DPS.
- Hellspawn zachowuje presję mapy i kill-chain, ale podlega capowi, czasowi dojścia oraz niższemu damage pojedynczego miniona.
- Hybryda zmienia sposób gry, zamiast uruchamiać pełną moc obu drzew dla każdego trafionego celu.
- Gate stabilizuje lokalną obronę, ale Soul Furnace i Brand nie są automatycznie najlepszym wyborem.
- Trudność rośnie przez skład, role i czytelne zachowania; nie przez ukryty globalny mnożnik czasu.

## Klasy celów

Jedynym źródłem prawdy dla klasy standardowego przeciwnika jest wspólny resolver używany przez wszystkie execute, displacement i tabele obrażeń:

```text
regular: Penitent, Crusader, Longbow, Priest, Exorcist
elite:   Templar, Paladin, Siege Engine
boss:    Gabriel
```

- Templar nie może wejść w ścieżkę regular execute.
- Gabriel jest przekazywany do każdego adaptera targetu jako `boss`, zachowuje immunitet na execute i displacement oraz otrzymuje boss damage zamiast elite damage.

## Devour i Gluttony

### DevourBatch

Jedna akcja Devouring Maw, Feeding Tentacles albo Endless Maw tworzy jeden `DevourBatch` zawierający faktycznie pożarte ofiary. Feast, Bottomless i Brood Feast przetwarzają liczbę ofiar, natomiast Ruptured Belly przetwarza batch dokładnie raz. Maw Beneath the Gate pozostaje oddzielnym źródłem Gate i nie uruchamia mutacji Lewiatana.

### Feeding Tentacles

- Maksymalnie jeden regularny cel jest egzekwowany na volley Grasp.
- Wspólny cooldown Feeding wynosi `1250 ms`.
- Pozostałe ramiona zadają normalne obrażenia oraz zachowują pull i infection.
- Elity i Gabriel nigdy nie kwalifikują się do Feeding execute.

### Parametry Gluttony

| Element | Docelowa wartość |
| --- | --- |
| Feast R1/R2/R3 | `10 / 18 / 26` healing per victim; mnożniki elite/boss bez zmian |
| Bottomless próg | co `6` Devours |
| Bottomless gain | `+16 / +24 / +32 max HP` |
| Bottomless cap | `+120 / +210 / +300 max HP` |
| Rupture R1/R2/R3 | `34 / 52 / 76` raz na batch |
| Rupture multi-victim | `+15%` za dodatkową ofiarę, maksymalnie `+45%` |
| Second Mouth R1 | `44 damage / 3000 ms` |
| Second Mouth R2 | `54 / 2500 ms` |
| Second Mouth R3 | `66 / 2000 ms`, dwa cele |
| Endless Maw | `5200 ms`, elite `220`, boss `120`; promień, cap celów i regular execute bez zmian |
| Brood Feast | `45%` szansy per faktycznie pożarta ofiara |

Zmiana maksymalnego HP zachowuje istniejącą proporcję bieżącego HP. Awans rangi zwiększa cap bez retroaktywnego naliczania bonusu. HUD pokazuje postęp do kolejnego proca oraz bieżący bonus względem capu.

## Abyss

| Element | Docelowa wartość |
| --- | --- |
| Grasp R1 | `36 damage / 1850 ms` |
| Grasp R2 | `46 / 1580 ms` |
| Grasp R3 | `58 / 1350 ms` |
| Eyes of the Deep | redukcja cooldownu `7%` na rangę; R3 `0.79` |
| Grasp przeciw bossowi | pierwsze ramię `100%`, każde kolejne w tym volleyu `40%` |
| Beneath All Things | `7000 ms`; regular `160`, elite `210`, boss `120` |

Many-Armed Horror, Drag Them Below i Abyssal Reach zachowują liczbę ramion, pull i zasięgi. Ograniczenie kolejnych ramion dotyczy wyłącznie jednego volleyu przeciw Gabrielowi.

## Hellspawn

| Element | Docelowa wartość |
| --- | --- |
| Infernal Spines R1 | `40 damage / 2200 ms / 1 cel` |
| Infernal Spines R2 | `48 / 1650 ms / 2 cele` |
| Infernal Spines R3 | `58 / 1350 ms / 3 cele` |
| Brood Within R1/R2/R3 | `0.25 / 0.38 / 0.50` |
| Hellspawn attack | `16 damage / 800 ms` |
| Father of Vermin | jeden natychmiastowy Hellspawn per kwalifikująca się śmierć; bazowe Brood i Parasite nadal wykonują własne rzuty |

Lifetime, speed, capy, Parasitic Birth, Broodmother i Living Carcass pozostają bez zmian. Pochodzenie `broodExplosion` nadal blokuje rekurencję.

## Corruption

Progi `5/20/40/70/90%` oraz `+20%` attack speed na aktywnej lub globalnej Corruption pozostają bez zmian.

| Efekt | Docelowa wartość lokalna / globalna |
| --- | --- |
| Crimson regen | `0.30% / 0.50% max HP/s` |
| Crimson death heal | `0.35% / 0.60% max HP` |
| Crimson death-heal cooldown | `750 ms` |
| Crimson incoming damage multiplier | `0.88 / 0.78` |
| Crimson stain area multiplier | `1.30 / 1.55` |
| Abyssal regular speed | `0.88 / 0.80` |
| Abyssal elite speed | `0.94 / 0.90` |

Infernal Dominion oraz Gate Ascension przy 90% pozostają bez zmian.

## Gate Fortifications

### Infernal Pulse

Wybór celu używa dystansu od obrysu Bramy zamiast od jej środka. Zasięgi R1/R2/R3 wynoszą `70/100/130`, a Ascended dodaje `20`. Cooldown, damage i knockback pozostają bez zmian.

### Soul Furnace

| Ranga | Healing / throttle |
| --- | --- |
| R1 | `0.25% / 800 ms` |
| R2 | `0.35% / 700 ms` |
| R3 | `0.50% / 600 ms` |

- Ward cap R3: `6%` max HP Wrót.
- Ascended Ward cap: `10%`.
- Ward decay: `1.5% max HP/s`.
- Bazowe opóźnienie decay pozostaje `4 s`, Ascended wynosi `5 s`.
- Flames of Retaliation nadal może reagować na hit w całości pochłonięty przez Ward.

### Demonic Battlements i Brand of Ruin

- Battlements R1 bez zmian.
- Battlements R2: `22 damage / 1200 ms`, pierce `55%`.
- Battlements R3: dwa pociski po `22 damage / 1250 ms`.
- Brand R1/R2/R3: `×1.07 / ×1.10 / ×1.13`; zasięgi i Ascended explosion bez zmian.
- Kolejność przeciw bossowi: raw damage → Brand → boss source scalar → pozostałe jawne modyfikatory → HP.

### Pierwszy Gate Draft

Definicje kart otrzymują tag `damage`, `control` albo `sustain`. Pierwszy draft zawiera jedną kartę `damage`, dokładnie jedną seedowaną odpowiedź `Soul Furnace`/`Infernal Pulse` oraz jeden wildcard bez drugiej odpowiedzi. `Soul Furnace` nie jest gwarantowane, a kolejne drafty zachowują układ owned/new/wildcard.

## Oferty i ekonomia Souls

Przy remisie punktów `leadingPath` wybiera ostatnio wybraną niehybrydową ścieżkę. Jeżeli historia nie istnieje, remis rozstrzyga deterministycznie stream `offers`. Hybryda nie zmienia ostatniej bazowej ścieżki.

Docelowy profil ekonomii:

```text
soulsRewardMultiplier = 0.20
soulsRequiredForLevel = 65 + 28 × (currentLevel - 1)
```

Magnet, prędkość i zasady zachowania wartości Souls pozostają bez zmian. Gabrielowa nagroda po zwycięstwie nie jest zmieniana w tym przyroście.

## Rewizja M80 — pierwsze sześć minut

Poniższe wartości zastępują wcześniejsze profile dwóch pierwszych faz z PRD 003 i wcześniejszą deklarację PRD 005 o ich niezmienności:

| Faza/profil | Grupa | Interwał | Opening | Średnie tempo regularne |
| --- | --- | --- | --- | --- |
| First desktop | `2–3` | `3,5–4,2 s` | `4` | około `0,65` wroga/s |
| First mobile | `1–2` | `3,7–4,4 s` | `3` | około `0,37` wroga/s |
| Consecrated desktop | `2–3` | `2,8–3,4 s` | `5` | około `0,81` wroga/s |
| Consecrated mobile | `2–3` | `3,2–3,8 s` | `4` | około `0,71` wroga/s |

Opening First Crusade jest uwalniany po `500 ms` z placementem `initial-assault`. Opening Consecrated Host jest uwalniany dokładnie raz przy `3:00`, po Gate Drafcie. Wagi ról i mnożniki prędkości obu faz pozostają bez zmian.

Rampa `gateAttackers` pozostaje dodatkowym bezpiecznikiem: `2` do `0:45`, `3` do `3:00`, `4` do `4:30`, następnie `5` desktop/`4` mobile do `6:00`. Od `6:00` obowiązują wcześniejsze limity i profile Inquisition oraz wszystkich późniejszych faz.

## Rewizja M86 — kontrolowana presja na Wrota od 6:00 do 9:00

### Podstawa telemetryczna

Sześć ukończonych runów desktop używa `schemaVersion: 1`, profilu `desktop` i `balanceRevision: prd-006-v1`, przechodzi walidację bez `unknown`, ale dzieli się na dwa fingerprinty źródeł. Dlatego pełna szóstka uzasadnia hipotezę, natomiast bramkę A/B należy oprzeć na czterech runach z czystego fingerprintu `93b5ad3ce6da32c3`.

| Run | Seed | Fingerprint | Wynik i czas | Obrażenia Wrót/s w Inquisition |
| --- | ---: | --- | --- | ---: |
| `20260829082607550-1pm2xyd` | `2431574321` | `bfa9604efc55ebda` | Wrota, `7:02` | `4,999` |
| `20260829083613965-1ohojv7` | `341286083` | `bfa9604efc55ebda` | Lewiatan, `10:15,9`; Wrota `12,22 HP` | `1,525` |
| `20260829102607600-0b8pcqw` | `452740569` | `93b5ad3ce6da32c3` | Wrota, `7:32` | `3,511` |
| `20260829103519643-0url30g` | `3949682250` | `93b5ad3ce6da32c3` | Wrota, `6:34,7` | `4,756` |
| `20260829104300717-0mi18wg` | `316356837` | `93b5ad3ce6da32c3` | Wrota, `7:50` | `2,937` |
| `20260829105219824-0ubdpou` | `346469187` | `93b5ad3ce6da32c3` | Wrota, `9:01,5` | `2,765` |

Dla pełnej szóstki mediana czasu końca wynosi `7:41`, zakres `6:34,7–10:15,9`, a porażka przez Wrota występuje w `5/6` runów. Mediana obrażeń Wrót na sekundę Inquisition wynosi `3,224 HP/s`, zakres `1,525–4,999`. Czysta kohorta kończy się zniszczeniem Wrót w `4/4` runach. Jedyna śmierć Lewiatana nie przeczy problemowi Wrót, ponieważ w tym runie pozostało im tylko `12,22 HP`.

Telemetria wskazuje na powtarzalne przeciążenie głównego celu od wejścia Inquisition, ale próbka nie dowodzi jeszcze pełnego balansu seedów ani buildów. Nie uzasadnia jednoczesnej zmiany tempa grup, ról, obrażeń, progresji ani fortyfikacji.

### Wynik kandydata v1

Kandydat v1 zmienił desktopowy `gateAttackers` z `6` na `5` od `6:00` do `9:00` i używał `balanceRevision: prd-005-m86-v1`. Cztery ukończone runy z fingerprintem `0566a0066494a8e3` potwierdziły maksimum pięciu napastników i pełną poprawność danych, ale użyły innych seedów niż pierwsza kohorta, dlatego nie stanowią formalnego sparowanego A/B.

Kierunkowo v1 nie poprawił wyniku: Wrota zostały zniszczone w `4/4` runach, mediana końca wyniosła `7:10,8`, tylko `1/4` dotarł do `9:00`, a mediana obrażeń Wrót w Inquisition wyniosła `3,428 HP/s`, czyli `6,3%` powyżej wcześniejszego baseline `3,224`. Limit pięciu był nasycony medianowo przez około `74%` snapshotów, a mediana HP Wrót na wejściu do Inquisition wynosiła tylko `246,74/650`; dwóch runów nie dało się uratować samym ograniczeniem szóstego slotu. W surowym przedziale Inquisition Longbowmani odpowiadali za około `59,5%`, a Penitenci za `40,5%` obrażeń Wrót.

### Kandydat v2

Kandydat v2 zachowuje `gateAttackers: 5` od `6:00` do `9:00` i zmienia jedną dodatkową wartość: wspólny `incomingGateDamageMultiplier` z `0.22` na `0.18`. Mnożnik działa na obu profilach urządzeń i we wszystkich fazach; `incomingLeviathanDamageMultiplier` pozostaje `0.16`. Grupy, interwały, openingi, wagi, limity ról, bazowe obrażenia przeciwników, HP, Souls, Corruption, buildy i Gate Fortifications pozostają bez zmian. Kandydat używa `balanceRevision: prd-005-m86-v2`.

Użytkownik zrezygnował z wymogu sparowanego powtórzenia seedów i zaakceptował analizę czterech kolejnych naturalnych runów. Wszystkie artefakty v2 używają `schemaVersion: 1`, profilu desktop, fingerprintu `cdd676df973b654b`, rewizji v2 i jednego seeda `1739911113`; walidacja każdego runu daje zero błędów, przerw, luk sekwencji i `unknown`. Różne wybory progresji sprawiają, że seria opisuje wrażliwość na build i politykę gracza, a nie rozrzut seedów.

| Run | HP Wrót przy `6:00` | Wynik i czas | Obrażenia Wrót/s w Inquisition |
| --- | ---: | --- | ---: |
| `20260829182258665-0i391am` | `412,43` | Wrota, `8:31,4` | `3,797` |
| `20260829183434157-0dxuxfo` | `491,53` | Zwycięstwo, `14:42,1` | `1,183` |
| `20260829185347833-1epuyoq` | `170,30` | Wrota, `6:50,5` | `3,282` |
| `20260829190143272-0fz9koa` | `203,06` | Wrota, `6:56,5` | `3,596` |

V2 poprawił medianę HP Wrót przy wejściu do Inquisition z `246,74` do `307,74` (`+24,7%`), medianę czasu końca z `7:10,8` do `7:43,9` i po raz pierwszy dał zwycięstwo. Mediana obrażeń przed `6:00` spadła z `416,13` do `375,57` (`-9,7%`). Nie poprawił jednak głównej presji w Inquisition: mediana wynosi `3,439 HP/s` wobec `3,428` w v1, tylko `1/4` runów dociera do `9:00`, a trzy kończą się zniszczeniem Wrót. Maksimum `assignedToGate` pozostaje prawidłowo ograniczone do `5`. Longbowmani odpowiadają za około `66%` obrażeń Wrót w Inquisition wobec około `59,5%` w v1, dlatego następna iteracja koryguje konkretną rolę zamiast ponownie obniżać wspólny mnożnik.

### Kandydat v3

Kandydat v3 zachowuje `gateAttackers: 5` i `incomingGateDamageMultiplier: 0.18`, lecz zmienia bazowe `longbowman.gateDamage` z `13` na `10`. `longbowman.leviathanDamage` oraz `penitent.gateDamage` pozostają `13`. Nie zmieniają się spawny, wagi, limity ról, cooldown, targetowanie, HP, Souls, progresja, Corruption ani Gate Fortifications. Kandydat używa `balanceRevision: prd-005-m86-v3`.

Statyczne przeliczenie faktycznych hitów v2 przy niezmienionych czasach i zachowaniu przeciwników daje medianę HP Wrót przy `6:00` około `332,04` oraz medianę DPS Inquisition około `2,915`, czyli `15,2%` poniżej v2 i `15,0%` poniżej v1. Jest to uzasadnienie parametru, nie prognoza wyniku runów: dłuższe życie Wrót zmienia późniejszą liczbę przeciwników, leczenie i decyzje gracza.

### Wynik kandydata v3

Pięć ukończonych runów v3 używa profilu desktop, rewizji `prd-005-m86-v3` i fingerprintu `8e8307167ff6305b`; walidacja każdego daje zero błędów, obcięcia, luk i `unknown`. Dwa dalsze artefakty v3 są przerwane przed pierwszym albo drugim Gate Draftem i nie wchodzą do agregatów.

| Run | HP Wrót przy `6:00` | Wynik i czas | Obrażenia Wrót/s w Inquisition | Pierwszy Soul Furnace |
| --- | ---: | --- | ---: | --- |
| `20260830043403722-007be8r` | `206,84` | Wrota, `6:54,0` | `3,579` | brak |
| `20260830044311141-1cpckcf` | `581,70` | Lewiatan, `12:26,0`; Wrota `511,72 HP` | `1,003` | `3:00` |
| `20260830050159899-0ae5jir` | `248,78` | Wrota, `7:17,5` | `3,211` | brak |
| `20260830051707167-1m1b9fx` | `469,10` | Wrota, `9:23,2` | `2,347` | `9:00` |
| `20260830052946792-0fs7p05` | `475,04` | Wrota, `10:14,5` | `2,124` | `6:00` |

Pierwsze cztery ukończone runy spełniły wcześniejszą kierunkową bramkę: mediana HP przy `6:00` wyniosła `358,94`, mediana DPS `2,779`, czyli `19,2%` poniżej v2, maksimum `assignedToGate` w `[360, 540 s)` wyniosło `5`, żaden run nie skończył się przed `6:00`, a `2/4` dotarły do `9:00` z żywymi Wrotami. Pełne pięć ma medianę HP `469,10`, medianę DPS `2,347`, medianę końca `9:23`, `3/5` runów docierających do `9:00` i zero zwycięstw.

Wczesne `Soul Furnace` jest silniej związane z przeżyciem Wrót niż pozostałe wybory: oba runy z Furnace przy `3:00` — zwycięski v2 i najdłuższy v3 — utrzymały Wrota do końca, podczas gdy późniejsze Furnace tylko stopniowo wydłużało run, a oba runy bez tej karty zakończyły się przed `7:18`. Jednocześnie wymaganie Hellspawn przeciw dystansowej presji oraz późnego sustainu Lewiatana pozostaje zamierzonym kosztem świadomego buildu. Kolejna iteracja nie może więc gwarantować Furnace ani usuwać tych dwóch wymagań.

### Kandydat v4 — losowa odpowiedź defensywna pierwszego Gate Draftu

V4 zachowuje wszystkie liczby v3. Pierwszy Gate Draft ma trzy różne karty:

1. jedną legalną kartę `damage`;
2. dokładnie jedną seedowaną odpowiedź defensywną: `Soul Furnace` albo `Infernal Pulse`;
3. jeden wildcard z pozostałej legalnej puli, z wykluczeniem niewylosowanej odpowiedzi defensywnej.

Oba warianty korzystają wyłącznie ze streamu `gate`. `Soul Furnace` nie jest gwarantowane; `Chains of Damnation` zachowuje kategorię `control` i może pojawić się jako wildcard, lecz nie zajmuje dedykowanego slotu odpowiedzi defensywnej. Późniejsze drafty zachowują dotychczasowy układ owned/new/wildcard i mogą normalnie oferować niewylosowaną wcześniej kartę. Kandydat używa `balanceRevision: prd-005-m86-v4`.

V4 nie zmienia cooldownu, zasięgu, obrażeń ani knockbacku `Infernal Pulse`, leczenia lub Ward `Soul Furnace`, zachowania `Chains of Damnation`, parametrów pozostałych fortyfikacji, bazowej naprawy Wrót, przeciwników, spawnów, progresji, buildów ani profilu mobile.

### Bramka promocji kandydata v4

Bramka używa sześciu nowych ukończonych runów desktop bez wymogu wskazanych, unikalnych ani powtarzanych seedów. Dwa runy wybierają oferowane `Soul Furnace`, dwa oferowane `Infernal Pulse`, a dwa świadomie odrzucają odpowiedź defensywną: jeden wybiera kartę ze slotu `damage`, drugi wildcard. Runy kontrolne obejmują po jednym drafcie z oferowanym Furnace i Pulse. Wszystkie artefakty muszą mieć jeden fingerprint, zgodne schema/profile/revision, pełne uzgodnienie HP/Souls/Gate i zero `unknown`.

Kandydat może zostać przyjęty, gdy:

- testy seedowane pokazują oba warianty, dokładnie jedną odpowiedź defensywną, brak duplikatów, wykluczenie drugiej odpowiedzi z wildcardu i niezmienione późniejsze drafty;
- wartości v3 pozostają niezmienione, w tym `longbowman.gateDamage: 10`, `incomingGateDamageMultiplier: 0.18` i desktopowy limit pięciu napastników w `[360, 540 s)`;
- żaden z sześciu runów nie kończy się przed `6:00`, w każdej gałęzi z wybraną odpowiedzią co najmniej `1/2` dociera do `9:00` z żywymi Wrotami, a ten sam próg osiąga co najmniej `1/2` runów kontrolnych;
- raport pokazuje osobno dla Pulse, Furnace i odrzuconej odpowiedzi: wybraną kartę i jej slot, HP Wrót przy `6:00` i `9:00`, DPS Inquisition, czas i przyczynę końca, maksimum `assignedToGate`, wkład wybranej fortyfikacji, maksymalną populację, Souls wyprodukowane/zebrane/pozostałe oraz build Lewiatana.

Jeżeli gałąź Pulse nie spełnia bramki albo oba runy kontrolne pokażą, że odrzucenie odpowiedzi oznacza obowiązkową wczesną porażkę, v4 nie zostaje promowane i nie uruchamia automatycznie zmiany parametrów karty, bazowej naprawy Wrót ani kolejnego nerfa obrażeń. Wynik stanowi wejście do osobnej decyzji o najmniejszym kolejnym kandydacie.

### Wynik i promocja kandydata v4

Siedem ukończonych runów v4 używa profilu desktop, rewizji `prd-005-m86-v4`, fingerprintu `880d4c9eafb1d40d` i źródła `c83b466cee6e`; wszystkie przechodzą walidację bez błędów, obcięcia, luk i `unknown`, z pełnym uzgodnieniem HP, Souls i Gate. Formalna macierz używa pierwszego chronologicznego runu `Pulse → damage`; drugi taki sam run jest dodatkowym wynikiem potwierdzającym i nie wpływa na decyzję.

| Run | Pierwsza strategia Gate | HP `6:00` | HP `9:00` | DPS Inquisition | Wynik |
| --- | --- | ---: | ---: | ---: | --- |
| `20260830082412526-1oa9tq0` | wybrany Pulse | `474,50` | `272,00` | `1,145` | Wrota, `12:27,3` |
| `20260830083938400-1dwvj79` | wybrany Pulse | `460,82` | `212,96` | `1,400` | Wrota, `10:10,4` |
| `20260830102607347-10mnxzt` | odrzucony Pulse → damage | `360,74` | — | `2,283` | Wrota, `8:38,0` |
| `20260830103738054-1dvncep` | odrzucony Pulse → damage, dodatkowy | `384,50` | — | `2,238` | Lewiatan, `8:36,2`; Wrota `34,94 HP` |
| `20260830104730028-1alul9t` | wybrany Furnace | `503,01` | `400,19` | `1,468` | zwycięstwo, `14:23,8` |
| `20260830111321230-0wjbsan` | wybrany Furnace | `491,04` | `399,84` | `1,581` | Lewiatan, `9:58,6`; Wrota `361,03 HP` |
| `20260830113615935-1hgkixj` | odrzucony Furnace → wildcard | `450,20` | `63,74` | `2,177` | Wrota, `9:26,4` |

Formalna kohorta spełnia bramkę: żaden z sześciu runów nie kończy się przed `6:00`, Pulse i Furnace docierają do `9:00` w `2/2` prób, kontrola odrzucająca odpowiedź w `1/2`, a maksimum `assignedToGate` w `[360, 540 s)` wynosi `5` w każdym runie. Mediana HP Wrót przy `6:00` to `467,66`, mediana DPS Inquisition `1,525`, mediana końca `10:05`, `5/6` runów dociera do `9:00` z żywymi Wrotami, a jeden kończy się zwycięstwem.

Wobec v3 mediana HP przy `6:00` pozostaje praktycznie bez zmian (`469,10 → 467,66`), lecz mediana DPS Inquisition spada o około `35,0%` (`2,347 → 1,525`), mediana końca rośnie z `9:23` do `10:05`, a udział runów docierających do `9:00` rośnie z `3/5` do `5/6`. Furnace daje największy margines HP, Pulse skutecznie redukuje surowe obrażenia, a ofensywny wildcard przechodzi próg z małym zapasem i kończy się `26,4 s` później. Kandydat v4 zostaje promowany bez dalszej zmiany liczb, a M86 jest zamknięte.

## Końcowe fale

Regularne profile spawnów od `6:00` do `9:00` pozostają bez zmian; M86 zachowuje opisany wyżej desktopowy limit napastników Wrót i mnożnik v2, a v3 dodatkowo ogranicza podstawowy atak Longbowmana przeciw Wrotom.

| Faza/profil | Grupa | Interwał | Opening |
| --- | --- | --- | --- |
| Holy desktop | `5–6` | `1.35–1.65 s` | `12` |
| Holy mobile | `4–5` | `1.50–1.80 s` | `10` |
| Last desktop | `6–8` | `1.15–1.40 s` | `16` |
| Last mobile | `5–6` | `1.30–1.55 s` | `13` |

Peak waves wynoszą `14/16/18` na desktopie oraz `10/12/14` na mobile. Momenty, wagi ról, role caps i gate-attacker caps pozostają bez zmian.

## Gabriel

- Max HP: `7500`; próg drugiej fazy: `3750`.
- Charge/Wide/Beam/Aura raw damage: `110/82/150/48`.
- Telegraphy, cooldowny, geometria, purge i eskorty pozostają bez zmian.
- Bezpośrednie i body-bound źródła Lewiatana używają scalara `×1.00`.
- Spawned autonomous entities używają `×0.55`.
- Gate Fortifications używają `×0.75`.
- Corruption environment pozostaje `×1.00`.

Living Carcass i inne pochodne Hellspawn należą do spawned autonomous entities. Bazowy atak, Gluttony, Abyss i Infernal Spines są body-bound. Brand explosion należy do Gate. Gabriel zachowuje natychmiastowe zwycięstwo po śmierci.

## Obrażenia czytelnych ataków przeciwników

| Atak | Docelowe raw damage |
| --- | --- |
| Longbow projectile | `24` |
| Priest consecration tick | `14` |
| Exorcist zone tick | `15` |
| Paladin charge | `60` |
| Siege przeciw Lewiatanowi | `60` |

Telegraphy, geometria, cooldowny, slow, suppression i obrażenia Siege przeciw Wrotom pozostają bez zmian.

## Kolejność wdrożenia

1. Klasy celów, DevourBatch, Feeding, Bottomless i Father of Vermin.
2. Infernal Pulse oraz neutralne rozstrzyganie remisu ofert.
3. Ekonomia Souls.
4. Krzywe Gluttony, Abyss i Hellspawn.
5. Corruption oraz Gate Fortifications.
6. Końcowe fale.
7. Gabriel.
8. Obrażenia czytelnych ataków przeciwników.

Nie należy łączyć niezależnych kroków w jedną zmianę ani wykonywać warunkowych korekt spoza zakresu bez osobnej decyzji produktowej.
