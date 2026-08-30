# PRD 005 — Milestone 86

## Milestone 86 — kontrolowana korekta presji na Wrota

- **Status:** `done`
- **Cel:** ograniczyć dominującą presję na Wrota bez spłaszczenia wymagań buildu oraz zapewnić w pierwszym Gate Drafcie czytelną, lecz nie absolutnie obowiązkową odpowiedź defensywną.
- **Dostarczone iteracje:** v1 ograniczyło desktopowy `gateAttackers` do `5` w `[360, 540 s)`, v2 zmieniło `incomingGateDamageMultiplier 0.22 → 0.18`, v3 zmieniło `longbowman.gateDamage 13 → 10`, a v4 dodało seedowany wybór dokładnie jednej odpowiedzi `Soul Furnace`/`Infernal Pulse` w pierwszym Gate Drafcie bez zmiany parametrów kart.
- **Kontrakt v4:** pierwszy draft zawiera damage, jedną odpowiedź Furnace/Pulse i wildcard bez drugiej odpowiedzi; oba warianty występują deterministycznie, `Chains of Damnation` pozostaje legalnym wildcardem, a późniejsze drafty zachowują owned/new/wildcard.
- **Walidacja techniczna:** celowane testy przeszły `35/35`; pełne `./scripts/verify.sh` przeszło — 66 plików, 537 testów, oba typechecki i build produkcyjny. Review zakończyło się `APPROVED`, a jedyny drobny finding dokumentacyjny został poprawiony.
- **Bramka ręczna:** siedem ukończonych runów v4 ma fingerprint `880d4c9eafb1d40d`, rewizję `prd-005-m86-v4`, pełne uzgodnienie i zero `unknown`. Formalna macierz sześciu runów dała Pulse `2/2`, Furnace `2/2` i kontrolę odrzucającą odpowiedź `1/2` runów docierających do `9:00` z żywymi Wrotami; wszystkie utrzymały limit pięciu napastników w Inquisition.
- **Decyzja:** kandydat v4 został promowany. Odpowiedzi defensywne pozostają wyraźnie bezpieczniejsze, ale ofensywny wildcard dotarł do `9:00`, więc wybór nie jest absolutnie wymuszony. Dalsze strojenie Pulse, Furnace, bazowej naprawy, innych fortyfikacji i profilu mobile wymaga nowego zakresu.
- **Raport:** pełne wyniki i wartości jednostkowe znajdują się w [`docs/spec/prd-005-game-balance.md`](../../spec/prd-005-game-balance.md).
