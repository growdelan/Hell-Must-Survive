# Game Balance Analysis

**Projekt:** Hell Must Survive  
**Archiwum źródłowe:** `Hell-Must-Survive-GPT-Pro-analysis-2026-08-26.zip`  
**Data analizy:** 2026-08-26  
**Analizowana wersja pakietu:** `0.4.0`, z zaimplementowanym zakresem Gate Fortifications planowanym w dokumentacji jako `v0.5.0`  
**Zakres:** pełne repozytorium, ze szczególnym uwzględnieniem `docs/`, `prd/`, `src/progression/`, `src/combat/`, `src/corruption/`, `src/crusade/`, `src/run/`, `src/scenes/` i `src/playtest/`

---

## Jak czytać dokument

W dokumencie konsekwentnie rozróżniono trzy typy stwierdzeń:

- **Stan obecny** — zachowanie lub wartość potwierdzona w kodzie bądź konfiguracji repozytorium.
- **Wniosek** — konsekwencja wynikająca z zależności między systemami albo z analizy liczbowej.
- **Rekomendacja** — proponowany stan docelowy. Wartości oznaczone jako „kandydat do pierwszej iteracji” wymagają walidacji w realnym runie po wdrożeniu krytycznych poprawek semantycznych.

Nie kopiowano wartości liczbowych z innych gier. Zasady znane z dobrych gier survivor/bullet heaven wykorzystano wyłącznie jako heurystyki projektowe: szybki pierwszy payoff, wczesna tożsamość buildu, narastająca presja oparta na zachowaniach, ograniczanie nieskończonych pętli dodatnich, znaczące wybory i finał sprawdzający zarówno build, jak i pozycjonowanie.

### Metoda i ograniczenia

Analiza objęła statyczne prześledzenie implementacji, testów i dokumentacji oraz obliczenia DPS, TTK, effective HP, tempa spawnów, ekonomii Souls i wartości efektów. Kod gry nie został zmodyfikowany.

Repozytorium deklaruje w `STATUS.md`, że 2026-08-25 przechodziło 521 testów, typecheck i build. W środowisku tej analizy nie udało się niezależnie uruchomić `vitest`, ponieważ lokalny katalog zależności nie zawierał binariów testowych, a środowisko nie miało dostępu do sieci potrzebnego do odtworzenia `node_modules`. Testy przeanalizowano zatem statycznie. Jest to istotne przede wszystkim dla części dotyczącej realnego tempa progresji: istniejący `ProgressionTrace` jest testem syntetycznym, nie symulacją walki.

---

## 1. Executive Summary

## 1.1. Ocena ogólna

**Stan obecny:** rdzeń projektu jest spójny i ma wyraźną tożsamość. Gra łączy bardzo prostą kontrolę ruchem, automatyczną walkę, trzy fizycznie czytelne ścieżki mutacji Lewiatana, system Corruption oraz drugi tor progresji w postaci Gate Fortifications. Fazy krucjaty wprowadzają nowe role, a nie tylko większe liczby. Kod zawiera deterministyczne RNG, zabezpieczenia ofert, profile desktop/mobile, limity obiektów, telegraphing i lokalne podsumowanie wkładu Bramy.

**Wniosek:** problemem nie jest brak systemów. Największe ryzyko wynika z kilku niepoprawnych klasyfikacji i nieograniczonych sprzężeń między już istniejącymi systemami. Obecne wartości nie powinny być strojone jako całość, dopóki te błędy nie zostaną usunięte, ponieważ potrafią zmieniać skuteczność wybranych buildów o wielokrotność.

## 1.2. Najważniejsze problemy

### P0 — krytyczne

1. **Templar jest elitą w całej grze, ale Devouring Maw traktuje go jako zwykłego przeciwnika.**  
   `src/combat/EnemyDefinitions.ts:isEliteEnemyRole()` zalicza Templara do elit, natomiast `src/progression/DevouringMaw.ts:getDevourTargetClass()` zwraca elitę tylko dla Paladina i Siege Engine. Templar może więc być egzekutowany bez uwzględnienia jego HP i redukcji obrażeń. Błąd wpływa również na fallback limitowanych ról, ponieważ część przekroczonych Priestów, Exorcistów, Paladinów i Siege Engines jest zastępowana właśnie Templarem.

2. **Gabriel jest dodawany do listy Devour jako `elite`, nie `boss`.**  
   W `RunScene.getDevourTargets()` boss otrzymuje klasę `elite`. Sam `GabrielBattle` poprawnie ignoruje egzekucję i przemieszczenie, ale zadaje mu się wartości obrażeń przeznaczone dla elit: m.in. `120` zamiast `60` z Devour R3, `280` zamiast `160` z Endless Maw i `260` zamiast `180` z Beneath All Things.

3. **Feeding Tentacles zamienia każdy regularny trafiony cel w pełny Devour.**  
   Maksymalny Grasp może trafić cztery cele co `854 ms`; wszystkie cztery są egzekutowane i każdy osobno uruchamia Feast of Flesh, Bottomless Stomach, Ruptured Belly i Brood Feast. Teoretycznie daje to do `4,68` pełnego Devour/s, a na aktywnej Corruption około `5,62/s`.

4. **Ruptured Belly uruchamia pełną eksplozję dla każdej ofiary w tej samej salwie.**  
   Devour R3 pożerający trzy cele generuje trzy nakładające się wybuchy. Endless Maw może wygenerować osiem. Feeding Tentacles powiela ten efekt przy każdym regularnym celu. Maksymalna obecna hybryda może więc generować około `290 raw AoE DPS` na każdy pobliski cel bez Corruption i około `349 raw AoE DPS` na aktywnej Corruption wyłącznie z Rupture.

5. **Bottomless Stomach nie ma limitu i skaluje wszystkie leczenia procentowe.**  
   Co cztery pożarcia daje do `+48 max HP`, bez maksymalnego bonusu. Wzrost zachowuje aktualną proporcję HP, a później wzmacnia regenerację Crimson Dominion, Crimson death heal oraz leczenie transformacji. Feeding Tentacles może teoretycznie dodawać około `56 max HP/s`, a z przyspieszeniem Corruption około `67 max HP/s`.

6. **Automatyczny test progresji nie mierzy prawdziwej ekonomii runu.**  
   `src/playtest/ProgressionTrace.ts` nie uruchamia dyrektora fal ani walki. Co 10 sekund podaje sztuczną porcję Souls. Łącznie tworzy dokładnie około `3792 Souls`, czyli niemal tyle, ile wymaga ukończenie czystej ścieżki do poziomu 16 (`3780`). Test potwierdza kolejność ofert i milestone'y, ale nie potwierdza XP/min, kill rate ani wykonalności buildów w prawdziwym runie.

### P1 — wysokie

1. `Infernal Spines` ma skok maksymalnego DPS R2 → R3 z około `54,9` do `204,8`, czyli około `+273%`.
2. Maksymalny Abyss osiąga około `299,8 raw DPS` przed Corruption, zachowując zasięg do `546 px` przy globalnym Abyssal Dominion oraz silny pull.
3. `Father of Vermin` próbuje przy każdej śmierci stworzyć jednocześnie larwę, pasożyta i natychmiastowego Hellspawna, dodatkowo do bazowych proców; niemal natychmiast wypełnia limit pomiotu.
4. `Demonic Battlements` R3 ma niższy maksymalny DPS w skupionej grupie niż R2 (`25,7` wobec `33,4`).
5. `Infernal Pulse` mierzy promień od środka Bramy, podczas gdy Moat, Brand i Maw używają odległości od jej obrysu. Przy Bramie `300 × 300` R1 sięga tylko około `30 px` poza środek boku i nie obejmuje części jednostek dotykających narożników.
6. `Soul Furnace` może teoretycznie leczyć Bramę do około `12,19 HP/s` na R3 i tworzyć Ward do `15% max HP` po Ascension. W systemie z limitem czterech draftów może stać się wyborem obowiązkowym.
7. `Brand of Ruin` jest uniwersalnym mnożnikiem wszystkich istotnych źródeł obrażeń w strefie Bramy i może wygrać matematycznie z bardziej sytuacyjnymi kartami.
8. Gabriel ma tylko `3000 HP`, podczas gdy kilka późnych buildów może teoretycznie osiągać kilkaset raw DPS; boss może zniknąć przed wykorzystaniem drugiej fazy.
9. Końcowe tempo fal dochodzi do około `6,81 spawnowanego wroga/s` na desktopie i `4,91/s` na mobile, przed peak waves. Po ograniczeniu dominujących buildów ten sam napór byłby nadmierny.
10. Przy remisie punktów `getLeadingPath()` zawsze wybiera pierwszą ścieżkę w kolejności `gluttony → abyss → hellspawn`, tworząc ukryty bias ofert przed pierwszym Awakens.

### P2 — tuning

1. Większość czytelnie zapowiadanych ataków specjalnych zadaje po globalnym mnożniku `0,16` bardzo małą część bazowego HP Lewiatana. W efekcie dobre unikanie nie zawsze jest odczuwalnie ważniejsze od ignorowania telegraphów.
2. Templar po naprawie klasyfikacji może stać się zbyt nieefektywnym celem dla Gluttony z powodu `damageTakenMultiplier = 0,65`; warto rozważyć `0,70` po pierwszym baseline.
3. Gabriel pozostawia `500 Souls`, ale zwycięstwo następuje natychmiast, więc nagroda nie ma wpływu na build; powinna pozostać wyłącznie elementem podsumowania/VFX albo zostać wyłączona z metryk XP.
4. Profile desktop/mobile mają różne limity obiektów i tempo spawnów. Należy je oceniać jako dwa profile trudności technicznej, a nie oczekiwać identycznej liczby przeciwników.

## 1.3. Docelowy pakiet zmian

Najważniejszy proponowany balans:

- naprawa klas Templara i Gabriela;
- jeden pełny Feeding Devour maksymalnie na salwę i wspólny cooldown proców `1250 ms`;
- jeden Rupture na batch ataku, z premią za wiele ofiar zamiast pełnej multiplikacji;
- Bottomless Stomach: proc co 6 pożarć, mniejsze przyrosty i maksymalny bonus `+300 HP` na R3;
- spłaszczenie szczytowego DPS Abyss i Infernal Spines;
- ograniczenie dodatniego feedbacku Father of Vermin;
- osłabienie procentowego sustainu Crimson oraz Soul Furnace;
- monotoniczna krzywa Demonic Battlements;
- naprawa geometrii Infernal Pulse;
- Gabriel: `3000 → 7500 HP`, poprawna klasa `boss`, osobne mnożniki skuteczności źródeł i wyższe, nadal czytelnie unikane obrażenia;
- łagodniejsze Holy War Machine i Last Crusade po nerfach gracza;
- nowa integracyjna walidacja XP/min i damage-by-source;
- kandydat ekonomii do pierwszej iteracji: `soulsRewardMultiplier 0,65 → 0,20` oraz koszt poziomu `35 + 31 × (L−1) → 65 + 28 × (L−1)`, uruchamiany dopiero po zebraniu prawdziwego baseline'u.

## 1.4. Oczekiwany efekt

Po wdrożeniu:

- Gluttony pozostaje najlepsze w sustainie i egzekucji fodderu, lecz nie rośnie bez końca;
- Abyss pozostaje najlepszy w zasięgu, kontroli i skupionym ataku, lecz nie zabija bossa w kilka sekund;
- Hellspawn nadal buduje armię i korzysta z kill-chain, ale nie wchodzi automatycznie w pełny cap po jednej fali;
- hybrydy są transformacją sposobu gry, nie mnożnikiem całego drzewa;
- Corruption wzmacnia pozycjonowanie i specjalizację, ale nie tworzy nieśmiertelności;
- Brama odpowiada średnio za `10–20%` obrażeń runu i ratuje sytuacje, ale nie wygrywa bez aktywnej obrony Lewiatana;
- dobry build zabija Gabriela w `45–90 s`, przeciętny w `90–130 s`, a żaden poprawny archetyp nie wymaga jednej konkretnej karty Gate lub Corruption;
- 18–24 znaczące wybory pozostają realnym celem zwycięskiego runu.

---

## 2. Intended Game Design

## 2.1. Tożsamość produktu według dokumentacji

**Stan obecny:** `docs/product/hell-must-survive-mvp.md` definiuje grę jako minimalistyczny top-down survivors-like/action roguelite z lekką obroną celu. Gracz porusza Lewiatanem, wszystkie ataki działają automatycznie, a regularne decyzje ograniczają się do pozycjonowania oraz wyboru jednej z trzech kart.

Najważniejsze intencje:

- fantazja „zaczynasz jako demon, kończysz jako katastrofa naturalna”;
- nie tylko budowanie statystyk, ale widoczne „budowanie potwora”;
- około 15 minut od słabości do skrajnej mocy;
- czytelna horda ważniejsza niż maksymalna liczba jednostek;
- napięcie pomiędzy farmieniem Souls, ochroną własnego HP i obroną Wrót;
- pięć faz krucjaty, w których nowe role tworzą nowe problemy;
- zwycięstwo przez pokonanie Gabriela około 14:30–15:30;
- natychmiastowy restart i chęć sprawdzenia innej mutacji;
- brak meta-progresji w MVP.

## 2.2. Zakładany pacing

Dokument MVP zakłada:

| Moment | Intencja |
|---:|---|
| `0:30–1:00` | pierwszy level-up |
| około `3:00` | pierwsza czytelna specjalizacja |
| około `5:00` | pierwsze Awakens |
| około `10:00` | jednoznaczna dominująca ścieżka lub hybryda |
| `12:00` | The Last Crusade |
| około `14:00` | Gabriel |
| `14:30–15:30` | zwycięski koniec runu |

Docelowo run ma zawierać `18–24` level-upy. Awakens uruchamia się przy 4 punktach bazowej ścieżki, Ascendant przy 10, a tylko jedna ścieżka może osiągnąć Ascendant.

## 2.3. Intencja progresji i RNG

**Stan obecny:** dokumentacja zakłada 15 bazowych upgrade'ów po pięć dla każdej ścieżki oraz trzy hybrydy. Każdy bazowy upgrade ma trzy rangi. Pierwsza oferta ma pokazywać funkcjonalne rdzenie, po rozpoczęciu ścieżki przynajmniej jedna karta powinna wspierać dotychczasowy kierunek, a legalna hybryda ma pojawić się w ciągu trzech kolejnych ofert. Nie ma rerolli, banish ani skip.

**Wniosek:** projekt celowo wymaga akceptowania niedoskonałych ofert, ale nie powinien dopuszczać runu zniszczonego wyłącznie przez RNG. Jest to właściwy fundament dla świadomych decyzji bez dokładania walut i ekranów.

## 2.4. Corruption

Dokument MVP określa Corruption jako wspierający zapis dominacji, nie czwartą ścieżkę mutacji. Bazowy bonus szybkości ataku wynosi `+20%` na aktywnej ziemi, a od progu `70%` staje się globalny. Specjalizacje mają zmieniać sposób wykorzystywania skażonej przestrzeni, ale nie zastępować buildów Lewiatana.

## 2.5. Gate Fortifications — zmiana względem pierwotnego MVP

**Sprzeczność dokumentacyjna:** pierwotny GDD zakładał brak napraw i upgrade'ów Bramy. Późniejszy `prd/prd-004-gate-fortifications.md` świadomie zmienia tę decyzję i wprowadza osobny tor progresji:

- Gate Draft przy `3:00`, `6:00`, `9:00`, `12:00`;
- wybór 1 z 3 kart;
- dziewięć fortyfikacji, Rank I–III;
- maksymalnie cztery wybory w runie;
- trwałe Ascension posiadanych fortyfikacji po pierwszym osiągnięciu `90%` Corruption;
- oczekiwany udział Gate damage około `10–25%`;
- brak rerolli i brak oddzielnej waluty.

**Stan faktyczny:** zakres Gate Fortifications jest już zaimplementowany, mimo że `package.json` nadal ma wersję `0.4.0`, a `STATUS.md` opisuje M60 — ręczną bramkę balansową — jako planowaną.

**Wniosek:** przy analizie aktualnej gry źródłem prawdy jest implementacja Gate Fortifications. Pierwotny zapis „Brama nie ma upgrade'ów” jest historyczną intencją, zastąpioną przez PRD 004.

## 2.6. Docelowa tożsamość balansu

Gra powinna być:

- prosta wejściowo: ruch i wybór kart;
- głęboka przez zależności i pozycjonowanie;
- hojna w poczuciu wzrostu mocy, lecz rygorystyczna wobec złego planu;
- czytelna: każda śmierć powinna mieć rozpoznawalną przyczynę;
- trudna przez skład presji i przestrzeń, nie przez ukryte mnożniki HP;
- regrywalna dzięki sześciu głównym archetypom, trzem specjalizacjom Corruption i różnym wzorcom Bramy;
- odporna na jedną pętlę, która jednocześnie daje damage, healing, max HP, miniony i Corruption.

---

## 3. Current Game Model

## 3.1. Pętla runu

Faktyczny przepływ rozgrywki:

1. Lewiatan pojawia się przy Wrotach na mapie `2400 × 1600`.
2. Gracz porusza się z bazową prędkością `260 px/s`.
3. Auto-attack wybiera najbliższy legalny cel w zasięgu `200`, zadaje `30` raw damage i ma cooldown `560 ms`.
4. Zabici przeciwnicy pozostawiają Souls i Corruption.
5. Souls są zbierane przy kontakcie `48 px`, przyciągane w promieniu `230 px` z prędkością `420 px/s` i koalescowane po osiągnięciu miękkiego limitu obiektów.
6. Po osiągnięciu kosztu poziomu gra pauzuje i pokazuje 3 karty.
7. Przy `3/6/9/12 min` przed opening wave uruchamia się Gate Draft.
8. Przy pierwszym przekroczeniu 5% Corruption wybierana jest specjalizacja.
9. Nowe role i umiejętności wrogów pojawiają się w kolejnych fazach.
10. Przy 14:00 pojawia się Gabriel. Jego śmierć natychmiast kończy run zwycięstwem.
11. Porażka następuje po utracie całego HP Lewiatana albo Wrót.

## 3.2. Bazowy model gracza

| Parametr | Stan obecny | Źródło |
|---|---:|---|
| Max HP Lewiatana | `420` | `RunScene` / konfiguracja `RunSession` |
| Max HP Wrót | `650` | `RunSession.defaultConfig` |
| Prędkość ruchu | `260 px/s` | `RunScene.playerSpeed` |
| Auto-attack damage | `30` | `RunScene.performAutoAttack()` |
| Auto-attack cooldown | `560 ms` | `leviathanBaseAttackCooldownMs` |
| Auto-attack raw DPS | `53,57` | `30 / 0,56` |
| Auto-attack raw DPS na Corruption | `64,29` | efektywne `+20%` szybkości |
| Zasięg auto-attack | `200 px` | `leviathanAttackRange` |
| Ochrona po zwykłym trafieniu | `280 ms` | `leviathanProtectionMs` |
| Incoming damage multiplier — Lewiatan | `0,16` | `playtestBalanceProfile` |
| Incoming damage multiplier — Wrota | `0,22` | `playtestBalanceProfile` |

**Wniosek:** bazowy atak jest wystarczający do nauki pierwszych dwóch ról, ale późna moc pochodzi niemal całkowicie z autonomicznych systemów. Globalny mnożnik obrażeń przychodzących sprawia, że nominalne liczby w definicjach wrogów nie mogą być oceniane bez skalowania.

## 3.3. Progresja Souls

**Stan obecny:** `soulsRequiredForLevel(level)` używa wzoru:

```text
cost(L → L+1) = 35 + 31 × (L − 1)
```

gdzie `L` jest aktualnym poziomem. Reward przeciwnika jest liczony jako:

```text
finalSouls = max(1, floor(baseSouls × 0.65))
```

Przykładowe koszty skumulowane:

| Osiągany poziom | Koszt ostatniego przejścia | Souls skumulowane od poziomu 1 |
|---:|---:|---:|
| 2 | 35 | 35 |
| 5 | 128 | 326 |
| 10 | 283 | 1431 |
| 14 | 407 | 2873 |
| 16 | 469 | 3780 |
| 20 | 593 | 5966 |
| 24 | 717 | 8648 |

Czysty pełny build ma 15 rang i kończy się na poziomie 16. Kanoniczna hybryda w testach ma 12 rang bazowych plus kartę hybrydową i kończy się na poziomie 14.

## 3.4. System ofert

**Stan obecny:** pierwsza oferta zawiera rdzenie `Devouring Maw`, `Grasp of the Abyss`, `Infernal Spines`. Przed pierwszym Awakens chroniony jest przynajmniej jeden natychmiast funkcjonalny slot, a leading path dostaje preferencję. Legalna hybryda jest gwarantowana najpóźniej w trzeciej ofercie od odblokowania. Hybrydy nie liczą się do progów 4/10.

**Dodatni element:** system ogranicza martwe karty bez dokładania rerolli.

**Ryzyko:** remis leading path jest rozstrzygany stałą kolejnością i faworyzuje Gluttony.

## 3.5. Trzy ścieżki mocy

### Gluttony

- egzekucja zwykłych wrogów;
- sustain przez Feast;
- trwały max HP przez Bottomless;
- AoE po Devour przez Rupture;
- dodatkowy atak z tyłu przez Second Mouth;
- capstone Endless Maw co czwarty atak.

### Abyss

- wielokrotne macki;
- wysoki zasięg;
- pull i kontrola tłumu;
- możliwość skupienia wielu ramion na jednym celu;
- capstone Beneath All Things.

### Hellspawn

- losowe narodziny larw po śmierci;
- pasożyty i infekcja;
- stałe Infernal Spines;
- eksplozje minionów;
- pasywny Broodmother;
- capstone Father of Vermin zwiększający liczbę narodzin.

## 3.6. Hybrydy

- `Feeding Tentacles`: regularne trafienia macek stają się Devour.
- `Brood Feast`: Devour ma 50% szansy stworzyć larwę.
- `Tentacled Brood`: trafienia macek infekują; śmierć celu rodzi Hellspawna.

Hybrydy są legalne przy `3 + 3` punktach odpowiednich ścieżek i wymagają właściwych rdzeni.

## 3.7. Corruption

Mapa ma `60 × 40 = 2400` komórek po `40 px`. Progi odpowiadają:

| Pokrycie | Komórki | Etap |
|---:|---:|---|
| 5% | 120 | Blood Soil / wybór specjalizacji |
| 20% | 480 | Living Hell |
| 40% | 960 | Infernal Growth |
| 70% | 1680 | Hell Claims All |
| 90% | 2160 | Gate Ascension |

Etap zależy od maksymalnego historycznego pokrycia i nie spada po purge. Od 70% efekty specjalizacji i bazowy bonus ataku są globalne. Exorcism może lokalnie wyłączać Corruption oraz narodziny/aktywność pomiotu, ale nie wyłącza Gate Fortifications.

## 3.8. Gate Fortifications

