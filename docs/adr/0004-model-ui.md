# ADR 0004: Model UI odwzorowujący aplikację

Status: przyjęta · 2026-12-08

## Kontekst

Rolnopol buduje ekrany ze wspólnych elementów: nawigacja (`components/header.html`), stopka, powiadomienia (`notification.js`), formularze z walidacją (`form.js`), okno potwierdzenia, panele statystyk (`.stat-item`). Klasyczny Page Object Model powielałby te elementy na każdej stronie.

## Decyzja

- **`Component`**: klasa bazowa zakorzeniona w jednym `Locator`; wszystkie lokatory potomne szukają tylko wewnątrz tego korzenia.
- **Komponenty współdzielone** odpowiadają komponentom aplikacji: `Navbar`, `Footer`, `Notifications`, `ConfirmationModal`, `StatsPanel`, `TransactionsTable`, `OfferList`/`OfferCard`.
- **Konkretne formularze** (`LoginForm`, `RegisterForm`) dziedziczą po `Form`, który odwzorowuje `form.js` aplikacji (`errorFor(input)` znajduje komunikat walidacji tam, gdzie aplikacja go wstawia). Bez generycznego formularza z mapą pól: formularze w aplikacji za bardzo się różnią.
- **Strony** są cienkie: ścieżka plus komponenty (`LoginPage`, `RegisterPage`, `ProfilePage`, `FinancialPage`, `MarketplacePage`).
- **`App`** to powłoka aplikacji dostępna jako fixture `app`: nawigacja, powiadomienia i stopka obecne na każdej stronie, `app.open(Strona)` do nawigacji i `app.on(Strona)` po przekierowaniu.
- Lokatory: najpierw `data-testid`, potem role i etykiety, na końcu identyfikatory.
- Page objecty **nie zawierają asercji**; udostępniają lokatory i akcje, a sprawdzają testy.
- Dekorator `@step` nazywa akcje w raportach na podstawie klasy i metody (`OfferCard: buy`), jako kroki typu box (ADR 0009).
- Logowanie w testach, które nie testują logowania, odbywa się przez fixture `signIn`: ustawia te same ciasteczka, które `auth-service.js` zapisuje po zalogowaniu formularzem (frontend wymaga `rolnopolIsLogged=true` obok tokenu).

## Konsekwencje

- Zmiana we wspólnym komponencie aplikacji to poprawka w jednej klasie.
- Testy nie zawierają selektorów; czytają się jak scenariusz użytkownika.
- Fixture `signIn` zależy od tego, jak frontend przechowuje sesję; samo logowanie formularzem jest pokryte osobnymi testami.
