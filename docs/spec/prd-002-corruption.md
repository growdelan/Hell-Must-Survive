# Kontrakty Corruption — PRD 002

Planowane rozszerzenie PRD 015 (M189–M192, V1 M201–M202): [Żywe Piekło](hell-roots.md) dodaje warunek dostępności projekcji Pulse przez prawdziwe skażenie. Tłumienie odcina wyłącznie emiter organu i przywraca Wrota; lokalne fortyfikacje, ich Ascension i dotychczasowe efekty Corruption zachowują obecne reguły. To przyszły wyjątek dotyczący miejsca emisji, nie wdrożona zmiana bazowego kontraktu.

Źródło produktowe: [`../../prd/002-corruption-hell-claims-the-arena.md`](../../prd/002-corruption-hell-claims-the-arena.md). Cross-systemowy próg 90% rozszerza [`../../prd/prd-004-gate-fortifications.md`](../../prd/prd-004-gate-fortifications.md).

## Granice systemu

- Corruption jest uniwersalnym systemem pomocniczym i przestrzennym celem runu, nie czwartą wartością `UpgradePath`.
- Standardowa pula pozostaje złożona z 15 bazowych kart i 3 hybryd; wybór Corruption nie używa `UpgradeDefinition` ani miejsc zwykłej oferty.
- Pokrycie 70% nie kończy runu. Zwycięstwo nadal wymaga pokonania Gabriela, a porażka wynika wyłącznie ze śmierci Lewiatana albo zniszczenia Wrót.
- Corruption nie leczy Wrót, nie zwiększa maksymalnego HP i nie zapisuje postępu między runami.

## Kontrakty domenowe

| Kontrakt | Odpowiedzialność |
| --- | --- |
| `CorruptionGrid` | Rzadka siatka komórek, bieżące pokrycie, dodawanie i usuwanie obszarów, zapytania pozycji oraz wyznaczanie granicy bez osobnych ciał fizycznych. |
| `CorruptionProgression` | Nieodwracalne progi, oczekujący wybór, specjalizacja, najwyższy etap, maksymalne pokrycie i reguły globalizacji przy 70%. |
| `CorruptionStage` | `stain`, `blood-soil`, `living-hell`, `infernal-growth` albo `hell-claims-all`. |
| `CorruptionSpecialization` | `crimson-dominion`, `abyssal-dominion` albo `infernal-brood`; wybierana dokładnie raz przy pierwszym osiągnięciu 5%. |
| `CorruptionSource` | Źródło plamy wraz z pochodzeniem zabójstwa i prawem do czasowego rozrostu. |
| `CorruptionKillProvenance` | Rozróżnia zwykłą walkę od ognia, szczeliny, kolców i Impa, aby blokować wtórne proce. |
| `CorruptionBalanceProfile` | Progi, wartości specjalizacji, czas i budżet rozrostu oraz limity efektów zależne od profilu. |
| `CorruptionSnapshot` | Tylko-do-odczytu stan HUD-u: bieżące i maksymalne pokrycie, etap, specjalizacja, oczekujący wybór, aktywność i tłumienie bonusu. |
| `CorruptionRunSummary` | Specjalizacja, najwyższy etap oraz końcowe i maksymalne pokrycie dołączane do wyniku runu. |

`CorruptionGrid` pozostaje przestrzennym źródłem prawdy, a `CorruptionProgression` otrzymuje jego znormalizowane pokrycie po każdej zmianie komórek. Sceny nie wyliczają progów ani wartości specjalizacji samodzielnie. Model publikuje przejścia etapu i oczekujący wybór przez typowane zdarzenia.

## Pokrycie i etapy

- Pokrycie to liczba unikalnych skażonych komórek podzielona przez liczbę komórek całej areny. Nakładanie nie zwiększa licznika.
- `maximumCoverage` jest monotoniczne; `currentCoverage` może spaść po czyszczeniu Gabriela.
- Odblokowane etapy nie cofają się po spadku bieżącego pokrycia.
- Bazowe progi Corruption wynoszą dokładnie `0,05`, `0,20`, `0,40` i `0,70`. PRD 004 dodaje cross-systemowy próg `0,90`: pierwsze osiągnięcie 90% trwale nadaje posiadanym i później rozwijanym Gate Fortifications ich ridery Ascended, bez nowej mocy Corruption ani bezpośredniego bonusu Lewiatana.
- Docelowe okna kontrolowanego aktywnego runu to około 1:00, 4:00, 8:00, 12:00–13:00 oraz co najmniej 90% około 15:00.
- Usunięcie komórek nie odtwarza zużytego wyboru ani nie cofa poziomu specjalizacji.

### Rozrost świeżych plam