W standardowym runie są cztery wybory. Pierwszy draft pokazuje trzy nowe karty. Kolejne gwarantują legalny upgrade posiadanej karty, nową kartę i wildcard, o ile takie kategorie istnieją. Oddzielny strumień RNG zapewnia deterministyczność bez wpływania na oferty Lewiatana.

Dziewięć systemów obejmuje:

- stały DPS obszarowy — Hellfire Moat;
- priorytetowy ranged burst — Infernal Artillery;
- pull — Chains of Damnation;
- healing/ward — Soul Furnace;
- kontratak — Flames of Retaliation;
- panic knockback — Infernal Pulse;
- stały ranged DPS — Demonic Battlements;
- okresową egzekucję fodderu — Maw Beneath the Gate;
- uniwersalną amplifikację — Brand of Ruin.

## 3.9. Przeciwnicy i presja

Role mają stałe statystyki. Gra nie stosuje ciągłego mnożnika HP w czasie; trudność rośnie przez:

- nowe role;
- cięższy skład wagowy;
- większe grupy;
- krótsze interwały spawnów;
- opening/peak waves;
- role caps i zastępstwa;
- umiejętności specjalne;
- speed multiplier fazy;
- równoległą ochronę dwóch celów.

To właściwy model dla czytelnego survivor-like. Nie wymaga dodawania ciągłego HP scalingu.

## 3.10. Techniczne limity wpływające na balans

| Profil | Wrogowie | Souls | Brood | Projektyle | Strefy | Impy | Riftype | Spikes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Desktop | 96 | 144 | 24 | 96 | 24 | 6 | 4 | 6 |
| Mobile | 60 | 96 | 18 | 64 | 16 | 4 | 2 | 3 |

Od 6:00 dodatkowo obowiązuje limit aktywnych stref per kategoria: desktop `2`, od 9:00 `3`; mobile `1`, od 9:00 `2`.

**Wniosek:** build Hellspawn i późne fale nie mogą być balansowane wyłącznie według nominalnych spawnów. Po osiągnięciu limitu moc przechodzi z „ile powstaje” na „jak długo slot jest zajęty” oraz „jak szybko build zwalnia cap”. Mobile potrzebuje osobnych celów populacji, ale nie osobnych zasad kart.

---

## 4. Current Balance Problems

## 4.1. Tabela priorytetów

| Priorytet | Problem | Dowód w repozytorium | Skutek |
|---|---|---|---|
| P0 | Templar jako regularny dla Devour | `EnemyDefinitions.isEliteEnemyRole()` vs `DevouringMaw.getDevourTargetClass()` | darmowa egzekucja frontlinera i fodder z fallbacków |
| P0 | Gabriel jako elite | `RunScene.getDevourTargets()` | zawyżone obrażenia części Gluttony/Abyss |
| P0 | Feeding uruchamia pełny Devour per trafienie | `Hybrids.resolveHybridTentacleHit()` + `RunScene.applyTentacleHits()` | wielokrotny heal, max HP, Rupture i Brood Feast |
| P0 | Rupture per ofiara | `RunScene.recordDevourKill()` | eksplozje skalują się kwadratowo z liczbą ofiar i gęstością |
| P0 | Bottomless bez limitu | `RunSession.recordDevoured()` | nieograniczony EHP i procentowy sustain |
| P0 | Test XP bez walki | `ProgressionTrace.ts` | fałszywe poczucie potwierdzonego pacingu |
| P1 | Infernal Spines R3 | `Hellspawn.getInfernalSpinesProfile()` | jedna ranga dominuje resztę ścieżki |
| P1 | Abyss burst i boss focus | `Abyss.getTentacleProfile()` | wysoki DPS + zasięg + CC bez wyraźnej ceny |
| P1 | Father of Vermin triple spawn | `BroodSystem.handleEnemyDeath()` | natychmiastowy cap i snowball |
| P1 | Soul Furnace sustain | `SoulFurnaceRuntime` / Gate values | możliwa obowiązkowa karta obronna |
| P1 | Brand uniwersalny | `BrandOfRuin.isBrandOfRuinEligibleSource()` | mnoży prawie każdy dobry build i większość Gate damage |
| P1 | Battlements R3 słabsze od R2 | `GateUpgrades.ts` | upgrade może być matematycznie negatywny |
| P1 | Pulse od środka Bramy | `InfernalPulseRuntime.advance()` | opis roli nie odpowiada rzeczywistemu zasięgowi |
| P1 | Gabriel 3000 HP | `Gabriel.ts` | druga faza może nie zaistnieć |
| P1 | skok late spawn rate | `CrusadeDirector.ts` | po naprawie exploitów może powstać ściana nie do przejścia |
| P1 | leading-path tie bias | `RunSession.getLeadingPath()` | Gluttony częściej otrzymuje chroniony slot |
| P2 | niska kara telegraphów | `EnemyAbilities.ts` × multiplier 0,16 | unikanie bywa mało wartościowe |
| P2 | boss Souls po zwycięstwie | `RunScene` / `Gabriel.ts` | zanieczyszcza metryki bez wpływu na run |

## 4.2. Dlaczego Feeding Tentacles jest krytycznym dominant strategy

Maksymalny bieżący profil macek:

- `4` macki;
- `64` damage każda;
- cooldown `1220 × 0,70 = 854 ms` dzięki Eyes R3;
- do czterech niezależnych celów.

Feeding Tentacles zmienia każde trafienie regularnego celu w egzekucję i wyłącza pull. Przy pełnej dostępności celów:

```text
4 / 0,854 s = 4,68 Devour/s
z aktywną Corruption: 4,68 × 1,20 = 5,62 Devour/s
```

Z Bottomless R3:

```text
5,62 / 4 × 48 ≈ 67,4 max HP/s
```

Z Feast R3:

```text
5,62 × 30 ≈ 168,6 healing/s przed overhealem
```

Z Rupture R3:

```text
5,62 × 62 ≈ 348,5 raw AoE DPS na każdy cel w promieniu 150
```

To nie jest „mocna synergia”, tylko multiplikacja czterech systemów przez częstotliwość innej ścieżki. Żaden tuning przeciwników nie może sprawiedliwie obsłużyć jednocześnie takiej hybrydy i buildów bez niej.

## 4.3. Nieograniczony max HP jako problem systemowy

Bottomless nie tylko zwiększa pasek życia. Wzmacnia:

- Feast pośrednio, bo większy pasek pozwala nie marnować leczenia;
- Crimson regen (`% max HP/s`);
- Crimson death heal (`% max HP`);
- Awakens heal (`12% max HP`);
- Ascendant heal (`10% max HP`);
- efektywną wartość redukcji obrażeń Crimson.

Przy globalnym Crimson current damage multiplier `0,70` każde `+100 max HP` odpowiada około `+142,9 effective HP` przeciwko obrażeniom Lewiatana. Bez capu gracz może przekroczyć dowolną zakładaną krzywą zagrożenia.

## 4.4. Problem Hellspawn: pozytywne sprzężenie zależne od przewagi

Hellspawn działa przez kill-chain:

```text
więcej zabójstw → więcej larw/pasożytów/Hellspawnów → więcej DPS → jeszcze więcej zabójstw
```

Gdy build jest z przodu, Father of Vermin dodaje do każdej śmierci trzy próby narodzin oprócz bazowych proców. Gdy build jest z tyłu, ma mniej śmierci i traci główne źródło mocy. Powstaje jednocześnie snowball zwycięstwa i soft-lock przegranej.

Stabilizatorami są Broodmother i Infernal Spines, ale Spines R3 ma tak duży skok, że zamiast stabilizatora staje się samodzielnym silnikiem obrażeń.

## 4.5. Problem Abyss: zbyt wiele zalet w jednym pakiecie

Maksymalny Grasp:

```text
4 × 64 / 0,854 s ≈ 299,8 raw DPS
```

Na aktywnej Corruption:

```text
299,8 × 1,20 ≈ 359,7 raw DPS
```

Jednocześnie ma:

- zasięg bazowy do `420`;
- do `483` przy lokalnym Abyssal range;
- do `546` po globalnym 70%;
- pull do `68 px` regularnie i 30% tej wartości na elitach;
- możliwość skupienia wielu macek na jednym celu;
- Beneath All Things do ośmiu celów.

Różnica pomiędzy „bezpiecznie i niezawodnie” a „najwyższy skupiony DPS” jest zbyt mała.

## 4.6. Problem Gate: system nieprzetestowany liczbowo

`STATUS.md` i `ROADMAP.md` wprost wskazują, że M60 — ręczna bramka balansu Gate — pozostaje niewykonana. M59 potwierdza gotowość techniczną, assety i performance, ale nie równowagę dziewięciu kart.

Największe ryzyka:

- Soul Furnace może odwrócić główny warunek porażki;
- Brand wzmacnia wszystko, więc jest zawsze użyteczny;
- Rank III jednej karty pochłania trzy z czterech draftów i musi mieć wyraźny, ale nie automatyczny payoff;
- cztery Rank I muszą być konkurencyjne wobec jednego R3 + R1;
- Ascension 90% może znacząco zmienić ranking kart pod koniec runu.

## 4.7. Problem bossa

Gabriel ma poprawne fundamenty fairness:

- telegraphy `1000–1500 ms`;
- egzekucja i displacement są ignorowane;
- druga faza przy połowie HP;
- purge Corruption;
- eskorty kontrolowane limitem populacji;
- ataki możliwe do uniknięcia ruchem.

Jednak `3000 HP` jest niewystarczające wobec obecnej mocy późnych buildów, a błędna klasa dodatkowo wzmacnia Gluttony/Abyss. Boss może umrzeć zanim purge, escort i beam stworzą finałową próbę.

## 4.8. Problem końcowej presji

Obecna zmiana desktop:

```text
Inquisition sustained ≈ 3,14 wroga/s
Holy War Machine ≈ 4,56 wroga/s
Last Crusade ≈ 6,81 wroga/s
```

To wzrost około `+45%`, a następnie `+49%`, przed opening i peak waves. Obecne dominant strategies mogą maskować ten skok. Po ich ograniczeniu late game musi zostać lekko wygładzony, inaczej poprawne buildy zostaną ukarane za naprawę exploitów.

---
## 5. Target Balance Philosophy

## 5.1. Główna zasada: moc z decyzji, nie z pojedynczego mnożnika

Docelowy balans powinien nagradzać gracza za złożenie spójnego zestawu narzędzi, a nie za znalezienie jednej karty, która samodzielnie rozwiązuje obrażenia, kontrolę i przeżywalność.

Każda z trzech ścieżek powinna mieć wyraźną przewagę i równie wyraźny koszt:

| Ścieżka | Główna przewaga | Naturalny koszt | Co ma sprawdzać gracza |
|---|---|---|---|
| Gluttony | egzekucja zwykłych celów, leczenie, bliska dominacja | słabsza konwersja mocy przeciw elitom i bossowi, konieczność wejścia w zagrożenie | wybór momentu wejścia w hordę i zarządzanie źródłami pożarcia |
| Abyss | zasięg, skupiony DPS, kontrola przestrzeni | brak własnej regeneracji, podatność na tłumienie Exorcista, zależność od pozycjonowania | priorytety celów i utrzymywanie bezpiecznej geometrii |
| Hellspawn | presja mapy, efekt kuli śnieżnej po zabójstwach, rozproszony DPS | czas rozruchu, limit aktywnych jednostek, podatność na suppress i straty w czasie dojścia | inicjowanie łańcucha zabójstw i utrzymywanie tempa |

Hybrydy mają łączyć dwie słabości w nowy styl gry, ale nie mogą jednocześnie przejmować pełnego outputu obu ścieżek. Szczególnie ważne jest ograniczenie liczby efektów „za każdą ofiarę”, które mogą zostać uruchomione przez jeden wielocelowy atak.

## 5.2. Budżet mocy pojedynczego wyboru

**Rekomendacja:** zwykły wybór rangi powinien zwiększać realną skuteczność całego buildu najczęściej o około `8–18%`, zależnie od warunkowości. Większy skok jest dopuszczalny dla:

- pierwszego odblokowania rdzenia ścieżki;
- Awakens;
- jednorazowej hybrydy wymagającej `3 + 3` punktów;
- Ascendant;
- Rank III, jeżeli wcześniejsze poziomy świadomie przygotowywały ten payoff.

Skok powyżej około `35–40%` całkowitej mocy powinien być wyjątkowy i czytelny. Obecny `Infernal Spines R2 → R3`, dający około `+273%` maksymalnego DPS samej umiejętności, przekracza ten budżet wielokrotnie.

## 5.3. Rozdzielenie rodzajów mocy

Nominalny DPS nie może być jedynym kryterium. Do oceny każdej zdolności należy stosować co najmniej sześć wymiarów:

1. **DPS skupiony** — wartość przeciw pojedynczemu odpornemu celowi.
2. **Przepustowość hordy** — ilu przeciwników może zostać usuniętych w jednostce czasu.
3. **Niezawodność** — jak często zdolność faktycznie znajduje cel i trafia.
4. **Bezpieczeństwo** — jaki dystans i ryzyko są wymagane do uzyskania maksymalnej wartości.
5. **Kontrola** — pull, slow, knockback, blokowanie podejścia do Bramy.
6. **Skalowanie warunkowe** — zależność od zabójstw, zagęszczenia, Corruption, pozycji lub innej inwestycji.

W praktyce oznacza to, że bezpieczny, dalekosiężny i automatyczny Abyss nie powinien mieć tego samego surowego DPS co rozwiązanie wymagające kontaktu, a pełna egzekucja zwykłych wrogów nie powinna dodatkowo generować najwyższego AoE i najwyższej regeneracji.

## 5.4. Ograniczanie dodatnich sprzężeń zwrotnych

W grze survivor dodatnie sprzężenie jest potrzebne: większa moc daje więcej zabójstw, więcej Souls i kolejne ulepszenia. Musi jednak posiadać hamulce.

Docelowe hamulce:

- limit maksymalnego bonusu HP z Bottomless Stomach;
- jeden efekt Ruptured Belly na serię ataku, nie na każdą ofiarę;
- współdzielony limit egzekucji Feeding Tentacles;
- twardy limit aktywnego pomiotu;
- brak rekurencji eksplozji `broodExplosion`;
- mniejsza konwersja obrażeń autonomicznych przeciw Gabrielowi;
- malejąca wartość nadmiarowych trafień macek w tego samego bossa;
- Gate jako `10–20%` skuteczności runu, a nie samodzielny warunek zwycięstwa.

## 5.5. Trudność przez skład i zachowanie, nie przez niewidzialne HP

Repozytorium już ma właściwy fundament: kolejne fazy dodają Longbowmenów, Templarów, Priestów, Exorcistów, Paladinów i Siege Engines, z limitami ról i telegraphami. Należy wzmacniać ten model zamiast dodawać ciągły mnożnik HP zależny od czasu.

**Rekomendacja:**

- zachować nominalne HP zwykłych przeciwników jako punkt startowy;
- stroić napór głównie przez kompozycję, interwał fal, rozmiar grupy i peak waves;
- ewentualne korekty HP wykonywać tylko per archetyp, gdy jego rola nie działa;
- nie wprowadzać globalnego `enemyHp *= f(time)` w pierwszym pakiecie zmian.

Dzięki temu gracz może nauczyć się, ile mniej więcej wytrzymuje dany typ wroga, a rosnąca trudność pozostaje czytelna wizualnie.

## 5.6. Fairness jako budżet reakcji

Atak jest sprawiedliwy, kiedy gracz może:

- zauważyć źródło;
- zrozumieć obszar zagrożenia;
- podjąć ruch przed trafieniem;
- po błędzie odzyskać kontrolę, o ile nie powtarza błędu natychmiast.

Docelowe progi dla bazowego Lewiatana `420 HP`:

| Rodzaj zagrożenia | Docelowa strata HP po wszystkich globalnych mnożnikach |
|---|---:|
| zwykły, słabo sygnalizowany kontakt/hit | zwykle `≤ 4% max HP` |
| dobrze sygnalizowana umiejętność elity | zwykle `4–7% max HP` |
| główna umiejętność Gabriela | zwykle `4–8% max HP` |
| skumulowane obrażenia w 1 s bez wyraźnego błędu pozycjonowania | `≤ 18% max HP` |
| kara za pozostanie w telegraphie/strefie przez kilka ticków | może przekroczyć `18%`, jeśli istnieje czytelna droga ucieczki |

Te wartości nie oznaczają, że śmierć ma być powolna. Otoczenie, slow i kilka nakładających się źródeł mogą szybko zabić, ale przyczyna powinna być rozpoznawalna.

## 5.7. Brama jako drugi tor decyzji, nie druga gra

Gate Fortifications powinny:

- stabilizować wybrany problem buildu;
- tworzyć lokalną strefę mocy wokół celu obrony;
- zachęcać do powrotu pod Bramę bez wymuszania kampienia;
- odpowiadać za przeciętnie `10–20%` zabójstw/obrażeń w zwycięskim runie;
- nie przekraczać `30%` mediany wkładu bez alarmu balansowego;
- nie pozwalać wygrać poprzez bezczynne krążenie wokół Bramy.

Pierwszy draft powinien oferować co najmniej jedną opcję ofensywną, jedną kontrolną lub sustain i jedną kartę dowolną. To nie dodaje nowej waluty ani rerolli; jedynie chroni run przed trzema kartami rozwiązującymi ten sam problem.

## 5.8. Kolejność strojenia

Balans należy wdrażać warstwami:

1. poprawić klasyfikacje i wielokrotne procowanie;
2. dodać wiarygodny pomiar realnej progresji;
3. ustawić ekonomię Souls i tempo poziomów;
4. dopiero wtedy stroić DPS ścieżek;
5. następnie skorygować końcowe fale;
6. na końcu ustawić Gabriela i Gate na podstawie prawdziwego outputu buildów.

Zmiana wszystkiego jednocześnie uniemożliwi ustalenie, która korekta poprawiła albo pogorszyła run.

---

## 6. Run Pacing & Difficulty Curve

## 6.1. Docelowa struktura 15-minutowego runu

| Czas | Faza doświadczenia | Docelowy stan gracza | Główne zagrożenie | Kryterium jakości |
|---:|---|---|---|---|
| `0:00–1:30` | wejście i pierwsza obietnica mocy | rdzeń ścieżki, poziom około `2–3` | Penitents/Crusaders, nauka ruchu i zasięgu | pierwszy level-up nie później niż około `0:55`; gracz rozumie wybraną broń |
| `1:30–3:00` | budowanie tożsamości | 2–4 inwestycje w dominującą ścieżkę | Longbow/Templar zaczynają różnicować pozycjonowanie | build ma rozpoznawalny styl przed pierwszym Gate Draftem |
| `3:00–5:30` | pierwsza próba spójności | pierwszy Gate pick; Awakens w oknie `3:30–5:00` | większe grupy i presja z dystansu | żadna ścieżka nie wymaga konkretnej karty Bramy, aby przeżyć |
| `5:30–8:30` | środek i możliwość hybrydy | zwykle 8–12 wyborów; hybryda może wejść około `5:30–8:00` | Priest/Exorcist wprowadzają kontrę na pasywne snowballing | słabszy start nadal można uratować decyzjami |
| `8:30–11:30` | deklaracja końcowego buildu | drugi/trzeci Gate pick; Ascendant zwykle `9:30–11:30` | Paladin/Siege oraz wieloźródłowa presja | build ma przewagę i słabość; gracz musi priorytetyzować cele |
| `11:30–14:00` | test przepustowości | około 16–22 wyborów; Corruption 70%, część runów zbliża się do 90% | Last Crusade, peak waves | dobry build utrzymuje przestrzeń, przeciętny walczy o kontrolę, zły przegrywa czytelnie |
| `14:00–15:30` | finał | Gabriel + ocalała armia; maks. 24 wybory | boss, eskorty, purge, presja Bramy | zwycięstwo wymaga obrażeń przeciw bossowi i ruchu, nie jednej egzekucji |

## 6.2. Docelowe milestone'y

**Rekomendowane okna telemetryczne:**

| Milestone | P50 | Akceptowalne P10–P90 | Alarm |
|---|---:|---:|---|
| pierwszy level-up | `0:25–0:40` | `0:15–0:55` | P90 > `1:00` lub P10 < `0:10` |
| pierwsza wyraźna tożsamość buildu | `1:45–2:20` | `1:20–2:45` | brak funkcjonalnej kombinacji do `3:00` |
| Awakens | `3:45–4:45` | `3:30–5:00` | mediany ścieżek różnią się > `45 s` |
| pierwsza kwalifikująca się hybryda | `6:15–7:30` | `5:30–8:30` | gwarancja nie pojawia się w 3 ofertach |
| Ascendant dla czystej ścieżki | `10:00–11:15` | `9:30–11:30` | P90 > `12:00` lub P10 < `9:00` |
| pełna czysta ścieżka | `12:45–13:45` | `12:15–14:15` | regularnie przed `11:30` |
| liczba level-upów do Gabriela | `20–22` | `18–24` | < `17` lub > `25` w typowym runie |

Hybryda nie musi mieć Ascendant. Jej payoff powinien wynikać z połączenia dwóch inwestycji `3 + 3` oraz odblokowania unikalnej mechaniki.

## 6.3. Krzywa mocy gracza

Zamiast oczekiwać liniowego DPS, docelowa moc powinna rosnąć schodkowo:

1. **0–3 min:** małe przyrosty i jeden znaczący rdzeń.
2. **3–6 min:** Awakens podnosi przeżywalność i ustanawia kierunek.
3. **6–10 min:** synergie zaczynają mnożyć wartość wcześniejszych wyborów, ale nie powinny jeszcze usuwać całego ekranu bez ryzyka.
4. **10–14 min:** Ascendant lub hybryda pozwala osiągnąć bardzo wysoką przepustowość.
5. **14+ min:** część mocy AoE przestaje wystarczać; liczy się konwersja na elitę/bossa i utrzymanie Bramy.

Docelowy realny output późnego, poprawnego buildu — liczony po faktycznych trafieniach, czasie dojścia minionów i overkillu — powinien mieścić się zwykle w następujących zakresach:

| Miara | Docelowy zakres |
|---|---:|
| efektywny DPS przeciw typowej mieszanej grupie w late game | `300–450` |
| krótkotrwały burst w zagęszczeniu | do około `650` |
| efektywny DPS przeciw Gabrielowi po jego scalarach | `85–160` |
| udział pojedynczego autonomicznego źródła w całym DPS | zwykle `≤ 35%` |
| udział Gate w obrażeniach/zabójstwach | przeciętnie `10–20%` |

To są cele pomiarowe, nie wartości wpisywane bezpośrednio do konfiguracji. Należy je mierzyć po implementacji P0.

## 6.4. Krzywa zagrożenia

Najlepszą miarą presji nie jest sama liczba wrogów na sekundę. Rekomendowany wskaźnik telemetryczny:

```text
Threat Throughput = spawn_rate
                  × weighted_effective_HP
                  × behavior_pressure_factor
```

