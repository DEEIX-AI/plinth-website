---
title: Panoramica del campione di tema
tags:
  - tipografia
  - tavolozza
  - contrasto
  - font
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Panoramica del campione di tema

Usa questa nota per verificare gerarchia del testo, contrasto, avvisi, diagrammi, formule, sezioni richiudibili ed evidenziazione della sintassi in un'unica vista. Gli stili in linea includono **grassetto**, *corsivo*, ***grassetto corsivo***, ~~obsoleto~~, <u>sottolineato</u>, ==evidenziato==, `codice in linea`, scorciatoie <kbd>⌘</kbd> + <kbd>K</kbd>, pedice H~2~O e apice x^2^, un link esterno a [Plinth](https://plinthwrite.com), wikilink verso [[02 Saggio di lettura estesa]] e [[Abbinamento font e ritmo]], e note a piè di pagina[^1] [^2]. %% Commento in linea visibile solo nelle modalità Codice e Divisa %%

> Un buon tema di lettura resta discreto: carta riposante, inchiostro nitido e accenti usati solo dove serve davvero attenzione.
>
> > Le citazioni annidate permettono di verificare barre laterali, rientro e contrasto degli sfondi sia in modalità chiara sia scura.

> [!NOTE] Nota · Gerarchia delle superfici
> I livelli di base derivano da `palette.frame`, `palette.card` e `palette.text`. I controlli secondari si adattano automaticamente salvo modifica manuale.

> [!TIP] Suggerimento · Ispeziona e fissa ogni token
> Attiva l'ispettore nella barra superiore e fai clic in qualsiasi punto dell'anteprima per aprire i token coinvolti o fissarne uno subito.

> [!IMPORTANT] Importante · Contrasto del corpo
> Mantieni il testo principale almeno a `4.5:1` su `palette.card` secondo WCAG AA e conserva le etichette secondarie ben sopra `3:1`.

> [!WARNING] Avviso · Saturazione elevata
> Evita bianco puro e accenti neon in modalità scura. Una croma leggermente attenuata riduce l'affaticamento durante le lunghe sessioni.

> [!CAUTION] Attenzione · Sovrascrittura temi locali
> Esportare `theme.toml` sostituisce una cartella locale con lo stesso ID. Controlla entrambe le varianti chiara e scura prima di condividere.

<details>
<summary>Sezione richiudibile: scorciatoie e blocco dei valori</summary>

Premi <kbd>⌘</kbd> + <kbd>Z</kbd> per annullare l'ultima modifica o mescolata. Fai clic sul lucchetto accanto a un gruppo o a una riga per fissarne il valore.

</details>

---

## Tipografia e ritmo

I titoli di secondo livello separano i capitoli principali. Scala, peso e spaziatura spostano il carattere tra una rivista editoriale e un taccuino tecnico.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Campione tema Plinth in modalità chiara e scura" />
</picture>

### Elenchi e attività

- Gli elenchi puntati mostrano marcatori e respiro verticale
  - Il rientro annidato dovrebbe restare pulito e misurato
  - Le righe a capo si allineano con la prima lettera sopra
- Gli elenchi numerati descrivono passaggi chiari:
  1. Scegli una carta rilassante e un inchiostro equilibrato
  2. Regola accento, link e tinta di selezione
  3. Passa alla modalità scura per controllare codice, diagrammi e avvisi

- [x] Verifica scala `H1`–`H3` e contrasto tra i pesi
- [x] Conferma che tutti e cinque gli avvisi siano ben distinguibili
- [ ] Leggi il saggio lungo per valutare il comfort di scorrimento

### Riferimento di contrasto

| Area | Token | Obiettivo | Stato |
| :--- | :--- | :---: | ---: |
| Corpo del testo | `palette.text` | >= 7.0:1 | OK |
| Etichette attenuate | `palette.text_muted` | >= 4.5:1 | OK |
| Selezione | `palette.selection` | Morbida e leggibile | Verifica |
| Bordi avvisi | `elements.alerts.*` | 5 toni distinti | OK |

## Matematica e diagrammi Mermaid

La luminanza relativa in linea è $L = 0.2126 R + 0.7152 G + 0.0722 B$, e il rapporto di contrasto WCAG è definito come:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Bozza
  Bozza --> Anteprima
  Anteprima --> Esportato
  Anteprima --> Bozza
```

## Evidenziazione sintassi

Questi quattro frammenti mettono alla prova tutti i 9 token principali (commenti, parole chiave, tipi, funzioni, stringhe, numeri, proprietà, decoratori e testo semplice):

```rust
use std::fmt;

/// Rapporto di contrasto tra due luminanze relative (1.0 – 21.0).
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
            r if r >= 3.0 => "AA Grande",
            _ => "Errore",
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
name = "Ardesia Carta"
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

[^1]: Esempio di nota: utile per tenere citazioni e dettagli fuori dal flusso principale.
[^2]: I rapporti WCAG riportati sopra derivano dalla luminanza relativa sRGB.
