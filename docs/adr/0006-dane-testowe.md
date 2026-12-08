# ADR 0006: Dane testowe

Status: przyjęta · 2026-12-08

## Kontekst

Testy działają równolegle (wiele procesów, wiele shardów) na jednej bazie plików JSON. Dane współdzielone między testami (np. konta demo) prowadzą do zależności między testami i niestabilności. W trakcie pracy znaleziony został błąd aplikacji: usunięcie użytkownika zostawia jego konto finansowe, a kolejna rejestracja dostaje to samo id i przejmuje saldo.

## Decyzja

- **Najpierw API**: dane wstępne (użytkownicy, środki, zwierzęta, oferty) tworzone są przez API, a przez UI przechodzi tylko testowane zachowanie.
- **Każdy test tworzy własnych użytkowników** (`users.create({ balance })`); nikt nie korzysta z kont demo.
- **Unikalne identyfikatory** z przestrzenią nazw uruchomienia i procesu: `pw-<runId>-w<worker>-<n>@rolnopol.test`, a opisy ofert zawierają numer partii, więc UI znajduje swoją ofertę przez filtr strony we wspólnej, stronicowanej liście.
- **Jedno ziarno na uruchomienie**: `RUN_ID` i `FAKER_SEED` powstają raz w procesie głównym i są dziedziczone przez procesy robocze. Faker dostaje ziarno na test (ziarno uruchomienia + id testu), więc dane są odtwarzalne niezależnie od kolejności i procesu. Ziarno jest w raporcie; `FAKER_SEED=<wartość>` odtwarza dane nieudanego uruchomienia.
- **Bez usuwania danych po teście.** Pierwsza wersja usuwała użytkowników w teardown i właśnie przez opisany błąd aplikacji salda przechodziły między równoległymi testami. Sprzątanie to jeden reset bazy na instancję aplikacji (ADR 0002); przestrzeń nazw pozwala rozpoznać dane testowe na współdzielonym środowisku.
- Przypadki negatywne to typowane tabele w plikach testów, a dane do mocków to stałe wartości (`src/mocks/payloads.ts`), żeby ekrany wyglądały za każdym razem tak samo.

## Konsekwencje

- Testy są niezależne od kolejności i liczby procesów; potwierdzone uruchomieniami z `--repeat-each` na 8 procesach bez niestabilności.
- Na współdzielonym środowisku z `RESET_DB=false` dane testowe zostają, ale są jednoznacznie oznaczone.
- Błąd z przejmowaniem salda nie ma testu automatycznego: taki test zostawiłby zasilone konto osierocone, które przejąłby równoległy test.