Gdzie `behavior_pressure_factor` jest wagą wyznaczoną z playtestów, uwzględniającą zasięg, slow, support, atak Bramy i wymuszanie ruchu. Na początku można użyć wartości `1.0` dla Penitenta i kalibrować pozostałe role na podstawie przeżywalności i czasu zajęcia gracza.

Docelowo przyrost presji pomiędzy kolejnymi głównymi fazami powinien wynosić zwykle `15–35%`, a nie około `45–50%` dwa razy z rzędu pod koniec. Duże momenty typu opening/peak mogą chwilowo przekraczać ten zakres, jeśli są czytelne i ograniczone czasowo.

## 6.5. Docelowa trudność faz

### First Crusade — `0:00–3:00`

**Stan obecny:** około `1,59` wroga/s desktop i `1,09` mobile według środka zakresów. Występują Penitent i Crusader.

**Rekomendacja:** zachować. Ta faza ma nauczyć ruchu i umożliwić pierwsze wybory. Po zmianie Souls należy upewnić się, że pierwszy level-up nadal mieści się w oknie celu.

### Consecrated Assault — `3:00–6:00`

**Stan obecny:** około `2,25`/s desktop i `1,67`/s mobile. Dochodzą Longbow i Templar.

**Rekomendacja:** zachować skład i tempo w pierwszej iteracji. Naprawa Templara sama zwiększy realne zagrożenie dla Gluttony, dlatego nie należy równocześnie buffować jego HP.

### Inquisition — `6:00–9:00`

**Stan obecny:** opening, a następnie około `3,14`/s desktop i `2,37`/s mobile. Dochodzą Priest i Exorcist.

**Rekomendacja:** zachować. To właściwy punkt testu mechanicznego: build oparty na Corruption/Hellspawn musi reagować na suppress, a nie tylko zwiększać DPS.

### Holy War Machine — `9:00–12:00`

**Stan obecny:** około `4,56`/s desktop i `3,44`/s mobile. Dochodzą Paladin i Siege.

**Rekomendacja — kandydat pierwszej iteracji:**

```text
desktop: group 6–7 / interval 1.30–1.55 s / opening 14
      →  group 5–6 / interval 1.35–1.65 s / opening 12
      ≈ 4.56/s → 3.67/s

mobile:  group 5–6 / interval 1.45–1.75 s / opening 11
      →  group 4–5 / interval 1.50–1.80 s / opening 10
      ≈ 3.44/s → 2.73/s
```

**Wpływ:** naprawione buildy tracą mniej czasu na niekończący się backlog, ale nadal muszą radzić sobie z cięższym składem.

### Last Crusade — `12:00–14:00`

**Stan obecny:** około `6,81`/s desktop i `4,91`/s mobile, plus peak waves.

**Rekomendacja — kandydat pierwszej iteracji:**

```text
desktop: group 7–9 / interval 1.05–1.30 s / opening 20
      →  group 6–8 / interval 1.15–1.40 s / opening 16
      ≈ 6.81/s → 5.49/s

mobile:  group 6–7 / interval 1.20–1.45 s / opening 15
      →  group 5–6 / interval 1.30–1.55 s / opening 13
      ≈ 4.91/s → 3.86/s
```

Peak waves:

```text
desktop 16 / 18 / 20 → 14 / 16 / 18
mobile  12 / 14 / 16 → 10 / 12 / 14
```

**Wpływ:** końcówka pozostaje szczytem zagęszczenia, ale wzrost jest bardziej stopniowy. Ciężar trudności przenosi się na Paladinów, Siege, Exorcistów i priorytety celów, nie wyłącznie na liczbę ciał.

### Gabriel — od `14:00`

Regularne spawny kończą się około `840 s`, lecz istniejące jednostki i eskorty pozostają. Docelowo boss powinien trwać `45–90 s` dla dobrego buildu i do około `90–130 s` dla przeciętnego zwycięskiego buildu. Run przekraczający `15:45–16:00` powinien być rzadki i zwykle oznaczać niedostateczny single-target lub utratę Bramy.

## 6.6. Snowball i możliwość odrobienia słabego startu

Słabszy początek nie może automatycznie oznaczać przegranej, ponieważ mniejszy DPS daje mniej Souls i pogłębia różnicę. Mechanizmy ratunkowe powinny istnieć w obrębie już zaprojektowanych systemów:

- pierwszy poziom oferuje wyłącznie funkcjonalne rdzenie;
- system chroni slot natychmiast działającej karty;
- kwalifikująca się hybryda jest gwarantowana w ciągu trzech ofert;
- Gate Draft może załatać kontrolę, obrażenia przy Bramie lub sustain;
- healing i transform protection pozwalają przeżyć pojedynczy błąd;
- późne Souls pochodzą z wartościowszych archetypów.

Nie rekomenduje się dynamicznego zwiększania dropów dla przegrywającego gracza w pierwszym pakiecie. Najpierw należy sprawdzić, czy poprawna ekonomia i ochrona ofert wystarczą.

---

## 7. Player Progression

## 7.1. Stan obecny

W `src/run/RunSession.ts` Lewiatan zaczyna na poziomie `1`. Koszt następnego poziomu wynosi:

```text
current cost = 35 + 31 × (currentLevel - 1)
```

Przykładowe koszty:

| Awans | Koszt bieżący | Łącznie od startu |
|---:|---:|---:|
| L1 → L2 | 35 | 35 |
| L4 → L5 | 128 | 326 |
| L9 → L10 | 283 | 1431 |
| L13 → L14 | 407 | 2873 |
| L15 → L16 | 469 | 3780 |
| L19 → L20 | 593 | 5966 |
| L23 → L24 | 717 | 8648 |

Nagrody bazowe przeciwników są następnie skalowane w `src/playtest/BalanceProfile.ts` przez:

```text
soulsRewardMultiplier = 0.65
scaledReward = max(1, floor(baseReward × multiplier))
```

Obecne nagrody po skalowaniu:

| Przeciwnik | Base Souls | Obecnie po `0.65` |
|---|---:|---:|
| Penitent | 20 | 13 |
| Crusader | 30 | 19 |
| Longbow | 32 | 20 |
| Templar | 48 | 31 |
| Priest | 44 | 28 |
| Exorcist | 56 | 36 |
| Paladin | 72 | 46 |
| Siege Engine | 110 | 71 |

**Wniosek:** przy realnym tempie spawnów pojedyncza początkowa grupa może nominalnie finansować kilka pierwszych level-upów, o ile zostanie szybko zabita i zebrana. Tego nie widać w syntetycznym `ProgressionTrace`, który podaje znacznie mniejszy, ręcznie zaprogramowany strumień Souls.

## 7.2. Krytyczna naprawa pomiaru

Przed zatwierdzeniem nowej ekonomii należy stworzyć **integracyjny progression trace**, który uruchamia:

- prawdziwy `CrusadeDirector`;
- rzeczywiste definicje HP i spawnów;
- uproszczony, ale jawny model trafiania dla każdego archetypu buildu;
- prawdziwe dropy i opóźnienie zbierania Souls;
- limity aktywnych jednostek desktop/mobile;
- normalny `RunSession` i generator ofert.

Trace powinien eksportować co 10 sekund:

```text
time,
level,
current_souls,
souls_spawned,
souls_collected,
souls_uncollected,
kills_by_role,
active_enemy_count,
weighted_enemy_ehp,
damage_by_source,
upgrade_choices,
corruption_stage,
gate_rank_state
```

Istniejący `ProgressionTrace` należy zachować jako szybki test reguł ofert, ale nazwać go wyraźnie np. `SyntheticOfferProgressionTrace`, aby nie był traktowany jako dowód balansu walki.

## 7.3. Kandydat nowej krzywej Souls

Po naprawie trace rekomendowany pierwszy kandydat:

```text
soulsRewardMultiplier: 0.65 → 0.20
levelCost(n): 35 + 31n → 65 + 28n
```

Gdzie `n = currentLevel - 1`.

Nowa krzywa kosztów:

| Awans | Proponowany koszt | Proponowane łącznie |
|---:|---:|---:|
| L1 → L2 | 65 | 65 |
| L4 → L5 | 149 | 428 |
| L9 → L10 | 289 | 1593 |
| L13 → L14 | 401 | 3029 |
| L15 → L16 | 457 | 3915 |
| L19 → L20 | 569 | 6023 |
| L23 → L24 | 681 | 8579 |

Nagrody po kandydacie `0.20`:

| Przeciwnik | Obecnie | Proponowane |
|---|---:|---:|
| Penitent | 13 | 4 |
| Crusader | 19 | 6 |
| Longbow | 20 | 6 |
| Templar | 31 | 9 |
| Priest | 28 | 8 |
| Exorcist | 36 | 11 |
| Paladin | 46 | 14 |
| Siege Engine | 71 | 22 |

### Uzasadnienie

- Wyższy koszt pierwszego poziomu zapobiega awansowi po dwóch–trzech pierwszych zabójstwach.
- Niższy mnożnik dropów kompensuje prawdziwą liczbę spawnów.
- Mniejszy przyrost liniowy kosztu (`28` zamiast `31`) pozwala late game nadal dostarczyć `18–24` wybory.
- Wartości zachowują relatywną nagrodę za trudniejsze role, bez dodawania nowych wyjątków.

### Zastrzeżenie

To jest **kandydat do pierwszego testu**, nie wartość do ślepego wdrożenia. Akceptacja następuje tylko, jeżeli prawdziwy trace osiąga milestone'y z sekcji 6.2 dla co najmniej sześciu kanonicznych buildów.

## 7.4. Tempo zbierania Souls

**Stan obecny:** orb ma promień automatycznego kontaktu około `48 px`, magnet około `230 px` i prędkość `420`. Gracz musi przemieszczać się po mapie, ale Souls nie powinny pozostawać trwale niedostępne.

**Rekomendacja:** zachować wartości w pierwszej iteracji. Zanim zwiększy się magnet, należy mierzyć:

- `souls_collected / souls_spawned` w oknach 60-sekundowych;
- medianę czasu od dropu do zebrania;
- liczbę Souls traconych przy końcu runu;
- różnicę między mobile i desktop.

Docelowo poprawny run powinien zbierać przeciętnie `85–95%` wygenerowanych Souls. Spadek poniżej `80%` może oznaczać, że build wymusza nienaturalne kampienie albo mobilne sterowanie utrudnia kolekcję. Stałe `>98%` sugerowałoby, że pozycjonowanie nie ma znaczenia.

## 7.5. Level-up jako decyzja

Obecny model trzech kart, prerequisites, punktów ścieżki, pierwszej oferty z rdzeniami i gwarancji hybrydy ma dobrą strukturę. Nie należy dodawać rerolli, banish ani skip do MVP tylko po to, by łagodzić problemy z balansem kart.

Docelowa jakość ofert:

- co najmniej jedna karta powinna być natychmiast użyteczna;
- nie więcej niż jedna karta w ofercie powinna być „martwa” dla aktualnego stanu;
- karta wzmacniająca dominującą ścieżkę ma być częsta, ale nie gwarantowana w każdym level-upie;
- hybryda jest ważną nagrodą, lecz jej odrzucenie pozostaje decyzją gracza;
- żaden pojedynczy wybór poza rdzeniem nie powinien być konieczny do przeżycia konkretnej minuty.

## 7.6. Awakens, Ascendant i transform recovery

**Stan obecny:**

- Awakens przy `4` punktach ścieżki;
- Ascendant przy `10` punktach i tylko jeden na run;
- Awakens leczy `12% max HP`, daje `900 ms` ochrony, odpycha regularnych o `80`, elity o `20` w promieniu `200`;
- Ascendant leczy `10%`, daje `1200 ms`, odpycha regularnych o `140`, elity o `50` w promieniu `280`;
- oba czyszczą slow;
- ochrona dotyczy Lewiatana, nie Bramy.

**Wniosek:** transformacja jest dobrym zaworem bezpieczeństwa i czytelnym momentem mocy. Leczenie procentowe skaluje się jednak z nieograniczonym Bottomless Stomach.

**Rekomendacja:** zachować wartości transformacji po wprowadzeniu limitu Bottomless. Nie zwiększać leczenia. W telemetryce osobno mierzyć:

- liczbę transformacji uruchomionych przy < `25% HP`;
- obrażenia uniknięte podczas protection;
- liczbę sytuacji, w których Brama ginie podczas modala/transformacji;
- przeżycie gracza w ciągu 10 s po transformacji.

## 7.7. Docelowa liczba wyborów i ukończenie buildu

Pula ma `15` zwykłych ulepszeń po trzy rangi oraz trzy jednorazowe hybrydy. Jeden run nie powinien wypełniać całej puli. Przy `18–24` level-upach gracz może:

- ukończyć czystą ścieżkę do 15 rang i dobrać 3–9 rang pomocniczych; albo
- zbudować hybrydę, inwestując minimum 6 punktów kwalifikujących, jedną kartę hybrydy i 11–17 dalszych rang; albo
- stworzyć szeroki build bez Ascendant kosztem słabszego szczytu.

To zapewnia realny koszt alternatywny. Nie należy zwiększać liczby level-upów do poziomu, w którym każdy dobry run posiada wszystkie kluczowe narzędzia.

---
## 8. Weapons / Skills / Abilities

## 8.1. Bazowy atak Lewiatana

**Stan obecny — `src/scenes/RunScene.ts`:**

```text
damage: 30
cooldown: 560 ms
range: 200 px
raw single-target DPS: 30 / 0.56 = 53.57
raw DPS na aktywnej/globalnej Corruption: 64.29
```

**Rola:** stabilny, automatyczny fundament pozwalający rozpocząć każdy run bez zależności od pierwszej karty.

**Wniosek:** bazowy atak jest wystarczający do szybkiego zabijania Penitentów (`~0,84 s` nominalnego TTK) i Crusaderów (`~1,49 s`), ale nie rozwiązuje elit. Dobrze spełnia rolę pomostu do pierwszego rdzenia.

**Rekomendacja:** zachować `30 / 560 ms / 200 px`. Nie stroić go przed prawdziwym progression trace, ponieważ zmiana bazowego ataku wpływa jednocześnie na tempo Souls wszystkich buildów. W telemetryce oddzielić jego DPS od źródeł mutacji.

---

## 8.2. Gluttony

### 8.2.1. Devouring Maw

**Implementacja:** `src/progression/DevouringMaw.ts`, wywołanie i klasyfikacja celów w `src/scenes/RunScene.ts`.

| Ranga | Stan obecny |
|---:|---|
| R1 | `4800 ms`, zasięg `155`, half-angle `0.55`, do `1` celu; elite `65`, boss `32` raw |
| R2 | `4200 ms`, zasięg `175`, half-angle `0.72`, do `2` celów; elite `90`, boss `45` raw |
| R3 | `3200 ms`, zasięg `210`, half-angle `0.90`, do `3` celów; elite `120`, boss `60` raw |

**Rola:** bliski, kierunkowy zawór przepustowości; regularni przeciwnicy są pożerani niezależnie od bieżącego HP, elity i boss otrzymują stałe obrażenia.

**Mocne strony:** pewna egzekucja fodderu, ignorowanie armor/damage-taken zwykłego celu, uruchamianie efektów Gluttony.

**Słabe strony:** długi cooldown, konieczność wejścia przed cel, niska częstotliwość przeciw bossowi, podatność na błędną klasyfikację celu.

**Problem:** `getDevourTargetClass()` rozpoznaje jako elity tylko Paladina i Siege Engine, mimo że `EnemyDefinitions.isEliteEnemyRole()` zalicza również Templara. Gabriel jest dostarczany jako `elite`.

**Rekomendacja:**

```text
parametry rang: bez zmian
klasyfikacja Templara: regular → elite
klasyfikacja Gabriela: elite → boss
```

Jedynym źródłem prawdy dla standardowych jednostek powinno być `isEliteEnemyRole(role)`. Dla Gabriela należy tworzyć jawny `boss` target. Dodać test parametryzowany obejmujący wszystkie role oraz osobny test Gabriela dla Devour, Endless Maw i Beneath All Things.

**Wpływ:** Gluttony zachowuje wyjątkową skuteczność przeciw hordzie, ale Templar odzyskuje rolę odpornego frontlinera, a boss nie otrzymuje przypadkowo prawie podwójnych wartości.

### 8.2.2. Feast of Flesh

**Stan obecny — `src/progression/Gluttony.ts`:** leczenie `12 / 20 / 30` na pożartą ofiarę; mnożnik `×2` dla elity i `×3` dla bossa.

**Problem:** sama wartość nie jest skrajna przy normalnym Devour. Staje się niekontrolowana, gdy Feeding Tentacles wywołuje pełny efekt dla każdego trafionego celu oraz gdy rośnie max HP i Crimson zapewnia równoległe leczenie procentowe.

**Rekomendacja:**

```text
R1: 12 → 10
R2: 20 → 18
R3: 30 → 26
mnożniki elite/boss: bez zmian
```

Zmiana powinna wejść razem z limitem Feeding i Bottomless. Nie należy oceniać jej osobno. Docelowo Feast ma być aktywnym, zdarzeniowym sustainem, a nie źródłem pełnego paska co sekundę.

### 8.2.3. Bottomless Stomach

**Stan obecny:** co `4` pożarcia zwiększa max HP o `20 / 32 / 48`, bez limitu; aktualny procent zdrowia zostaje zachowany.

**Problem:** przy czystym Devour R3 teoretyczny przyrost wynosi około `11,25 max HP/s`. Feeding Tentacles może podnieść to do około `56,2/s`, a z +20% attack speed do około `67,4/s`. Bonus następnie mnoży Crimson regen/death heal i healing transformacji.

**Rekomendacja:**

```text
próg: co 4 devours → co 6 devours
R1 bonus: +20 → +16; cap bonusu +120
R2 bonus: +32 → +24; cap bonusu +210
R3 bonus: +48 → +32; cap bonusu +300
maksymalne HP przy R3 i bazie 420: 720
zachowanie aktualnego procentu HP: pozostaje
```

Przy awansie rangi cap powinien wzrastać, ale już zdobyty bonus nie może się przeliczać wstecz. HUD powinien pokazywać `devours do kolejnego wzrostu` i `bonus HP / cap`, aby gracz rozumiał mechanikę.

**Wpływ:** Gluttony nadal może być najtrwalszą ścieżką. Maksymalnie `720 HP` daje wyraźną transformację, ale nie pozwala nieskończenie zwiększać wszystkich efektów procentowych.

### 8.2.4. Ruptured Belly

**Stan obecny:** każda pożarta ofiara osobno tworzy eksplozję `28 / 44 / 62` w promieniu `90 / 120 / 150`; R3 tworzy Corruption. Jedna wielocelowa akcja może więc wygenerować kilka pełnych, nakładających się eksplozji.

**Rekomendacja:** jedna eksplozja na **batch ataku**, z niewielką premią za dodatkowe ofiary:

```text
R1: 28 → 34
R2: 44 → 52
R3: 62 → 76
promienie: bez zmian
bonus za każdą dodatkową ofiarę w batchu: +15%
cap bonusu: +45%
Corruption R3: raz na batch
```

Wzór:

```text
ruptureDamage = baseDamage × min(1.45, 1 + 0.15 × (victims - 1))
```

Przykład R3:

```text
1 ofiara: 76
3 ofiary: 98.8 zamiast obecnych 186 łącznego nakładającego się damage
8 ofiar: 110.2 zamiast obecnych 496
```

**Wpływ:** wielocelowe pożarcie nadal daje satysfakcjonujący payoff, ale nie skaluje AoE liniowo z liczbą egzekucji. Znika główne źródło niekontrolowanego burstu hybrydy.

### 8.2.5. Second Mouth

**Stan obecny:**

| Ranga | Obrażenia | Cooldown | Cele | Maks. raw DPS |
|---:|---:|---:|---:|---:|
| R1 | 42 | 3300 ms | 1 | 12.73 |
| R2 | 48 | 2800 ms | 1 | 17.14 |
| R3 | 62 | 2100 ms | 2 | 59.05 |

**Wniosek:** R1 i R2 są mało atrakcyjne wobec inwestycji w rdzeń, a R3 wykonuje duży skok. Zdolność jest jednak warunkowa przestrzennie i nie uruchamia pełnego Devour, więc może bezpiecznie dostać łagodniejszą krzywą w górę.

**Rekomendacja:**

| Ranga | Obecnie → proponowane | Maks. DPS obecnie → proponowane |
|---:|---|---:|
| R1 | `42/3300 → 44/3000` | `12.73 → 14.67` |
| R2 | `48/2800 → 54/2500` | `17.14 → 21.60` |
| R3 | `62/2100 → 66/2000`, liczba celów bez zmian | `59.05 → 66.00` |

**Rola docelowa:** pokrycie martwej strefy i dodatkowa przepustowość, nie substytut Devour.

### 8.2.6. Endless Maw — Ascendant Gluttony

**Stan obecny:** co czwarte Devour uruchamia obszarową paszczę z cooldownem `4800 ms`, promieniem `260`, do `8` celów; regularni są egzekwowani, elita otrzymuje `280`, boss `160`.

**Problem:** po naprawie Feeding liczba aktywacji spadnie, ale obecne obrażenia elite/boss są wysokie, a błędna klasa Gabriela dodatkowo je zwiększa.

**Rekomendacja:**

```text
cooldown: 4800 → 5200 ms
max targets/radius/regular execute: bez zmian
elite raw damage: 280 → 220
boss raw damage: 160 → 120
```

Ascendant pozostaje potężnym momentem czyszczenia hordy, lecz nie powinien być najlepszym źródłem single-target.

---

## 8.3. Abyss

### 8.3.1. Grasp of the Abyss

**Implementacja:** `src/progression/Abyss.ts`.

| Ranga | Obecnie damage / base CD | Obecny DPS jednego ramienia | Proponowane damage / base CD | Proponowany DPS jednego ramienia |
|---:|---:|---:|---:|---:|
| R1 | `38 / 1800 ms` | 21.11 | `36 / 1850 ms` | 19.46 |
| R2 | `48 / 1520 ms` | 31.58 | `46 / 1580 ms` | 29.11 |
| R3 | `64 / 1220 ms` | 52.46 | `58 / 1350 ms` | 42.96 |

**Rola:** niezawodne, automatyczne uderzenie z możliwością skalowania liczbą ramion, zasięgiem, celami i pull.

**Problem:** pełny zestaw czterech ramion oraz `Eyes of the Deep R3` daje około `299,8 raw DPS`, zanim zastosuje się +20% attack speed Corruption. Jednocześnie zasięg może dojść do `546 px`, a trafienia kontrolują grupę.

**Rekomendacja:** zastosować powyższą łagodniejszą krzywą. Nie odbierać Abyss tożsamości dalekiego, stabilnego DPS; zmniejszyć wyłącznie nadmiar wynikający z nakładania kilku mnożników.

### 8.3.2. Many-Armed Horror

**Stan obecny:** liczba ramion rośnie do `2 / 3 / 4`; logika rozdziela je pomiędzy cele zależnie od koordynacji, a nadmiar może uderzyć ten sam cel.

