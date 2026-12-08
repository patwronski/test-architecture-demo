# ADR 0009: CI, raporty i łańcuch dostaw

Status: przyjęta · 2026-12-08

## Kontekst

Framework testowy działa w CI z dostępem do sekretów i potoku wdrożeń, więc podlega tym samym wymaganiom bezpieczeństwa co kod produkcyjny. Wynik musi być dostępny dla osoby, która nie uruchamia testów sama.

## Decyzja

**Potok** (`.github/workflows/ci.yml`):

```
quality ──┬─► visual-gate ──┬─► ui (2 shardy) ──┐
          │                 └─► burn-in (PR)    ├─► report ─► pages (main)
          ├─► api ──────────────────────────────┤
          └─► failure-demo ─────────────────────┘
```

- `quality`: `npm run check` oraz kontrola, czy obraz `mcr.microsoft.com/playwright:vX` zgadza się z zainstalowanym `@playwright/test` (Dependabot nie aktualizuje tagów obrazów w workflow).
- Zadania z przeglądarką działają w oficjalnym obrazie Playwrighta; wspólne kroki są w akcjach złożonych `.github/actions/setup` i `upload-results`.
- `report` łączy raporty wszystkich zadań (każde zapisuje pod własną nazwą, `PLAYWRIGHT_BLOB_OUTPUT_NAME`), również gdy część zadań padła; na `main` publikuje je na GitHub Pages. Łączenie używa `playwright.merge.config.ts`, bo zadania w kontenerze (`/__w/...`) i na zwykłym runnerze (`/home/runner/...`) zapisują różne ścieżki bezwzględne.
- `run-tests.yml` uruchamia ten sam potok (`ci.yml` jako workflow wielokrotnego użytku) na żądanie osoby spoza repozytorium: przez formularz zgłoszenia, bo przycisk „Run workflow” wymaga uprawnień do zapisu. Link do uruchomienia i wynik trafiają do zgłoszenia, które jest potem zamykane. Workflow uruchamia tylko kod z `main`, nie przekazuje treści zgłoszenia do powłoki, a każde zadanie ma minimalne uprawnienia; uruchomienia ustawiają się w kolejce.
- `failure-demo` uruchamia trzy celowo nieudane testy (API, E2E, wizualny) z `continue-on-error`: zadanie jest czerwone, potok zielony, a opublikowane raporty zawsze zawierają przykład błędu ze zrzutem ekranu, nagraniem, śladem i diffem wizualnym. Projekt istnieje tylko przy `FAILURE_DEMO=true`, więc `npm test` nigdy go nie uruchamia.
- `update-visual-baselines.yml` (ręczny) generuje wzorce zrzutów w tym samym obrazie, commituje je i uruchamia CI przez `workflow_dispatch` (commit wypchnięty tokenem `GITHUB_TOKEN` sam nie uruchamia innych workflow).

**Raporty**:
- **Allure 3**: raport do czytania; grupowanie projekt → plik → blok, nazwane kroki, tagi, notatki o znanych błędach, metadane uruchomienia (środowisko, URL, `run id`, `FAKER_SEED`). Etykiety `host` i `thread` ukryte.
- **Raport HTML Playwrighta**: do debugowania, ze śladami (DOM, sieć, konsola).
- Na Pages: Allure w katalogu głównym, Playwright pod `/playwright`.

**Łańcuch dostaw**:
- akcje GitHuba przypięte do pełnych SHA z wersją w komentarzu;
- Dependabot dla npm (grupy: playwright + allure, reszta narzędzi) i akcji, łącznie z akcjami złożonymi; główne wersje `typescript` (ograniczenie `typescript-eslint`) i `@types/node` (środowisko Node 22) są pomijane i aktualizowane świadomie;
- minimalne uprawnienia: domyślnie `contents: read`, zapis tylko tam, gdzie potrzebny (Pages, workflow wzorców);
- `npm audit` bez podatności: przejściowy `glob` z pakietu `allure` podniesiony nadpisaniem `overrides` do wersji z poprawką.

## Konsekwencje

- Recenzent otwiera link do raportu bez uruchamiania czegokolwiek.
- Przed pierwszym uruchomieniem trzeba włączyć Pages (Settings → Pages → Source: GitHub Actions) i raz uruchomić workflow wzorców wizualnych.
- Brak historii Allure między uruchomieniami: wymagałaby przechowywania stanu w CI i zaczyna mieć sens dopiero po tygodniach uruchomień.
- Nadpisanie `glob` trzeba usunąć, gdy `allure` dostarczy poprawioną wersję; aktualizacje od Dependabota to moment, żeby to sprawdzić.
