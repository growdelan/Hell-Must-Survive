# Kontrakty PRD 005 — Game Balance

## Status i źródło

- Źródło: [`prd/005-GAME_BALANCE_ANALYSIS.md`](../../prd/005-GAME_BALANCE_ANALYSIS.md).
- Zakres rozszerza ukończony build `v0.5.0`; nie zmienia podstawowej pętli runu ani zestawu systemów.
- Wartości oznaczone w analizie jako kandydaci pierwszej iteracji są dla tego planu wiążącym profilem startowym.

## Zakres i wyłączenia

PRD 005 koryguje klasyfikację celów, nieograniczone sprzężenia Devour, krzywe trzech ścieżek, Corruption, Gate Fortifications, ekonomię Souls, końcowe fale, Gabriela i obrażenia wybranych telegraphów.

Poza zakresem pozostają:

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

Definicje kart otrzymują tag `damage`, `control` albo `sustain`. Pierwszy draft zawiera jedną kartę `damage`, jedną `control` lub `sustain` oraz jeden wildcard z pozostałej legalnej puli. Kolejne drafty zachowują układ owned/new/wildcard. Soul Furnace nie jest gwarantowany.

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

## Końcowe fale

Fazy od `6:00` do `9:00` pozostają bez zmian.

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