**Rekomendacja:** liczba ramion bez zmian. To najczytelniejsza fizyczna transformacja i główna inwestycja w AoE. Wprowadzić jedynie regułę bossa:

```text
pierwsze ramię przeciw bossowi: 100% damage
każde kolejne ramię w tym samym volleyu: 40% damage
```

Przy proponowanym R3 cztery ramiona zadają bossowi `58 + 3×23.2 = 127.6` na volley zamiast `232`. Przeciw hordzie każde ramię nadal zadaje pełne obrażenia.

### 8.3.3. Drag Them Below

**Stan obecny:** pull rośnie `34 / 50 / 68 px`, obejmuje do `2 / 3 / 4` celów; elity otrzymują `30%` przesunięcia, boss `0`.

**Rola:** kontrola i zagęszczanie wrogów pod AoE, kosztem przyciągania ich bliżej Lewiatana.

**Rekomendacja:** bez zmian. To dobrze zdefiniowany trade-off. W testach mierzyć nie tylko liczbę pulli, ale liczbę obrażeń otrzymanych w `1.5 s` po pullu; jeżeli karta zwiększa śmiertelność początkujących bez wzrostu skuteczności dobrych graczy, poprawić opis/telegraph, niekoniecznie liczby.

### 8.3.4. Abyssal Reach

**Stan obecny:** bazowy zasięg `210` rośnie o `70 / 140 / 210`, do `420`; Abyssal Dominion daje `×1.15`, a globalna wersja `×1.30`, co pozwala osiągnąć `483 / 546 px`.

**Rekomendacja:** bez zmian. Zasięg jest głównym powodem, dla którego surowy DPS Abyss powinien być niższy od kontaktowych buildów. Należy tylko mierzyć odsetek czasu bez celu — jeśli spada praktycznie do zera już na R1, wyższe rangi mogą być pozornym wyborem.

### 8.3.5. Eyes of the Deep

**Stan obecny:** każda ranga zwiększa liczbę niezależnych celów i zmniejsza cooldown o `10%`; przy trzech rangach mnożnik cooldownu wynosi `0.70`.

**Rekomendacja:**

```text
cooldown reduction per rank: 10% → 7%
R3 multiplier: 0.70 → 0.79
funkcja rozdzielania celów: bez zmian
```

W połączeniu z proponowanym Grasp R3 maksymalny dense-pack DPS spada:

```text
4 × 64 / (1.22 × 0.70) = 299.77
→
4 × 58 / (1.35 × 0.79) ≈ 217.53
```

Na aktywnej Corruption jest to około `261`, nadal bardzo wysoka i niezawodna wartość.

### 8.3.6. Beneath All Things — Ascendant Abyss

**Stan obecny:** cooldown `6200 ms`, acquisition `420`, promień `140`, do `8` celów; regular `180`, elite `260`, boss `180`; pull regular `105`, elite `31.5`, boss `0`.

**Problem:** obecnie Gabriel dostaje klasę elite i `260`. Nawet po poprawce zdolność jest jednocześnie masowym burstem, kontrolą i mocnym single-target.

**Rekomendacja:**

```text
cooldown: 6200 → 7000 ms
regular damage: 180 → 160
elite damage: 260 → 210
boss damage: 180 → 120
max targets/range/pull: bez zmian
```

**Wpływ:** Ascendant zachowuje spektakularny reset przestrzeni, ale boss nie jest testowany głównie przez automatyczny proc.

---

## 8.4. Hellspawn

### 8.4.1. Infernal Spines

**Implementacja:** `src/progression/Hellspawn.ts`.

| Ranga | Obecnie | Obecny maks. DPS | Proponowane | Proponowany maks. DPS |
|---:|---|---:|---|---:|
| R1 | `38`, `2300 ms`, 1 cel | 16.52 | `40`, `2200 ms`, 1 cel | 18.18 |
| R2 | `48`, `1750 ms`, 2 cele | 54.86 | `48`, `1650 ms`, 2 cele | 58.18 |
| R3 | `64`, `1250 ms`, 4 cele | 204.80 | `58`, `1350 ms`, 3 cele | 128.89 |

**Rola:** natychmiast działający rdzeń Hellspawn i źródło zabójstw potrzebnych do uruchomienia gniazda.

**Problem:** R3 daje około `+273%` maksymalnego DPS wobec R2. To czyni wcześniejsze rangi przygotowaniem do jednej obowiązkowej karty i może pozwolić Hellspawn ominąć własny koszt rozruchu.

**Rekomendacja:** wzmocnić R1/R2 i ograniczyć R3 zgodnie z tabelą. Zdolność nadal ma świetne AoE, lecz różnica pomiędzy rangami staje się przewidywalna.

### 8.4.2. Brood Within

**Stan obecny:** szansa powstania larwy przy kwalifikującej się śmierci `0.28 / 0.38 / 0.55`; larwa dojrzewa około `1100 ms`; śmierć z provenance `broodExplosion` nie rekurencjonuje.

**Rekomendacja:**

```text
R1: 0.28 → 0.25
R2: 0.38 → 0.38
R3: 0.55 → 0.50
```

R2 pozostaje punktem efektywności, a R3 dostarcza stabilności, nie prawie gwarantowanego proca. Limity aktywnego pomiotu pozostają głównym hamulcem.

### 8.4.3. Parasitic Birth

**Stan obecny:** pasożyty żyją około `3 s`, poruszają się z prędkością `245`, zadają jeden hit `19 / 26 / 33`, a szansa infekcji wynosi `0.35 / 0.60 / 0.85`; liczba pasożytów rośnie wraz z rangą.

**Rekomendacja:** bez zmian w P0/P1. Umiejętność jest warunkowa: wymaga trupa, dojścia i znalezienia nosiciela. W telemetryce mierzyć `spawned → hit → infected → infected target killed`, aby odróżnić efekt wizualny od realnej wartości.

### 8.4.4. Broodmother

**Stan obecny:** okresowo tworzy Hellspawna z cooldownem `6500 / 5000 / 3400 ms` i zwiększa limit pomiotu.

**Rekomendacja:** bez zmian. Jest to stabilizator słabego kill chainu, ale nie powinien samodzielnie wypełniać limitu. Po zmianie Father of Vermin sprawdzić udział Broodmother w spawnach; cel `15–35%` całej produkcji Hellspawnów w buildzie opartym na tej karcie.

### 8.4.5. Living Carcass

**Stan obecny:** śmierć Hellspawna zadaje `28 / 46 / 68` w promieniu `65 / 90 / 120`; wyższe rangi tworzą Corruption o parametrach `45 / 80 / 120`. Eksplozja nie uruchamia kolejnej Brood Within.

**Rekomendacja:** bez zmian w pierwszym baseline. Mechanika ma naturalny koszt — wymaga śmierci miniona — i zabezpieczenie przed rekurencją. Alarmem będzie udział > `30%` całego DPS buildu lub częste czyszczenie pełnej fali bez obecności Lewiatana.

### 8.4.6. Hellspawn — jednostka

**Stan obecny:** lifetime około `11 s`, speed `145` (`×1.35` na odpowiedniej Corruption), damage `20`, cooldown `700 ms`, czyli do `28.57 raw DPS` podczas kontaktu. Limit non-Imp wynosi zależnie od rang maksymalnie `16` przed Ascendant i `20` po nim; mobile ma dodatkowy cap `18`.

**Problem:** teoretyczny output `16 × 28.57 = 457 DPS` lub `20 × 28.57 = 571 DPS` nie uwzględnia czasu dojścia, overkillu i limitu celów, ale w zagęszczonej końcówce może być osiągalny przez znaczną część czasu.

**Rekomendacja:**

```text
attack damage: 20 → 16
attack cooldown: 700 → 800 ms
engaged DPS jednego miniona: 28.57 → 20.00
lifetime/speed/caps: bez zmian
```

Wartość Hellspawn ma wynikać z liczby, pokrycia mapy i proców śmierci, nie z DPS pojedynczej jednostki porównywalnego z bazowym atakiem Lewiatana.

### 8.4.7. Father of Vermin — Ascendant Hellspawn

**Stan obecny:** przy kwalifikującej się śmierci próbuje dodać larwę, pasożyta i natychmiastowego Hellspawna oprócz bazowych proców Brood/Parasite. Zwykle bardzo szybko dobija do capu.

**Rekomendacja:**

```text
na kwalifikującą się śmierć: larwa + pasożyt + natychmiastowy Hellspawn
→ jeden natychmiastowy Hellspawn
```

Bazowe `Brood Within` i `Parasitic Birth` nadal wykonują własne rzuty. Ascendant zapewnia więc stałą konwersję zabójstwa w armię, ale nie potraja każdego zdarzenia przed uwzględnieniem innych kart.

---

## 8.5. Hybrydy

### 8.5.1. Feeding Tentacles — Gluttony + Abyss

**Stan obecny:** każdy regularny cel trafiony przez Grasp jest traktowany jak pełny Devour, a `recordDevourKill()` uruchamia wszystkie efekty per ofiara. Przy czterech celach i minimalnym cooldownie oznacza to do `4.68` pełnego Devour/s, a na aktywnej Corruption `5.62/s`.

**Rola docelowa:** macki dostarczają jedną ofiarę do paszczy, łącząc kontrolę i sustain. Nie powinny zamieniać każdej salwy w wielokrotny pakiet egzekucji.

**Rekomendacja:**

```text
maks. 1 regularna egzekucja na volley Grasp
dodatkowy shared Feeding proc cooldown: 1250 ms
pozostałe cele: normalne obrażenia i pull Grasp
Rupture: jeden batch dla całej salwy
Feast/Bottomless/Brood Feast: tylko dla rzeczywiście dostarczonej ofiary
```

Priorytet celu powinien być deterministyczny i czytelny, np. najbliższy regularny cel trafiony przez pierwsze kwalifikujące się ramię. Feeding nie może egzekwować elit ani Gabriela.

**Wpływ:** hybryda nadal dostaje unikalną, częstą egzekucję z dystansu, ale nie przewyższa jednocześnie czystego Gluttony w leczeniu i czystego Abyss w AoE.

### 8.5.2. Brood Feast — Gluttony + Hellspawn

**Stan obecny:** pożarta ofiara ma `50%` szansy dojrzeć w Hellspawna, z zachowaniem limitu.

**Rekomendacja:**

```text
chance: 50% → 45%
```

Niewielki nerf jest potrzebny głównie dlatego, że Devour pozostaje pewnym źródłem regularnych zabójstw. Po ograniczeniu Feeding hybryda nie wymaga większej redukcji.

**Rola docelowa:** stabilny start kill chainu Hellspawn dla kontaktowego buildu. Słabością pozostaje boss i sytuacje bez regularnego fodderu.

### 8.5.3. Tentacled Brood — Abyss + Hellspawn

**Stan obecny:** macki infekują trafione cele; śmierć zainfekowanego celu tworzy Hellspawna.

**Rekomendacja:** mechanika bez zmian. Jest naturalnie opóźniona i wymaga zarówno trafienia, jak i późniejszej śmierci. Boss może otrzymać znacznik wizualny, ale jego infekcja nie powinna mieć efektu produkcyjnego przed zakończeniem walki.

**Ryzyko do monitorowania:** przy czterech ramionach infekcja może objąć niemal całą falę. Należy mierzyć odsetek zgonów zainfekowanych celów; alarm, jeśli stale przekracza `75%` wszystkich regularnych zgonów i natychmiast wypełnia cap.

---

## 8.6. Corruption

### 8.6.1. Wspólna warstwa

**Stan obecny:** progi występują przy `5%`, `20%`, `40%`, `70%`, a Gate Fortifications dodają maksimum przy `90%`. Stage jest sticky względem osiągniętego maksimum. Aktywna Corruption i globalny próg `70%` przyspieszają ataki Lewiatana o `20%`. Growth jest budżetowany czasowo, a nie nieskończony per kill.

**Rekomendacja:** zachować progi i +20% attack speed. To czytelny, silny globalny payoff. Naprawy powinny dotyczyć głównie Crimson i nadmiernych synergii z autonomicznymi źródłami.

### 8.6.2. Crimson Dominion

| Efekt | Stan obecny | Proponowane |
|---|---:|---:|
| regen na aktywnej plamie | `0.40% max HP/s` | `0.30%` |
| regen globalne | `0.80%/s` | `0.50%/s` |
| heal po śmierci na plamie | `0.50% max HP` | `0.35%` |
| heal globalny | `1.00%` | `0.60%` |
| cooldown death heal | `500 ms` | `750 ms` |
| damage multiplier przy 40% | `0.85` | `0.88` |
| damage multiplier globalny | `0.70` | `0.78` |
| area multiplier plamy | `1.35` | `1.30` |
| area multiplier globalny | `1.70` | `1.55` |

**Uzasadnienie:** Crimson łączy trzy warstwy przeżywalności: regen, heal za śmierć i redukcję obrażeń. Przy maksymalnym proponowanym HP `720`, globalny wariant nadal daje `3.6 HP/s` pasywnej regeneracji oraz `4.32 HP` za kwalifikującą się śmierć, ale nie tworzy praktycznej nieśmiertelności.

Efektywne HP bazowego Lewiatana:

```text
obecne global Crimson: 420 / 0.70 = 600
proponowane:          420 / 0.78 ≈ 538.5
proponowane z max Bottomless: 720 / 0.78 ≈ 923.1
```

Gluttony nadal ma największy margines błędu, lecz musi aktywnie pożerać i nie może rosnąć bez końca.

### 8.6.3. Abyssal Dominion

**Stan obecny:** lokalny zasięg `×1.15`, globalny `×1.30`; regularni poruszają się `×0.88` lokalnie i `×0.76` globalnie, elity `×0.94/0.88`; rift co około `3 s`, globalnie do `80` raw damage i pull `120/40`.

**Rekomendacja:**

```text
local regular/elite speed: 0.88 / 0.94 — bez zmian
global regular speed: 0.76 → 0.80
global elite speed: 0.88 → 0.90
range/rift: bez zmian
```

Globalna warstwa nadal daje bardzo silną kontrolę, ale nie redukuje ruchu regularnych aż o `24%` równolegle z pullami macek.

### 8.6.4. Infernal Dominion

**Stan obecny:** ogień zadaje `6 DPS`, globalnie `12`; szansa Impa `15%`, globalnie `30%`; globalne Impy zadają `×2` damage; spikes co około `2.5 s` zadają `32`, globalnie `64`.

**Rekomendacja:** zachować w pierwszym baseline po nerfie Spines/Hellspawn/Father of Vermin. Dopiero jeżeli Infernal nadal przekracza inne dominia o > `15%` win rate lub > `20%` damage, zmienić:

```text
global Imp damage multiplier: 2.00 → 1.75
```

Nie należy wykonywać tej redukcji jednocześnie z pierwszym pakietem, ponieważ kilka innych zmian już obniża całą ścieżkę Hellspawn.

### 8.6.5. Próg 90% / Gate Ascension

**Stan obecny:** osiągnięcie `90%` aktywuje ascended riders posiadanych Gate Fortifications. Jest to maksymalny późny payoff, nie osobny draft.

**Docelowy rozkład:** około `30–55%` zwycięskich runów powinno osiągać 90% w oknie `12:30–14:30`. Jeżeli niemal każdy run robi to przed `12:00`, próg przestaje być ekscytujący; jeżeli < `20%` dobrych runów widzi Ascension, assety i mechanika są zbyt rzadkie.

---

## 8.7. Gate Fortifications

### 8.7.1. Hellfire Moat

**Stan obecny:** `12/20/30 DPS` w promieniu `90/105/120`, tick `500 ms`; R3 burn przez `2 s` za `50%`; Ascended `38 DPS`, promień `145`, burn `3 s` za `60%`.

**Ocena:** dobra specjalizacja area denial. Wartość zależy od tego, czy wrogowie rzeczywiście dotrą pod Bramę, więc nominalny DPS nie jest automatycznie realizowany.

**Rekomendacja:** bez zmian. Alarm: > `15%` całego run damage jako pojedyncza karta R3 lub zbyt wysoki udział zabójstw przed 9:00.

### 8.7.2. Infernal Artillery

**Stan obecny:**

```text
R1: 4.5 s, range 420, 55 direct + 30 splash/70
R2: 4.0 s, range 440, 70 + 40/80
R3: 3.5 s, range 460, 90 + 50/90
Ascended: drugi pocisk za 70%
```

**Ocena:** czytelna ranged karta i naturalna odpowiedź na priorytetowe cele. Przy jednym celu Ascended może wystrzelić oba pociski w tę samą jednostkę, co jest dopuszczalne, o ile boss scalar Gate ogranicza burst.

**Rekomendacja:** wartości bez zmian. Dodać telemetrykę hitów w primary/secondary i overkill. Jeżeli > `40%` obrażeń wtórnego pocisku jest overkillem, poprawić targeting, nie damage.

### 8.7.3. Chains of Damnation

**Stan obecny:** cooldown `7.5/6.5/5.5 s`, cele `1/2/3`, promień `260/280/300`, damage `16/22/30`, pull regular `90/110/130`, elite `20/30/40`; Ascended slow `0.75/0.90` przez `1.5 s`.

**Ocena:** czysta karta kontroli, prawdopodobnie niedoszacowana przez sam DPS. Ma dobry trade-off względem ofensywnych kart.

**Rekomendacja:** bez zmian. W podsumowaniu pokazywać nie tylko `enemiesPulled`, ale również liczbę przerwanych kontaktów z Bramą i średnie odsunięcie od obrysu.

### 8.7.4. Soul Furnace

**Stan obecny:** przy Gate `650 HP` maksymalny idealny healing wynosi około:

| Ranga | Obecnie heal/tick | Throttle | Maks. heal/s |
|---:|---:|---:|---:|
| R1 | 2.275 | 600 ms | 3.79 |
| R2 | 3.575 | 500 ms | 7.15 |
| R3 | 4.875 | 400 ms | 12.19 |

R3 tworzy Ward do `8%` (`52 HP`), z decay po `4 s` przy `1% max HP/s`; Ascended podnosi cap do `15%` (`97.5 HP`) i delay do `6 s`.

**Problem:** karta może odwrócić główny warunek porażki i stać się obowiązkowa, zwłaszcza przy dużym zagęszczeniu zabójstw pod Bramą.

**Rekomendacja:**

| Ranga | Obecnie → proponowane | Proponowany max heal/s |
|---:|---|---:|
| R1 | `0.35% / 600 ms → 0.25% / 800 ms` | 2.03 |
| R2 | `0.55% / 500 ms → 0.35% / 700 ms` | 3.25 |
| R3 | `0.75% / 400 ms → 0.50% / 600 ms` | 5.42 |

Dodatkowo:

```text
R3 Ward cap: 8% → 6%
Ward decay: 1% max HP/s → 1.5%/s
Ascended Ward cap: 15% → 10%
Ascended decay delay: 6 s → 5 s
base delay: 4 s bez zmian
```

**Wpływ:** Furnace nadal potrafi uratować Bramę, ale nie kasuje stałej presji. Jego wartość zależy od zabijania blisko celu, więc wymaga aktywnej obrony.

### 8.7.5. Flames of Retaliation

**Stan obecny:** każdy zaakceptowany hit Bramy może uruchomić odwet z cooldownem per attacker `750 ms`; R1 `12`, R2 `20 + 10 splash`, R3 `30 + 18 splash`; Ascended burn `10/s` przez `2 s`.

**Szczegół implementacyjny:** `RunSession.applyGateDamage()` sygnalizuje pozytywny incoming hit również wtedy, gdy Ward pochłonie całość. Flames może zatem odpalić przy zerowej utracie HP.

**Ocena:** może być intencjonalną synergią Ward + retaliation. Nie jest błędem samym w sobie, ponieważ atak faktycznie dotarł do Bramy.

**Rekomendacja:** damage bez zmian. W telemetryce rozdzielić retaliations po `HP damage` i po `Ward-only`. Alarm, jeśli Soul Furnace + Flames tworzą dominującą parę z > `20 pp` przewagi win rate nad innymi duetami.

### 8.7.6. Infernal Pulse

**Stan obecny:** promień jest liczony od środka Bramy: `180/200/220`, cooldown `14/12/10 s`, damage `20/35/50`, knockback regular `85/105/125`, elite `20/30/40`. Brama ma `300 × 300`.

**Problem:** R1 sięga tylko około `30 px` poza środek boku, a narożniki leżą około `212 px` od centrum. Część przeciwników dotykających Bramy może nie zostać objęta panic resetem.

**Rekomendacja:** ujednolicić wybór celu z Moat/Brand/Maw przez `distanceToGateOutline`:

```text
center radius 180 / 200 / 220
→ outline distance 70 / 100 / 130
Ascended radiusBonus +20 → outlineDistanceBonus +20
cooldown/damage/knockback: bez zmian
```

Wartości nie są prostą konwersją geometrii; świadomie dają rosnący pierścień poza obrysem. Dodać testy środka boku, narożnika i punktu poza zasięgiem.

### 8.7.7. Demonic Battlements

**Stan obecny:**

```text
R1: 1 × 18 / 1.4 s = 12.86 DPS
R2: 1 × 24 / 1.15 s = 20.87 direct; z pierce 60% maks. 33.39
R3: 2 × 18 / 1.4 s = 25.71 total, bez pierce
```

**Problem:** R3 jest słabsze od R2 w skupionej grupie, mimo zużycia trzeciego draftu.

**Rekomendacja:**

```text
R1: bez zmian
R2: 24/1150 ms, pierce 60% → 22/1200 ms, pierce 55%
R3: 2×18/1400 ms → 2×22/1250 ms
range: bez zmian
```

Nowa krzywa:

```text
R1: 12.86 DPS
R2: 18.33 direct; 28.42 max z pierce
R3: 35.20 direct total
```

Ascended splash `12` w promieniu `45` pozostaje. R3 daje wyraźny payoff ciągłego ognia, R2 zachowuje niszę przebicia.

### 8.7.8. Maw Beneath the Gate

**Stan obecny:** cooldown `18/15/12 s`, zasięg od obrysu `140/170/200`, telegraph `650 ms`, regular execute `1/1/2`, elite `55/75/100`, Gabriel `60/80/100`. Priorytet regular → elite → boss może sprawić, że fodder osłoni elitę. Ascended zostawia tar.

**Ocena:** dobra, warunkowa karta anty-fodder. Priorytet regularnych jest zgodny z rolą i zapobiega automatycznemu snajpowaniu bossa.

**Rekomendacja:** bez zmian. W podsumowaniu oddzielić regular devours, elite hits i boss hits. Jeżeli karta prawie nigdy nie trafia elit przez stałą obecność fodderu, dopiero P2 rozważyć regułę „R3 rezerwuje drugi slot dla elity, jeśli jest obecna”.

### 8.7.9. Brand of Ruin

**Stan obecny:** przeciwnicy blisko obrysu otrzymują `×1.08 / ×1.12 / ×1.16` damage od Lewiatana i Gate; Ascended death explosion `24`/`60`, cooldown `300 ms`.

