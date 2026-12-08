# ADR 0002: Aplikacja pod testem i środowisko

Status: przyjęta · 2026-12-08

## Kontekst

Rolnopol nie ma tagów wersji, a obraz na Docker Hub kończy się na 1.126.0, podczas gdy kod jest w wersji 1.128.0. Aplikacja ma limity zapytań (100 wywołań API na 30 s na IP), w trybie produkcyjnym ustawia ciasteczko `secure` (logowanie przez http nie działa), a endpoint `restore-base` czyści całą bazę danych naraz.

## Decyzja

- Rolnopol jest **submodułem git** w `app/rolnopol`, przypiętym do commita `224c68d`. Aktualizacja aplikacji to jeden commit w tym repozytorium, widoczny w pull requeście.
- `npm run sut:setup` inicjalizuje submoduł i instaluje aplikację przez `npm ci --ignore-scripts` (aplikacja nie potrzebuje skryptów instalacyjnych, a kod stron trzecich nie powinien się uruchamiać bez potrzeby).
- Playwright sam uruchamia aplikację (`webServer`) z `NODE_ENV=test`, co znosi limity zapytań i zostawia działające ciasteczko logowania.
- Konfiguracja jest walidowana przez zod w `config/env.ts` przed startem: zły URL, niezgodny port czy brak `BASE_URL` przy `START_SUT=false` zatrzymują uruchomienie z czytelnym komunikatem.
- Projekt `setup` wykonuje się szeregowo przed testami API i E2E:
  1. sprawdza nagłówek `RateLimit-Limit` i zatrzymuje uruchomienie, jeśli serwer limituje ruch testowy (np. ponownie użyty `npm start`),
  2. resetuje bazę raz na instancję aplikacji (tylko przy `RESET_DB=true`),
  3. wykonuje test dymny głównego API (ADR 0007).
  Błąd na którymkolwiek kroku pomija kolejne, więc reset nigdy nie trafi w przypadkowy serwer.

## Konsekwencje

- Do uruchomienia wystarczą Node i git; Docker nie jest potrzebny, a lokalnie i w CI aplikacja startuje tak samo.
- Po sklonowaniu repozytorium trzeba pobrać submoduł (`--recurse-submodules` albo `npm run sut:setup`).
- Testy zmieniają pliki JSON aplikacji, dlatego `.gitmodules` ma `ignore = dirty`.
- Uruchomienie na współdzielonym środowisku: `START_SUT=false`, `BASE_URL`, `RESET_DB=false`, opcjonalnie `SYNTHETIC_TOKEN` (wysyłany tylko do API aplikacji, nigdy do stron trzecich).

Rozważane: obraz Dockera (nieaktualny i wymaga Dockera), klonowanie aplikacji skryptem (wersja nie jest wtedy zapisana w repozytorium).
