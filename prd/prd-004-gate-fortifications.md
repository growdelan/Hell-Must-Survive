# PRD-004 — Gate Fortifications / Infernal Gate Upgrades

**Projekt:** Hell Must Survive  
**Typ dokumentu:** Product Requirements Document / Systems Design  
**Wersja dokumentu:** 1.1
**Rekomendowana wersja gry:** v0.5.0  
**Status:** propozycja gotowa do implementacji  
**Stack:** TypeScript + Phaser 3 + Vite  
**Data:** 23 sierpnia 2026

---

## 1. Decyzja produktowa

Hell Must Survive otrzymuje nową, runową warstwę progresji: **Gate Fortifications**.

Przy każdym przejściu do kolejnego poziomu fali/fazy rozgrywka zostaje zatrzymana, a na ekranie pojawia się pełnoekranowy **Gate Draft**. W tle widoczna jest duża, klimatyczna ilustracja Wrót Piekieł, a na pierwszym planie gracz wybiera **1 z 3 kart ulepszeń Bramy**.

Wybrane ulepszenie może:

- odblokować nową zdolność Wrót na **Rank I**,
- podnieść posiadane ulepszenie na **Rank II**,
- podnieść je na maksymalny **Rank III**.

System ma być drugą osią rozwoju runu obok progresji Lewiatana i Corruption. Nie jest czwartą ścieżką buildu Lewiatana i nie może zmienić gry w pasywne tower defense.

### Główna fantazja

> Im dłużej ludzka krucjata oblega Wrota, tym bardziej samo Piekło budzi się do obrony.

Lewiatan pozostaje główną aktywną siłą gracza. Brama ma stopniowo zmieniać się z biernego celu eskortowego w **piekielną fortecę**, która pomaga odzyskiwać przestrzeń, karze przeciwników za dotarcie pod Wrota i daje graczowi nowe decyzje buildowe.

---

## 2. Kontekst i zgodność z istniejącym rdzeniem

System musi zachować następujące założenia Hell Must Survive:

- run trwa około 15 minut;
- istnieje 5 głównych faz naporu;
- Gabriel pojawia się około 14:00 i pozostaje jedynym warunkiem zwycięstwa;
- Lewiatan porusza się, atakuje automatycznie i broni siebie oraz Wrót;
- gracz rozwija Lewiatana przez trzy główne ścieżki: Gluttony, Abyss i Hellspawn;
- Corruption pozostaje systemem przejmowania areny i wsparcia;
- trudność ma nadal wynikać z ruchu, priorytetyzacji celów, odczytywania telegrafów i obrony Wrót;
- nie wprowadzamy ręcznego celowania ani dodatkowych przycisków bojowych.

Gate Fortifications **nie leczą Wrót automatycznie między fazami**. Leczenie jest możliwe wyłącznie jako rezultat konkretnego wybranego ulepszenia.

---

## 3. Cele systemu

### 3.1. Cele główne

1. Nadać przejściom między fazami wyraźny moment nagrody i przygotowania.
2. Stworzyć osobną, łatwą do zrozumienia progresję samej Bramy.
3. Dać graczowi narzędzia działające szczególnie wtedy, gdy przeciwnicy docierają pod Wrota.
4. Pozwolić budować różne style obrony:
   - kontrola przestrzeni,
   - obrażenia,
   - retaliation,
   - sustain,
   - wsparcie Lewiatana.
5. Zwiększyć różnorodność runów bez dodawania meta-progresji.
6. Nadać progowi **90% Corruption** znaczenie bez dokładania kolejnej warstwy surowych bonusów Corruption.

### 3.2. Cele emocjonalne

Gracz powinien odczuwać:

- po pierwszej fortyfikacji: „Brama zaczyna walczyć razem ze mną”;
- po drugiej: „Mogę świadomie zdecydować, jak bronić centrum”;
- po trzeciej: „Buduję konkretny archetyp piekielnej fortecy”;
- po czwartej: „Wrota są gotowe na Last Crusade i Gabriela”;
- po 90% Corruption: „Piekło przejęło pole bitwy i teraz sama Brama osiąga swoją ostateczną formę”.

---

## 4. Non-goals

W pierwszej wersji system **nie** obejmuje:

- stałej meta-progresji między runami;
- waluty przeznaczonej wyłącznie na Bramę;
- ręcznego aktywowania zdolności Bramy;
- ręcznego celowania artylerią;
- budowania obiektów w dowolnym miejscu areny;
- przesuwania lub przebudowywania Bramy;
- osobnego drzewka poza runem;
- rerolli ofert Gate Draft;
- sprzedaży albo resetowania wybranych ulepszeń;
- więcej niż 3 rang jednego ulepszenia;
- automatycznego leczenia Wrót przy samym przejściu fazy.