**Problem:** mnożnik działa na prawie wszystko i jest zawsze kompatybilny. Uniwersalna karta może matematycznie wypierać sytuacyjne narzędzia.

**Rekomendacja:**

```text
R1: 1.08 → 1.07
R2: 1.12 → 1.10
R3: 1.16 → 1.13
ranges/Ascended explosion: bez zmian
```

Należy jawnie ustalić kolejność modyfikatorów: najpierw Brand jako lokalny damage-taken, następnie boss source scalar. Zapobiega to niejasnym rozbieżnościom telemetrii.

### 8.7.10. Struktura Gate Draftu

**Stan obecny:** drafty przy `3/6/9/12 min`, trzy karty, bez reroll; pierwszy jest z nowych kart, później system stara się łączyć upgrade posiadanej, nową i wildcard. Maksymalnie cztery wybory.

**Rekomendacja P1:** dodać tagi `damage`, `control`, `sustain` i dla pierwszego draftu budować ofertę:

```text
1 karta damage
1 karta control lub sustain
1 wildcard z pozostałej legalnej puli
```

Późniejsze drafty zachowują obecną strukturę owned/new/wildcard. Nie gwarantować Soul Furnace; to stworzyłoby obowiązkowy sustain.

---

## 9. Build Archetypes & Synergies

## 9.1. Kryterium równowagi buildów

Buildy nie muszą mieć identycznego DPS. Powinny mieć porównywalną **szansę ukończenia runu przy właściwym wykonaniu**, osiągając ją przez różne zasoby. Docelowa różnica win rate pomiędzy głównymi archetypami przy porównywalnej umiejętności gracza:

```text
idealnie: ≤ 10 punktów procentowych
maksymalnie przed kolejnym tuningiem: 15 pp
```

## 9.2. Pure Gluttony — „nie do zatrzymania z bliska”

**Rdzeń:** Devouring Maw + Feast + Bottomless + Rupture; Second Mouth jako pokrycie martwej strefy.

**Przewagi:**

- najwyższa przepustowość zwykłych celów w kontakcie;
- najlepsze aktywne odzyskiwanie HP;
- rosnący margines błędu;
- świetna obrona przed tłumem pod Bramą.

**Słabości docelowe:**

- dłuższy TTK elit;
- niska konwersja mocy na Gabriela;
- konieczność wejścia w stożek i ekspozycja na strefy/slow;
- limit wzrostu HP.

**Najlepsze Gate synergie:** Chains, Pulse, Flames, Moat. Soul Furnace jest wygodny, ale nie powinien być wymagany.

**Kontra:** Templar, Paladin, Siege, Gabriel i strefy Exorcisty.

**Warunek niedominacji:** boss TTK nie może być krótszy niż w Abyss/Hellspawn tylko dlatego, że Endless Maw dostaje złe klasyfikacje.

## 9.3. Pure Abyss — „kontrola i egzekucja priorytetów”

**Rdzeń:** Grasp + Many-Armed + Eyes; Reach i Drag definiują bezpieczeństwo/kontrolę.

**Przewagi:**

- najwyższa niezawodność trafień;
- daleki zasięg;
- elastyczność między AoE i focus fire;
- najlepsza kontrola wejścia przeciwników.

**Słabości docelowe:**

- brak własnego leczenia;
- mniejszy raw DPS niż build kontaktowy o równym koszcie;
- Exorcist ogranicza aktywność;
- kilka ramion ma malejącą wartość przeciw bossowi.

**Najlepsze Gate synergie:** Artillery, Brand, Battlements; Furnace jako defensywna rekompensata.

**Kontra:** presja z wielu stron, suppress i sytuacje wymagające przejścia przez zwartą grupę.

## 9.4. Pure Hellspawn — „armia i łańcuch zabójstw”

**Rdzeń:** Spines inicjuje kill, Brood/Parasites/Broodmother utrzymują produkcję, Living Carcass zamienia straty w AoE.

**Przewagi:**

- rozproszony damage podczas ruchu;
- wysoka przepustowość w gęstej końcówce;
- naturalne pokrycie mapy;
- atrakcyjne połączenie z Infernal Corruption.

**Słabości docelowe:**

- czas rozruchu;
- część outputu traci się na dojściu i overkillu;
- twardy cap;
- Exorcist i brak regularnych zabójstw osłabiają produkcję;
- boss scalar ogranicza autonomiczny DPS.

**Najlepsze Gate synergie:** Brand, Chains, Moat; Gate pomaga utrzymać wrogów w strefie minionów.

**Kontra:** pojedynczy odporny cel bez fodderu, suppress, rozproszone cele poza czasem życia minionów.

## 9.5. Feeding Tentacles — „kontrolowana dostawa”

**Przewaga:** regularna egzekucja na dystans, sustain i pull.

**Koszt:** wymaga co najmniej 3 punktów Gluttony i 3 Abyss; tylko jeden Devour proc na volley/shared cooldown; nie przejmuje całego AoE czystego Abyss ani częstotliwości czystego Maw.

**Docelowa pozycja:** najwyższa elastyczność, ale niższy szczyt czystego DPS i niższy maksymalny sustain niż pełne Gluttony.

## 9.6. Brood Feast — „pożarcie zasila armię”

**Przewaga:** Devour gwarantuje regularne zabójstwa, więc Hellspawn nie musi czekać na Spines.

**Koszt:** inwestycja w bliski kontakt i armię; przeciw Gabrielowi bez fodderu oba mechanizmy tracą część wartości.

**Docelowa pozycja:** bardzo mocny clear hordy, przeciętny boss damage, wysoka satysfakcja snowballu ograniczona capem.

## 9.7. Tentacled Brood — „oznacz i zbierz”

**Przewaga:** Abyss bezpiecznie infekuje cele na dystans, a ich późniejsza śmierć buduje armię.

**Koszt:** opóźnienie między trafieniem i payoffem; brak leczenia; suppress jednocześnie ogranicza macki i narodziny.

**Docelowa pozycja:** najlepszy build kontroli mapy i płynnego przejścia mid→late, ale nie najwyższy burst.

## 9.8. Corruption jako modyfikator, nie czwarta ścieżka

- **Crimson** powinno rekompensować błędy i wspierać Gluttony, ale także pozwalać defensywnie grać Abyss/Hellspawn.
- **Abyssal** wzmacnia kontrolę i zasięg, ale nie powinno sprawić, że wszystkie cele praktycznie stoją.
- **Infernal** zwiększa obrażenia i produkcję, lecz po zmianach minionów nie może całkowicie zdominować Hellspawn.

Żadna dominia nie może być wymagana dla konkretnej ścieżki. W testach należy skrzyżować każdą z sześciu konfiguracji buildów z każdą z trzech odmian Corruption.

## 9.9. Gate patterns jako trzeci wymiar runu

Do testów używać co najmniej czterech wzorców:

1. **R3 + R1:** maksymalizacja jednej karty i pojedyncza łatka.
2. **R2 + R2:** dwie średnie specjalizacje.
3. **R1 ×4:** szeroka elastyczność.
4. **Losowo legalne:** kontrola odporności na RNG.

Żaden wzorzec nie powinien mieć > `10 pp` przewagi win rate w całej populacji. Konkretne buildy mogą preferować dany wzorzec, ale nie może istnieć globalne „zawsze bierz Furnace R3”.

## 9.10. Dominant-strategy checks

Automatycznie flagować:

- kartę wybieraną w > `65%` legalnych ofert, z wyjątkiem pierwszego rdzenia;
- pojedynczą zdolność odpowiadającą za > `40%` całego damage przez kilka archetypów;
- pojedynczy duet Gate pojawiający się w > `50%` zwycięskich runów;
- build z win rate > `15 pp` ponad medianę;
- build, który osiąga Ascendant > `60 s` wcześniej wyłącznie przez większy kill rate;
- sytuację, w której random-choice agent ma podobny wynik do agenta wybierającego synergie.

Docelowo agent wybierający całkiem losowo powinien być około `15–25 pp` słabszy od agenta synergicznego, ale nadal okazjonalnie wygrywać przy dobrym wykonaniu i RNG. To potwierdza, że decyzje mają znaczenie bez tworzenia pułapki nie do odrobienia.

---
## 10. Enemies

## 10.1. Model obecnych przeciwników

Definicje znajdują się w `src/combat/EnemyDefinitions.ts`. Wartości obrażeń Lewiatana i Bramy są następnie redukowane przez profil:

```text
incomingLeviathanDamageMultiplier = 0.16
incomingGateDamageMultiplier = 0.22
```

Tabela używa nominalnego effective HP:

```text
effectiveHP = maxHP / damageTakenMultiplier
```

oraz bazowego auto-DPS Lewiatana `53.57` do orientacyjnego TTK bez innych ulepszeń.

| Archetyp | HP | Damage taken | eHP | Speed | Range | Cooldown | L dmg | Gate dmg | Souls po 0.65 | Bazowy TTK |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Penitent | 45 | 1.00 | 45.0 | 125 | 108 | 780 ms | 9 | 13 | 13 | 0.84 s |
| Crusader | 80 | 1.00 | 80.0 | 95 | 108 | 780 ms | 16 | 16 | 19 | 1.49 s |
| Longbow | 60 | 1.00 | 60.0 | 90 | 520 | 1900 ms | 13 | 13 | 20 | 1.12 s |
| Templar | 180 | 0.65 | 276.9 | 65 | 116 | 1050 ms | 21 | 21 | 31 | 5.17 s |
| Priest | 105 | 1.00 | 105.0 | 80 | 280 | 1800 ms | 11 | 11 | 28 | 1.96 s |
| Exorcist | 135 | 1.00 | 135.0 | 72 | 310 | 2100 ms | 15 | 15 | 36 | 2.52 s |
| Paladin | 250 | 0.72 | 347.2 | 105 | 124 | 1250 ms | 28 | 24 | 46 | 6.48 s |
| Siege Engine | 460 | 0.80 | 575.0 | 42 | 230 | 4400 ms | 0* | 78* | 71 | 10.73 s |

`*` Siege zadaje główne obrażenia przez osobną umiejętność oblężniczą.

## 10.2. Penitent

**Rola:** szybki fodder, który tworzy presję liczebną i zasila Souls/efekty on-kill.

**Stan obecny:** po mnożnikach pojedynczy hit zadaje około `1.44 HP` Lewiatanowi i `2.86 HP` Bramie.

**Ocena:** poprawny. Niski TTK zapewnia początkową satysfakcję i paliwo dla Gluttony/Hellspawn. Nie należy zwiększać HP, ponieważ Penitent jest podstawową jednostką przepustowości.

**Rekomendacja:** bez zmian.

## 10.3. Crusader

**Rola:** standardowy, wolniejszy frontliner o wyższych obrażeniach i HP.

**Stan obecny:** pojedynczy zaakceptowany hit około `2.56 HP` Lewiatanowi i `3.52 HP` Bramie.

**Ocena:** poprawny punkt odniesienia dla podstawowej walki. W połączeniu z Longbow wymusza decyzję pomiędzy kitingiem a usuwaniem dystansu.

**Rekomendacja:** bez zmian.

## 10.4. Longbow

**Rola:** wymuszanie ruchu i priorytetu celu. Zasięg `520`, minimalny dystans około `340`, telegraph `850 ms`, projectile speed `600`, cooldown około `1900 ms`.

**Stan obecny:** specjalny pocisk zadaje `18 raw`, czyli tylko `2.88 HP` po globalnym mnożniku Lewiatana. Kontaktowy/standardowy hit to około `2.08 HP`.

**Problem:** czytelnie zapowiadany atak z dystansu jest mniej znaczący, niż sugeruje wizualna rola. Gracz może ignorować część strzał bez realnego kosztu.

**Rekomendacja:**

```text
special projectile raw damage: 18 → 24
accepted damage: 2.88 → 3.84 HP
telegraph/speed/cooldown/range: bez zmian
```

To nadal mniej niż `1%` bazowego HP na hit, ale przy kilku łucznikach nagradza ruch. Jeżeli telemetryka pokaże wysokie nakładanie pocisków w tym samym oknie, najpierw poprawić synchronizację/same-role start gaps, nie obniżać telegraphu.

## 10.5. Templar

**Rola:** odporny frontliner blokujący natychmiastowe czyszczenie i zastępujący nadmiar części limitowanych ról.

**Stan obecny:** `180 HP`, `damageTakenMultiplier 0.65`, eHP około `276.9`, speed `65`. `isEliteEnemyRole()` poprawnie zwraca elitę, ale Devour tego nie respektuje.

**Rekomendacja P0:** naprawić klasę, bez zmiany parametrów.

**Rekomendacja P2 warunkowa:** jeżeli po naprawie Templar ma znacząco wyższy survival time niż Paladin w relacji do nagrody i tworzy backlog:

```text
damageTakenMultiplier: 0.65 → 0.70
eHP: 276.9 → 257.1
```

Nie wdrażać tej zmiany przed baseline po poprawce egzekucji. Inaczej dwie korekty wzajemnie się zamaskują.

## 10.6. Priest

**Rola:** support. Wybiera najsilniejszy aktywny buff zamiast stackowania; heal około `20`, speed multiplier `1.10`, cooldown multiplier `0.88`, duration około `3200 ms`. Consecration ma telegraph `1200 ms`, promień `150`, duration `2600 ms`, tick `850 ms`.

**Stan obecny:** consecration zadaje `10 raw/tick`, czyli `1.6 HP` Lewiatanowi.

**Problem:** Priest jest ważnym priorytetem przez buff/heal, ale sama strefa może być niemal ignorowana.

**Rekomendacja:**

```text
consecration raw damage/tick: 10 → 14
accepted damage/tick: 1.60 → 2.24
support/heal/speed/cooldown/duration: bez zmian
```

Strefa ma karać pozostanie, a nie pojedyncze dotknięcie. Przy około trzech tickach daje `6.72 HP`, nadal niewiele wobec `420`, lecz nakłada się z presją hordy.

## 10.7. Exorcist

**Rola:** systemowa kontra na Corruption i brood. Telegraph około `1400 ms`, cooldown `8000 ms`, promień `190`, duration `3200 ms`, tick `900 ms`, slow `0.80`; aktywność systemów jest ograniczana, a narodziny mogą być tłumione.

**Stan obecny:** `11 raw/tick`, czyli `1.76 HP` po mnożniku.

**Rekomendacja:**

```text
zone raw damage/tick: 11 → 15
accepted damage/tick: 1.76 → 2.40
slow/suppression/telegraph/cooldown: bez zmian
```

Najważniejszą siłą Exorcista pozostaje suppress. Damage ma sprawić, że świadome pozostanie w strefie podczas tłumienia jest błędem, nie dodawać burst.

## 10.8. Paladin

**Rola:** szybka elita inicjująca kontakt. Charge ma telegraph `850 ms`, speed około `620`, promień/hit radius około `110`, slow `0.75` przez `1000 ms`, cooldown `5500 ms`.

**Stan obecny:** charge `48 raw` → `7.68 HP`; standardowy hit `28` → `4.48 HP`.

**Rekomendacja:**

```text
charge raw damage: 48 → 60
accepted charge damage: 7.68 → 9.60 HP
pozostałe parametry: bez zmian
```

Charge pozostaje poniżej `2.3%` bazowego HP, ale jego slow może otworzyć okno na kolejne trafienia. Fairness zależy od telegraphu i drogi ucieczki, dlatego nie skracać `850 ms`.

## 10.9. Siege Engine

**Rola:** wolny, bardzo odporny napastnik Bramy i wymuszony priorytet. Telegraph `1300 ms`, cooldown `4400 ms`, promień `180`; główne obrażenia `78` Gate i `50` Leviathan.

**Stan obecny:** po mnożnikach `17.16 HP` Bramy i `8 HP` Lewiatana. Gate hit jest znaczący, player hit mało odczuwalny.

**Rekomendacja:**

```text
Leviathan raw damage: 50 → 60
accepted: 8.00 → 9.60 HP
Gate raw damage: 78 — bez zmian
HP/damageTaken/speed/telegraph/cooldown: bez zmian
```

Siege ma być niebezpieczny głównie dla Bramy. Nie zwiększać Gate damage, dopóki Soul Furnace i late spawn rate nie zostaną przetestowane razem.

## 10.10. Zbiorcza ocena TTK i wartości Souls

Przy proponowanym mnożniku Souls `0.20` względna nagroda za eHP wygląda następująco:

| Archetyp | eHP | Proponowane Souls | eHP na 1 Soul |
|---|---:|---:|---:|
| Penitent | 45.0 | 4 | 11.25 |
| Crusader | 80.0 | 6 | 13.33 |
| Longbow | 60.0 | 6 | 10.00 |
| Templar | 276.9 | 9 | 30.77 |
| Priest | 105.0 | 8 | 13.13 |
| Exorcist | 135.0 | 11 | 12.27 |
| Paladin | 347.2 | 14 | 24.80 |
| Siege | 575.0 | 22 | 26.14 |

Templar/Paladin/Siege dają mniej Souls na eHP, ale ich wartość projektu obejmuje priorytet i threat. To jest dopuszczalne, o ile ich zabicie nie spowalnia poziomów poniżej targetów. Jeżeli buildy single-target pozostają wyraźnie w tyle XP, bezpieczniej zwiększyć nagrody tych trzech ról o `1–3 Souls` po trace niż obniżać ich HP.

## 10.11. Telegraphing i nakładanie zagrożeń

W `src/combat/EnemyAbilities.ts` istnieją sensowne telegraphy `850–1400 ms`, start gaps dla tej samej roli oraz limity stref. Należy zachować:

- Longbow same-role gap około `700 ms`;
- Priest `1200 ms`;
- Exorcist `1800 ms`;
- Paladin `1200 ms`;
- Siege `1500 ms`;
- limit aktywnych stref zależny od czasu i profilu;
- floor slow `0.70`.

Dodać test telemetryczny „unavoidable overlap”: atak uznaje się za potencjalnie nieunikniony, jeżeli obszary telegraphów pokrywają wszystkie kierunki wyjścia z promienia odpowiadającego `playerSpeed × remainingTelegraphTime`. Alarm, gdy występuje to bez wcześniejszego błędu otoczenia częściej niż raz na pięć runów.

---

## 11. Spawn & Wave Scaling

## 11.1. Obecny model dyrektora

`CrusadeDirector` buduje presję przez fazy, losowane składy, grupy, opening waves, limity ról, gate-attacker caps i trzy peak waves. Regularne spawnienie kończy się przy wejściu Gabriela około `840 s`.

Średnie tempo z użyciem środka zakresu grupy i interwału:

| Faza | Desktop | Mobile |
|---|---:|---:|
| First Crusade | 1.59/s | 1.09/s |
| Consecrated Assault | 2.25/s | 1.67/s |
| Inquisition opening | 2.20/s | 1.63/s |
| Inquisition sustained | 3.14/s | 2.37/s |
| Holy War Machine | 4.56/s | 3.44/s |
| Last Crusade | 6.81/s | 4.91/s |

To nie są aktywne liczby na ekranie; capy, śmierci i performance mogą ograniczać realizację. Są jednak dobrym wskaźnikiem potencjalnego napływu.

## 11.2. Skład faz

| Faza | Wagi archetypów | Śr. eHP wylosowanej jednostki | Souls po 0.65 | Souls po kandydacie 0.20 |
|---|---|---:|---:|---:|
| First | Penitent 3, Crusader 1 | 53.75 | 14.50 | 4.50 |
| Consecrated | Penitent 3, Crusader 2, Longbow 2, Templar 1 | 86.49 | 18.50 | 5.62 |
| Inquisition opening | Penitent 3, Crusader 2, Longbow 3, Templar 1, Priest 1, Exorcist 1 | 90.17 | 21.09 | 6.36 |
| Inquisition sustained | Penitent 2, Crusader 2, Longbow 3, Templar 1, Priest 1, Exorcist 2 | 98.36 | 23.18 | 7.00 |
| Holy War Machine | Crusader 1, Longbow 3, Templar 2, Priest 1, Exorcist 2, Paladin 2, Siege 1 | 204.86 | 33.67 | 10.17 |
| Last Crusade | Crusader 1, Longbow 3, Templar 2, Priest 1, Exorcist 2, Paladin 3, Siege 2 | 241.47 | 37.21 | 11.29 |

**Wniosek:** przejście 9:00 nie tylko zwiększa liczbę spawnów, ale niemal podwaja średnie eHP jednostki. Dlatego umiarkowane obniżenie samego spawn rate nie spłaszczy trudności — skład nadal tworzy wyraźny skok jakościowy.

## 11.3. Proponowane tempo

| Faza | Stan obecny desktop → proponowane | Stan obecny mobile → proponowane |
|---|---:|---:|
| First | `1.59 → bez zmian` | `1.09 → bez zmian` |
| Consecrated | `2.25 → bez zmian` | `1.67 → bez zmian` |
| Inquisition opening | `2.20 → bez zmian` | `1.63 → bez zmian` |
| Inquisition sustained | `3.14 → bez zmian` | `2.37 → bez zmian` |
| Holy | `4.56 → ~3.67/s` | `3.44 → ~2.73/s` |
| Last | `6.81 → ~5.49/s` | `4.91 → ~3.86/s` |

Dokładne zakresy podano w sekcji 6.5. Jest to pierwszy kandydat po P0, nie cel niezależny od telemetryki.

## 11.4. Role caps

Obecne capy wprowadzają Priesta/Exorcista od około 6:00, Paladina i Siege od 9:00 oraz stopniowo zwiększają gate attackers. Mobile ma niższe limity. System powinien pozostać.

**Rekomendacja:** dodać do run summary:

```text
spawn_attempts_by_role
spawned_by_role
replaced_due_to_role_cap
replacement_role
blocked_due_to_population_cap
peak_active_count_by_role
```

Dzięki temu będzie można odróżnić zamierzony skład od składu faktycznie widzianego przez gracza.

## 11.5. Fallback limitowanych ról

**Stan obecny:**

```text
Priest → Longbow
Exorcist → Templar
Paladin → Templar
Siege → Templar
```

**Ocena:** mapowanie zachowuje ogólną presję: ranged support przechodzi w ranged threat, a ciężkie/systemowe role w odpornego frontlinera. Po naprawie klasy Templara fallback stanie się wyraźnie mocniejszy dla Gluttony niż obecnie.

**Rekomendacja:** nie zmieniać mapowania w P0. Mierzyć udział zastępstw. Alarm, jeśli Templar stanowi > `25%` aktywnej populacji late game wskutek samych capów; wtedy rozłożyć fallback Exorcista pomiędzy Templar/Longbow deterministycznie, zamiast obniżać Templarowi HP.

## 11.6. Gate-attacker caps

Obecne limity rosną mniej więcej od `4` na początku do `8` desktop/`7` mobile w Last Crusade. To kluczowa ochrona przed natychmiastowym stopieniem Bramy.

**Rekomendacja:** zachować. Po zmianie late spawnów sprawdzić:

- procent czasu na capie;
- średnią liczbę równoczesnych atakujących;
- Gate damage/s z podziałem na role;
- czas od pełnego HP do śmierci bez interwencji Lewiatana.