- Przed `Living Hell` śmierć dodaje wyłącznie początkowy obszar zależny od roli.
- Od `Living Hell` legalna świeża plama otrzymuje skończony budżet kolejnych komórek i czas życia źródła. Po wyczerpaniu któregokolwiek nie rośnie dalej.
- Wybór kolejnych komórek granicznych jest seedowany, stabilny i nie skanuje całej areny w każdej klatce.
- `Infernal Growth` i `Hell Claims All` zwiększają budżet legalnych świeżych źródeł, ale nie uruchamiają stałego wzrostu całego obwodu.
- Plama po zabójstwie z pochodzeniem `corruption-fire`, `corruption-rift`, `corruption-spikes` albo `corruption-imp` daje Souls i pokrycie, lecz ma zerowy budżet wzrostu i nie może uruchomić kolejnego Impa.
- Dokładne budżety wzrostu pozostają parametrami strojenia Milestone'u 25; muszą spełnić okna czasowe oraz scenariusz antycampingowy zamiast zostać zapisane jako przypadkowe stałe sceny.

## Wybór i pauza

- Przy pierwszym przekroczeniu 5% `CorruptionProgression` ustawia oczekujący wybór i udostępnia zawsze trzy specjalizacje.
- Wybór używa osobnego typowanego payloadu i powodu pauzy `corruptionChoice`; nie dodaje kart do zwykłej oferty.
- Jeśli standardowy wybór jest już widoczny, użytkownik kończy go najpierw. Corruption pojawia się przed następnym zakolejkowanym level-upem.
- Na granicy fazy oczekujący Gate Draft ma bezwzględne pierwszeństwo; wybór Corruption otwiera się natychmiast po jego animacji i przed prezentacją transformacji oraz kolejnym Soul level-upem. Opening wave czeka na opróżnienie całej kolejki.
- Wybór obsługuje mysz, dotyk, klawiaturę i gamepad tym samym kontraktem źródła decyzji co karty, ale nie ma skipu, rerolla ani ponownego wyboru.
- Utrata `corruptionChoice` nie wznawia runu, dopóki pozostaje inny aktywny `PauseReason`.
- Po stanie końcowym próg ani wybór nie mogą zostać uruchomione.

## Bazowy bonus

- Bazowa szybkość `×1,2` przyspiesza upływ aktywnych cooldownów zamiast jednorazowo skracać wartość ustawianą po ataku. Wejście i wyjście ze skażenia wpływa zatem na już trwający cooldown.
- Katalog bezpośrednich ataków obejmuje: autoatak, `Devour` wraz z `Endless Maw`, `Second Mouth`, zwykły atak macek, `Beneath All Things` oraz `Infernal Spines`.
- `Ruptured Belly` korzysta pośrednio z częstszego `Devour`, lecz nie ma osobnego timera. Autonomiczne ataki Hellspawnów i Impów nie otrzymują bazowego `×1,2`.
- Nakładanie plam nie kumuluje mnożnika. Exorcism pod Lewiatanem tłumi bonus.
- Po `Hell Claims All` bazowy mnożnik działa wszędzie poza aktywną strefą Exorcism obejmującą Lewiatana; jego wartość pozostaje `×1,2` i nie jest podwajana.

## Specjalizacje

### Crimson Dominion

| Próg | Efekt |
| --- | --- |
| 5% | Regeneracja `0,4%` maksymalnego HP/s na aktywnym Corruption. |
| 20% | `+35%` powierzchni legalnej plamy śmierci; śmierć na Corruption leczy `0,5%` maksymalnego HP, najwyżej raz na `500 ms`. |
| 40% | Mnożnik otrzymywanych obrażeń Lewiatana na Corruption wynosi `0,85`. |
| 70% | Efekty globalne poza Exorcism: regeneracja `0,8%`, powierzchnia `+70%`, leczenie `1%`, mnożnik obrażeń `0,70`. |

Leczenie jest naliczane po uznaniu śmierci za rozliczoną dokładnie raz. Nie leczy Wrót, nie zmienia maksymalnego HP i nie może uruchomić się po zakończeniu runu.

### Abyssal Dominion

| Próg | Efekt |
| --- | --- |
| 5% | `+15%` zasięgu bezpośrednich ataków na aktywnym Corruption. |
| 20% | Mnożnik prędkości zwykłego wroga na Corruption `0,88`, elity `0,94`; Gabriel odporny. |
| 40% | Co `3000 ms` szczelina zadaje `40` surowych obrażeń i przyciąga zwykłych o `60`, elity o `20`; Gabriel odporny na przemieszczenie. |
| 70% | Efekty globalne poza Exorcism: zasięg `+30%`, prędkość `0,76/0,88`, obrażenia `80`, przyciągnięcie `120/40`; interwał pozostaje `3000 ms`. |

Zasięg obejmuje katalog bezpośrednich ataków z poprzedniej sekcji. Zwiększa legalny dystans wyszukania i wykonania ataku, ale nie zwiększa wtórnego promienia `Ruptured Belly`, siły przyciągnięcia ani autonomicznego zasięgu pomiotu. Szczelina wybiera seedowanie najgęstsze legalne skupisko na aktywnym Corruption; przy braku celu nie zużywa ataku. Istniejące zasady odporności elit i Gabriela pozostają nadrzędne.

### Infernal Brood

