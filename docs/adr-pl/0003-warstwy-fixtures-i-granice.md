# ADR 0003: Warstwy, fixtures i wymuszone granice

Status: przyjęta · 2026-12-08

## Kontekst

Zadanie wymaga separacji warstw, reużywalności i skalowalności. Struktura opisana tylko w dokumentacji zaczyna się rozjeżdżać przy pierwszym pośpiesznym imporcie.

## Decyzja

Zależności idą w jednym kierunku:

```
tests ──► fixtures ──► data ──► api ──► config
                   ├─► ui
                   └─► mocks ──► api (kontrakty)
```

- **Testy** opisują zachowanie i korzystają wyłącznie z fixtures (`@fixtures`).
- **Fixtures** (`src/fixtures`) są jedynym miejscem, które łączy warstwy: `api`, `users`, `app`, `signIn`, `mocks`. Łączone przez `mergeTests`, bez dziedziczenia po klasach bazowych testów.
- **API** (`src/api`), **dane** (`src/data`), **UI** (`src/ui`) i **mocki** (`src/mocks`) nie znają się nawzajem poza strzałkami powyżej.
- Granice są **wymuszone** regułą Biome `noRestrictedImports` z osobnym komunikatem dla każdej warstwy. Naruszenie (także przez ścieżkę względną `../../ui`) przerywa `npm run check`, a więc commit i CI. Testy mogą importować typy Playwrighta, ale `test` i `expect` tylko z `@fixtures`.
- Aliasy ścieżek (`@api`, `@ui`, `@data`, `@mocks`, `@fixtures`, `@config`, `@support`) zamiast długich ścieżek względnych.

## Konsekwencje

- Każdy test dostaje te same fixtures: dane z ziarnem, izolację i mocki; nie da się ich obejść.
- Page objecty są wspólne dla testów E2E, na mockach i wizualnych, bo nie zależą od danych ani API.
- Mocki nie mogą odpłynąć od API, bo mogą zależeć tylko od jego kontraktów.
- Nowa warstwa wymaga nowego wpisu w `biome.json` (kilka linii).

Sprawdzone przez celowo podłożone naruszenia w każdej warstwie: wszystkie zostały wychwycone.
