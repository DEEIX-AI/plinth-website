---
title: Przegląd wzornika motywu
tags:
  - typografia
  - paleta
  - kontrast
  - kroje
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Przegląd wzornika motywu

Użyj tej notatki, aby w jednym widoku sprawdzić hierarchię tekstu, kontrast, ramki informacyjne, diagramy, wzory, sekcje rozwijane i kolorowanie składni. Style śródliniowe obejmują **pogrubienie**, *kursywę*, ***pogrubioną kursywę***, ~~przekreślenie~~, <u>podkreślenie</u>, ==wyróżnienie==, `kod śródliniowy`, skróty <kbd>⌘</kbd> + <kbd>K</kbd>, indeks dolny H~2~O i górny x^2^, link zewnętrzny do [Plinth](https://plinthwrite.com), wikilinki do [[02 Esej do długiego czytania]] i [[Dobór krojów i rytm]] oraz przypisy[^1] [^2]. %% Komentarz widoczny tylko w trybie Kod i Podzielony %%

> Dobry motyw do czytania nie narzuca się: spokojny papier, wyraźny tusz i akcenty używane tylko tam, gdzie potrzeba uwagi.
>
> > Zagnieżdżone cytaty pozwalają ocenić pionowe paski, wcięcia i kontrast tła w trybie jasnym oraz ciemnym.

> [!NOTE] Uwaga · Hierarchia powierzchni
> Podstawowe warstwy pochodzą z `palette.frame`, `palette.card` i `palette.text`. Elementy pomocnicze wyliczane są automatycznie, jeśli ich nie nadpiszesz.

> [!TIP] Wskazówka · Inspekcja i przypinanie tokenów
> Włącz inspektor na pasku narzędzi i kliknij dowolne miejsce na podglądzie, aby przejść do tokenów lub od razu przypiąć wybraną wartość.

> [!IMPORTANT] Ważne · Kontrast tekstu
> Utrzymuj kontrast tekstu głównego co najmniej `4.5:1` wobec `palette.card` zgodnie z WCAG AA, a etykiety pomocnicze wyraźnie powyżej `3:1`.

> [!WARNING] Ostrzeżenie · Wysokie nasycenie
> Unikaj czystej bieli i neonowych akcentów w trybie ciemnym. Lekko stonowane barwy zmniejszają zmęczenie oczu podczas długiego pisania.

> [!CAUTION] Uwaga · Nadpisywanie lokalnych motywów
> Eksport `theme.toml` zastępuje lokalny folder motywu o tym samym identyfikatorze. Przed udostępnieniem sprawdź wariant jasny i ciemny.

<details>
<summary>Sekcja rozwijana: skróty i wskazówka o blokowaniu</summary>

Naciśnij <kbd>⌘</kbd> + <kbd>Z</kbd>, aby cofnąć ostatnią zmianę lub losowanie. Kliknij kłódkę przy grupie lub wierszu, aby zatrzymać wartość podczas kolejnego mieszania.

</details>

---

## Typografia i rytm

Nagłówki drugiego poziomu dzielą główne rozdziały. Skala, grubość i odstępy przesuwają charakter między czasopismem a technicznym notatnikiem.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Wzornik motywu Plinth w trybie jasnym i ciemnym" />
</picture>

### Listy i zadania

- Listy wypunktowane pokazują styl znaczników i rytm pionowy
  - Zagnieżdżone wcięcia powinny pozostać czytelne i powściągliwe
  - Zawinięte wiersze powinny równać się do pierwszej litery powyżej
- Listy numerowane porządkują kolejne kroki:
  1. Wybierz spokojny kolor papieru i wyraźny tusz
  2. Dopasuj akcent, linki i odcień zaznaczenia
  3. Przełącz tryb ciemny, aby sprawdzić kod, diagramy i ramki

- [x] Sprawdź skalę `H1`–`H3` i kontrast grubości
- [x] Upewnij się, że wszystkie pięć ramek jest wyraźnie rozróżnialnych
- [ ] Przeczytaj esej, aby ocenić wygodę przewijania

### Odnośnik kontrastu

| Obszar | Token | Cel | Status |
| :--- | :--- | :---: | ---: |
| Tekst główny | `palette.text` | >= 7.0:1 | OK |
| Etykiety stonowane | `palette.text_muted` | >= 4.5:1 | OK |
| Zaznaczenie | `palette.selection` | Miękkie i czytelne | Sprawdź |
| Ramki alertów | `elements.alerts.*` | 5 odrębnych barw | OK |

## Matematyka i diagramy Mermaid

Względna luminancja śródliniowa to $L = 0.2126 R + 0.7152 G + 0.0722 B$, a współczynnik kontrastu WCAG określa wzór:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Szkic
  Szkic --> Podglad
  Podglad --> Wyeksportowano
  Podglad --> Szkic
```

## Kolorowanie składni

Cztery poniższe fragmenty sprawdzają wszystkie 9 głównych tokenów składni (komentarze, słowa kluczowe, typy, funkcje, ciągi znaków, liczby, właściwości, dekoratory i tekst zwykły):

```rust
use std::fmt;

/// Współczynnik kontrastu między dwiema luminancjami względnymi (1.0 – 21.0).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ContrastRatio(pub f64);

impl ContrastRatio {
    pub fn between(l1: f64, l2: f64) -> Self {
        let (hi, lo) = if l1 >= l2 { (l1, l2) } else { (l2, l1) };
        let ratio = (hi + 0.05) / (lo + 0.05);
        Self(ratio)
    }

    pub fn grade(self) -> &'static str {
        match self.0 {
            r if r >= 7.0 => "AAA",
            r if r >= 4.5 => "AA",
            r if r >= 3.0 => "AA Duży",
            _ => "Błąd",
        }
    }
}

impl fmt::Display for ContrastRatio {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:.2}:1 ({})", self.0, self.grade())
    }
}
```

```toml
[meta]
name = "Łupek Papierowy"
mode = "light"

[palette]
frame = "#F4F5F7"
card = "#FFFFFF"
text = "#1F2329"
accent = "#335CFF"
```

```typescript
export interface ThemeCheckResult {
  token: string;
  ratio: number;
  passesAA: boolean;
}

export function evaluateToken(token: string, ratio: number): ThemeCheckResult {
  const minRatio = token.includes("muted") ? 3.0 : 4.5;
  return { token, ratio: Number(ratio.toFixed(2)), passesAA: ratio >= minRatio };
}
```

```diff
 [palette]
-accent = "#3B82F6"
-selection = "#BFDBFE"
+accent = "#335CFF"
+selection = "#DCE4FF"
```

[^1]: Przykład przypisu: pozwala utrzymać cytowania i dopiski poza głównym tokiem tekstu.
[^2]: Powyższe wartości kontrastu WCAG obliczono na podstawie względnej luminancji sRGB.
