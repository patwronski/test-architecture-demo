FUTURE.md

> **[Polish version below](#wersja-polska)**

# Rolnopol: test automation framework

**Latest test report:** https://patwronski.github.io/test-architecture-demo/ (updated by every run on `main`)

## Run the tests yourself

1. Open **[Run the test suite](https://github.com/patwronski/test-architecture-demo/issues/new?template=run-tests.yml)** and press **Create**. You only need to be signed in to GitHub.
2. Within a minute a comment appears in that issue with a link to the run. Click it to watch the tests live.
3. After about 4 minutes the result and links to the reports are posted in the issue.

Without a GitHub account you can still see the [latest CI run](https://github.com/patwronski/test-architecture-demo/actions/workflows/ci.yml) and its reports: [Allure](https://patwronski.github.io/test-architecture-demo/) (what was tested and the results) and [Playwright](https://patwronski.github.io/test-architecture-demo/playwright/) (debugging, with traces).

## About

A test automation framework for the [Rolnopol](https://github.com/jaktestowac/rolnopol) application, built on Playwright and TypeScript. It covers API tests, end-to-end tests through the UI, frontend tests against a mocked API, and a visual regression gate. Everything runs in parallel, CI splits the UI suites into shards, and the results go to published reports.

## Quick start

Requirements: Node.js ≥ 22.18 and git. Docker is not needed.

```bash
git clone --recurse-submodules https://github.com/patwronski/test-architecture-demo.git
cd test-architecture-demo
npm ci
npx playwright install --with-deps chromium
npm run sut:setup
npm test
npm run report
```

`npm test` starts the pinned version of Rolnopol itself (port 3000), checks the environment, resets the database and runs every test. `npm run report` opens the Allure report.

## What is tested

| Project | Tests | Scope |
|---|---|---|
| `setup` | 3 | environment without rate limits, database reset, core API smoke check |
| `api` | 19 | registration and sign-in, token revocation, validation; balance and financial statistics; a marketplace purchase between two users |
| `e2e-chromium` | 7 | registration through to the profile, sign-in (successful, rejected by the server, stopped by form validation), buying an animal through the UI |
| `mocked-chromium` | 8 | financial dashboard on a mocked API: number formatting, transaction table, empty, loading and error states |
| `visual-chromium` | 20 | 10 targets (pages and components) × ARIA snapshot and screenshot |

## Architecture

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

- **Tests** describe behaviour and use only fixtures (`api`, `users`, `app`, `signIn`, `mocks`).
- **`src/api`**: REST clients; every response is checked against a zod schema (the contract).
- **`src/data`**: data factories, users created through the API, unique identifiers, the faker seed.
- **`src/ui`**: a UI model that mirrors the app's components: `App` (the shell) → pages → components.
- **`src/mocks`**: API mocks validated by the same schemas as the API tests.
- **`config`**: environment configuration, validated at startup.

The boundaries between layers are enforced by Biome rules: a violation fails `npm run check`, the commit hook and CI.

## Key decisions

The architecture decision records are written in Polish.

| Decision | ADR |
|---|---|
| Playwright + TypeScript 6, Biome + ESLint only for type-aware and Playwright rules, zod, Allure 3 | [0001](docs/adr-pl/0001-stos-i-narzedzia.md) |
| App as a submodule pinned to a commit, started by Playwright in `NODE_ENV=test`; config validation and an environment check before the tests | [0002](docs/adr-pl/0002-aplikacja-pod-testem-i-srodowisko.md) |
| Layers connected only through fixtures, import boundaries enforced by the linter | [0003](docs/adr-pl/0003-warstwy-fixtures-i-granice.md) |
| A UI model mirroring the app's components instead of page objects alone; no assertions in page objects | [0004](docs/adr-pl/0004-model-ui.md) |
| API contracts in zod, shared by the API tests and the mocks; mocks block every request that is not mocked | [0005](docs/adr-pl/0005-kontrakty-api-i-mocki.md) |
| Data through the API, own users in every test, one seed per run, no deleting data after a test | [0006](docs/adr-pl/0006-dane-testowe.md) |
| Two gates: an API smoke check and visual regression (ARIA everywhere, pixels on Linux) | [0007](docs/adr-pl/0007-bramki-smoke-i-regresja-wizualna.md) |
| Parallel runs, 2 shards, other browsers nightly, burn-in on PRs, pinning known bugs instead of `test.fail()` | [0008](docs/adr-pl/0008-wykonanie-i-niestabilnosc.md) |
| CI pipeline, two reports on GitHub Pages, actions pinned to SHAs, Dependabot, least privilege | [0009](docs/adr-pl/0009-ci-raporty-i-lancuch-dostaw.md) |

## Project structure

```
.github/
  actions/            shared CI steps (setup, upload-results)
  workflows/          ci.yml, update-visual-baselines.yml
app/rolnopol/         application under test (submodule, commit 224c68d)
config/               env.ts, environment files, global-setup.ts
docs/adr-pl/          architecture decision records
scripts/setup-sut.ts  prepares the application
src/
  api/                http.ts, clients/, schemas/
  data/               factories.ts, users.ts, unique.ts, marketplace.ts
  fixtures/           fixtures merged in index.ts
  mocks/              api-mocker.ts, payloads.ts, scenarios.ts
  support/            @step decorator, knownBug()
  ui/                 app.ts, component.ts, components/, pages/
tests/
  setup/              environment check, reset, smoke check
  api/  e2e/  mocked/  visual/
```

## Configuration

`TEST_ENV` selects `config/environments/<env>.env` (`local` or `ci`; chosen automatically in CI). A `<env>.local.env` file (ignored by git) and shell variables take precedence. See `.env.example`.

| Variable | Default | Meaning |
|---|---|---|
| `START_SUT` | `true` | Playwright starts the app from the submodule |
| `SUT_PORT` | `3000` | port of the started app |
| `BASE_URL` | `http://localhost:SUT_PORT` | app address; required when `START_SUT=false` |
| `RESET_DB` | `true` | database reset before the tests; `false` on a shared environment |
| `SYNTHETIC_TOKEN` | none | gets past the rate limit on a shared instance |
| `FAKER_SEED` | random | reproduces the data of a specific run |
| `CROSS_BROWSER` | `false` | adds Firefox and WebKit |
| `VISUAL_GATE` | `true` | runs the visual gate before the UI tests |

An invalid value stops the run with a message, for example `✖ Invalid URL → at BASE_URL`.

## Scripts

| Script | What it does |
|---|---|
| `npm test` | all tests (Chromium) |
| `npm run test:api` / `test:e2e` / `test:mocked` / `test:visual` | one suite |
| `npm run test:smoke` | tests tagged `@smoke` |
| `npm run test:cross-browser` | adds Firefox and WebKit |
| `npm run test:ui` / `test:headed` | Playwright UI mode / visible browser |
| `npm run report` / `report:playwright` | Allure report / Playwright report |
| `npm run check` | types, formatting, lint, layer boundaries |
| `npm run fix` | automatic formatting and lint fixes |
| `npm run sut:setup` / `sut:start` | prepare the app / run it with visible logs |
| `npm run test:failure-demo` | three tests that fail on purpose, to show what a failure leaves in the reports |

## Running

**In parallel**: every project runs `fullyParallel`. Each test creates its own users through the API, so the number of workers does not affect the result (checked with `--repeat-each=3` on 8 workers).

**Gates**: the `setup` project blocks the API and E2E tests if the environment or the core API is down; the visual gate blocks the UI tests if the interface is broken. API tests do not depend on the visual gate.

**Visual regression**: ARIA snapshots work on any OS. Screenshots are compared on Linux only (on macOS and Windows those tests are skipped). The **Update visual baselines** workflow generates the screenshot baselines in the same Docker image CI uses.

**Shards**: `npx playwright test --shard=1/2` runs half of the tests. In CI every shard runs on its own machine with its own app instance: the database reset covers the whole instance, and the database is JSON files in the app's folder, so shards cannot share it. Shards run one after another locally use a single instance.

## CI

```
quality ──┬─► visual-gate ──┬─► ui (2 shards) ──┐
          │                 └─► burn-in (PR)    ├─► report ─► pages (main)
          ├─► api ──────────────────────────────┤
          └─► failure-demo ─────────────────────┘
```

- **quality**: `npm run check`, and the Playwright image matches the installed version.
- **visual-gate**: visual regression; diffs uploaded as an artifact on failure.
- **api**: API tests, alongside the gate.
- **ui**: E2E and mocked tests on 2 shards, each with its own app; Firefox and WebKit too, nightly.
- **burn-in** (PRs): tests changed in the PR, 5 repetitions without retries; a flaky test fails the job.
- **failure-demo**: three tests that fail on purpose (API, E2E, visual), so the reports always contain an example failure with its evidence; the job is red, the pipeline stays green.
- **report**: one Playwright report and one Allure report from all jobs; published to GitHub Pages on `main`.

**Run the test suite** (`run-tests.yml`) runs this same pipeline on request: from the issue form linked at the top of this README (anyone with a GitHub account), or with **Run workflow** for maintainers. It posts the live run and the result in the issue. It only ever runs the code on `main`, and each job gets only the permissions it needs.

Once, after the first push: Settings → Pages → Source: **GitHub Actions**, then run the **Update visual baselines** workflow manually on `main`.

## Reports

- **Allure**: what was tested and with what result. Steps are named from the user's point of view (`create user with 300 ROL` → `OfferCard: buy` → `ConfirmationModal: confirm`). The metadata includes `FAKER_SEED`, which reproduces the data of a failed run.
- **Playwright**: why a test failed; traces with DOM, network and console for failed and retried tests.

A failed UI test carries a screenshot, a video and a trace; a visual failure also carries expected, actual and diff images; an API failure shows the endpoint, status and the exact field or value that differed. The `failure-demo` group in both reports shows one real example of each ([details](docs/failure-attachments.txt)).

## How to add

**An API test**: a file in `tests/api/`, with `test` and `expect` from `@fixtures`. Users come from `users.create()`, calls go through `user.api.<area>`. `await …` gives the status and error, `await ….data()` gives the response checked against its contract.

**An endpoint**: a zod schema in `src/api/schemas/` and a method in a client in `src/api/clients/`; a new API area is added in `src/api/rolnopol-api.ts`.

**A page or component**: a component extends `Component` and looks for elements only inside its root; a page extends `AppPage`, has a static `path` and is made of components. Actions are marked with `@step`, with no assertions.

**A mocked test**: the `mocks` fixture blocks everything the test did not mock; data goes through `mocks.respond(path, schema, data)`, and ready-made scenarios are in `src/mocks/scenarios.ts`.

**A new layer**: an entry with a `noRestrictedImports` rule in `biome.json`.

## Defects found in the application

Tests that hit a known defect are pinned (`knownBug()`, tag `@known-bug`): they check the current behaviour and will start failing once the defect is fixed. `npx playwright test --grep @known-bug` runs only them.

| # | Defect | Test |
|---|---|---|
| 1 | Creating an offer returns `200` and puts `201` into the response body; the app's OpenAPI documents `201` | `tests/api/marketplace.spec.ts` |
| 2 | A revoked token gets `403`; the OpenAPI documents `401` | `tests/api/auth.spec.ts` |
| 3 | When the account fails to load, the balance shows `0.00 ROL` (the HTML placeholder), so it looks like an empty account | `tests/mocked/financial-dashboard.spec.ts` |
| 4 | One failed request shows three error notifications | `tests/mocked/financial-dashboard.spec.ts` |

Described, without an automated test:

5. Deleting a user keeps their financial account, and the next registration gets the same id and inherits the balance (reproduced on a clean instance). A test would leave a funded orphan account that a parallel test would inherit, so it is not automated ([ADR 0006](docs/adr-pl/0006-dane-testowe.md)).
6. Signing in through the UI in one browser makes `/api/v1/authorization` reject the same user's older session in another browser, although other endpoints accept it; signing in through the API does not do this. Not investigated further.
7. The profile of a newly registered user (registered through the API) shows the creation date as "N/A". An observation.

## Assumptions and limitations

- The tested version is 1.128.0 (commit `224c68d`); a newer version is a submodule update.
- The app runs in `NODE_ENV=test`; the database reset covers the whole instance, so each instance serves one run.
- Firefox and WebKit are configured but have not been run locally; the nightly CI run verifies them.
- The visual gate does not cover the marketplace page (it would need about 9 more endpoints mocked).
- The API schemas are hand-written and cover the endpoints the tests use.
- ARIA snapshots check structure, not exact values; values are checked by the mocked tests.

## Possible next steps

- Generating schemas from the app's OpenAPI and comparing them with the observed behaviour.
- History and trends in Allure.
- Accessibility tests (axe) on the same components.
- A visual gate for the marketplace.

---

<a id="wersja-polska"></a>

# Rolnopol: framework testów automatycznych

**Najnowszy raport z testów:** https://patwronski.github.io/test-architecture-demo/ (aktualizowany przy każdym uruchomieniu na `main`)

## Uruchom testy samodzielnie

1. Otwórz **[Run the test suite](https://github.com/patwronski/test-architecture-demo/issues/new?template=run-tests.yml)** i kliknij **Create**. Wystarczy być zalogowanym na GitHubie.
2. W ciągu minuty w tym zgłoszeniu pojawi się komentarz z linkiem do uruchomienia. Kliknij go, żeby oglądać testy na żywo.
3. Po około 4 minutach w zgłoszeniu pojawi się wynik i linki do raportów.

Bez konta na GitHubie można zobaczyć [ostatnie uruchomienie CI](https://github.com/patwronski/test-architecture-demo/actions/workflows/ci.yml) i jego raporty: [Allure](https://patwronski.github.io/test-architecture-demo/) (przebieg i wyniki testów) oraz [Playwright](https://patwronski.github.io/test-architecture-demo/playwright/) (debugowanie, ślady).

## O projekcie

Framework testów automatycznych dla aplikacji [Rolnopol](https://github.com/jaktestowac/rolnopol), zbudowany na Playwright i TypeScripcie. Obejmuje testy API, testy E2E przez interfejs, testy frontendu na zamockowanym API oraz bramkę regresji wizualnej. Wszystko działa równolegle, w CI dzieli się na shardy, a wyniki trafiają do opublikowanych raportów.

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
| Playwright + TypeScript 6, Biome + ESLint tylko do reguł opartych na typach i Playwrighta, zod, Allure 3 | [0001](docs/adr-pl/0001-stos-i-narzedzia.md) |
| Aplikacja jako submoduł przypięty do commita, uruchamiana przez Playwright w `NODE_ENV=test`; walidacja konfiguracji i kontrola środowiska przed testami | [0002](docs/adr-pl/0002-aplikacja-pod-testem-i-srodowisko.md) |
| Warstwy połączone tylko przez fixtures, granice importów wymuszone lintem | [0003](docs/adr-pl/0003-warstwy-fixtures-i-granice.md) |
| Model UI odwzorowujący komponenty aplikacji zamiast samych page objectów; brak asercji w page objectach | [0004](docs/adr-pl/0004-model-ui.md) |
| Kontrakty API w zod, wspólne dla testów API i mocków; mocki blokujące każde niezamockowane zapytanie | [0005](docs/adr-pl/0005-kontrakty-api-i-mocki.md) |
| Dane przez API, własni użytkownicy w każdym teście, jedno ziarno na uruchomienie, brak usuwania danych po teście | [0006](docs/adr-pl/0006-dane-testowe.md) |
| Dwie bramki: test dymny API oraz regresja wizualna (ARIA wszędzie, piksele na Linuksie) | [0007](docs/adr-pl/0007-bramki-smoke-i-regresja-wizualna.md) |
| Równoległość, 2 shardy, przeglądarki nocą, burn-in na PR, przypinanie znanych błędów zamiast `test.fail()` | [0008](docs/adr-pl/0008-wykonanie-i-niestabilnosc.md) |
| Potok CI, dwa raporty na GitHub Pages, akcje przypięte do SHA, Dependabot, minimalne uprawnienia | [0009](docs/adr-pl/0009-ci-raporty-i-lancuch-dostaw.md) |

## Struktura projektu

```
.github/
  actions/            wspólne kroki CI (setup, upload-results)
  workflows/          ci.yml, update-visual-baselines.yml
app/rolnopol/         aplikacja pod testem (submoduł, commit 224c68d)
config/               env.ts, pliki środowisk, global-setup.ts
docs/adr-pl/          decyzje architektoniczne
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
| `npm run test:failure-demo` | trzy celowo nieudane testy, pokazujące, co zostawia błąd w raportach |

## Uruchamianie

**Równolegle**: wszystkie projekty działają w trybie `fullyParallel`. Każdy test tworzy własnych użytkowników przez API, więc liczba procesów nie ma wpływu na wynik (sprawdzone z `--repeat-each=3` na 8 procesach).

**Bramki**: projekt `setup` blokuje testy API i E2E, jeśli środowisko albo główne API nie działa; bramka wizualna blokuje testy UI, jeśli interfejs jest zepsuty. Testy API nie zależą od bramki wizualnej.

**Regresja wizualna**: migawki ARIA działają na każdym systemie. Zrzuty ekranu sprawdzane są tylko na Linuksie (na macOS i Windows te testy są pomijane). Wzorce zrzutów generuje workflow **Update visual baselines** w tym samym obrazie Dockera co CI.

**Shardy**: `npx playwright test --shard=1/2` uruchamia połowę testów. W CI każdy shard działa na osobnej maszynie z własną instancją aplikacji: reset bazy obejmuje całą instancję, a baza to pliki JSON w katalogu aplikacji, więc shardy nie mogą jej współdzielić. Lokalnie shardy uruchamiane kolejno korzystają z jednej instancji.

## CI

```
quality ──┬─► visual-gate ──┬─► ui (2 shardy) ──┐
          │                 └─► burn-in (PR)    ├─► report ─► pages (main)
          ├─► api ──────────────────────────────┤
          └─► failure-demo ─────────────────────┘
```

- **quality**: `npm run check` i zgodność obrazu Playwrighta z zainstalowaną wersją.
- **visual-gate**: regresja wizualna; przy błędzie diffy jako artefakt.
- **api**: testy API, równolegle z bramką.
- **ui**: testy E2E i na mockach w 2 shardach, każdy z własną aplikacją; nocą także Firefox i WebKit.
- **burn-in** (PR): testy zmienione w PR, 5 powtórzeń bez ponowień, niestabilny test przerywa zadanie.
- **failure-demo**: trzy celowo nieudane testy (API, E2E, wizualny), żeby raporty zawsze zawierały przykład błędu z jego dowodami; zadanie jest czerwone, potok pozostaje zielony.
- **report**: jeden raport Playwrighta i jeden Allure ze wszystkich zadań; na `main` publikacja na GitHub Pages.

**Run the test suite** (`run-tests.yml`) uruchamia ten sam potok na żądanie: przez formularz zgłoszenia podlinkowany na początku README (każdy z kontem na GitHubie) albo przyciskiem **Run workflow** dla opiekunów repozytorium. Link do uruchomienia i wynik trafiają do zgłoszenia. Workflow uruchamia wyłącznie kod z `main`, a każde zadanie dostaje tylko potrzebne uprawnienia.

Jednorazowo po pierwszym pushu: Settings → Pages → Source: **GitHub Actions**, a potem ręcznie uruchomić workflow **Update visual baselines** na `main`.

## Raporty

- **Allure**: co zostało przetestowane i z jakim wynikiem. Kroki mają nazwy z perspektywy użytkownika (`create user with 300 ROL` → `OfferCard: buy` → `ConfirmationModal: confirm`). W metadanych jest `FAKER_SEED`, który odtwarza dane nieudanego uruchomienia.
- **Playwright**: dlaczego test nie przeszedł; ślady z DOM, siecią i konsolą dla testów nieudanych i ponawianych.

Nieudany test UI ma zrzut ekranu, nagranie wideo i ślad; błąd wizualny dodatkowo obrazy oczekiwany, aktualny i różnicę; błąd API pokazuje endpoint, status oraz dokładne pole lub wartość, która się nie zgadza. Grupa `failure-demo` w obu raportach zawiera po jednym prawdziwym przykładzie ([szczegóły](docs/failure-attachments.txt), po angielsku).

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

5. Usunięcie użytkownika zostawia jego konto finansowe, a kolejna rejestracja dostaje to samo id i przejmuje saldo (odtworzone na czystej instancji). Test zostawiałby zasilone osierocone konto, które przejąłby równoległy test, dlatego nie jest zautomatyzowany ([ADR 0006](docs/adr-pl/0006-dane-testowe.md)).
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