---

## 5. Moment wyboru — Gate Draft

### 5.1. Liczba wyborów w runie

Standardowy 15-minutowy run daje **4 Gate Drafty**.

| Czas | Nowa faza | Gate Draft |
|---:|---|---|
| **0:00** | The First Crusade | brak |
| **3:00** | The Consecrated Host | **Draft #1** |
| **6:00** | The Inquisition | **Draft #2** |
| **9:00** | The Holy War Machine | **Draft #3** |
| **12:00** | The Last Crusade | **Draft #4** |
| **14:00** | Gabriel | brak |

### 5.2. Kolejność zdarzeń na granicy fazy

Gate Draft musi wystąpić **przed otwierającą falą nowej fazy**.

Przykład dla 6:00:

1. zegar runu osiąga 6:00;
2. dyrektor przygotowuje zmianę fazy, ale nie tworzy jeszcze opening wave;
3. gameplay zostaje całkowicie zatrzymany;
4. otwiera się Gate Draft;
5. gracz wybiera kartę;
6. efekt zostaje zapisany i aktywowany;
7. po animacji Gate Draft znika i otwiera się następny oczekujący modal zgodnie z kolejką;
8. dopiero po całkowitym opróżnieniu kolejki ogłaszana jest nowa faza;
9. wtedy tworzona jest dokładnie jedna opening wave i wznawiany jest gameplay.

Gate Draft **nie zwiększa czasu runu**. Podczas overlayu zegar runu nie płynie.

### 5.3. Pause semantics

Podczas Gate Draft zatrzymane są:

- ruch Lewiatana;
- ruch i ataki przeciwników;
- cooldowny wszystkich jednostek;
- pociski;
- ticki DoT;
- czas życia Hellspawnów i Impów;
- Corruption;
- strefy Exorcism i Consecration;
- zegar runu;
- scheduler CrusadeDirector.

Stan świata nie może zmieniać się pod overlayem.

---

## 6. Interfejs Gate Draft

### 6.1. Kompozycja

Po otwarciu:

- arena przyciemnia się i lekko rozmywa;
- w tle pojawia się duża ilustracja Wrót Piekieł;
- nad kartami pojawia się nazwa nadchodzącej fazy;
- wyświetlane są dokładnie **3 karty**;
- karta pokazuje nazwę, ikonę, aktualną/następną rangę i konkretny efekt liczbowy;
- wybór jest obowiązkowy.

Proponowany nagłówek:

**FORTIFY THE GATE**

Podtytuł:

**The Inquisition approaches**  
lub odpowiednia nazwa kolejnej fazy.

### 6.2. Stan karty

Karta może mieć jeden z trzech stanów:

- **NEW — Rank I** — gracz jeszcze jej nie posiada;
- **UPGRADE — Rank II / Rank III** — gracz posiada niższą rangę;
- **MAXED — Rank III** — nie pojawia się w losowaniu.

Karta ulepszająca posiadany efekt musi pokazywać zmianę w formie:

`20 DPS → 30 DPS`  
`105 radius → 120 radius`  
`12 s → 10 s cooldown`

### 6.3. Sterowanie

Desktop:

- kliknięcie karty;
- klawisze `1`, `2`, `3`;
- Enter zatwierdza aktualnie fokusowaną kartę.

Mobile:

- tap w kartę natychmiast dokonuje wyboru, bez osobnego potwierdzenia;
- Gate Draft pozostaje pełnoekranowym modalem o wysokości `100dvh` także w portrait;
- w portrait trzy kompaktowe karty są ułożone pionowo jedna pod drugą i wszystkie pozostają jednocześnie widoczne w minimalnym viewportcie `360 × 640 CSS px`;
- ilustracja Bramy wypełnia tło przez `cover`, jest wyśrodkowana na Bramie i mocno przyciemniona dla czytelności kart;
- karta portrait pokazuje ikonę po lewej, nazwę, `NEW/UPGRADE`, rangę oraz najważniejszą zmianę liczbową obok albo pod nagłówkiem;
- wartości liczbowe nie mogą zostać usunięte ani zastąpione ogólnym opisem w celu zmieszczenia layoutu;
- w landscape trzy karty obok siebie;
- minimalny obszar interaktywny nie mniejszy niż 48 px;
- brak hover-only informacji;
- layout respektuje `safe-area-inset-top` i `safe-area-inset-bottom` oraz nie używa poziomego ani pionowego scrollowania.

### 6.4. Animacja wyboru

Po wybraniu:

1. wybrana karta podnosi się o około 6-10%;
2. pozostałe dwie gasną i spalają się od krawędzi;
3. symbol wybranego ulepszenia zostaje „wbity” w Bramę jako piekielna runa;
4. następuje krótki impuls światła/ognia odpowiadający ulepszeniu;
5. overlay znika i, jeśli istnieje, otwiera się kolejny modal;
6. arena wraca dopiero po całkowitym opróżnieniu kolejki.