Jeżeli cap jest osiągnięty przez > `70%` fazy, kolejne zwiększanie spawn rate nie zwiększa różnorodności, tylko backlog. Wtedy stroić role/ścieżki, nie cap.

## 11.7. Peak waves

**Stan obecny:** około `12:30`, `13:10`, `13:35`; desktop `16/18/20`, mobile `12/14/16`.

**Rekomendacja:**

```text
desktop: 14 / 16 / 18
mobile:  10 / 12 / 14
```

Zachować momenty czasowe i skład fazy. Peak ma być krótkim testem burst/control. W telemetryce oznaczyć wrogów pochodzących z peak wave, aby mierzyć czas wyczyszczenia i obrażenia Bramy w ciągu 15 s po wejściu.

## 11.8. Brak globalnego skalowania HP/damage w czasie

Nie dodawać formuł typu:

```text
enemyHP *= 1 + k × time
enemyDamage *= 1 + k × time
```

w pierwszej iteracji. Role mają stać się trudniejsze przez kompozycję, a Gabriel stanowi osobny test. Globalne mnożniki utrudniłyby czytanie TTK, rozmyły rolę Templara/Paladina i zwiększyły ryzyko gąbek HP.

## 11.9. Backlog i soft-lock przegranej

Najgroźniejszy snowball ujemny to sytuacja, w której gracz zabija wolniej niż director dostarcza weighted eHP. Wrogowie kumulują się, Souls pozostają w środku hordy, poziomy zwalniają i run nie może się odbudować.

Monitorować:

```text
backlogEhp = sum(effectiveHP × remainingHpRatio) aktywnych wrogów
clearCapacity = effectiveDamageDealt w ostatnich 10 s
backlogSeconds = backlogEhp / max(1, clearCapacityPerSecond)
```

Progi:

- `backlogSeconds < 8` — kontrola;
- `8–15` — presja;
- `15–25` — zagrożenie soft-lockiem;
- `>25` przez 20 s — run praktycznie przegrany.

Dobry build może wejść chwilowo powyżej 15 podczas peak wave, ale powinien wrócić poniżej 10 bez konieczności idealnego losowania kolejnej karty.

---

## 12. Elites & Bosses

## 12.1. Wspólna semantyka klas

Wprowadzić jednoznaczną klasyfikację:

```text
regular: Penitent, Crusader, Longbow, Priest, Exorcist
elite:   Templar, Paladin, Siege Engine
boss:    Gabriel
```

Priest i Exorcist są rolami specjalnymi, ale obecna implementacja nie zalicza ich do elit. Dokument nie proponuje zmiany tej decyzji; ich obroną jest priorytet funkcjonalny, nie eHP.

Wszystkie systemy execute, displacement, damage table i telemetryka muszą korzystać z tej samej klasy. Dodać zestaw testów kontraktowych, aby nowa rola nie mogła zostać pominięta w jednym subsystemie.

## 12.2. Elity

### Templar

- eHP około `276.9`;
- wolny i odporny;
- po P0 nie może być egzekwowany jako regularny;
- nie zmieniać damage/HP w tej samej iteracji.

### Paladin

- eHP około `347.2`;
- szybki charge wymusza unik;
- pełni rolę elity pozycjonującej, nie tylko worka HP;
- proponowany charge `60 raw` zwiększa znaczenie telegraphu.

### Siege Engine

- eHP `575`, najdłuższy bazowy TTK;
- niska prędkość i telegraph dają czas reakcji;
- główny test Bramy;
- nie zwiększać HP ani Gate damage przed pomiarem Furnace i late waves.

## 12.3. Gabriel — stan obecny

**Implementacja:** `src/combat/Gabriel.ts` i integracja w `src/scenes/RunScene.ts`.

```text
spawn: 840000 ms
HP: 3000
phase 2: poniżej 1500 HP
movement speed w scenie: 68
cooldown P1: 2200 ms
cooldown P2: 1500 ms
P1 sequence: charge → wide → aura
P2 sequence: charge → wide → beam → aura
execution/displacement: immune
```

Ataki:

| Atak | Telegraph | Raw damage | Obecnie po ×0.16 |
|---|---:|---:|---:|
| Charge | 1200 ms | 70 | 11.20 |
| Wide | 1000 ms | 54 | 8.64 |
| Beam | 1500 ms | 86 | 13.76 |
| Aura | 1500 ms | 36 | 5.76 |

Aura wzmacnia eskorty przez około `5 s` (`speed ×1.18`, attack cooldown `×0.78`). Przy wejściu i zmianie fazy może pojawić się eskorta `[Paladin, Longbow, Exorcist, Paladin]`; kolejne około co `35 s`, jeśli populacja jest wystarczająco niska. Phase 2 purge po `1200 ms` usuwa bieżącą Corruption w promieniu `360` i nie zadaje obrażeń.

## 12.4. Problemy obecnego bossa

1. `3000 HP` może zniknąć w kilka–kilkanaście sekund przy dominującym late buildzie.
2. Klasa `elite` daje zawyżone wartości z kilku zdolności.
3. Autonomiczne źródła mogą utrzymać pełny output bez angażowania gracza w pozycjonowanie.
4. Niskie obrażenia powodują, że telegraphy są bardziej widowiskiem niż testem ruchu.
5. Natychmiastowe zwycięstwo sprawia, że drop `500 Souls` nie wpływa na progresję.

## 12.5. Docelowy Gabriel

### HP i fazy

```text
max HP: 3000 → 7500
phase 2 threshold: 1500 → 3750
```

Przy efektywnym boss DPS `85–160` daje to orientacyjnie `47–88 s`, co pozwala zobaczyć obie fazy bez tworzenia wielominutowej gąbki.

### Obrażenia

| Atak | Obecnie raw → proponowane | Po ×0.16 obecnie → proponowane | Po proponowanym global Crimson ×0.78 |
|---|---:|---:|---:|
| Charge | `70 → 110` | `11.20 → 17.60` | 13.73 |
| Wide | `54 → 82` | `8.64 → 13.12` | 10.23 |
| Beam | `86 → 150` | `13.76 → 24.00` | 18.72 |
| Aura hit | `36 → 48` | `5.76 → 7.68` | 5.99 |

Telegraphy, cooldowny, geometria, buff eskort i purge pozostają bez zmian w pierwszej iteracji.

### Scalery źródeł obrażeń przeciw bossowi

Wprowadzić jawne klasy źródeł:

```text
body_bound / direct Leviathan: ×1.00
spawned autonomous entities:  ×0.55
Gate Fortifications:          ×0.75
```

Proponowane przypisanie:

- `×1.00`: bazowy atak, Devour boss damage, Grasp, Infernal Spines, Second Mouth, Rupture, Endless Maw, Beneath All Things;
- `×0.55`: Hellspawn, Imp, Parasite i ich bezpośrednie ataki/eksplozje pochodne;
- `×0.75`: wszystkie dziewięć źródeł Gate.

Corruption environment należy w pierwszym baseline raportować osobno i pozostawić `×1.00`; dopiero telemetryka pokaże, czy potrzebuje własnego scalara. Nie mnożyć bez dowodu wszystkich efektów naraz.

Kolejność:

```text
raw damage
→ local damage-taken, np. Brand
→ boss source scalar
→ pozostałe jawne modyfikatory
→ HP
```

Dzięki temu attribution pozostaje czytelny.

### Wielokrotne ramiona

Przeciw Gabrielowi Grasp:

```text
pierwsze ramię w volleyu 100%
kolejne po 40%
```

Reguła nie dotyczy osobnych volleyów ani różnych zwykłych celów.

### TTK acceptance

- dobry/skilled build: `45–90 s`;
- przeciętny zwycięski: `90–130 s`;
- alarm burstu: `<25 s`;
- alarm gąbki: `>150 s` przy zachowanej Bramie i poprawnej grze;
- phase 2 powinna wystąpić w > `90%` prób, chyba że test celowo używa skrajnego burstu.

## 12.6. Fairness bossa

Mierzyć osobno:

- hit rate każdego telegraphu;
- czas od pojawienia się telegraphu do wejścia gracza w bezpieczną strefę;
- trafienia podczas slow i po charge;
- liczbę ataków zasłoniętych przez VFX Corruption/Hellspawn/Gate;
- damage Bramy podczas modali i purge;
- czas życia eskort.

Docelowo skilled tester powinien unikać `70–90%` głównych ataków po kilku runach. Jeśli hit rate pozostaje wysoki, najpierw poprawić czytelność/VFX i kontrast, nie obniżać damage.

## 12.7. Nagroda 500 Souls

**Stan obecny:** Gabriel po śmierci tworzy nagrodę `500 Souls`, ale zwycięstwo jest natychmiastowe.

**Rekomendacja:** zachować efekt jako wynik/animację, ale oznaczyć źródło `postVictory` i wykluczyć z:

- XP/min;
- liczby level-upów do zwycięstwa;
- porównań ekonomii buildów.

Alternatywnie usunąć fizyczny drop i dodać `soulsAwardedForVictory: 500` do podsumowania. Nie wpływa to na balans runu.

---

## 13. Survivability & Recovery

## 13.1. Bazowe zasoby

**Stan obecny — `RunSession.ts` / `RunScene.ts`:**

```text
Leviathan max HP: 420
Gate max HP: 650
movement speed: 260
ordinary incoming hit protection: 280 ms
incoming Leviathan multiplier: 0.16
incoming Gate multiplier: 0.22
```

W repozytorium nie ma ogólnego systemu player armor, crit, regeneration stat, movement-speed upgrade ani klasycznych pasywek statystycznych. Nie należy ich dopisywać do planu balansu. Przeżywalność pochodzi z ruchu, Gluttony, Crimson, transformacji, kontroli i Gate Fortifications.

## 13.2. Hit protection

`280 ms` ogranicza wielokrotne zwykłe trafienia w bardzo krótkim oknie. Umiejętności/strefy mogą mieć własne ticki i nie należy zakładać, że każda kategoria korzysta identycznie z ochrony.

**Rekomendacja:** zachować `280 ms`. Zwiększenie do np. 400–500 ms mogłoby unieważnić gęstość hordy, a zmniejszenie stworzyć nagłe stopienie HP przy overlapie. Najpierw zebrać `accepted vs rejected hits by source`.

## 13.3. Healing i effective HP

Źródła odzyskiwania:

- Feast of Flesh;
- Crimson regen;
- Crimson death heal;
- Awakens `12%`;
- Ascendant `10%`;
- zachowanie proporcji HP przy Bottomless;
- Soul Furnace leczy wyłącznie Bramę.

Po proponowanych zmianach maksymalny Gluttony ma `720 HP`. Z global Crimson `0.78` jego nominalne eHP wynosi około `923`, przed leczeniem. To wystarczająco dużo, aby wybaczyć kilka błędów, ale nie powinno umożliwiać stania bez ruchu w strefach.

## 13.4. Regeneracja docelowa

Dla `420 HP` proponowane global Crimson:

```text
0.50%/s = 2.1 HP/s
0.60% death heal = 2.52 HP, max raz na 750 ms
```

Dla `720 HP`:

```text
0.50%/s = 3.6 HP/s
0.60% death heal = 4.32 HP
```

W gęstej końcówce death heal może nadal osiągnąć teoretycznie około `5.76 HP/s` przy pełnym wykorzystaniu cooldownu, plus regen. To silne, ale zależne od zabójstw na Corruption i dużo niższe niż obecne sprzężenie.

## 13.5. Margines błędu

Docelowe doświadczenie:

- pojedynczy zwykły błąd nie kończy runu;
- dwa–trzy błędy telegraphów w krótkim czasie są niebezpieczne;
- wejście w otoczenie bez wyjścia może zabić szybko;
- transformacja może uratować, ale nie Bramę;
- defensywny build ma więcej prób, ofensywny szybciej usuwa źródła ryzyka.

W telemetryce śmierci zapisać ostatnie `5 s` zdarzeń:

```text
source,
rawDamage,
acceptedDamage,
position,
playerSpeedMultiplier,
activeTelegraphs,
nearbyEnemyCountsByRole,
healing,
protectionState,
corruptionState
```

To pozwoli rozróżnić sprawiedliwe otoczenie od nieczytelnego burstu.

## 13.6. Mobilność i możliwość ucieczki

Bazowa prędkość `260` powinna pozostać. Slow floor `0.70` oznacza minimum około `182 px/s`, nadal pozwalające reagować na długie telegraphy, o ile gracz nie jest otoczony.

Nie dodawać movement-speed upgrade tylko jako lekarstwa na tłum. Najpierw:

- wygładzić late spawn rate;
- zachować push/pull/transform knockback;
- sprawdzić VFX i geometrię bezpiecznych przejść;
- mierzyć czas ciągłego pozostawania w „encircled state”.

Proponowana definicja telemetryczna otoczenia: w co najmniej `6` z `8` sektorów wokół gracza w promieniu `140 px` znajduje się wróg lub aktywna strefa, a przewidywany czas kolizji < `0.8 s`.

## 13.7. Brama

Gate ma `650 HP`; po mnożniku `0.22` zwykłe trafienia są małe, ale Siege zadaje `17.16`, a wiele gate attackers może działać równocześnie.

Docelowy unattended time-to-failure przy pełnym HP, mierzony w kontrolowanym scenariuszu bez interwencji Lewiatana i bez Furnace:

| Faza | Docelowy czas do zniszczenia |
|---|---:|
| early | > `60 s` |
| mid | `35–50 s` |
| late | `20–30 s` |

To nie jest czas, przez jaki gracz powinien ignorować Bramę w realnym runie; to porównywalny benchmark. Z Furnace R3 proponowanym nie powinien rosnąć o więcej niż około `40–60%` bez aktywnych zabójstw w jego zasięgu.

## 13.8. Anty-camping

Gra ma zachęcać do obrony Bramy, ale nie do stania w jednym punkcie. Anty-camping powinien wynikać z:

- Longbow i stref;
- Souls rozłożonych poza Bramą;
- Exorcist suppression;
- potrzeby priorytetyzacji Siege/Priest;
- ograniczonego zasięgu lokalnych fortyfikacji.

Nie zwiększać sztucznie obrażeń pod Bramą ani nie karać czasowo gracza za bliskość. Testy anti-camping muszą objąć także hybrydy i cztery wzorce Gate, nie tylko czyste ścieżki.

---
## 14. Economy, RNG & Upgrade Choices

## 14.1. Ekonomia runu

W MVP jedyną ekonomią poziomów są Souls. Gate Drafty są czasowe i nie zużywają Souls. Nie ma sklepu, złota, kosztu rerolla ani zasobu pomiędzy runami.

To jest zaleta: gracz może łatwo zrozumieć pętlę `zabij → zbierz → wybierz`. Balans ekonomii powinien skupiać się na:

- wartości dropów;
- tempie zabójstw;
- możliwości zebrania dropów;
- formule kosztu poziomu;
- jakości ofert.

Nie dodawać nowej waluty do naprawy pacingu.

## 14.2. Deterministyczne RNG

`src/progression/SeededRandom.ts` tworzy osobne domeny seeda:

```text
offers, crusade, abilities, corruption, spawn, gate
```

**Wniosek:** repozytorium ma bardzo dobry fundament do reprodukowalnych testów. Zmiana RNG ofert nie powinna przesuwać spawnów, a zmiana Gate nie powinna przetasowywać ataków przeciwników, jeżeli strumienie pozostaną oddzielne.

**Rekomendacja:** zachować domeny i zapisywać w telemetryce root seed oraz wszystkie wersje konfiguracji balansu. Każdy raport błędu powinien dać się odtworzyć przez replay seed.

## 14.3. Pierwsza oferta

`createUpgradeOffer()` w `src/progression/Upgrades.ts` przy `firstOffer` wybiera spośród kart oznaczonych `core`:

- Devouring Maw;
- Grasp of the Abyss;
- Infernal Spines.

**Ocena:** właściwe. Każda karta działa natychmiast i przedstawia jedną z trzech tożsamości.

**Rekomendacja:** zachować trzy rdzenie. Po proponowanym buffie Spines R1 ich początkowa wartość jest bliższa:

- Maw: niska częstotliwość, pewna egzekucja;
- Grasp: około `19.5 DPS`, niezawodny single-target;
- Spines: około `18.2 DPS`, warunkowa inicjacja Hellspawn.

Nie muszą być matematycznie identyczne; ich wartość wynika z roli.

## 14.4. Leading-path bias

**Stan obecny — `RunSession.getLeadingPath()`:** ścieżki są sprawdzane w kolejności:

```text
gluttony → abyss → hellspawn
```

Przy remisie `find()` wybiera pierwszą, co przed pierwszym Awakens wpływa na chroniony slot oferty.

**Problem:** po jednym punkcie w dwóch ścieżkach remis nie jest neutralny. Gluttony ma ukrytą przewagę, niezależnie od ostatniej decyzji gracza.

**Rekomendacja:**

1. jeśli jedna ścieżka prowadzi — wybierz ją;
2. przy remisie wybierz ścieżkę ostatnio wybranej **niehybrydowej** karty;
3. jeśli nie ma takiej historii, wybierz deterministycznie spośród remisujących przez stream `offers`.

Wymaga przechowania `lastSelectedBasePath?: UpgradePath` w `RunSession`. Hybrydy nie zmieniają tej wartości.

**Wpływ:** oferta odpowiada na intencję gracza, ale nadal zachowuje różnorodność i reprodukowalność.

## 14.5. Prerequisites i martwe karty

`isImmediatelyFunctionalUpgrade()` uznaje kartę bez prerequisite i niehybrydową za natychmiast funkcjonalną. Przed pierwszym Awakens system chroni taki slot.

**Ocena:** poprawne zabezpieczenie, szczególnie dla Brood Within, Parasitic Birth, Broodmother i Second Mouth. Karty zależne od źródła Hellspawn są dodatkowo blokowane prerequisites.

**Rekomendacja:** zachować logikę. Dodać telemetrykę:

```text
offer_card_id
legal_reason
immediately_functional
prerequisites_met
selected
current_build_tags
```

„Martwy wybór” definiować jako kartę, która przez kolejne `60 s` nie generuje żadnego mierzalnego efektu i nie jest świadomą inwestycją prerequisite. Cel: nie więcej niż jedna taka karta w ofercie, a P90 udziału ofert z trzema martwymi kartami = `0%`.

## 14.6. Hybrydy

**Stan obecny:** po spełnieniu wymagań `3 + 3` legalna hybryda dostaje deadline trzech ofert; w ostatniej musi zostać zagwarantowana. Po pokazaniu jest oznaczana jako offered i nie jest ponownie wymuszana.

**Ocena:** bardzo dobry kompromis. RNG może zmieniać moment, ale nie odbiera payoffu. Odrzucenie jest znaczącą decyzją.

**Rekomendacja:** zachować. Nie wymuszać ponownej oferty odrzuconej hybrydy. W interfejsie karty prerequisite powinny być opisane bez konieczności posiadania osobnego kompendium, np. `Wymaga: 3 Gluttony + 3 Abyss oraz Devouring Maw + Grasp`.

## 14.7. Brak reroll/banish/skip

Dokumentacja MVP świadomie wyklucza te systemy.

**Rekomendacja:** nadal ich nie dodawać. Jeżeli po korektach więcej niż `8–10%` ofert ma trzy opcje o bardzo niskiej wartości dla aktualnego buildu, naprawić:

- balans kart;
- prerequisites;
- leading-path tie;
- ochronę funkcjonalnego slotu;

zanim doda się metawalutę maskującą problem.

## 14.8. RNG a wynik runu

Do porównania dobrego i przeciętnego RNG dla każdego build archetype używać percentyli opartych na seedach:

- **good RNG:** 25% seedów z najwcześniejszym dostępem do dwóch kluczowych rang, ale bez ręcznego wymuszania;
- **median RNG:** środkowe 50%;
- **poor RNG:** 25% z najpóźniejszym legalnym dostępem do kluczowych rang.

Akceptacja:

- różnica win rate good vs poor RNG przy tym samym agencie nie większa niż `20 pp`;
- poor RNG nadal ma co najmniej jedną konkurencyjną ścieżkę naprawczą;
- pojedynczy nietrafiony wybór nie obniża win probability o > `15 pp`;
- trzy kolejne niespójne wybory powinny być odczuwalne i mogą wyraźnie osłabić run.

## 14.9. Gate Draft RNG

Pierwszy draft obecnie losuje trzy nowe karty z dziewięciu. Późniejsze próbują wstawić kartę owned, new i wildcard.

**Rekomendacja:** dodać tagi ról i strukturyzować tylko pierwszy draft jako `damage + control/sustain + wildcard`. Późniejsze zachować. Wszystko nadal korzysta ze streamu `gate`.

Dla każdej karty raportować:

- liczbę ofert;
- pick rate, gdy legalna;
- rank completion rate;
- damage/heal/control per pick;
- korelację z win rate skorygowaną o czas wyboru i build.

Surowy win rate karty może być mylący: karta wybierana przez przegrywających jako ratunek będzie wyglądać słabo mimo wysokiej wartości.

## 14.10. Snowball ekonomiczny

Wysoki DPS daje więcej Souls, ale powinien istnieć limit przewagi czasowej. Docelowo różnica czasu Ascendant między najszybszym a najwolniejszym konkurencyjnym buildem przy tych samych seedach:

```text
P50 ≤ 45 s
P90 ≤ 75 s
```

Jeżeli Hellspawn osiąga milestone'y dużo wcześniej tylko przez liczbę drobnych zabójstw, korygować jego realny kill rate lub nagrody źródeł, nie podwyższać kosztów wszystkim buildom.

---

## 15. Meta Progression & Replayability

## 15.1. Stan obecny

Dokumentacja MVP i `RunSession` nie zawierają trwałej meta-progresji zwiększającej statystyki. Każdy run zaczyna od bazowego Lewiatana i Bramy. `GateRunSummary` jest lokalnym podsumowaniem runu, nie trwałą ekonomią.

**Wniosek:** replayability musi obecnie wynikać z jakości samego runu, nie z permanentnego grindu. To właściwy priorytet dla MVP i ułatwia ocenę fairness.

## 15.2. Źródła regrywalności już obecne

1. trzy czyste ścieżki;
2. trzy hybrydy;
3. trzy warianty dominia Corruption;
4. dziewięć Gate Fortifications i cztery drafty;
5. różne kompozycje Crusade/ability RNG;
6. osobne profile desktop/mobile;
7. deterministyczne seedy do challenge/replay;
8. wybór szerokiego buildu kontra Ascendant.

Nawet bez unlocków przestrzeń kombinacji jest duża. Problemem nie jest liczba opcji, lecz zapewnienie, że każda prowadzi do realnej zmiany sposobu gry.

## 15.3. Wczesna tożsamość runu

Pierwszy rdzeń ma pojawić się natychmiast, a do około `2:30` gracz powinien widzieć różnicę w:

- geometrii ataków;
- sposobie poruszania;
- priorytetach celów;
- efektach na ciele Lewiatana;
- typie payoffu.

