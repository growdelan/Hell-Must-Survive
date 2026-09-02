# Kontrakt wizualnych stanów uszkodzenia Wrót — PRD 008

## Status i granica

- Dokument jest technicznym kontraktem ukończonego PRD 008.
- Zmiana jest wyłącznie prezentacyjna: nie zmienia HP, obrażeń, leczenia, fortyfikacji ani warunków zakończenia runu.
- Źródłem prawdy o kondycji Wrót pozostaje `RunSnapshot.gateHp` wraz z `RunSnapshot.gateMaxHp`; warstwa prezentacji niczego nie zapisuje do `RunSession`.

## Model stanów

Warstwa prezentacji wyznacza jeden stan na podstawie niezaokrąglonego ilorazu bieżącego i maksymalnego HP:

| Przedział | Stan | Prezentacja |
| --- | --- | --- |
| `76–100%` | `intact` | obecny raster `gate.png` |
| `51–75%` | `damaged` | lekkie, jednoznaczne uszkodzenia |
| `26–50%` | `heavy` | rozległe uszkodzenia konstrukcji |
| `1–25%` | `critical` | stan bliski zawaleniu |
| `0%` | `destroyed` | całkowicie zniszczona konstrukcja |

- Wartości graniczne `75%`, `50%`, `25%` i `0%` należą odpowiednio do stanów `damaged`, `heavy`, `critical` i `destroyed`.
- Wartość dodatnia większa niż `75%` daje `intact`; nie ma histerezy ani animacji przejścia.
- Funkcja mapująca normalizuje skończone wartości do przedziału `0–max`; nieprawidłowe lub niedodatnie maksimum wybiera bezpiecznie `destroyed`, aby nie przedstawiać nieistniejącej kondycji jako zdrowej.
- Mapowanie jest bezstanowe, dlatego obrażenia, leczenie i przeskok przez kilka progów zawsze wybierają stan wartości końcowej.

## Assety i warstwy

- Istniejący raster `public/assets/world/gate.png` pozostaje wariantem `intact` i referencją stylu.
- Cztery dodatkowe rastry `256×256` RGBA reprezentują `damaged`, `heavy`, `critical` i `destroyed`; zachowują ten sam kadr, punkt centralny, skalę oraz bazową sylwetkę tam, gdzie konstrukcja nadal stoi.
- Każdy wariant ma osobny typowany klucz i wpis w manifeście preloadu. Produkcja traktuje brak wariantu jako błąd, zgodnie z obecnym kontraktem rasterowych assetów.
- `RunScene` zachowuje jeden statyczny obiekt fizyczny (od M113: `246×228`, offset Y `+12`, przy ilustracji `300×300`) i zmienia wyłącznie jego teksturę. Podmiana nie odświeża ani nie zmienia korpusu fizycznego.
- VFX Gate Fortifications, Soul Ward, Ascension, trafień i akcji pozostają osobnymi obiektami na dotychczasowych głębokościach. Stan bazowego rastra nie ukrywa ich i nie tworzy kombinatorycznych wariantów assetów.
- Proceduralny tryb deweloperski zachowuje obecny placeholder i nie stanowi dowodu wizualnej akceptacji nowych wariantów.

## Synchronizacja scen

- `RunScene` synchronizuje teksturę Wrót z aktualnym snapshotem po zmianach HP oraz przy utworzeniu lub restarcie runu.
- Synchronizacja jest idempotentna: tekstura jest podmieniana tylko wtedy, gdy zmienił się wyliczony stan.
- Stan `destroyed` jest ustawiany przed istniejącym VFX i opóźnieniem prezentacji zniszczenia.
- Po przejściu do `ResultScene` świat runu nie jest utrzymywany. Dla wyniku z przyczyną `gate-destroyed` scena wyniku renderuje ten sam raster `destroyed` jako przygaszony element tła pod treścią porażki; inne wyniki zachowują obecną prezentację.

## Walidacja

- Test jednostkowy czystego mapowania obejmuje wartości po obu stronach progów, dokładne granice, leczenie przez kolejne progi, skok przez kilka progów oraz dane zabezpieczające.
- Test manifestu potwierdza obecność i unikalność pięciu kluczy/ścieżek bazowych Wrót.
- Kontrolowany smoke w normalnym `RunScene` wymusza wszystkie stany, przejścia w dół i w górę oraz wariant z aktywnymi fortyfikacjami i Soul Ward.
- Smoke porażki potwierdza `destroyed` przed końcowym VFX oraz ten sam wariant pod treścią `ResultScene`.
- Smoke desktop i mobile landscape sprawdza czytelność, brak zasłaniania fortyfikacji i niezmienny korpus kolizji; `./scripts/verify.sh` potwierdza testy, typecheck i build.

## Ryzyka i zasady akceptacji

- Różnice pomiędzy stanami muszą być widoczne przy docelowym rozmiarze `300×300`, lecz nie mogą sugerować zmiany hitboxa ani właściwości mechanicznych.
- Zniszczony raster w `ResultScene` musi pozostać czytelny bez obniżenia kontrastu tekstu i przycisków.
- Cztery nowe tekstury zwiększają preload; przed akceptacją należy porównać ich łączny rozmiar z bazowym assetem i potwierdzić brak regresji uruchomienia na profilu mobile.
- Modyfikacja wspólnych obszarów `GameArt`, `GatePresentation`, `RunScene` i `ResultScene` nie powinna być prowadzona równolegle z końcowym polerowaniem tych samych miejsc w M106.
