# Rolnopol: framework testów automatycznych

Framework testów automatycznych dla aplikacji [Rolnopol](https://github.com/jaktestowac/rolnopol), zbudowany na Playwright i TypeScripcie. Obejmuje testy API, testy E2E przez interfejs, testy frontendu na zamockowanym API oraz bramkę regresji wizualnej. Wszystko działa równolegle, w CI dzieli się na shardy, a wyniki trafiają do opublikowanych raportów.

Raporty z ostatniego uruchomienia na `main`:
- [Allure](https://patwronski.github.io/test-architecture-demo/): przebieg i wyniki testów
- [Raport Playwrighta](https://patwronski.github.io/test-architecture-demo/playwright/): debugowanie, ślady (traces)

## Szybki start

Wymagania: Node.js ≥ 22.18 i git. Docker nie jest potrzebny.

```bash
git clone --recurse-submodules https://github.com/patwronski/test-architecture-demo.git
cd test-architecture-demo
npm ci
npx playwright install --with-deps chromium
npm run sut:setup
npm test
npm run report
```

`npm test` sam uruchamia przypiętą wersję Rolnopolu (port 3000), sprawdza środowisko, resetuje bazę i wykonuje wszystkie testy. `npm run report` otwiera raport Allure.

## Co jest testowane

| Projekt | Testy | Zakres |
|---|---|---|
| `setup` | 3 | środowisko bez limitów zapytań, reset bazy, test dymny głównego API |
| `api` | 19 | rejestracja i logowanie, unieważnianie tokenu, walidacja; saldo i statystyki finansowe; zakup na marketplace między dwoma użytkownikami |
| `e2e-chromium` | 7 | rejestracja aż do profilu, logowanie (poprawne, odrzucone przez serwer, zatrzymane przez walidację formularza), zakup zwierzęcia przez UI |
| `mocked-chromium` | 8 | panel finansów na zamockowanym API: formatowanie liczb, tabela transakcji, stany pusty, ładowania i błędu |
| `visual-chromium` | 20 | 10 celów (strony i komponenty) × migawka ARIA i zrzut ekranu |

## Architektura

```mermaid
flowchart LR
  tests[tests/] --> fixtures[src/fixtures]
  fixtures --> data[src/data]
  fixtures --> ui[src/ui]
  fixtures --> mocks[src/mocks]
  data --> api[src/api]
  mocks --> api
  api --> config[config/]
```

- **Testy** opisują zachowanie i korzystają tylko z fixtures (`api`, `users`, `app`, `signIn`, `mocks`).
- **`src/api`**: klienci REST; każda odpowiedź sprawdzana schematem zod (kontrakt).
- **`src/data`**: fabryki danych, użytkownicy tworzeni przez API, unikalne identyfikatory, ziarno fakera.
- **`src/ui`**: model interfejsu odwzorowujący komponenty aplikacji: `App` (powłoka) → strony → komponenty.
- **`src/mocks`**: mocki API walidowane tymi samymi schematami co testy API.
- **`config`**: konfiguracja środowisk walidowana przy starcie.

Granice między warstwami są wymuszone regułami Biome: naruszenie przerywa `npm run check`, commit i CI.

## Kluczowe decyzje

| Decyzja | ADR |
|---|---|
| Playwright + TypeScript 6, Biome + ESLint tylko do reguł opartych na typach i Playwrighta, zod, Allure 3 | [0001](docs/adr/0001-stos-i-narzedzia.md) |
| Aplikacja jako submoduł przypięty do commita, uruchamiana przez Playwright w `NODE_ENV=test`; walidacja konfiguracji i kontrola środowiska przed testami | [0002](docs/adr/0002-aplikacja-pod-testem-i-srodowisko.md) |
| Warstwy połączone tylko przez fixtures, granice importów wymuszone lintem | [0003](docs/adr/0003-warstwy-fixtures-i-granice.md) |
| Model UI odwzorowujący komponenty aplikacji zamiast samych page objectów; brak asercji w page objectach | [0004](docs/adr/0004-model-ui.md) |
| Kontrakty API w zod, wspólne dla testów API i mocków; mocki blokujące każde niezamockowane zapytanie | [0005](docs/adr/0005-kontrakty-api-i-mocki.md) |
| Dane przez API, własni użytkownicy w każdym teście, jedno ziarno na uruchomienie, brak usuwania danych po teście | [0006](docs/adr/0006-dane-testowe.md) |
| Dwie bramki: test dymny API oraz regresja wizualna (ARIA wszędzie, piksele na Linuksie) | [0007](docs/adr/0007-bramki-smoke-i-regresja-wizualna.md) |
| Równoległość, 2 shardy, przeglądarki nocą, burn-in na PR, przypinanie znanych błędów zamiast `test.fail()` | [0008](docs/adr/0008-wykonanie-i-niestabilnosc.md) |
| Potok CI, dwa raporty na GitHub Pages, akcje przypięte do SHA, Dependabot, minimalne uprawnienia | [0009](docs/adr/0009-ci-raporty-i-lancuch-dostaw.md) |

## Struktura projektu

```
.github/
  actions/            wspólne kroki CI (setup, upload-results)
  workflows/          ci.yml, update-visual-baselines.yml
app/rolnopol/         aplikacja pod testem (submoduł, commit 224c68d)
config/               env.ts, pliki środowisk, global-setup.ts
docs/adr/             decyzje architektoniczne
scripts/setup-sut.ts  przygotowanie aplikacji
src/
  api/                http.ts, clients/, schemas/
  data/               factories.ts, users.ts, unique.ts, marketplace.ts
  fixtures/           fixtures łączone w index.ts
  mocks/              api-mocker.ts, payloads.ts, scenarios.ts
  support/            dekorator @step, knownBug()
  ui/                 app.ts, component.ts, components/, pages/
tests/
  setup/              kontrola środowiska, reset, test dymny
  api/  e2e/  mocked/  visual/
```

## Konfiguracja

`TEST_ENV` wybiera plik `config/environments/<env>.env` (`local` lub `ci`; w CI wybierany automatycznie). Plik `<env>.local.env` (ignorowany przez git) i zmienne powłoki mają pierwszeństwo. Przykład w `.env.example`.

| Zmienna | Domyślnie | Znaczenie |
|---|---|---|
| `START_SUT` | `true` | Playwright uruchamia aplikację z submodułu |
| `SUT_PORT` | `3000` | port uruchamianej aplikacji |
| `BASE_URL` | `http://localhost:SUT_PORT` | adres aplikacji; wymagany przy `START_SUT=false` |
| `RESET_DB` | `true` | reset bazy przed testami; na współdzielonym środowisku `false` |
| `SYNTHETIC_TOKEN` | brak | omija limit zapytań na współdzielonej instancji |
| `FAKER_SEED` | losowe | odtworzenie danych z konkretnego uruchomienia |
| `CROSS_BROWSER` | `false` | dodaje Firefoxa i WebKita |
| `VISUAL_GATE` | `true` | uruchamia bramkę wizualną przed testami UI |

Błędna wartość zatrzymuje uruchomienie z komunikatem, np. `✖ Invalid URL → at BASE_URL`.

## Skrypty

| Skrypt | Działanie |
|---|---|
| `npm test` | wszystkie testy (Chromium) |
| `npm run test:api` / `test:e2e` / `test:mocked` / `test:visual` | wybrany zestaw |
| `npm run test:smoke` | testy z tagiem `@smoke` |
| `npm run test:cross-browser` | dodatkowo Firefox i WebKit |
| `npm run test:ui` / `test:headed` | tryb UI Playwrighta / widoczna przeglądarka |
| `npm run report` / `report:playwright` | raport Allure / raport Playwrighta |
| `npm run check` | typy, formatowanie, lint, granice warstw |
| `npm run fix` | automatyczne poprawki formatowania i lintu |
| `npm run sut:setup` / `sut:start` | przygotowanie aplikacji / uruchomienie jej z widocznymi logami |

## Uruchamianie

**Równolegle**: wszystkie projekty działają w trybie `fullyParallel`. Każdy test tworzy własnych użytkowników przez API, więc liczba procesów nie ma wpływu na wynik (sprawdzone z `--repeat-each=3` na 8 procesach).

**Bramki**: projekt `setup` blokuje testy API i E2E, jeśli środowisko albo główne API nie działa; bramka wizualna blokuje testy UI, jeśli interfejs jest zepsuty. Testy API nie zależą od bramki wizualnej.

**Regresja wizualna**: migawki ARIA działają na każdym systemie. Zrzuty ekranu sprawdzane są tylko na Linuksie (na macOS i Windows te testy są pomijane). Wzorce zrzutów generuje workflow **Update visual baselines** w tym samym obrazie Dockera co CI.

**Shardy**: `npx playwright test --shard=1/2` uruchamia połowę testów. W CI każdy shard działa na osobnej maszynie z własną instancją aplikacji: reset bazy obejmuje całą instancję, a baza to pliki JSON w katalogu aplikacji, więc shardy nie mogą jej współdzielić. Lokalnie shardy uruchamiane kolejno korzystają z jednej instancji.

## CI

```
quality ──┬─► visual-gate ──┬─► ui (2 shardy) ──┐
          │                 └─► burn-in (PR)    ├─► report ─► pages (main)
          └─► api ──────────────────────────────┘
```

- **quality**: `npm run check` i zgodność obrazu Playwrighta z zainstalowaną wersją.
- **visual-gate**: regresja wizualna; przy błędzie diffy jako artefakt.
- **api**: testy API, równolegle z bramką.
- **ui**: testy E2E i na mockach w 2 shardach, każdy z własną aplikacją; nocą także Firefox i WebKit.
- **burn-in** (PR): testy zmienione w PR, 5 powtórzeń bez ponowień, niestabilny test przerywa zadanie.
- **report**: jeden raport Playwrighta i jeden Allure ze wszystkich zadań; na `main` publikacja na GitHub Pages.

Jednorazowo po pierwszym pushu: Settings → Pages → Source: **GitHub Actions**, a potem ręcznie uruchomić workflow **Update visual baselines** na `main`.

## Raporty

- **Allure**: co zostało przetestowane i z jakim wynikiem. Kroki mają nazwy z perspektywy użytkownika (`create user with 300 ROL` → `OfferCard: buy` → `ConfirmationModal: confirm`). W metadanych jest `FAKER_SEED`, który odtwarza dane nieudanego uruchomienia.
- **Playwright**: dlaczego test nie przeszedł; ślady z DOM, siecią i konsolą dla testów nieudanych i ponawianych.

## Jak dodać

**Test API**: plik w `tests/api/`, `test` i `expect` z `@fixtures`. Użytkownicy z `users.create()`, wywołania przez `user.api.<obszar>`. `await …` daje status i błąd, `await ….data()` daje odpowiedź sprawdzoną kontraktem.

**Endpoint**: schemat zod w `src/api/schemas/`, metoda w kliencie w `src/api/clients/`; nowy obszar API dopisany w `src/api/rolnopol-api.ts`.

**Stronę lub komponent**: komponent dziedziczy po `Component` i szuka elementów tylko w swoim korzeniu; strona dziedziczy po `AppPage`, ma statyczne `path` i składa się z komponentów. Akcje oznaczone `@step`, bez asercji.

**Test na mockach**: fixture `mocks` blokuje wszystko, czego test nie zamockował; dane przez `mocks.respond(ścieżka, schemat, dane)`, gotowe scenariusze w `src/mocks/scenarios.ts`.

**Nową warstwę**: wpis z regułą `noRestrictedImports` w `biome.json`.

## Znalezione błędy w aplikacji

Testy trafiające na znany błąd są przypięte (`knownBug()`, tag `@known-bug`): sprawdzają obecne zachowanie i zaczną padać, gdy błąd zostanie naprawiony. `npx playwright test --grep @known-bug` uruchamia tylko je.

| # | Błąd | Test |
|---|---|---|
| 1 | Utworzenie oferty zwraca `200` i wpisuje `201` do treści odpowiedzi; OpenAPI aplikacji dokumentuje `201` | `tests/api/marketplace.spec.ts` |
| 2 | Unieważniony token dostaje `403`; OpenAPI dokumentuje `401` | `tests/api/auth.spec.ts` |
| 3 | Gdy konto nie wczyta się, saldo pokazuje `0.00 ROL` (zastępczą wartość z HTML), więc wygląda jak puste konto | `tests/mocked/financial-dashboard.spec.ts` |
| 4 | Jedno nieudane zapytanie pokazuje trzy powiadomienia o błędzie | `tests/mocked/financial-dashboard.spec.ts` |

Opisane, bez testu automatycznego:

5. Usunięcie użytkownika zostawia jego konto finansowe, a kolejna rejestracja dostaje to samo id i przejmuje saldo (odtworzone na czystej instancji). Test zostawiałby zasilone osierocone konto, które przejąłby równoległy test, dlatego nie jest zautomatyzowany ([ADR 0006](docs/adr/0006-dane-testowe.md)).
6. Logowanie przez UI w jednej przeglądarce sprawia, że `/api/v1/authorization` odrzuca starszą sesję tego użytkownika w innej przeglądarce, choć inne endpointy ją akceptują; logowanie przez API tak nie działa. Niezbadane dalej.
7. Profil nowo zarejestrowanego użytkownika (zarejestrowanego przez API) pokazuje datę utworzenia jako „N/A”. Obserwacja.

## Założenia i ograniczenia

- Testowana jest wersja 1.128.0 (commit `224c68d`); nowsza wersja to aktualizacja submodułu.
- Aplikacja działa w `NODE_ENV=test`; reset bazy obejmuje całą instancję, więc każda instancja służy jednemu uruchomieniu.
- Firefox i WebKit są skonfigurowane, ale nie zostały uruchomione lokalnie; weryfikuje je nocne uruchomienie CI.
- Bramka wizualna nie obejmuje strony marketplace (wymagałaby zamockowania około 9 endpointów).
- Schematy API są pisane ręcznie i obejmują endpointy używane przez testy.
- Migawki ARIA sprawdzają strukturę, nie dokładne wartości; wartości sprawdzają testy na mockach.

## Możliwe kierunki rozwoju

- Generowanie schematów z OpenAPI aplikacji i porównanie z obserwowanym zachowaniem.
- Historia i trendy w Allure.
- Testy dostępności (axe) na tych samych komponentach.
- Bramka wizualna dla marketplace.