| Próg | Efekt |
| --- | --- |
| 5% | Wrogowie na aktywnym Corruption otrzymują `6` surowych obrażeń ognia na sekundę. |
| 20% | Rozliczona śmierć na Corruption ma seedowaną szansę `15%` na ośmiosekundowego Impa. |
| 40% | Co `2500 ms` kolce wybierają skażonego wroga w promieniu `90` i zadają `32` surowe obrażenia. |
| 70% | Efekty globalne poza Exorcism: ogień `12`/s, szansa Impa `30%`, obrażenia Impa i kolców `×2`; interwały i limity bez zmian. |

Impy są osobnym wariantem prezentacji pomiotu, ale respektują wspólny twardy limit i własny niższy podlimit profilu. Brak miejsca pomija spawn bez usunięcia aktywnej jednostki. Dokładne obrażenia, cooldown ataku i podlimity Impów pozostają parametrami Milestone'u 25; po ich ustaleniu muszą zostać zapisane w tym dokumencie przed oznaczeniem milestone'u jako `done`.

## Tłumienie, odporności i kolejność rozliczeń

- Exorcism tłumi bonus Lewiatana, wzrost plamy Crimson, leczenie, spowolnienie, ogień, szczeliny, kolce i spawny Impów, jeżeli odpowiedni aktor albo miejsce śmierci znajduje się w strefie.
- Po `Hell Claims All` efekt jest globalny, ale aktor lub miejsce objęte Exorcism nadal nie korzysta z Corruption.
- Exorcism nie tłumi Gate Fortifications ani ich riderów Ascended odblokowanych przez 90%; nadal tłumi efekty Corruption wynikające z zabójstwa dokonanego przez fortyfikację.
- Gabriel pozostaje odporny na spowolnienie, przyciągnięcie i wtórne spawny. Może otrzymywać legalne obrażenia ognia, szczeliny i kolców po zastosowaniu zwykłych reguł bossa.
- Porażka Lewiatana albo Wrót nadal ma pierwszeństwo przed śmiercią Gabriela, leczeniem Crimson i przejściem progu.
- Najpierw rozlicza się pojedynczą śmierć i Souls, następnie zwykłą plamę, a na końcu legalny proc specjalizacji. `CorruptionKillProvenance` blokuje wtórny proc, ale nie Souls ani podstawową plamę.

## Prezentacja i dane HUD

- HUD otrzymuje jeden `CorruptionSnapshot` zawierający procent, progi, etap, specjalizację oraz `inactive`, `active` albo `suppressed` dla bonusu Lewiatana.
- Pasek pokazuje bieżące pokrycie i stałe znaczniki 5/20/40/70%. Komunikaty 20/40/70 nie zatrzymują gry.
- Wynik pokazuje `CorruptionRunSummary`, również gdy gracz przegrał przed wyborem specjalizacji.
- Produkcyjny renderer zachowuje jeden zbiorczy `RenderTexture` albo równoważną stałą liczbę warstw; nie tworzy obiektu Phaser na komórkę.
- Minimalny katalog art passu to trzy nowe nakładane warstwy terenu dla `Living Hell`, `Infernal Growth` i `Hell Claims All` oraz trzy ilustracje wyboru specjalizacji. Obecny raster `corruption.png` pozostaje bazową warstwą plam.
- Warstwy mają niższy depth i kontrast niż przeciwnicy, Souls, telegrafy, Exorcism oraz ostrzeżenia Wrót. Proceduralny fallback jest dostępny tylko w debug.

## Wydajność i walidacja

- Rozrost działa zdarzeniowo po zmianie komórek lub w stałym niskim interwale, nie przez pełne skanowanie siatki w każdej klatce.
- Szczeliny i kolce używają poolingu oraz jawnych limitów profilu; nie mogą wypierać aktywnych wrogich telegrafów z ich puli.
- Impy respektują wspólny limit pomiotu oraz niższy podlimit, a pominięcie spawnu jest deterministyczne.
- Kontrolowane ślady pokrycia, cele efektów i szanse są odtwarzalne dla tego samego seedu.
- Macierz końcowa obejmuje trzy czyste i trzy hybrydowe buildy, każdą specjalizację dwukrotnie, scenariusz bez ruchu, czyszczenie Gabriela, Exorcism, restart oraz profile desktop/mobile.
- Bramka wydajności pozostaje około 60 FPS desktop i minimum 30 FPS mobile w reprezentatywnej końcówce.

## Ustalone parametry

- Parametry rozrostu wynoszą odpowiednio: `Living Hell` — `6000 ms`, 14 komórek, interwał `320 ms`; `Infernal Growth` — `7500 ms`, 22 komórki, interwał `300 ms`; `Hell Claims All` — `9000 ms`, 36 komórek, interwał `240 ms`.
- Imp żyje `8000 ms`, zadaje 24 surowe obrażenia z cooldownem `900 ms`; podlimit wynosi 6 na desktopie i 4 na mobile, z zachowaniem wspólnego limitu pomiotu.
- Osobne limity efektów Corruption wynoszą: desktop — 4 szczeliny i 6 kolców; mobile — 2 szczeliny i 3 kolce.
- Ręczna tabela sześciu runów zaakceptowała aktualny balans jako bardzo trudny, lecz odpowiedni na obecny etap. Dalsze strojenie wymaga nowych danych z playtestów.