Całość po kliknięciu powinna trwać około **450-650 ms**.

---

## 7. Zasady losowania kart

### 7.1. Pula

W v1 istnieje **9 Gate Upgrades**.

Każde ma dokładnie 3 rangi.

### 7.2. Reguły oferty

Każda oferta zawiera 3 różne karty.

Nie mogą pojawić się:

- duplikaty tej samej karty w jednej ofercie;
- ulepszenia już na Rank III.

Reguły jakości oferty:

1. **Draft #1** — trzy różne, nieposiadane ulepszenia Rank I.
2. **Draft #2-#4** — jeżeli gracz posiada ulepszenie poniżej Rank III, oferta gwarantuje co najmniej **1 możliwość rozwinięcia posiadanego ulepszenia**.
3. Jeżeli istnieje jeszcze nieposiadane ulepszenie, oferta gwarantuje co najmniej **1 nową kartę**.
4. Trzeci slot jest wildcardem z całej legalnej puli.
5. Jeśli gwarancje wskazują tę samą kartę, slot jest losowany ponownie.
6. Maxed upgrade jest zawsze wykluczony.

### 7.3. Seed

Gate Draft korzysta z deterministycznego RNG wyprowadzonego z seeda runu, ale z osobnym streamem:

`gate:<runSeed>`

Dzięki temu:

- replay tego samego seeda odtwarza Gate Drafty;
- losowania Gate Draft nie zmieniają kolejności zwykłych kart Lewiatana;
- zwykłe level-upy nie zmieniają ofert Bramy.

---

# 8. Ulepszenia Bramy

## 8.1. Hellfire Moat

**Rola:** area denial / kara za dotarcie do Wrót  
**Fantasy:** piekielna fosa otaczająca Bramę

Wrogowie stojący blisko Bramy otrzymują ciągłe surowe obrażenia ognia.

Tick: co **500 ms**.  
Obrażenia liczone są proporcjonalnie do DPS.

| Ranga | Efekt |
|---|---|
| **I** | Promień **90**. Wrogowie otrzymują **12 raw damage/s**. |
| **II** | Promień **105**. Obrażenia rosną do **20 raw damage/s**. |
| **III** | Promień **120**. Obrażenia rosną do **30 raw damage/s**. Po opuszczeniu fosy cel pali się jeszcze przez **2 s** za **50% DPS fosy**. |

**Ascended przy 90% Corruption:** promień **145**, obrażenia **38 raw damage/s**, burn po opuszczeniu trwa **3 s** i zadaje **60% DPS fosy**.

**Ograniczenia:**

- nie uszkadza Lewiatana ani Hellspawnów;
- działa na Gabriela jako legalne źródło obrażeń;
- burn nie stackuje się — tylko odświeża czas.

---

## 8.2. Infernal Artillery

**Rola:** ranged damage / egzekucja priorytetowych celów  
**Fantasy:** Wrota wystrzeliwują kule piekielnego ognia

Brama automatycznie namierza cel w zasięgu.

Priorytet celu:

1. wróg aktualnie atakujący Wrota;
2. elita;
3. najbliższy legalny przeciwnik.

| Ranga | Efekt |
|---|---|
| **I** | Co **4,5 s**, zasięg **420**. Kula zadaje **55 direct raw damage** i **30 splash damage** w promieniu **70**. |
| **II** | Co **4,0 s**, zasięg **440**. **70 direct + 40 splash**, promień eksplozji **80**. |
| **III** | Co **3,5 s**, zasięg **460**. **90 direct + 50 splash**, promień eksplozji **90**. |

**Ascended:** każda salwa tworzy drugi pocisk. Jeśli istnieje drugi legalny cel, musi wybrać innego przeciwnika. Drugi pocisk zadaje **70% aktualnych obrażeń**.

**Ograniczenia:**

- splash nie trafia wielokrotnie tego samego celu;
- drugi pocisk nie może uderzyć Gabriela drugi raz w tej samej salwie, jeżeli istnieje inny legalny cel;
- pocisk nie zmienia kierunku po zniszczeniu celu; eksploduje w ostatnim punkcie celu.

---

## 8.3. Chains of Damnation

**Rola:** crowd control / odzyskiwanie przestrzeni  
**Fantasy:** łańcuchy wychodzą z Wrót i szarpią napastników

| Ranga | Efekt |
|---|---|
| **I** | Co **7,5 s** chwyta **1** cel w promieniu **260**. Zadaje **16 raw damage**. Pull: regularny **90 px**, elita **20 px**. |
| **II** | Co **6,5 s**, maks. **2** cele, promień **280**. **22 damage**. Pull **110 / 30 px**. |
| **III** | Co **5,5 s**, maks. **3** cele, promień **300**. **30 damage**. Pull **130 / 40 px**. |

