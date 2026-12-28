---
title: Overzicht themavoorbeeld
tags:
  - typografie
  - palet
  - contrast
  - lettertypen
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Overzicht themavoorbeeld

Gebruik deze notitie om teksthiërarchie, contrast, meldingen, diagrammen, formules, inklapbare blokken en syntaxmarkering in één overzicht te controleren. Inlinestijlen omvatten **vet**, *cursief*, ***vet cursief***, ~~verouderd~~, <u>onderstreept</u>, ==gemarkeerde tekst==, `inline code`, sneltoetsen <kbd>⌘</kbd> + <kbd>K</kbd>, subscript H~2~O en superscript x^2^, een externe link naar [Plinth](https://plinthwrite.com), wikilinks naar [[02 Essay voor lang lezen]] en [[Lettertypecombinaties en ritme]], en voetnoten[^1] [^2]. %% Inline opmerking, alleen zichtbaar in de modi Bron en Gesplitst %%

> Een doordacht leesthema blijft op de achtergrond: rustig papier, scherpe inkt en accenten alleen waar aandacht nodig is.
>
> > Geneste citaten laten je gecascadeerde zijbalken, inspringing en achtergrondcontrast testen in lichte en donkere modus.

> [!NOTE] Opmerking · Oppervlaktehiërarchie
> Basislagen komen uit `palette.frame`, `palette.card` en `palette.text`. Secundaire bedieningselementen worden automatisch afgeleid tenzij je ze overschrijft.

> [!TIP] Tip · Inspecteer en pin elk token
> Schakel de inspecteur in op de werkbalk en klik ergens in het voorbeeld om direct naar de bijbehorende tokens te springen of een waarde vast te zetten.

> [!IMPORTANT] Belangrijk · Tekstcontrast
> Houd hoofdtekst op minstens `4.5:1` tegen `palette.card` volgens WCAG AA, en houd gedempte labels ruim boven `3:1`.

> [!WARNING] Waarschuwing · Hoge verzadiging
> Vermijd puur wit of neonaccenten in donkere modus. Iets zachtere verzadiging voorkomt schittering tijdens lange schrijfsessies.

> [!CAUTION] Let op · Lokale thema's overschrijven
> Bij het exporteren van `theme.toml` wordt een bestaande lokale themamap met hetzelfde ID vervangen. Controleer beide varianten voor je deelt.

<details>
<summary>Inklapbaar blok: sneltoetsen en vergrendeltip</summary>

Druk op <kbd>⌘</kbd> + <kbd>Z</kbd> om de laatste wijziging of willekeurige mix ongedaan te maken. Klik op het slotje naast een groep of rij om die waarde vast te houden.

</details>

---

## Typografie & ritme

Koppen van het tweede niveau verdelen de hoofdstukken. Schaal, dikte en witruimte bepalen of een thema aanvoelt als een tijdschrift of als een technisch notitieboek.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Plinth themavoorbeeld in lichte en donkere modus" />
</picture>

### Lijsten & taken

- Ongeordende lijsten tonen opsommingstekens en verticale ademruimte
  - Geneste inspringing moet strak en bescheiden blijven
  - Afgebroken regels lijnen netjes uit met de eerste letter erboven
- Geordende lijsten tonen duidelijke stappen:
  1. Kies een rustige papierkleur en heldere inkt
  2. Stem accent, links en selectietint af
  3. Schakel naar donkere modus om code, diagrammen en meldingen te testen

- [x] Controleer de `H1`–`H3`-schaal en gewichtscontrast
- [x] Bevestig dat alle vijf meldingen duidelijk onderscheidbaar zijn
- [ ] Lees het lange essay om het scrollcomfort te beoordelen

### Contrastreferentie

| Onderdeel | Token | Doel | Status |
| :--- | :--- | :---: | ---: |
| Broodtekst | `palette.text` | >= 7.0:1 | Voldoet |
| Gedempte labels | `palette.text_muted` | >= 4.5:1 | Voldoet |
| Tekstselectie | `palette.selection` | Zacht & leesbaar | Controleren |
| Meldingsranden | `elements.alerts.*` | 5 eigen tinten | Voldoet |

## Wiskunde & Mermaid-diagrammen

De relatieve luminantie is $L = 0.2126 R + 0.7152 G + 0.0722 B$, en de WCAG-contrastverhouding is:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Concept
  Concept --> Voorbeeld
  Voorbeeld --> Geexporteerd
  Voorbeeld --> Concept
```

## Syntaxmarkering

Deze vier fragmenten oefenen alle 9 basistokens (opmerkingen, sleutelwoorden, typen, functies, tekenreeksen, getallen, eigenschappen, decorators en platte tekst):

```rust
use std::fmt;

/// Contrastverhouding tussen twee relatieve luminanties (1.0 – 21.0).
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
            r if r >= 3.0 => "AA Groot",
            _ => "Onvoldoende",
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
name = "Papierlei"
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

[^1]: Voetnootvoorbeeld: handig om bronnen en terzijdes buiten de hoofdtekst te houden.
[^2]: De bovenstaande WCAG-verhoudingen zijn berekend op basis van relatieve sRGB-luminantie.
