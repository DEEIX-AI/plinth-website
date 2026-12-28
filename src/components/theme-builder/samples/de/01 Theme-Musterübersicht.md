---
title: Theme-Musterübersicht
tags:
  - typografie
  - farbpalette
  - kontrast
  - schriften
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Theme-Musterübersicht

Nutze diese Notiz, um Texthierarchie, Kontrast, Hinweise, Diagramme, Formeln, ausklappbare Bereiche und Syntaxhervorhebung in einer Ansicht zu prüfen. Inline-Stile umfassen **fett**, *kursiv*, ***fett kursiv***, ~~veraltet~~, <u>unterstrichen</u>, ==hervorgehobene Stellen==, `Inline-Code`, Tastenkürzel <kbd>⌘</kbd> + <kbd>K</kbd>, Tiefstellung H~2~O und Hochstellung x^2^, einen externen Link zu [Plinth](https://plinthwrite.com), Wikilinks zu [[02 Langtext-Lesemuster]] und [[Schriftkombination & Rhythmus]] sowie Fußnoten[^1] [^2]. %% Inline-Kommentar, nur im Quell- und Teilungsmodus sichtbar %%

> Ein gutes Lesetheme drängt sich nicht in den Vordergrund: ruhige Papierflächen, klare Tinte und Akzente nur dort, wo Aufmerksamkeit hingehört.
>
> > Verschachtelte Zitate zeigen, ob Zitatbalken, Einrückung und Flächenkontrast im hellen und dunklen Modus stimmig wirken.

> [!NOTE] Hinweis · Flächenhierarchie
> Die Basisebenen stammen aus `palette.frame`, `palette.card` und `palette.text`. Sekundäre Bedienelemente werden automatisch abgeleitet, sofern sie nicht überschrieben werden.

> [!TIP] Tipp · Jedes Token prüfen und anheften
> Aktiviere den Inspektor in der Werkzeugleiste und klicke auf eine beliebige Stelle der Vorschau, um direkt zu den passenden Tokens zu springen oder einzelne Werte anzuheften.

> [!IMPORTANT] Wichtig · Textkontrast
> Halte Fließtext nach WCAG AA bei mindestens `4.5:1` gegenüber `palette.card` und sekundäre Beschriftungen deutlich über `3:1`.

> [!WARNING] Warnung · Hohe Sättigung
> Vermeide reinweißes Textlicht oder Neonakzente im Dunkelmodus. Leicht gedämpfte Farben verringern Überstrahlung bei langen Schreibsitzungen.

> [!CAUTION] Achtung · Lokale Themes überschreiben
> Beim Export von `theme.toml` wird ein vorhandener lokaler Theme-Ordner mit derselben ID ersetzt. Prüfe vor dem Teilen sowohl die helle als auch die dunkle Variante.

<details>
<summary>Ausklappbarer Bereich: Kürzel und Sperr-Tipp</summary>

Drücke <kbd>⌘</kbd> + <kbd>Z</kbd>, um die letzte Änderung oder Zufallskombination rückgängig zu machen. Klicke auf das Schloss-Symbol neben einer Gruppe oder einem Token, um den Wert beim nächsten Mischen festzuhalten.

</details>

---

## Typografie & Rhythmus

Überschriften der zweiten Ebene gliedern Hauptabschnitte. Skalierung, Strichstärke und Abstände entscheiden, ob ein Theme eher wie ein redaktionelles Magazin oder wie ein technisches Notizbuch wirkt.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Plinth Theme-Muster im hellen und dunklen Modus" />
</picture>

### Listen & Aufgaben

- Ungeordnete Listen zeigen Aufzählungspunkte und vertikalen Rhythmus
  - Verschachtelte Einrückungen sollten klar und zurückhaltend bleiben
  - Umbrochene Zeilen sollten sauber an der ersten Zeile ausgerichtet sein
- Geordnete Listen zeichnen klare Schritte nach:
  1. Eine ruhige Papierfläche und Tintenfarbe wählen
  2. Akzent-, Link- und Auswahlfarben fein abstimmen
  3. Dunkelmodus umschalten, um Codeblöcke, Diagramme und Hinweise zu prüfen

- [x] `H1`–`H3`-Skalierung und Gewichtskontrast prüfen
- [x] Sicherstellen, dass alle fünf Hinweisarten klar unterscheidbar sind
- [ ] Das Langtext-Lesemuster lesen, um den Scroll-Komfort zu beurteilen

### Kontrast-Referenz

| Bereich | Token | Ziel | Status |
| :--- | :--- | :---: | ---: |
| Fließtext | `palette.text` | >= 7.0:1 | Bestanden |
| Gedämpfte Labels | `palette.text_muted` | >= 4.5:1 | Bestanden |
| Textauswahl | `palette.selection` | Sanft & lesbar | Prüfen |
| Hinweisrahmen | `elements.alerts.*` | 5 klare Farbtöne | Bestanden |

## Mathematik & Mermaid-Diagramme

Die relative Leuchtdichte lautet $L = 0.2126 R + 0.7152 G + 0.0722 B$, und das WCAG-Kontrastverhältnis ist definiert als:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Entwurf
  Entwurf --> Vorschau
  Vorschau --> Exportiert
  Vorschau --> Entwurf
```

## Syntaxhervorhebung

Diese vier Ausschnitte prüfen alle 9 zentralen Syntax-Tokens (Kommentare, Schlüsselwörter, Typen, Funktionen, Zeichenketten, Zahlen, Eigenschaften, Dekoratoren und Klartext):

```rust
use std::fmt;

/// Kontrastverhältnis zwischen zwei relativen Leuchtdichten (1.0 – 21.0).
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
            r if r >= 3.0 => "AA Gross",
            _ => "Durchgefallen",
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
name = "Papierschiefer"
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

[^1]: Fußnotenbeispiel: praktisch, um Quellen und ergänzende Hinweise aus dem Haupttext herauszuhalten.
[^2]: Die obigen WCAG-Kontrastverhältnisse basieren auf der relativen sRGB-Leuchtdichte.
