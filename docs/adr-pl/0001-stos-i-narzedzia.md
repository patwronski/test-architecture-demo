# ADR 0001: Stos i narzędzia

Status: przyjęta · 2026-12-08

## Kontekst

Zadanie wymaga frameworka opartego na Playwright, z TypeScriptem, analizą statyczną, formatowaniem i raportowaniem. Projekt ma być czytelny dla innego zespołu i łatwy do uruchomienia bez dodatkowych środowisk (Java, Docker).

## Decyzja

- **Playwright Test + TypeScript 6.0** w trybie `strict` (z `noUncheckedIndexedAccess`). TypeScript 7 jest już dostępny, ale `typescript-eslint` wspiera wersje `<6.1`, więc wersja jest przypięta świadomie.
- **Biome** (Rust) do formatowania i ogólnego lintowania, **ESLint** tylko do reguł, których Biome nie ma: `no-floating-promises`, `await-thenable`, `no-misused-promises` (wymagają informacji o typach) oraz `eslint-plugin-playwright`. Biome jest kilkanaście razy szybszy, a ESLint zostaje tam, gdzie jest niezastąpiony.
- **zod** do walidacji konfiguracji i kontraktów API (ADR 0005), **@faker-js/faker** do danych testowych (ADR 0006).
- **Allure 3** (czysty Node, bez Javy) jako raport do czytania i **raport HTML Playwrighta** ze śladami (traces) do debugowania (ADR 0009).
- **Husky + lint-staged + commitlint**: każdy commit przechodzi formatowanie, lint i konwencję Conventional Commits.
- Wszystkie zależności przypięte do dokładnych wersji (`save-exact`), instalacja przez `npm ci`, Node ≥ 22.18 wymuszony przez `engine-strict`. Skrypty pomocnicze są w TypeScripcie uruchamianym bezpośrednio przez Node, bez `tsx` czy basha.

## Konsekwencje

- Jedno polecenie `npm run check` sprawdza typy, formatowanie, lint i granice warstw (ADR 0003); to samo uruchamia CI.
- Dwa narzędzia do lintowania zamiast jednego, ale z jasnym podziałem odpowiedzialności opisanym w `eslint.config.mjs`.
- Przejście na TypeScript 7 nastąpi, gdy wspierać go będzie `typescript-eslint`.

Rozważane: ESLint + Prettier (wolniejsze, więcej konfiguracji), sam Biome (brak reguł Playwrighta i reguł opartych na typach), Allure 2 (wymaga Javy).