Priorytet:

1. przeciwnicy atakujący Wrota;
2. najbliżsi Wrotom.

**Ascended:** po zakończeniu przyciągnięcia regularni są spowolnieni do **×0,75** na **1,5 s**, elity do **×0,90**.

**Gabriel:**

- otrzymuje obrażenia;
- jest odporny na pull i slow.

---

## 8.4. Soul Furnace

**Rola:** sustain Wrót  
**Fantasy:** Brama spala dusze poległych na paliwo do własnej regeneracji

Efekt reaguje na śmierć wroga w pobliżu Wrót, ale **nie zużywa Soul orbów i nie zmniejsza progresji Lewiatana**.

| Ranga | Efekt |
|---|---|
| **I** | Śmierć wroga w promieniu **220** leczy Wrota o **0,35% max HP**. Maks. raz na **600 ms**. |
| **II** | Promień **260**, leczenie **0,55% max HP**, maks. raz na **500 ms**. |
| **III** | Promień **300**, leczenie **0,75% max HP**, maks. raz na **400 ms**. Overheal tworzy **Soul Ward** do **8% max HP Wrót**. |

Soul Ward:

- absorbuje obrażenia przed HP Wrót;
- po **4 s** bez nowego overhealu zaczyna zanikać z prędkością **1% max HP Wrót/s**.

**Ascended:** maksymalny Soul Ward rośnie do **15% max HP**, a decay rozpoczyna się dopiero po **6 s**.

**Ważne:** Soul Furnace jest jedynym bazowym Gate Upgradem zapewniającym regularne leczenie Wrót.

---

## 8.5. Flames of Retaliation

**Rola:** retaliation / kara dla gate attackers  
**Fantasy:** każdy cios w Bramę prowokuje piekielny odwet

Trigger: przeciwnik zadaje Wrotom bezpośrednie obrażenia.

Per-attacker internal cooldown: **750 ms**.

| Ranga | Efekt |
|---|---|
| **I** | Napastnik natychmiast otrzymuje **12 raw damage**. |
| **II** | Napastnik otrzymuje **20 raw damage**, a w promieniu **45** od niego zadawane jest **10 splash damage**. |
| **III** | Napastnik otrzymuje **30 raw damage**, splash **18** w promieniu **60**. |

**Ascended:** trafiony retaliation napastnik otrzymuje niekumulujący się burn **10 raw damage/s przez 2 s**.

**Ograniczenia:**

- burn może być odświeżany, ale nie stackuje się;
- obrażenia działają również na ranged attackerów;
- Gabriel może otrzymywać damage i burn, ale nie inne statusy.

---

## 8.6. Infernal Pulse

**Rola:** panic reset / obrona bliskiego pola  
**Fantasy:** Brama okresowo wyrzuca falę piekielnej energii

| Ranga | Efekt |
|---|---|
| **I** | Co **14 s**, promień **180**, **20 raw damage**. Knockback regularnych **85 px**, elit **20 px**. |
| **II** | Co **12 s**, promień **200**, **35 damage**. Knockback **105 / 30 px**. |
| **III** | Co **10 s**, promień **220**, **50 damage**. Knockback **125 / 40 px**. |

**Ascended:** cooldown jest mnożony przez **×0,80**, promień zwiększa się o **+20**, a impuls zadaje dodatkowe **+15 raw damage**.

**Gabriel:** otrzymuje damage, jest odporny na knockback.

---

## 8.7. Demonic Battlements

**Rola:** stałe wsparcie DPS  
**Fantasy:** na Bramie budzą się demoniczni strażnicy

Strażnicy są elementem Bramy, nie osobnymi jednostkami pathfindingu.

| Ranga | Efekt |
|---|---|
| **I** | **1 Hellwatcher**, zasięg **320**, strzał co **1,4 s**, **18 raw damage**. |
| **II** | **1 Hellwatcher**, zasięg **350**, strzał co **1,15 s**, **24 damage**. Pocisk przebija jeden dodatkowy cel za **60% damage**. |
| **III** | **2 Hellwatchery**, każdy: zasięg **360**, strzał co **1,4 s**, **18 damage**. Strażnicy próbują wybierać różne cele. |

Priorytet celu:

1. gate attacker;
2. przeciwnik najbliżej Bramy.

**Ascended:** każdy bolt po trafieniu zadaje dodatkowo **12 splash damage** w promieniu **45**.

**Ograniczenia:**

- Hellwatchery nie mają HP;
- nie mogą zostać zniszczone;
- nie są Hellspawnami;
- Exorcism ich nie tłumi.

