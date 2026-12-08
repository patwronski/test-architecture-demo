# ADR 0005: Kontrakty API i mocki

Status: przyjęta · 2026-12-08

## Kontekst

Sam kod odpowiedzi HTTP niewiele dowodzi: `200` ze zmienioną nazwą pola psuje frontend, a test przechodzi. Testy frontendu na mockach mają z kolei typowy problem: mocki z czasem przestają odpowiadać prawdziwemu API.

## Decyzja

- Jedna cienka warstwa nad `APIRequestContext` (`src/api/http.ts`) sprawdza każdą odpowiedź na dwóch poziomach:
  1. **koperta** (`{ success, data }` / `{ success, error }`) dla każdej odpowiedzi, także błędów; `success` musi zgadzać się z kodem HTTP, a odpowiedź spoza JSON kończy się komunikatem z endpointem, kodem i fragmentem treści;
  2. **treść** przez schemat zod przy wywołaniu `.data()`, z czytelnym błędem wskazującym pole.
- Schematy w `src/api/schemas`, typy TypeScriptu wyprowadzone z nich (`z.infer`).
- Każde wywołanie zwraca `ApiCall`: `await api.x()` daje status i błąd, `await api.x().data()` daje sparsowaną treść.
- **`ApiMocker`** (`src/mocks`) używa tych samych schematów: `respond(ścieżka, schemat, dane)` waliduje dane, zanim je odda.
- Fixture `mocks` blokuje każde zapytanie, którego test nie zamockował: niezamockowane `/api/**` i wszystkie hosty zewnętrzne (np. cdnjs). Zablokowane adresy trafiają do raportu jako załącznik.
- `hold()` wstrzymuje odpowiedź do momentu zwolnienia przez test, więc stan ładowania sprawdzamy bez zgadywania czasów.
- Frontend serwuje prawdziwa aplikacja; mockowane jest tylko jej API.

## Konsekwencje

- Każdy test funkcjonalny jest jednocześnie testem kontraktu, bez dodatkowego kosztu.
- Mock nie może opisać odpowiedzi, której prawdziwe API by nie wysłało.
- Testy na mockach nigdy nie dotykają danych backendu ani internetu.
- Schematy są pisane ręcznie, a nie generowane z OpenAPI aplikacji: plik OpenAPI opisuje zachowanie, którego aplikacja nie przestrzega (dokumentuje 201 i 401, a aplikacja zwraca 200 i 403), więc wygenerowane schematy utrwaliłyby dokumentację zamiast faktycznego kontraktu. Generowanie z OpenAPI i porównanie z obserwowanym zachowaniem to naturalny następny krok.
- Obiekty nie są ścisłe (`strict`): nowe pola nie psują testów, usunięte lub zmienione tak.
