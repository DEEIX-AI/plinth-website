---
title: Översikt för temaprov
tags:
  - typografi
  - palett
  - kontrast
  - teckensnitt
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Översikt för temaprov

Använd den här anteckningen för att granska texthierarki, kontrast, informationsrutor, diagram, formler, utfällbara block och syntaxmarkering i en enda vy. Inline-stilar omfattar **fetstil**, *kursiv*, ***fet kursiv***, ~~utgången~~, <u>understruken</u>, ==markerad text==, `inline-kod`, tangentbordskombinationer <kbd>⌘</kbd> + <kbd>K</kbd>, nedsänkt H~2~O och upphöjd x^2^, en extern länk till [Plinth](https://plinthwrite.com), wikilänkar till [[02 Essä för långläsning]] och [[Teckensnittspar och rytm]] samt fotnoter[^1] [^2]. %% Kommentar som bara visas i lägena Kod och Delad %%

> Ett genomtänkt lästema håller sig i bakgrunden: lugnt papper, skarpt bläck och accenter bara där uppmärksamheten behövs.
>
> > Kapslade citat visar hur citatränder, indrag och bakgrundskontrast fungerar i både ljust och mörkt läge.

> [!NOTE] Notis · Ythierarki
> Grundlagren hämtas från `palette.frame`, `palette.card` och `palette.text`. Sekundära element härleds automatiskt om de inte åsidosätts.

> [!TIP] Tips · Inspektera och fäst valfri token
> Slå på inspektören i verktygsfältet och klicka var som helst i förhandsvisningen för att hoppa direkt till rätt tokens eller fästa ett värde.

> [!IMPORTANT] Viktigt · Textkontrast
> Håll brödtexten på minst `4.5:1` mot `palette.card` enligt WCAG AA och låt dämpade etiketter ligga tydligt över `3:1`.

> [!WARNING] Varning · Hög mättnad
> Undvik kritvitt eller neonaccenter i mörkt läge. Något dämpad mättnad minskar bländning under långa skrivpass.

> [!CAUTION] Akta · Överskrivning av lokala teman
> Att exportera `theme.toml` ersätter en lokal temamapp med samma ID. Kontrollera både ljus och mörk variant innan du delar.

<details>
<summary>Utfällbart block: kortkommandon och låstips</summary>

Tryck på <kbd>⌘</kbd> + <kbd>Z</kbd> för att ångra senaste ändring eller blandning. Klicka på låsikonen bredvid en grupp eller rad för att behålla värdet när resten blandas.

</details>

---

## Typografi och rytm

Andranivårubriker delar upp huvudkapitlen. Skala, vikt och mellanrum flyttar känslan mellan redaktionell tidskrift och teknisk anteckningsbok.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Plinth temaprov i ljust och mörkt läge" />
</picture>

### Listor och uppgifter

- Punktlistor visar kulstil och vertikal luftighet
  - Kapslade indrag bör kännas rena och återhållsamma
  - Radbruten text ska linjera med första bokstaven ovanför
- Numrerade listor visar tydliga steg:
  1. Välj en lugn pappersyta och tydlig bläckfärg
  2. Justera accent, länkar och markeringston
  3. Byt till mörkt läge för att kontrollera kod, diagram och rutor

- [x] Kontrollera skala och viktkontrast för `H1`–`H3`
- [x] Bekräfta att alla fem informationsrutor är tydligt åtskilda
- [ ] Läs långläsningsessän för att bedöma rullningskomforten

### Kontrastreferens

| Område | Token | Mål | Status |
| :--- | :--- | :---: | ---: |
| Brödtext | `palette.text` | >= 7.0:1 | Godkänd |
| Dämpade etiketter | `palette.text_muted` | >= 4.5:1 | Godkänd |
| Textmarkering | `palette.selection` | Mjuk och läsbar | Kontrollera |
| Rutkanter | `elements.alerts.*` | 5 tydliga toner | Godkänd |

## Matematik och Mermaid-diagram

Relativ luminans i löpande text är $L = 0.2126 R + 0.7152 G + 0.0722 B$, och WCAG-kontrastförhållandet definieras som:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Utkast
  Utkast --> Forhandsvisning
  Forhandsvisning --> Exporterad
  Forhandsvisning --> Utkast
```

## Syntaxmarkering

Dessa fyra kodavsnitt testar alla 9 grundtokens för syntax (kommentarer, nyckelord, typer, funktioner, strängar, tal, egenskaper, dekoratörer och vanlig text):

```rust
use std::fmt;

/// Kontrastförhållande mellan två relativa luminanser (1.0 – 21.0).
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
            r if r >= 3.0 => "AA Stor",
            _ => "Underkänd",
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
name = "Pappersskiffer"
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

[^1]: Exempel på fotnot: praktiskt för att hålla källor och sidoanteckningar utanför huvudtexten.
[^2]: WCAG-kontrasttalen ovan beräknas från relativ sRGB-luminans.