---

## 8.8. Maw Beneath the Gate

**Rola:** okresowa egzekucja / anty-fodder  
**Fantasy:** ziemia pod Wrotami otwiera się w gigantyczną paszczę

Po wybraniu celu pojawia się **650 ms czytelnego telegraphu**.

| Ranga | Efekt |
|---|---|
| **I** | Co **18 s**, zasięg **140**. Natychmiast pożera jednego zwykłego przeciwnika. Elita zamiast tego otrzymuje **55 raw damage**. |
| **II** | Co **15 s**, zasięg **170**. Elita otrzymuje **75 damage**. |
| **III** | Co **12 s**, zasięg **200**. Jeżeli w małym obszarze paszczy znajduje się drugi zwykły wróg, może pożreć maks. **2 regularnych**. Elita otrzymuje **100 damage**. |

Gabriel:

- nie może zostać pożarty;
- otrzymuje odpowiednio **60 / 80 / 100 raw damage**.

Jeśli wybrany regularny przeciwnik wyjdzie z obszaru przed końcem telegraphu, paszcza rozgryza obszar, a nie śledzi celu.

**Ascended:** po zamknięciu paszczy pozostaje **2,5 s** smoły w promieniu **90**. Regularni poruszają się w niej z **×0,78**, elity **×0,90**. Gabriel odporny.

---

## 8.9. Brand of Ruin

**Rola:** synergy z aktywną obroną Lewiatana  
**Fantasy:** Brama przeklina każdego, kto podchodzi zbyt blisko

Wrogowie w zasięgu są oznaczeni piekielną runą i otrzymują zwiększone obrażenia od:

- bezpośrednich ataków Lewiatana;
- autonomicznych źródeł jego buildu;
- Gate Upgrades.

Nie wzmacnia obrażeń środowiskowych wroga przeciw innym wrogom.

| Ranga | Efekt |
|---|---|
| **I** | Promień **150**, cele otrzymują **+8% damage**. |
| **II** | Promień **190**, **+12% damage**. |
| **III** | Promień **230**, **+16% damage**. |

**Ascended:** śmierć przeklętego przeciwnika powoduje eksplozję za **24 raw damage** w promieniu **60**. Globalny proc cap: maks. **1 eksplozja na 300 ms**.

**Gabriel:** może być oznaczony i otrzymuje zwiększone obrażenia.

---

# 9. Macierz archetypów

| Ulepszenie | Damage | Control | Sustain | Anti-Gate | Wspiera Lewiatana |
|---|:---:|:---:|:---:|:---:|:---:|
| Hellfire Moat | ●●● | ● | — | ●●● | — |
| Infernal Artillery | ●●● | — | — | ●● | — |
| Chains of Damnation | ● | ●●● | — | ●●● | ● |
| Soul Furnace | — | — | ●●● | ●● | — |
| Flames of Retaliation | ●● | — | — | ●●● | — |
| Infernal Pulse | ●● | ●●● | — | ●●● | ● |
| Demonic Battlements | ●●● | — | — | ●● | — |
| Maw Beneath the Gate | ●●● | ● | — | ●●● | — |
| Brand of Ruin | ● | — | — | ●● | ●●● |

---

# 10. Przykładowe buildy Bramy

Przy czterech draftach gracz nie może zmaksować wszystkiego. To świadome ograniczenie.

### 10.1. Fortress of Flame

- Hellfire Moat III
- Infernal Pulse I

Cel: maksymalne odzyskiwanie przestrzeni bezpośrednio przy Wrotach.

### 10.2. Infernal Battery

- Infernal Artillery II
- Demonic Battlements II

Cel: stałe wsparcie DPS i ostrzał gate attackerów.

### 10.3. The Gate Refuses to Die

- Soul Furnace III
- Flames of Retaliation I

Cel: sustain i kara za faktyczne bicie Wrót.

### 10.4. Leviathan's Kill Zone

- Brand of Ruin II
- Chains of Damnation II

Cel: Brama nie zabija sama — zatrzymuje cele i wzmacnia aktywną obronę Lewiatana.

### 10.5. Broad Utility

- Hellfire Moat I
- Soul Furnace I
- Infernal Artillery I
- Infernal Pulse I

Cel: cztery różne narzędzia zamiast jednej maksymalnej inwestycji.

---

# 11. Corruption 90% — Hell Reigns Supreme

Obecny kontrakt Corruption kończy progresję mocy na 70%. Gate Fortifications wykorzystuje 90% jako **cross-system capstone**, a nie dodatkową tabelę surowych buffów Corruption.

### Nowa reguła

Po pierwszym osiągnięciu **90% pokrycia Corruption**:

> **HELL REIGNS SUPREME**  
> Wszystkie posiadane Gate Upgrades otrzymują swój efekt **Ascended**.