Gate Draft przy 3:00 nie powinien wyprzedzać tożsamości postaci. Jego rolą jest odpowiedzieć na już widoczny problem buildu.

## 15.4. Eksperymentowanie bez pułapki

Gracz powinien móc wziąć 1–2 karty poza głównym planem bez zniszczenia runu. Koszt ma polegać na późniejszym Ascendant lub niższym szczycie, nie na natychmiastowym soft-locku.

Mechanizmy wspierające:

- rdzenie bez prerequisite;
- natychmiast funkcjonalny chroniony slot;
- hybrydy przy `3 + 3` zamiast wymagania pełnych drzew;
- maksymalnie 24 wybory, więc szerokość nadal kosztuje;
- Gate może uzupełnić brak, ale nie zastąpić całego buildu.

## 15.5. Seedy jako replay feature

Ponieważ repozytorium potrafi odtworzyć root seed, po ustabilizowaniu balansu warto eksponować go w ekranie końcowym i umożliwić `Replay Seed` bez dodatkowej meta-progresji.

To pozwala:

- porównywać buildy na identycznych warunkach;
- tworzyć codzienne wyzwania w przyszłości;
- uczyć się po porażce;
- dzielić się runami.

Nie jest to wymagane do P0, ale daje dużą regrywalność przy małym koszcie systemowym.

## 15.6. Przyszła meta-progresja — ograniczenia projektowe

Jeżeli zostanie dodana po MVP, nie powinna zwiększać bezpośrednio HP/DPS na tyle, by maskować balans. Preferowane unlocki:

- nowe alternatywne karty o równym power budget;
- nowe warianty Gate;
- modyfikatory challenge;
- kosmetyczne mutation stages;
- dostęp do seed/challenge modes;
- sidegrades zmieniające trade-off.

Unikać stałego `+X% damage/HP` jako głównego warunku ukończenia. Dobry gracz musi móc wygrać run bez wielogodzinnego grindu.

## 15.7. Docelowe powody kolejnego runu

Po porażce gracz powinien myśleć:

- „za późno zbudowałem single-target”;
- „nie odpowiedziałem na Exorcistów/Siege”;
- „następnym razem połączę tę kartę z inną Bramą”;
- „widziałem hybrydę, ale wybrałem czysty Ascendant”;
- „mogłem uniknąć beam Gabriela”.

Nie powinien myśleć:

- „gra wylosowała mi przegraną”;
- „bez Soul Furnace nie da się wygrać”;
- „muszę zawsze brać Spines R3/Feeding”;
- „nie wiem, skąd przyszły obrażenia”;
- „boss miał po prostu za dużo HP”.

---

## 16. Detailed Balance Tables

## 16.1. Globalne i progresja

| Element | Stan obecny | Proponowane | Priorytet |
|---|---:|---:|---|
| Leviathan HP | 420 | bez zmian | — |
| Gate HP | 650 | bez zmian | — |
| movement speed | 260 | bez zmian | — |
| auto damage/CD/range | 30 / 560 ms / 200 | bez zmian | — |
| incoming Leviathan multiplier | 0.16 | bez zmian na start | — |
| incoming Gate multiplier | 0.22 | bez zmian na start | — |
| Souls multiplier | 0.65 | 0.20, po integracyjnym trace | P0/P1 |
| level cost | `35 + 31n` | `65 + 28n` | P0/P1 |
| first level target | syntetyczny test ≤60 s | P50 25–40 s, P90 ≤55 s | P0 |
| Awakens | 4 path points | bez zmian | — |
| Ascendant | 10 points, max 1 | bez zmian | — |
| run choices | intencja 18–24 | walidować 18–24 | P0 |
| leading-path tie | Gluttony bias | last selected base path / seeded tie | P1 |

## 16.2. Gluttony

| Element | Obecnie | Proponowane | Priorytet |
|---|---|---|---|
| Templar target class | regular w Maw | elite z jednego source of truth | P0 |
| Gabriel target class | elite | boss | P0 |
| Devouring Maw ranks | 1–3 targets; 4.8–3.2 s | bez zmian | — |
| Feast | 12 / 20 / 30 | 10 / 18 / 26 | P1 |
| Bottomless threshold | co 4 | co 6 | P0 |
| Bottomless gain | 20 / 32 / 48 | 16 / 24 / 32 | P0 |
| Bottomless cap | brak | +120 / +210 / +300 | P0 |
| Rupture | 28 / 44 / 62 per victim | 34 / 52 / 76 per batch, +15%/extra, cap +45% | P0 |
| Second Mouth R1 | 42 / 3300 | 44 / 3000 | P1 |
| Second Mouth R2 | 48 / 2800 | 54 / 2500 | P1 |
| Second Mouth R3 | 62 / 2100 / 2 | 66 / 2000 / 2 | P1 |
| Endless Maw CD | 4800 | 5200 | P1 |
| Endless elite/boss | 280 / 160 | 220 / 120 | P1 |

## 16.3. Abyss

| Element | Obecnie | Proponowane | Priorytet |
|---|---|---|---|
| Grasp R1 | 38 / 1800 | 36 / 1850 | P1 |
| Grasp R2 | 48 / 1520 | 46 / 1580 | P1 |
| Grasp R3 | 64 / 1220 | 58 / 1350 | P1 |
| Eyes CD reduction | 10%/rank | 7%/rank | P1 |
| max dense DPS | ~299.8 | ~217.5 | P1 |
| arms vs boss | każde 100% | 1. 100%, kolejne 40% | P1 |
| Reach | do 420 base | bez zmian | — |
| pull | 34 / 50 / 68 | bez zmian | — |
| Beneath CD | 6200 | 7000 | P1 |
| Beneath regular/elite/boss | 180 / 260 / 180 | 160 / 210 / 120 | P1 |

## 16.4. Hellspawn

| Element | Obecnie | Proponowane | Priorytet |
|---|---|---|---|
| Spines R1 | 38 / 2300 / 1 | 40 / 2200 / 1 | P1 |
| Spines R2 | 48 / 1750 / 2 | 48 / 1650 / 2 | P1 |
| Spines R3 | 64 / 1250 / 4 | 58 / 1350 / 3 | P1 |
| Brood chance | .28 / .38 / .55 | .25 / .38 / .50 | P1 |
| Hellspawn attack | 20 / 700 | 16 / 800 | P1 |
| lifetime/speed/cap | 11 s /145 / 16–20 | bez zmian | — |
| Living Carcass | 28 / 46 / 68 | bez zmian | — |
| Broodmother | 6500 / 5000 / 3400 | bez zmian | — |
| Father of Vermin | larva + parasite + immediate | one immediate; base procs remain | P0/P1 |
| Infernal global Imp scalar | ×2 | warunkowo ×1.75 po telemetryce | P2 |

## 16.5. Hybrydy

| Element | Obecnie | Proponowane | Priorytet |
|---|---|---|---|
| Feeding regular executes | każdy trafiony regularny | max 1/volley + shared 1250 ms | P0 |
| Feeding Rupture | per victim | jeden batch | P0 |
| Brood Feast chance | 50% | 45% | P1 |
| Tentacled Brood | infect on hit → spawn on death | bez zmian | — |

## 16.6. Corruption

| Element | Obecnie | Proponowane | Priorytet |
|---|---:|---:|---|
| attack speed active/global | +20% | bez zmian | — |
| Crimson regen local/global | .4% / .8% | .3% / .5% | P1 |
| Crimson death heal local/global | .5% / 1% | .35% / .6% | P1 |
| death-heal CD | 500 ms | 750 ms | P1 |
| Crimson damage multiplier | .85 / .70 | .88 / .78 | P1 |
| Crimson stain area | 1.35 / 1.70 | 1.30 / 1.55 | P1 |
| Abyssal regular speed | .88 / .76 | .88 / .80 | P1 |
| Abyssal elite speed | .94 / .88 | .94 / .90 | P1 |
| Infernal | 6/12 DPS, 15/30% Imp | bez zmian na baseline | — |
| 90% Ascension | Gate riders | bez zmian | — |

## 16.7. Gate Fortifications

| Karta | Stan obecny | Proponowane | Priorytet |
|---|---|---|---|
| Hellfire Moat | 12/20/30 DPS | bez zmian | — |
| Infernal Artillery | 55+30 → 90+50 | bez zmian | — |
| Chains | 1–3 targets, pull | bez zmian | — |
| Soul Furnace heal | .35/600; .55/500; .75/400 | .25/800; .35/700; .50/600 | P1 |
| Furnace Ward | 8%, asc 15% | 6%, asc 10% | P1 |
| Ward decay | 1%/s, asc delay 6s | 1.5%/s, asc delay 5s | P1 |
| Flames | 12 → 30+18 | bez zmian | — |
| Pulse selection | center radius | outline distance 70/100/130 | P0/P1 |
| Battlements R2 | 24/1150 +60% pierce | 22/1200 +55% | P1 |
| Battlements R3 | 2×18/1400 | 2×22/1250 | P1 |
| Maw Beneath | current ranks | bez zmian | — |
| Brand | ×1.08/1.12/1.16 | ×1.07/1.10/1.13 | P1 |
| first Gate Draft | 3 random new | damage + control/sustain + wildcard | P1 |

## 16.8. Przeciwnicy i boss

| Element | Obecnie | Proponowane | Priorytet |
|---|---:|---:|---|
| standard enemy HP/speed | tabela sekcji 10 | bez zmian | — |
| Longbow special | 18 | 24 | P2 |
| Priest zone tick | 10 | 14 | P2 |
| Exorcist zone tick | 11 | 15 | P2 |
| Paladin charge | 48 | 60 | P2 |
| Siege vs Leviathan | 50 | 60 | P2 |
| Siege vs Gate | 78 | bez zmian | — |
| Templar damageTaken | .65 | .70 tylko warunkowo | P2 |
| Gabriel HP | 3000 | 7500 | P1 |
| Gabriel phase 2 | 1500 | 3750 | P1 |
| Gabriel charge/wide/beam/aura | 70/54/86/36 | 110/82/150/48 | P1 |
| spawned entities vs Gabriel | brak jawnego scalara | ×0.55 | P1 |
| Gate vs Gabriel | brak jawnego scalara | ×0.75 | P1 |

## 16.9. Fale

| Faza | Obecnie | Proponowane | Priorytet |
|---|---|---|---|
| 0–9 min | istniejące zakresy | bez zmian | — |
| Holy desktop | ~4.56/s, opening 14 | ~3.67/s, opening 12 | P1 |
| Holy mobile | ~3.44/s, opening 11 | ~2.73/s, opening 10 | P1 |
| Last desktop | ~6.81/s, opening 20 | ~5.49/s, opening 16 | P1 |
| Last mobile | ~4.91/s, opening 15 | ~3.86/s, opening 13 | P1 |
| peak desktop | 16/18/20 | 14/16/18 | P1 |
| peak mobile | 12/14/16 | 10/12/14 | P1 |
| global time HP scaling | brak | nadal brak | — |

---
## 17. Priority Implementation Plan

## 17.1. Zasada wdrożenia

Każdy etap powinien kończyć się:

1. testami jednostkowymi zmienionej semantyki;
2. deterministycznym trace na stałym zestawie seedów;
3. porównaniem metryk per build, nie tylko mediany wszystkich buildów;
4. zapisaniem wersji konfiguracji balansu w eksporcie;
5. brakiem dodatkowych korekt „przy okazji”.

Nie łączyć w jednym commitcie naprawy klasy Templara, zmiany Souls, nerfu ścieżki i zmiany fal. Taki pakiet byłby niemożliwy do zdiagnozowania.

## 17.2. Etap A — zamrożony baseline obecnego builda

Przed zmianą kodu zachować:

- root seedy co najmniej 30 runów dla każdego z sześciu archetypów;
- bieżący `BalanceProfile`;
- wynik istniejącego syntetycznego trace;
- obecne tabele parametrów;
- testy kontraktowe, które dokumentują dzisiejsze zachowanie — również błędne, jeżeli trzeba zmierzyć deltę.

**Ważne:** baseline A nie jest wzorcem jakości. Służy wyłącznie do ilościowego pokazania, jak duży wpływ miały błędy semantyczne.

## 17.3. P0.1 — jedna semantyka regular/elite/boss

**Pliki/symbole:**

- `src/combat/EnemyDefinitions.ts:isEliteEnemyRole()`;
- `src/progression/DevouringMaw.ts:getDevourTargetClass()`;
- `src/scenes/RunScene.ts:getDevourTargets()`;
- `src/combat/Gabriel.ts`;
- testy Devour/Maw/Beneath/Endless.

**Zmiany:**

1. Templar korzysta z `isEliteEnemyRole()` i nie może być egzekwowany.
2. Gabriel jest `boss` w każdym target adapterze.
3. Dodać wyczerpujący switch/test, który zawiedzie po dodaniu nowego `EnemyRole` bez klasyfikacji.
4. Testować obrażenia R1–R3 osobno dla regular/elite/boss.

**Warunek ukończenia:** żadna standardowa ścieżka egzekucji nie usuwa Templara, Paladina, Siege ani Gabriela przez regular execute.

## 17.4. P0.2 — zdarzenie Devour jako batch

**Pliki/symbole:**

- `src/scenes/RunScene.ts:recordDevourKill()`;
- `src/scenes/RunScene.ts:performRupture()`;
- obsługa Devouring Maw, Endless Maw i Feeding Tentacles;
- `src/run/RunSession.ts:recordDevoured()`.

**Zmiana modelu:** zamiast wywoływać wszystkie efekty uboczne dla każdej ofiary niezależnie, utworzyć jawne zdarzenie:

```ts
interface DevourBatch {
    source: "devouringMaw" | "feedingTentacles" | "endlessMaw" | "gateMaw";
    victims: readonly DevouredVictim[];
    occurredAtMs: number;
}
```

Następnie:

- Feast i Bottomless przetwarzają liczbę faktycznie pożartych ofiar;
- Rupture przetwarza cały batch raz;
- Brood Feast wykonuje rzut per ofiara;
- telemetryka zapisuje batch i victim count;
- Gate Maw nie uruchamia mutacji Lewiatana, chyba że kod/intencja już jawnie tak stanowią — obecna separacja powinna zostać utrzymana.

**Warunek ukończenia:** Devour R3 z trzema regularnymi tworzy jeden Rupture o odpowiednio zwiększonym damage; Endless z ośmioma również jeden; Feeding nie powiela efektu na każde ramię.

## 17.5. P0.3 — limit Feeding Tentacles

**Pliki:** `src/progression/Abyss.ts`, integracja Grasp w `RunScene`, stan cooldownu w odpowiednim systemie walki.

**Zmiany:**

- maksymalnie jeden regularny execute na volley;
- shared proc cooldown `1250 ms`;
- pozostałe ramiona wykonują normalne obrażenia/pull/infection;
- elity i boss nigdy nie są kwalifikowane;
- jeden DevourBatch na volley.

**Testy:** 1/2/4 regularnych, mieszanka regular+elite, Gabriel, aktywna +20% Corruption, volley szybszy niż shared cooldown.

## 17.6. P0.4 — Bottomless Stomach cap

**Pliki:** `src/run/RunSession.ts:recordDevoured()`, `increaseLeviathanMaxHp()`, snapshot/HUD/presentation, testy serializacji stanu runu.

**Zmiany:** próg, wartości i capy z sekcji 8.2.3. Dodać pola:

```text
bottomlessDevoursTowardNext
bottomlessBonusMaxHp
bottomlessBonusCap
```

**Warunek ukończenia:** max HP nigdy nie przekracza `baseMaxHp + cap` z powodu Bottomless, a zmiana rangi nie leczy poza zachowaniem istniejącej proporcji.

## 17.7. P0.5 — Father of Vermin

**Pliki:** `src/progression/Hellspawn.ts` i kod obsługi śmierci.

**Zmiana:** Ascendant dodaje jeden natychmiastowy Hellspawn; bazowe Brood/Parasite wykonują normalne rzuty. Zachować cap i provenance anti-recursion.

**Warunek ukończenia:** pojedyncza śmierć nie tworzy bezwarunkowo trzech niezależnych linii potomstwa przed bazowymi procami.

## 17.8. P0.6 — geometria Infernal Pulse

**Pliki:** implementacja Gate combat selection oraz testy geometrii w `src/combat/`/`src/run/`.

**Zmiana:** przejście z dystansu do środka na `distanceToGateOutline` z wartościami `70/100/130`.

**Warunek ukończenia:** przeciwnik dotykający dowolnego boku lub narożnika mieści się w R1; cel poza outline range nie jest trafiany.

## 17.9. P0.7 — integracyjny combat progression trace

**Pliki:** nowy/rozszerzony moduł w `src/playtest/`, bez wpływu na runtime produkcyjny.

Trace musi używać prawdziwych:

- faz dyrektora;
- HP/eHP i nagród;
- limitów desktop/mobile;
- zdolności buildu;
- Gate i Corruption;
- zbierania Souls;
- generatora ofert.

Może używać deterministycznego modelu sterowania, ale każda heurystyka trafienia musi być jawna i wersjonowana.

**Warunek ukończenia:** trace odtwarza ten sam wynik dla tego samego seeda i eksportuje metryki z sekcji 18. Nie zastępuje human playtestu, ale pozwala porównywać delty.

## 17.10. Etap B — baseline po naprawach semantyki

Uruchomić dokładnie ten sam zestaw seedów i build policies co w A, z niezmienionymi pozostałymi wartościami. Porównać:

- kill/min i Souls/min;
- milestone times;
- damage/healing/max HP Gluttony;
- minion count Hellspawn;
- boss TTK;
- backlog;
- Gate HP.

To jest właściwy punkt odniesienia do tuningu. Jeżeli jakiś build przestaje być wykonalny po usunięciu błędu, nie przywracać exploita — buffować jego legalne, słabe rangi.

## 17.11. P0.8 / P1.1 — ekonomia Souls

Dopiero na baseline B przetestować:

```text
soulsRewardMultiplier = 0.20
firstLevelSouls = 65
levelSoulGrowth = 28
```

Stroić w tej kolejności:

1. multiplier dropów — reguluje całe XP/min;
2. firstLevelSouls — reguluje pierwszy payoff;
3. growth — reguluje różnicę mid/late.

Nie zmieniać wszystkich trzech po każdym pojedynczym seedzie. Używać median i percentyli wszystkich archetypów.

## 17.12. P1.2 — krzywe zdolności

Kolejność:

1. Infernal Spines + Hellspawn attack;
2. Grasp + Eyes + repeated boss arms;
3. Second Mouth;
4. Feast/Rupture wartości po batchu;
5. Brood chances/Brood Feast;
6. Ascendants.

Po każdym podetapie sprawdzać, czy różnica build win rate pozostaje w `15 pp`.

## 17.13. P1.3 — Corruption

Wdrożyć Crimson i Abyssal z sekcji 8.6. Infernal pozostawić bez zmian do osobnego odczytu. Powtórzyć macierz `6 buildów × 3 dominia`.

Warunek: żadna dominia nie zwiększa win rate konkretnej ścieżki o > `20 pp` względem jej najgorszej dominii, chyba że pozostałe dwie zapewniają odmienny, realny payoff i nadal są konkurencyjne globalnie.

## 17.14. P1.4 — Gate tuning

Kolejność:

1. Soul Furnace;
2. Battlements;
3. Brand;
4. pierwszy draft z kategoriami;
5. pozostawione karty — tylko jeżeli telemetryka wykryje alarm.

Wszystkie testy wykonywać dla `R3+R1`, `R2+R2`, `R1×4` i losowego wzorca. Nie oceniać karty tylko na R3.

## 17.15. P1.5 — late waves

Po ustabilizowaniu mocy postaci i Gate wprowadzić proponowane Holy/Last/peaks. Jeżeli backlog nadal jest zbyt wysoki, zmieniać najpierw group size o 1, potem interval o maksymalnie `0.10 s` na iterację. Nie zmieniać równocześnie wag elit.

## 17.16. P1.6 — Gabriel

Na końcu wdrożyć:

- klasę boss już z P0;
- HP `7500`;
- source scalars;
- nowe obrażenia;
- phase threshold;
- metryki boss source/TTK.

Boss jest końcową funkcją całego buildu; strojenie go wcześniej utrwaliłoby parametry pod błędne wartości DPS.

## 17.17. P2 — tuning jakości

Dopiero po pełnym pakiecie P1:

- specjalne obrażenia Longbow/Priest/Exorcist/Paladin/Siege;
- opcjonalny Templar `0.65 → 0.70`;
- warunkowy Infernal Imp `2.0 → 1.75`;
- targeting Artillery/Maw na podstawie overkillu;
- VFX/telegraph contrast;
- drobne korekty mobile population caps;
- presentation/HUD Bottomless i źródeł śmierci.

## 17.18. Zależności

```text
class fix ─┐
Feeding ───┼→ semantic baseline B ─→ XP curve ─→ skill curves ─→ Corruption
Rupture ───┤                                              └────→ Gate
Bottomless ┤                                                     └→ waves → Gabriel
Father ────┘
```

Żadna decyzja o końcowym HP Gabriela, late spawn rate ani Souls nie powinna być zatwierdzona przed baseline B.

---

## 18. Validation & Playtest Plan

## 18.1. Cele walidacji

Po implementacji należy odpowiedzieć liczbowo na pięć pytań:

1. Czy każdy główny archetyp potrafi wygrać przy dobrym buildzie i dobrej grze?
2. Czy żaden archetyp, Corruption ani Gate pattern nie dominuje?
3. Czy milestone'y progresji wypadają w zaplanowanych oknach?
4. Czy porażki są przewidywalne z decyzji i pozycji, a nie z niewidzialnego burstu?
5. Czy Gabriel testuje zarówno build, jak i ruch, bez bycia gąbką?

## 18.2. Warstwy testów

### Warstwa 1 — unit/contract

Obowiązkowe przypadki:

- klasy regular/elite/boss dla każdej roli;
- execute immunity;
- damage tables Devour/Endless/Beneath;
- DevourBatch 1/2/3/8 ofiar;
- Feeding shared cooldown i max 1 execute;
- Bottomless progi, cap, rank-up i zachowanie health ratio;
- Father of Vermin + bazowe proce + cap;
- repeated tentacle arms vs Gabriel;
- Gate Pulse outline geometry;
- Soul Furnace throttle/Ward/decay;
- boss source scalars i kolejność Brand;
- deterministic seed streams;
- offer tie-breaking;
- Gate category guarantee.

### Warstwa 2 — mikro-symulacje

Scenariusze po `30–60 s`:

- single target każdego archetypu;
- gęsta grupa 20 regularnych;
- mieszanka regular/elite/support;
- Siege pod Bramą;
- Exorcist suppress;
- Gate card R1/R2/R3/Ascended;
- Gabriel bez eskort i z eskortą;
- Souls collection przy ruchu przez środek i po krawędzi.

Mierzyć DPS, TTK, overkill, uptime, control i damage taken.

### Warstwa 3 — pełny deterministic trace

