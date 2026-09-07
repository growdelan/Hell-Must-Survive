# Lokalny pomiar rysowania M158

Trzy serie na wariant; w tabeli mediana median i mediana p95 serii, w ms. Surowe próbki: performance.json. Pełna symulacja jest zatrzymana.

| Renderer | Rozmiar | Reduced | Koszt mediana | Koszt p95 | Odstęp mediana | Odstęp p95 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| webgl | 1280×720 | False | 0.80 | 0.90 | 56.00 | 58.90 |
| webgl | 1280×720 | True | 0.70 | 0.90 | 55.00 | 58.00 |
| webgl | 844×390 | False | 0.70 | 0.90 | 55.80 | 59.60 |
| webgl | 844×390 | True | 0.80 | 0.90 | 55.60 | 66.20 |
| canvas | 1280×720 | False | 11.80 | 12.00 | 16.60 | 18.90 |
| canvas | 1280×720 | True | 11.90 | 12.30 | 16.60 | 19.30 |
| canvas | 844×390 | False | 11.90 | 12.20 | 16.70 | 18.60 |
| canvas | 844×390 | True | 11.90 | 12.20 | 16.70 | 19.10 |

WebGL GPU: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0) (0x0000C0DE)), SwiftShader driver). Przeglądarka: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/151.0.7922.34 Safari/537.36.

Te wyniki nie są podstawą zaliczenia celu sprzętowego FPS ani regresji pełnej końcówki <=10%. Wariant reduced jest porównaniem bieżącej oprawy ograniczonej; brak porównywalnej historycznej bazy pełnej symulacji na fizycznych urządzeniach. Pomiar obejmuje pełne logiczne pule synergii, ale nie pełną obsadę przeciwników końcówki.

Smoke: 5/5 konfiguracji PASS. Nasycenie i warstwy: 8/8 konfiguracji PASS. Błędy stron: 0. Budżety assetów PASS. Odbiór estetyczny i funkcjonalny sprzętu: potwierdzony przez użytkownika. Ilościowy odbiór wydajności: BLOCKED.