Reguła jest nieodwracalna:

- jeśli Corruption później spadnie poniżej 90%, Ascended effects pozostają;
- nie istnieje Rank IV;
- późniejsze ulepszenie Rank I → II lub II → III zachowuje aktywny Ascended rider;
- próg nie daje dodatkowego bezpośredniego bonusu do Lewiatana.

### Exorcism

Gate Fortifications są osobnym systemem obrony Wrót.

**Exorcism nie wyłącza Gate Upgrades ani ich Ascended effects.**

Jeżeli Gate Upgrade zabija przeciwnika stojącego w Exorcism:

- standardowa śmierć i Soul drop zachodzą normalnie;
- efekty Corruption zależne od legalnej śmierci są tłumione zgodnie z kontraktem Exorcism.

---

# 12. Współdziałanie z istniejącymi systemami

## 12.1. Souls

Każdy przeciwnik zabity przez Gate Upgrade:

- przechodzi przez standardowy pipeline śmierci;
- tworzy Soul zgodnie z normalnymi zasadami;
- liczy się do statystyk;
- nie traci wartości progresji.

Soul Furnace **nie konsumuje** Soul orbów.

## 12.2. Corruption

Gate Upgrade damage:

- jest osobnym source tagiem;
- może zabijać przeciwników na Corruption;
- legalne zgony na Corruption mogą uruchamiać istniejące efekty specjalizacji, o ile nie są tłumione przez Exorcism.

## 12.3. Hellspawn i Impy

Gate Fortifications:

- nie korzystają z limitu Hellspawnów;
- nie są Hellspawnami;
- nie otrzymują bonusów do Hellspawn damage;
- nie są spowalniane przez Exorcism.

## 12.4. Gabriel

Gabriel może otrzymywać legalne obrażenia od wszystkich Gate Upgrades.

Jest odporny na:

- pull;
- knockback;
- slow;
- devour;
- wszystkie wtórne efekty typu forced displacement.

Brand of Ruin może zwiększać otrzymywane przez niego obrażenia.

## 12.5. Gate attacker limit

Gate Upgrades nie zmieniają istniejących limitów gate attackers.

System ma odpowiadać na nacisk pod Bramą, a nie maskować błędny spawn director.

---

# 13. Źródła obrażeń i tagowanie

Dodać spójny tag:

`DamageSource.GateUpgrade`

oraz szczegółowy identyfikator:

- `gate_moat`
- `gate_artillery`
- `gate_chains`
- `gate_retaliation`
- `gate_pulse`
- `gate_battlements`
- `gate_maw`
- `gate_brand_explosion`

Soul Furnace raportuje healing jako:

`gate_soul_furnace`

Każdy proc musi posiadać ID źródła do pipeline'u obrażeń i lokalnych statystyk ekranu wyniku.

---

# 14. Data model

Rekomendowany model danych:

```ts
export type GateUpgradeId =
  | "hellfire_moat"
  | "infernal_artillery"
  | "chains_of_damnation"
  | "soul_furnace"
  | "flames_of_retaliation"
  | "infernal_pulse"
  | "demonic_battlements"
  | "maw_beneath_gate"
  | "brand_of_ruin";

export type GateUpgradeRank = 1 | 2 | 3;

export interface GateUpgradeState {
  id: GateUpgradeId;
  rank: GateUpgradeRank;
}

export interface GateFortificationState {
  upgrades: Partial<Record<GateUpgradeId, GateUpgradeRank>>;
  ascended: boolean;
  draftsCompleted: number;
}

export interface GateUpgradeDefinition {
  id: GateUpgradeId;
  name: string;
  description: string;
  ranks: readonly [GateRankDefinition, GateRankDefinition, GateRankDefinition];
  ascended: GateAscendedDefinition;
}
```

Konkretnych liczb nie należy duplikować w RunScene. Wszystkie parametry rang powinny pochodzić z jednej tabeli danych.

---

# 15. Architektura implementacji

Rekomendowane rozdzielenie odpowiedzialności:

### `src/progression/GateUpgrades.ts`

- definicje 9 kart;
- rangi;
- teksty;
- walidacja max rank;
- ascended riders.

### `src/progression/GateDraft.ts`

- generowanie oferty;
- osobny seeded RNG stream;
- gwarancja owned/new/wildcard;
- exclusion maxed.

### `src/run/GateFortificationState.ts`

- stan runu;
- apply upgrade;
- serialize/restore;
- ascension flag.

### `src/combat/GateFortifications.ts`

- cooldowny i runtime wszystkich efektów;
- target selection;
- damage/healing;
- interaction z Gate entity.

### `src/ui/GateDraftOverlay.ts`

- overlay;
- layout desktop/mobile;
- input;
- animacje;
- teksty rang.

