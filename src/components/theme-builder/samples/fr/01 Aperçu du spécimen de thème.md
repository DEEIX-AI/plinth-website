---
title: Aperçu du spécimen de thème
tags:
  - typographie
  - palette
  - contraste
  - polices
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Aperçu du spécimen de thème

Utilisez cette note pour contrôler la hiérarchie du texte, le contraste, les encadrés, les diagrammes, les formules, les blocs repliables et la coloration syntaxique au même endroit. Les styles en ligne couvrent le **gras**, l'*italique*, le ***gras italique***, le ~~barré~~, le <u>souligné</u>, le ==surligné==, le `code en ligne`, les raccourcis <kbd>⌘</kbd> + <kbd>K</kbd>, l'indice H~2~O et l'exposant x^2^, un lien externe vers [Plinth](https://plinthwrite.com), des liens internes vers [[02 Essai de lecture longue]] et [[Association de polices et rythme]], ainsi que des notes de bas de page[^1] [^2]. %% Commentaire visible uniquement en modes Code et Scindé %%

> Un bon thème de lecture sait se faire oublier : papier apaisé, encre nette et accents réservés à ce qui mérite l'attention.
>
> > Les citations imbriquées permettent de vérifier les barres latérales, le retrait et le contraste des fonds en mode clair comme en mode sombre.

> [!NOTE] Note · Hiérarchie des surfaces
> Les couches de base proviennent de `palette.frame`, `palette.card` et `palette.text`. Les éléments secondaires sont dérivés automatiquement sauf surcharge explicite.

> [!TIP] Astuce · Inspecter et épingler un jeton
> Activez l'inspecteur dans la barre d'outils et cliquez n'importe où dans l'aperçu pour ouvrir les jetons correspondants ou épingler une valeur précise.

> [!IMPORTANT] Important · Contraste du corps de texte
> Conservez un ratio minimal de `4.5:1` pour le texte principal sur `palette.card` (WCAG AA) et maintenez les libellés discrets nettement au-dessus de `3:1`.

> [!WARNING] Avertissement · Saturation excessive
> Évitez le blanc pur et les accents néon en mode sombre. Une chroma légèrement adoucie réduit le halo lors des longues sessions d'écriture.

> [!CAUTION] Attention · Écrasement des thèmes locaux
> L'export de `theme.toml` remplace tout dossier de thème local portant le même identifiant. Vérifiez les variantes claire et sombre avant le partage.

<details>
<summary>Bloc dépliable : raccourcis et astuce de verrouillage</summary>

Appuyez sur <kbd>⌘</kbd> + <kbd>Z</kbd> pour annuler la dernière modification ou le dernier mélange. Cliquez sur le cadenas à côté d'un groupe ou d'une ligne pour figer sa valeur.

</details>

---

## Typographie et rythme

Les titres de niveau 2 structurent les grandes parties. L'échelle, la graisse et l'espacement font passer l'ambiance d'une revue éditoriale à un carnet technique.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Spécimen de thème Plinth en mode clair et sombre" />
</picture>

### Listes et tâches

- Les listes à puces montrent le rythme vertical et l'alignement
  - Le retrait imbriqué doit rester net et mesuré
  - Les lignes revenues à la ligne s'alignent sur la première lettre au-dessus
- Les listes numérotées exposent des étapes claires :
  1. Choisir une surface papier calme et une encre lisible
  2. Ajuster l'accent, les liens et la teinte de sélection
  3. Basculer en mode sombre pour vérifier code, diagrammes et encadrés

- [x] Vérifier l'échelle `H1`–`H3` et le contraste des graisses
- [x] Confirmer que les cinq encadrés se distinguent nettement
- [ ] Parcourir l'essai long pour évaluer le confort de défilement

### Référence de contraste

| Zone | Jeton | Cible | Statut |
| :--- | :--- | :---: | ---: |
| Corps de texte | `palette.text` | >= 7.0:1 | Valide |
| Libellés discrets | `palette.text_muted` | >= 4.5:1 | Valide |
| Sélection | `palette.selection` | Douce et lisible | Vérifier |
| Bordures d'alerte | `elements.alerts.*` | 5 teintes claires | Valide |

## Mathématiques et diagrammes Mermaid

La luminance relative en ligne vaut $L = 0.2126 R + 0.7152 G + 0.0722 B$, et le rapport de contraste WCAG s'écrit :

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Brouillon
  Brouillon --> Apercu
  Apercu --> Exporte
  Apercu --> Brouillon
```

## Coloration syntaxique

Ces quatre extraits sollicitent les 9 jetons de syntaxe essentiels (commentaires, mots-clés, types, fonctions, chaînes, nombres, propriétés, décorateurs et texte simple) :

```rust
use std::fmt;

/// Rapport de contraste entre deux luminances relatives (1.0 – 21.0).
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
            r if r >= 3.0 => "AA Large",
            _ => "Echec",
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
name = "Ardoise Papier"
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

[^1]: Exemple de note : utile pour garder les références et précisions hors du flux principal.
[^2]: Les ratios WCAG ci-dessus sont calculés à partir de la luminance relative sRGB.
