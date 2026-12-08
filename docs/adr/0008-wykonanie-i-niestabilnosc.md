# ADR 0008: Wykonanie, niestabilne testy i znane błędy

Status: przyjęta · 2026-12-08

## Kontekst

Zestaw ma działać szybko równolegle, skalować się na wiele maszyn i dawać zaufany wynik: zielony ma znaczyć „działa”, a znane błędy aplikacji nie mogą ani psuć wyniku, ani znikać z pola widzenia.

## Decyzja

- **Równoległość**: `fullyParallel` we wszystkich projektach; bezpieczna dzięki izolacji danych (ADR 0006). Baza JSON aplikacji zmienia dane w pamięci synchronicznie i zapisuje pliki przez plik tymczasowy, więc równoległe zapytania jej nie psują.
- **Sharding**: w CI testy UI (E2E i na mockach) dzielone są na 2 shardy (`strategy.job-total` z macierzy); każdy shard uruchamia własną instancję aplikacji, więc reset bazy nie dotyka innego sharda. Wyniki wszystkich zadań łączone są w jeden raport. Testy API (19 testów, ok. 1,3 s) mają osobne zadanie bez shardowania.
- **Przeglądarki**: domyślnie Chromium; `CROSS_BROWSER=true` dodaje Firefoxa i WebKita dla testów E2E i na mockach, w CI w nocnym uruchomieniu i na żądanie. Bramka wizualna zostaje w Chromium.
- **Ponowienia**: `retries: 2` tylko w CI, ślady (trace) przy pierwszym ponowieniu; lokalnie bez ponowień, ślad przy błędzie.
- **Burn-in na pull requestach**: testy zmienione w PR (`--only-changed`) uruchamiane 5 razy, bez ponowień, z `--fail-on-flaky-tests`. Ponowienia nie ukrywają wtedy niestabilnego nowego testu.
- **Znane błędy aplikacji są przypięte** (`knownBug()`): test sprawdza obecne, błędne zachowanie, ma tag `@known-bug` i notatkę „known bug” w raportach. Po naprawie błędu test zaczyna padać i trzeba go zaktualizować, więc znacznik nie przeżyje błędu. `test.fail()` zostało odrzucone, bo przechodzi przy dowolnym błędzie, np. gdy padnie rejestracja.

## Konsekwencje

- Zwiększenie liczby shardów to jedna zmiana w macierzy; 2 shardy wystarczą dla obecnych ok. 15 testów UI, bo przygotowanie sharda trwa dłużej niż same testy.
- Błąd specyficzny dla WebKita wyjdzie najpóźniej w nocnym uruchomieniu, a nie w PR, który go wprowadził.
- Zielone testy z tagiem `@known-bug` trzeba czytać razem z ich notatką; README zawiera ich listę.