### Integracja istniejących modułów

- `CrusadeDirector` — emituje event przed startem nowej fazy;
- `RunScene` — kolejkuje modal, pauzuje świat i odpala overlay;
- Gate combat entity — expose HP/maxHP/damage/heal/barrier;
- enemy death pipeline — przyjmuje Gate damage source;
- Corruption — próg 90% ustawia `ascended = true`;
- ResultScene — raport Gate Upgrade stats.

---

# 16. Kolejka modalnych zdarzeń

Na granicy fazy może jednocześnie oczekiwać wybór specjalizacji Corruption, Soul level-up albo transformacja.

Priorytet:

1. **Gate Draft**
2. **Corruption selection**
3. Awakens / Ascendant presentation
4. zwykły Soul level-up
5. pozostałe powiadomienia

Jeżeli kilka modali czeka jednocześnie:

- gameplay pozostaje zatrzymany;
- modale otwierają się kolejno;
- wybór Corruption otwiera się natychmiast po animacji Gate Draft, jeżeli oba oczekują;
- świat zostaje wznowiony dopiero po całkowitym opróżnieniu kolejki;
- announcement i opening wave nowej fazy powstają dopiero po całkowitym opróżnieniu kolejki.

Nie wolno zgubić rewardu ani zdublować phase opening wave.

---

# 17. Balans — założenia startowe

Gate Fortifications mają być mocne, ale sytuacyjne.

### Docelowa rola

W reprezentatywnym runie:

- Gate Upgrades powinny odpowiadać za około **10-25% całkowitego damage**;
- dedykowany build defensywny może dojść do około **30-35%**;
- system nie powinien samodzielnie czyścić przeciwników daleko od Wrót;
- gracz nadal musi aktywnie poruszać Lewiatanem.

### Alarmy balansowe

Po odpowiedniej próbce analizować:

- jeżeli mediana udziału Gate damage przekracza **30%** we wszystkich buildach — system prawdopodobnie jest zbyt pasywny;
- jeżeli dedykowany build Bramy przekracza **40% całkowitych killów** jeszcze przed 12:00 — zbyt mocny;
- jeżeli większość graczy nie zauważa różnicy po wyborze Rank I — zbyt słaby feedback albo liczby;
- jeżeli Soul Furnace staje się obowiązkowym wyborem w >50% ofert, sprawdzić sustain;
- jeżeli Brand of Ruin jest dominujące na Gabrielu, najpierw ograniczyć jego boss modifier, nie globalną moc karty.

---

# 18. Lokalne podsumowanie runu

PRD 004 nie dodaje telemetrii, eventów analitycznych, backendu, trwałego zapisu ani eksportu danych. Statystyki istnieją wyłącznie w pamięci bieżącego runu i służą prezentacji `ResultScene`.

### Result summary

Ekran wyniku powinien zapisywać:

- wybrane Gate Upgrades i ich rangi;
- damage każdego z nich;
- healing Soul Furnace;
- damage absorbed by Soul Ward;
- liczbę pull/knockback;
- liczbę devour;
- czas osiągnięcia 90%;
- HP Wrót przy wejściu Gabriela.

---

# 19. Kryteria akceptacyjne

## 19.1. Gate Draft

- dokładnie 4 drafty w standardowym runie;
- draft występuje przed opening wave kolejnej fazy;
- czas runu nie płynie podczas draftu;
- trzy karty są zawsze legalne;
- maxed card nie pojawia się;
- wybór zawsze daje natychmiastowy stan Rank I/II/III;
- replay seeda odtwarza te same oferty Gate Draft.

## 19.2. Combat

- żaden Gate Upgrade nie trafia Lewiatana ani sojuszników;
- Gate kill tworzy legalny Soul;
- Exorcism nie wyłącza Gate Fortifications;
- Gabriel jest odporny na displacement/devour/slow;
- wszystkie Gate effects respektują pauzę;
- cooldowny nie „przeskakują” po zamknięciu Gate Draft.

## 19.3. Soul Furnace

- nie usuwa Soul orbów;
- nie duplikuje leczenia tej samej śmierci;
- throttle działa przy masowych zgonach;
- barrier nie przekracza capu.

## 19.4. 90% Corruption

- `Hell Reigns Supreme` odpala się tylko raz;
- efekt zostaje po spadku coverage;
- istniejące upgrade'y natychmiast otrzymują Ascended rider;
- później rozwinięte rangi nadal są Ascended;
- nie powstaje Rank IV.

## 19.5. Mobile

- tap w kartę natychmiast dokonuje wyboru bez potwierdzenia;
- tekst nie wymaga hover;
- modal ma `100dvh`, a zawartość respektuje górny i dolny safe area;
- w portrait `360 × 640 CSS px` wszystkie trzy pionowe karty są jednocześnie widoczne bez scrollowania poziomego ani pionowego;
- karta zachowuje ikonę, nazwę, `NEW/UPGRADE`, next rank i najważniejszą różnicę liczbową.

