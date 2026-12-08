# ADR 0007: Bramki: test dymny i regresja wizualna

Status: przyjęta · 2026-12-08

## Kontekst

Drogie zestawy testów nie powinny się uruchamiać, gdy z góry wiadomo, że wynik będzie bezużyteczny: gdy środowisko lub główne API nie działa albo gdy interfejs jest widocznie zepsuty. Dziesiątki mylących błędów funkcjonalnych ukrywają wtedy jedną prawdziwą przyczynę.

## Decyzja

Dwie bramki o różnym zakresie:

| Bramka | Blokuje | Nie blokuje |
|---|---|---|
| projekt `setup`: środowisko, reset, test dymny API | API, E2E | mocki, wizualne (nie używają danych backendu) |
| regresja wizualna | E2E, mocki | API (niczego nie renderuje) |

- **Test dymny** (`@smoke` w projekcie `setup`): rejestracja, logowanie, profil, konto. Każdy test API i E2E zaczyna od tych wywołań, więc ich awaria daje jeden czytelny błąd.
- **Regresja wizualna** (`tests/visual`) dla 10 celów: strony logowania, rejestracji, panelu finansów oraz komponenty (nawigacja zalogowana i niezalogowana, stopka, panel statystyk, tabela transakcji, powiadomienie o błędzie, formularz logowania z błędami walidacji). Każdy cel ma dwa sprawdzenia:
  - **migawka ARIA** (`toMatchAriaSnapshot`): struktura, role i tekst; identyczna na każdym systemie, uruchamiana wszędzie, także lokalnie na macOS; wzorce w `tests/visual/__aria__`;
  - **zrzut ekranu** (`toHaveScreenshot`): tylko na Linuksie, wzorce generowane w tym samym obrazie Dockera co w CI (workflow `update-visual-baselines`), wersje z innych systemów są ignorowane przez git.
- Determinizm: wszystkie dane z mocków (ADR 0005), zablokowane hosty zewnętrzne, zatrzymany zegar, strefa czasowa UTC, wyłączone animacje; CI nigdy samo nie zapisuje wzorców.
- Lokalnie bramki działają przez zależności projektów Playwrighta, w CI przez kolejność zadań (`visual-gate` przed `ui`).

## Konsekwencje

- Zepsuty układ strony to jeden czytelny diff w kilka sekund zamiast kilkunastu błędów E2E i kosztu shardów.
- Testy API nie czekają na bramkę wizualną i nie są przez nią ukrywane: błąd CSS nic nie mówi o API.
- Migawki ARIA uogólniają liczby i daty do wzorców (`/\d+,\d+ ROL/`), więc sprawdzają strukturę, a nie wartości; wartości sprawdzają testy na mockach.
- Część pikselowa wymaga jednorazowego uruchomienia workflow ze wzorcami na `main`.
- Strona marketplace i jej okno potwierdzenia nie są objęte bramką (wymagałyby zamockowania około 9 dodatkowych endpointów).

Sprawdzone przez celowe zepsucie: błędna migawka zablokowała 15 testów UI przy działających testach API; błędny test dymny zablokował 26 testów API i E2E przy działających testach wizualnych i na mockach.
