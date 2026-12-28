---
title: Lista kolorów i trybu ciemnego
tags:
  - kolory
  - tryb-ciemny
  - lista
---

# Lista kolorów i trybu ciemnego

Po przygotowaniu nowej palety przejdź przez poniższe punkty przed eksportem:

## Hierarchia powierzchni

- [x] `palette.frame` i `palette.card` dzieli subtelna różnica jasności między ramą a kartką
- [x] `palette.text` z zapasem spełnia WCAG `AA` na `palette.card`
- [ ] `palette.text_muted` i `palette.text_dim` pozostają czytelne w przytłumionym świetle
- [ ] `palette.popup` wyraźnie odcina się od karty edytora poniżej

## Akcenty i semantyka

- [x] `palette.accent` podkreśla linki, aktywne karty i kursor bez przesady
- [ ] `palette.selection` jest od razu widoczne i utrzymuje czytelność zaznaczonego tekstu
- [ ] Wszystkie pięć alertów (Uwaga, Wskazówka, Ważne, Ostrzeżenie, Ostrożnie) różni się w obu trybach
- [ ] Kolory statusu Git (zmieniony, dodany, usunięty, konflikt) są wyraźne w drzewie plików

## Kod i składnia

- [ ] Komentarze cofają się łagodnie, nie znikając w tle
- [ ] Słowa kluczowe, ciągi znaków, typy i liczby są zrównoważone bez neonowego blasku
- [ ] Otwórz [[Przegląd składni]] w trybach `Podzielony` i `Kod`, aby potwierdzić równowagę tokenów

Gdy wszystko będzie gotowe, kliknij **Eksportuj** w prawym górnym rogu, aby zapisać pakiet `theme.toml`.