---

# 20. Testy automatyczne

Minimalny zestaw:

1. 1000 wygenerowanych draftów nie zawiera duplikatu.
2. Maxed upgrade nigdy nie pojawia się.
3. Przy posiadanym Rank I/II legalna oferta gwarantuje upgrade slot.
4. Przy istniejących nowych kartach legalna oferta gwarantuje new slot.
5. Ten sam seed daje identyczne 4 drafty.
6. Gate RNG nie zmienia RNG zwykłych kart.
7. Każdy upgrade poprawnie przechodzi I → II → III.
8. Czwarty wybór tego samego maxed upgrade nie jest możliwy.
9. Soul Furnace respektuje throttle.
10. Moat tick odpowiada zadeklarowanemu DPS.
11. Artillery nie duplikuje splash na jednym celu.
12. Chains respektuje boss immunity.
13. Pulse respektuje boss immunity.
14. Maw nie devouruje elite ani Gabriela.
15. Brand proc cap działa przy masowym AoE kill.
16. Ascension nie może odpalić drugi raz.
17. Pause zatrzymuje wszystkie Gate cooldowny.
18. Phase opener nie odpala przed zamknięciem pełnej kolejki Gate Draft → Corruption → transformacja → Soul level-up → powiadomienia.

---

# 21. Plan ręcznego playtestu

Minimum:

- 10 runów z preferencją jednej karty do Rank III;
- 10 runów z czterema różnymi Rank I;
- po 5 runów dla Gluttony, Abyss i Hellspawn;
- co najmniej 10 runów mobile;
- celowe testy niskiego HP Wrót;
- testy 90% Corruption;
- co najmniej 5 walk z Gabrielem z Brand of Ruin;
- co najmniej 5 walk z Gabrielem z Artillery/Battlements.

Pytania po runie:

1. Czy wybór Bramy był zauważalny w ciągu 10 sekund od wznowienia gry?
2. Czy gracz potrafił opisać swój „build Bramy”?
3. Czy Gate Upgrade pomagał, ale nie zastępował aktywnej obrony Lewiatana?
4. Czy Rank III był wyraźnym payoffem za poświęcenie trzech z czterech wyborów?
5. Czy 90% Corruption dawało odczuwalny finał progresji bez automatycznej wygranej?

---

# 22. Aktualizacja kontraktu Corruption

Po wdrożeniu PRD-004 wpis:

> **90% pokrycia — brak kolejnej mocy**

powinien zostać zastąpiony przez:

> **90% — Hell Reigns Supreme:** wszystkie posiadane Gate Fortifications otrzymują swoje efekty Ascended. Odblokowanie jest trwałe na resztę runu. Próg nie wzmacnia bezpośrednio Lewiatana ani bazowych efektów Corruption.

Progi 5/20/40/70 pozostają bez zmian.

---

# 23. Priorytet wdrożenia

### P0 — system gry

1. Gate state + definitions.
2. Gate Draft generator.
3. Phase transition hook.
4. Gate Draft overlay.
5. 9 upgrade runtimes.
6. damage/heal source tags.
7. 90% ascension.
8. ResultScene summary.
9. testy.

### P1 — presentation

1. pełna ilustracja Gate Draft;
2. finalne ikony kart;
3. dedykowane VFX;
4. audio stingers;
5. animacje wyboru i ascension.

Gameplay nie powinien być blokowany przez brak finalnych assetów — P0 może korzystać z placeholderów, ale parametry i kontrakty muszą od początku odpowiadać finalnym wymaganiom.

---

# 24. Definition of Done

Gate Fortifications jest gotowe, kiedy:

- run daje cztery stabilne i deterministyczne Gate Drafty;
- gracz może świadomie specjalizować albo poszerzać obronę;
- wszystkie 9 ulepszeń ma czytelny Rank I, II i III;
- żadna karta nie jest martwym wyborem;
- 90% Corruption daje trwałe Ascension;
- Brama wyraźnie pomaga podczas oblężenia, ale nie wygrywa runu bez aktywnej gry Lewiatanem;
- system działa tak samo funkcjonalnie na desktopie i mobile;
- lokalne podsumowanie wyniku pozwala osobno ocenić każde źródło bez zbierania telemetrii;
- Gabriel nadal pozostaje finalnym egzaminem runu.

---

## Dokumenty zależne

- `docs/product/hell-must-survive-mvp.md`
- `docs/spec/prd-002-corruption.md`
- `docs/spec/prd-003-rebalans-p0-v0-4-0.md`

**KONIEC DOKUMENTU**
