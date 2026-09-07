# M156 — diagnostyka i porównywalne próby

Stan końcowy: milestone done; końcowe potwierdzenie docelowych testów użytkownika i samoocena APPROVED, 1 runda poprawek. [Raport zbiorczy](../roadmap-review/review-final.md). Poniższe wyniki i starsze wzmianki o blokadach/review dokumentują wcześniejsze etapy.


Zmiany: `balanceRevision = prd-012-m156-v1`; rozszerzenie schematu v1 o `enemy-damage` i opcjonalny snapshot `synergies`. Stary trace jest nadal czytany, lecz analyzer raportuje `supported: false`, zamiast udawać zerowy udział synergii. Brak nowego snapshotu w nowej kohorcie jest błędem. Summary publikuje wersję balansu oraz tryb on/off; porównania muszą zachować wersję, preset, seed i wejścia.

Rejestr obrażeń zadanych zapisuje jedno trafienie z hitId, celem, źródłem, HP przed/po i skuteczną różnicą. Obejmuje bazowe ataki Lewiatana, Corruption, fortyfikacje, bossa i trzy synergie. Brand zawiera się w rzeczywistym trafieniu danego źródła; nie jest drugi raz dodawany do tego rejestru. Istniejące grupowanie bazowych fortyfikacji zachowuje swój ledger. Analyzer wykrywa duplikat hitId, unknown, błędną kwotę oraz niezgodność sum ze snapshotem i licznikami synergii. Dla niepełnego trace uzgadnia zakres do ostatniego snapshotu i ujawnia jego aktywny czas.

Liczniki zawierają czas aktywacji i pierwszego wyzwolenia, wyzwolenia/odrzucenia, damage, wardAdded, wyklucia. Diagnostyka pokazuje szczytowe zajętości podpaleń/plam/kokonów i larw. `wardAdded` oznacza dodaną osłonę, nie absorpcję.

## Narzędzia i walidacja

- Cztery presety w `src/playtest/SynergyPresets.ts`: chains, feast, spores, all. Developerskie `?synergies=off` wyłącza efekty bez zmiany składników ani losowania ofert; produkcja ignoruje parametr. Runy developerskie nadal nie przyznają Żaru.
- `replay.cjs`: 4 presety × on/powtórzenie/off, seed 156, te same wejścia i kroki aktywne po 50 ms. Prawdziwe runtime'y synergii, resolver obrażeń i recorder/analyzer; kontrolowane wyzwolenia z przygotowanych wyników bazowych akcji. Reprezentatywne przeciążenie 17 podpaleń i 9 jednoczesnych zdarzeń końca życia pomiotu. Wyniki w podkatalogach, zestawienie `replay.json`.
- Próby są **8-sekundową walidacją diagnostyki**, nie pełnymi runami ani kwalifikacją balansu M157. Trace ma uczciwy status incomplete. Nie symulują ocen pięciu graczy i nie potwierdzają wydajności sprzętowej.
- Wspólny preset on: 16 podpaleń / 12 plam, odrzucenia limitu; 1 impuls Uczty, 13 dodanej osłony; 1 wykluta larwa i 8 odrzuconych kokonów. Siedem źródeł obrażeń uzgodnionych, unknown = 0; wariant off bez proców synergii. Powtórzenia on mają identyczne liczniki i HP; stan RNG ofert, fortyfikacji, krucjaty, zdolności i Corruption porównany między wariantami.
- `production.cjs`: smoke buildu produkcyjnego przez preview 5183, także z parametrem off; brak requestów collectora oraz błędów strony.

Uruchomienie: Vite na 5182, moduł Playwright przez `PLAYWRIGHT_MODULE`; `node docs/validation/m156/replay.cjs`. Opcjonalny `PRESET=all` ogranicza zakres. Analyzer CLI: `npm run balance:analyze -- docs/validation/m156/all-on`. Produkcja: `npm run preview -- --host 127.0.0.1 --port 5183`, potem analogicznie `production.cjs`.

Walidacja końcowa w `verify.log`; końcowy wynik i status w STATUS.md. Review zbiorcze jeszcze niewykonane. Nowe testy chronią błędne/podwójne trafienia oraz odczyt starszego i niepełnego trace; bez nowych zależności.