Macierz główna:

```text
6 build archetypes
× 3 Corruption dominia
× 4 Gate patterns
× 2 profiles (desktop/mobile)
× 30 seeds
= 4320 traces
```

Archetypy:

1. Pure Gluttony;
2. Pure Abyss;
3. Pure Hellspawn;
4. Feeding Tentacles;
5. Brood Feast;
6. Tentacled Brood.

Gate patterns:

- R3 + R1;
- R2 + R2;
- R1 ×4;
- legal random.

Nie każda zmiana wymaga pełnych 4320 prób. Smoke set może używać 5 stałych seedów (`720 traces`), a pełny zestaw powinien być uruchamiany przed zatwierdzeniem kolejnego etapu balansu.

### Warstwa 4 — kontrolowane agenty decyzji

Co najmniej pięć polityk:

- **synergy-aware:** wybiera karty zgodne z planem i reaguje na słabość;
- **random-choice:** losuje legalną kartę;
- **greedy immediate DPS:** wybiera najwyższy szacowany bieżący damage;
- **defense-first:** preferuje healing/control/Gate sustain;
- **rank-greedy:** zawsze podnosi posiadaną kartę, jeśli może.

Dominant strategy istnieje, jeżeli prosta polityka wygrywa większość archetypów bez reagowania na seed/skład.

### Warstwa 5 — human playtest

Po stabilizacji automatycznej co najmniej `10 pełnych runów na archetyp`, łącznie 60, rozłożonych pomiędzy:

- doświadczonych graczy survivor;
- graczy znających projekt;
- nowych testerów;
- desktop keyboard;
- mobile portrait i landscape/touch.

Wcześniejszy tuning może używać mniejszej próbki, ale finalna bramka powinna mieć pełny zestaw.

## 18.3. Segmentacja RNG

Dla każdego archetypu podzielić seedy według momentu otrzymania kluczowych legalnych kart:

- good RNG — dolny kwartyl czasu;
- median RNG — środkowe 50%;
- poor RNG — górny kwartyl.

Raportować wynik osobno, nie tylko średnią. Wymagania:

- poor RNG nie może oznaczać automatycznej przegranej;
- good RNG nie może dawać automatycznego zwycięstwa;
- różnica win rate ≤ `20 pp` przy tej samej polityce i skill modelu;
- median milestone gap między buildami ≤ `45 s` dla Ascendant.

## 18.4. Metryki runu

### Wynik i czas

```text
won/lost
lossReason
runDurationMs
deathTimeMs
gateDeathTimeMs
GabrielSpawnTimeMs
GabrielDefeatTimeMs
```

### Progresja

```text
levelUpTimes[]
levelAt3/6/9/12/14min
soulsSpawned
soulsCollected
soulsUncollected
soulsByEnemyRole
xpPerMinuteByPhase
AwakensTimesByPath
AscendantPath/Time
hybridQualifiedAt/offeredAt/selectedAt
```

### Oferty

```text
offerId/cardIds
currentRanks/pathPoints
leadingPath
selectedCard
immediatelyFunctional
hybridDeadline
cardPickRateWhenOffered
```

### Walka

```text
damageBySource
effectiveHitsBySource
overkillBySource
DPSBy30SecondWindow
killsBySourceAndRole
TTKByEnemyRole
controlEvents/pull/knockback/slowSeconds
executeCountBySourceAndTargetClass
```

### Przeciwnicy/fale

```text
spawnedByRole
replacedByRoleCap
activeCountP50/P90/peak
weightedEhpBacklog
backlogSeconds
peakWaveClearTime
GateAttackersActive
zoneOverlapCount
```

### Przeżywalność

```text
damageTakenBySource
rejectedHitsByProtection
healingBySource
overhealing
maxHpOverTime
BottomlessBonus/Cap/Devours
CrimsonUptime
lowestHp
nearDeathEvents
encircledSeconds
```

### Corruption

```text
thresholdTimes 5/20/40/70/90
activeCoverageOverTime
killsOnCorruption
healing/damage/controlByDominion
purgedAreaByGabriel
```

### Gate

```text
upgradeRanksAndPickTimes
damageByGateSource
killsByGateSource
SoulFurnaceHealing
SoulWardAbsorbed/Decayed
pulls/knockbacks/devours
GateHpAt3/6/9/12/Gabriel
GateContributionShare
AscendedAtMs
```

### Boss

```text
bossDamageBySourceClass
bossEffectiveDps
phase1Duration/phase2Duration
attackCount/hitCountByAbility
telegraphAvoidRate
escortSpawned/killed/aliveAtVictory
GateDamageDuringBoss
```

## 18.5. Główne kryteria akceptacji

| Obszar | Kryterium |
|---|---|
| pierwszy poziom | P50 `25–40 s`, P90 `≤55 s` |
| Awakens | P50 `210–300 s` |
| Ascendant pure | P50 `600–690 s`, P90 `≤720 s` |
| wybory do Gabriela | `18–24` w 80% prawidłowych runów |
| build win delta | idealnie `≤10 pp`, maks. `15 pp` |
| good vs poor RNG | `≤20 pp` |
| karta non-core pick rate | żadna stale > `65%` legalnych ofert |
| Gate contribution | median `10–20%`; alarm > `30%` |
| pojedyncza Gate karta | zwykle ≤ `15%` całego damage |
| boss TTK skilled | `45–90 s` |
| boss TTK average winner | `90–130 s` |
| phase 2 seen | > `90%` boss fights |
| random vs synergy agent | random około `15–25 pp` słabszy |
| nieunikniony 1 s burst | nie > `18% max HP` bez wcześniejszego błędu |
| Souls collection | zwykle `85–95%` |
| backlog | >25 s nie utrzymuje się 20 s w poprawnym buildzie |

## 18.6. Testy początku, środka i końca

### Początek — 0–3 min

- każdy rdzeń osobno;
- first-level timing;
- TTK Penitent/Crusader;
- zbieranie Souls;
- brak martwych ofert;
- możliwość przeżycia bez konkretnego Gate picku.

### Środek — 3–9 min

- Awakens timing;
- pierwszy/Drugi Gate Draft;
- Longbow/Templar, potem Priest/Exorcist;
- kwalifikacja i gwarancja hybrydy;
- słaby seed z opóźnioną kluczową rangą;
- możliwość odzyskania kontroli po backlogu.

### Koniec — 9–14 min

- Paladin/Siege;
- Holy/Last proposed rates;
- wszystkie trzy peak waves;
- Ascendant timing;
- Corruption 70/90;
- Gate HP i contribution;
- skuteczność single-target vs przepustowość.

### Boss — 14+ min

- wszystkie sześć archetypów;
- trzy dominia;
- build ofensywny bez sustain;
- build defensywny z niższym DPS;
- z/bez Soul Furnace;
- eskorty przy niskiej/wysokiej populacji;
- phase 2 purge i beam;
- Gate death podczas walki.

## 18.7. Skrajne buildy

### Maksymalnie ofensywny

Wybiera najwyższy DPS, ofensywną Corruption i ofensywne Gate. Powinien:

- szybciej czyścić fale;
- mieć boss TTK blisko dolnego progu;
- wyraźnie karać 2–3 błędy;
- nie ignorować wszystkich telegraphów dzięki kill speed.

### Maksymalnie defensywny

Gluttony/Crimson/Furnace/control Gate. Powinien:

- mieć najwyższy margines błędu;
- nie stać się nieśmiertelny;
- nadal posiadać wystarczający DPS, by pokonać Gabriela przed zniszczeniem Bramy;
- mieć boss TTK bliżej `110–130 s`, nie nieskończony.

### Szeroki build bez Ascendant

Powinien móc wygrać dzięki elastyczności i Gate, ale mieć niższy szczyt niż dobrze złożona czysta/hybrydowa ścieżka. Docelowy win rate przy dobrych decyzjach może być `5–10 pp` niższy, nie zerowy.

## 18.8. Test dominant strategies

Dla każdej podejrzanej kombinacji uruchomić ablation:

1. pełny build;
2. bez jednej karty;
3. karta zastąpiona alternatywą tej samej liczby picków;
4. ten sam seed i policy;
5. porównanie damage, milestone, survival, Gate i boss TTK.

Przykładowe obowiązkowe ablations:

- Feeding z/bez Rupture;
- Gluttony z/bez Bottomless;
- Hellspawn Spines R2 vs R3;
- Father of Vermin przed/po zmianie;
- Abyss Eyes R3 vs Reach/Drag;
- Furnace R3 vs dwie inne karty;
- Brand R3 vs Artillery/Battlements;
- Gate R3+R1 vs R1×4.

Karta jest podejrzana, gdy jej usunięcie obniża win rate o > `20 pp` w wielu niezależnych archetypach.

## 18.9. Rozdzielenie próbek A/B/C

### A — obecna implementacja

Używać tylko do pomiaru skali błędów. Nie traktować win rate jako celu.

### B — semantyka naprawiona, liczby stare

To baseline do decyzji liczbowych. Porównanie A→B pokazuje koszt exploitów.

### C — proponowany tuning

Porównanie B→C ocenia balans. Każdy build ma własny raport; mediana sześciu buildów nie może ukrywać builda z `0%` lub `100%` win rate.

Próg porównania buildów:

- różnica < `5 pp` — zwykle szum/mało istotna;
- `5–10 pp` — obserwować;
- `10–15 pp` — wymaga wyjaśnienia;
- > `15 pp` — nie przechodzi bramki finalnej.

Przy małej próbce raportować również liczebność i przedział ufności, nie tylko procent.

## 18.10. Lokalny eksport telemetryki

Repozytorium ma lokalny `GateRunSummary`, ale nie trwały eksport. Do playtestów dodać wyłącznie lokalny, ręczny eksport JSON w przeglądarce:

```text
hell-must-survive-playtest-v1-<ISO_TIMESTAMP>-seed-<ROOT>.json
```

Implementacja przez `Blob` + `URL.createObjectURL`, bez serwera, uploadu i trwałego śledzenia gracza. Plik:

```json
{
  "schemaVersion": 1,
  "gameVersion": "...",
  "balanceRevision": "...",
  "profile": "desktop|mobile",
  "rootSeed": 123,
  "result": {},
  "progression": [],
  "combat": {},
  "waves": {},
  "corruption": {},
  "gate": {},
  "boss": {},
  "recentDamageEvents": []
}
```

Dodać test deterministycznego serializowania i limit rozmiaru. Nie zapisywać danych osobowych ani identyfikatorów urządzenia.

## 18.11. Ankieta jakościowa po runie

Krótko, w skali 1–5:

- wiedziałem, dlaczego przegrałem/wygrałem;
- wybory level-up zmieniały sposób gry;
- miałem więcej niż jedną sensowną opcję;
- boss był czytelny;
- Brama pomagała, ale nie grała za mnie;
- chciałem spróbować innego buildu;
- VFX nie zasłaniały zagrożeń.

Dodać jedno pole: `Najważniejszy moment, w którym run zmienił się na lepsze/gorsze`. Łączyć odpowiedź z timestampem seeda.

## 18.12. Bramka końcowa

Pakiet może zostać uznany za zbalansowany do MVP, kiedy:

1. wszystkie P0 contract tests przechodzą;
2. pełna macierz nie wykazuje build delta > `15 pp`;
3. co najmniej pięć z sześciu archetypów mieści się w idealnym `10 pp`, a szósty ma udokumentowany tuning plan;
4. żaden Gate/Corruption nie jest obowiązkowy globalnie;
5. milestone'y XP spełniają okna;
6. Gabriel ma poprawny TTK i phase 2;
7. human testerzy najczęściej potrafią nazwać przyczynę porażki;
8. mobile nie ma systematycznie gorszych wyników wynikających z limitów technicznych lub czytelności.

---

## 19. Open Questions / Uncertain Areas

Poniższe kwestie nie mogą zostać wiarygodnie rozstrzygnięte wyłącznie przez statyczną analizę repozytorium. Nie są brakami projektu rekomendacji; są pytaniami do rozstrzygnięcia przez trace albo playtest.

## 19.1. Realna skuteczność trafień

Surowe DPS zakłada ciągłą dostępność celu. Repozytorium nie pozwala statycznie ustalić:

- rzeczywistego uptime Second Mouth;
- czasu dojścia Hellspawnów;
- odsetka nietrafionych/zmarnowanych macek;
- overkillu Spines/Artillery;
- wpływu krawędzi świata i ruchu gracza na targeting.

Wymaga telemetryki `attempted/connected/overkill` per source.

## 19.2. Prawdziwe XP/min

Istniejący trace jest syntetyczny. Nie wiadomo jeszcze, czy kandydat `0.20` oraz `65 + 28n` osiągnie targety po uwzględnieniu:

- kill rate każdego buildu;
- opóźnienia zbierania;
- backlogu;
- mobile caps;
- zabójstw Gate;
- suppress.

Wartości są świadomym pierwszym kandydatem i muszą przejść etap P0.7.

## 19.3. Faktyczny wkład Gate Fortifications

M59 potwierdza gotowość techniczną, ale `STATUS.md` pozostawia manualną bramkę balansu M60. Bez pełnych runów nie można potwierdzić, czy:

- Furnace jest obowiązkowy;
- Moat/Flames realizują nominalny uptime;
- Brand obejmuje wystarczająco dużo celów;
- Chains/Pulse są niedoceniane przez sam damage;
- Ascended riders nie przesuwają rankingu kart.

## 19.4. Czytelność VFX

Kod potwierdza telegraphy czasowe, ale nie pozwala rozstrzygnąć, czy są widoczne pod:

- dużą liczbą Hellspawnów;
- globalną Corruption;
- efektami Gate;
- Rupture/Living Carcass;
- ekranem mobile portrait.

Wymaga nagrań i testu hit rate po kilku runach uczenia.

## 19.5. Mobile performance i difficulty parity

Mobile ma inne grupy, capy i limity stref. Nie wiadomo statycznie, czy różnica dokładnie kompensuje:

- mniejszy viewport;
- sterowanie dotykowe;
- częstotliwość klatek;
- mniejszą liczbę aktywnych minionów;
- łatwość obserwowania Bramy i boss telegraphów.

Należy raportować mobile osobno, nie normalizować wyniku do desktopu bez danych.

## 19.6. Docelowa umiejętność gracza

Dokumentacja określa grę jako prostą, trudną i sprawiedliwą, ale repozytorium nie definiuje dokładnego docelowego win rate nowych/doświadczonych graczy. Do finalnego tuningu potrzebna jest decyzja produktowa po playteście, np.:

- nowy gracz: pierwsze zwycięstwo w 3–8 runach;
- doświadczony survivor player: 40–65% po poznaniu systemów;
- mastery: >70% bez gwarantowanego zwycięstwa.

To są przykładowe zakresy do ustalenia, nie potwierdzone wymaganie repozytorium.

## 19.7. Klasyfikacja niektórych źródeł boss damage

Raport proponuje `body-bound ×1.0`, spawned autonomous `×0.55`, Gate `×0.75`. Trzeba jawnie zatwierdzić mapping dla:

- Living Carcass;
- Corruption fire/rift/spikes;
- Ascendant proców;
- Brand explosion.

Najbezpieczniej raportować je osobno w pierwszym baseline, a następnie przypisać scalar na podstawie TTK. Nie ukrywać ich pod ogólnym `other`.

## 19.8. Gate retaliation przy Ward-only hit

Obecny `applyGateDamage()` może pozwolić Flames of Retaliation odpalić, gdy cały hit pochłonie Ward. Raport traktuje to jako dopuszczalną synergię. Playtest musi potwierdzić, czy nie tworzy dominującego duetu Furnace + Flames. Jeżeli tworzy, opcje są dwie:

- retaliation tylko przy `damageToGate > 0`; albo
- zachować Ward trigger, ale obniżyć jego damage przy takim zdarzeniu.

Nie rozstrzygać bez danych.

## 19.9. Długość walki po zakończeniu regularnych spawnów

Regularne spawny kończą się przy 14:00, ale backlog i eskorty pozostają. Nie wiadomo, ile aktywnych jednostek typowo wchodzi do walki z Gabrielem po wygładzeniu Last Crusade. Ta liczba silnie wpływa na boss TTK, Gate pressure i czytelność.

Docelowo raportować `active enemies at Gabriel spawn` P50/P90. Jeżeli P90 pozostaje bardzo wysokie, rozważyć krótkie `2–4 s` wejście bossa bez nowych ataków, nie automatyczne czyszczenie armii.

## 19.10. Niezależne uruchomienie testów

W środowisku tej analizy nie udało się pobrać brakujących zależności ani uruchomić `vitest`. `STATUS.md` deklaruje poprawny stan testów z 2026-08-25, lecz implementator powinien przed pierwszą zmianą wykonać lokalnie:

```bash
npm ci
npm test
npm run typecheck
npm run build
```

Nazwy skryptów należy potwierdzić w `package.json`; powyższa sekwencja odzwierciedla intencję weryfikacji, nie wynik tej analizy.

---

## Appendix A. Repository Grounding Map

| Obszar | Główne źródła repozytorium | Co potwierdzają |
|---|---|---|
| intencja MVP | `docs/product/hell-must-survive-mvp.md` | 15-minutowy run, ruch-only, auto combat, 3 ścieżki, 18–24 level-upy, brak meta/reroll |
| status i roadmap | `STATUS.md`, `ROADMAP.md` | wersja, testy deklarowane, M59/M60 Gate |
| Gate PRD | `prd/prd-004-gate-fortifications.md` | drafty 3/6/9/12, 9 kart, 90% Ascension, docelowy udział Gate |
| profil balansu | `src/playtest/BalanceProfile.ts` | mnożniki Souls i obrażeń, koszty poziomów |
| sesja runu | `src/run/RunSession.ts` | HP, Gate, XP formula, oferty, Awakens/Ascendant, Bottomless, Ward |
| konfiguracja sceny | `src/scenes/RunScene.ts` | auto attack, movement, pickup, integracja walki, boss target class |
| karty progresji | `src/progression/Upgrades.ts` | 15 kart, 3 hybrydy, prerequisites, cores, offer protection |
| Gluttony | `src/progression/DevouringMaw.ts`, `src/progression/Gluttony.ts` | Devour, Feast, Bottomless, Rupture, Mouth, Endless |
| Abyss | `src/progression/Abyss.ts` | Grasp, arms, range, pull, Eyes, Beneath, hybrydy |
| Hellspawn | `src/progression/Hellspawn.ts` | Brood, parasites, Spines, Carcass, Broodmother, Ascendant |
| transform recovery | `src/progression/TransformationRecovery.ts` | healing, protection, displacement, slow clear |
| Corruption | moduły w `src/corruption/` | progi, growth, Crimson/Abyssal/Infernal, aktywna/globalna warstwa |
| przeciwnicy | `src/combat/EnemyDefinitions.ts` | HP, speed, damage, armor/eHP, Souls, elite set |
| umiejętności wrogów | `src/combat/EnemyAbilities.ts` | telegraphy, strefy, support, charge, siege, limity |
| dyrektor | moduły w `src/crusade/` | fazy, wagi, group size, interval, role caps, peak waves |
| boss | `src/combat/Gabriel.ts` | HP, fazy, ataki, purge, eskorty, immunity |
| Gate definitions | `src/progression/GateUpgrades.ts` | wszystkie rangi i Ascended parameters |
| Gate draft | `src/progression/GateDraft.ts` | first/new/owned/wildcard offer logic |
| Gate runtime | `src/run/GateFortificationState.ts` i moduły `src/combat/*Gate*` | działanie damage/control/heal/Ward |
| Gate summary | `src/run/GateRunSummary.ts` | obecne pola lokalnego podsumowania |
| RNG | `src/progression/SeededRandom.ts` | root seed, osobne streams, replay |
| test progresji | `src/playtest/ProgressionTrace.ts` i testy | syntetyczny strumień Souls i milestone assertions |

## Appendix B. Calculation Notes

## B.1. DPS

```text
DPS = damage × effectiveTargetCount / cooldownSeconds
```

Dla +20% attack speed w implementacji używano efektywnego mnożnika częstotliwości `×1.20`. Maksymalny AoE DPS zakłada dostępność pełnej liczby celów; w raporcie jest zawsze opisany jako maksymalny, nie realny.

## B.2. Effective HP

```text
eHP = HP / damageTakenMultiplier
```

Nie uwzględnia kontroli, zasięgu ani leczenia supportu. Dlatego Priest może być groźniejszym priorytetem niż sugeruje jego `105 eHP`.

## B.3. Spawn rate

```text
approxSpawnRate = midpoint(groupSizeRange) / midpoint(intervalRangeSeconds)
```

Opening i peak waves są raportowane osobno. Wartość nie uwzględnia capów/population blocks.

## B.4. Accepted damage

```text
Leviathan accepted = raw × 0.16 × optionalDamageReduction
Gate accepted = raw × 0.22, następnie Ward/HP zgodnie z RunSession
```

W przypadku proponowanego global Crimson użyto dodatkowo `×0.78`.

## B.5. Ograniczenia obliczeń

- targeting może obniżyć uptime;
- overkill obniża efektywny DPS;
- travel time minionów/pocisków nie jest zawarty w nominalnym DPS;
- pull/slow zwiększa wartość innych źródeł, ale nie jest przeliczany arbitralnie na damage;
- execute regularnych nie ma sensownego stałego DPS i jest oceniane jako przepustowość celów/s;
- Souls/min zależy od realnych zabójstw i kolekcji, dlatego kandydat ekonomii pozostaje do trace.

---

## Final Consistency Check

Proponowany system po wszystkich etapach zachowuje następujące zależności:

- Gluttony ma najwyższą trwałość, ale limitowaną i słabszą konwersję na bossa.
- Abyss ma najwyższą niezawodność i kontrolę, lecz niższy surowy DPS oraz malejące trafienia bossa.
- Hellspawn ma najwyższy potencjał map pressure, ale ograniczony capem, travel time, suppress i boss scalarem.
- Hybrydy tworzą nowy sposób gry, nie sumę pełnej mocy dwóch drzew.
- Crimson nie mnoży nieskończonego HP; Abyssal nie zatrzymuje prawie całej hordy; Infernal jest oceniane po innych nerfach.
- Gate odpowiada za istotną, ale mniejszościową część mocy; sustain nie jest automatycznym wyborem.
- Late game pozostaje gęsty dzięki cięższemu składowi, mimo łagodniejszego spawn rate.
- Gabriel żyje wystarczająco długo, by użyć dwóch faz, ale nie staje się gąbką przy dobrym single-target.
- XP jest projektowane wokół realnego director/combat trace, a nie sztucznej porcji Souls.
- Nie dodano nowych systemów statystyk, walut ani meta-progresji, gdy tuning istniejących mechanik wystarcza.

Najważniejszy warunek wdrożenia: **nie zatwierdzać proponowanych liczb ekonomii, fal i bossa bez baseline B po naprawie klasyfikacji, batchowania Devour i nieskończonych pętli wzrostu.** To właśnie te poprawki decydują, jaką moc gra faktycznie posiada.
