---
title: Liste couleur et mode sombre
tags:
  - couleur
  - mode-sombre
  - controle
---

# Liste couleur et mode sombre

Après avoir composé une nouvelle palette, passez ces points en revue avant l'export :

## Hiérarchie des surfaces

- [x] `palette.frame` et `palette.card` présentent un léger écart de luminosité entre cadre et feuille
- [x] `palette.text` franchit aisément WCAG `AA` sur `palette.card`
- [ ] `palette.text_muted` et `palette.text_dim` restent lisibles dans la pénombre
- [ ] `palette.popup` se détache nettement de la carte d'édition sous-jacente

## Accents et sémantique

- [x] `palette.accent` souligne liens, onglets actifs et curseur sans excès
- [ ] `palette.selection` se repère aussitôt tout en préservant la lisibilité du texte sélectionné
- [ ] Les cinq alertes (Note, Astuce, Important, Avertissement, Attention) restent distinctes en clair et en sombre
- [ ] Les couleurs Git (modifié, ajouté, supprimé, conflit) se lisent clairement dans l'arbre

## Code et syntaxe

- [ ] Les commentaires s'effacent légèrement sans disparaître dans le fond
- [ ] Mots-clés, chaînes, types et nombres restent équilibrés sans éclat néon
- [ ] Ouvrez [[Vitrine de syntaxe]] en modes `Scindé` et `Code` pour contrôler l'équilibre des jetons

Lorsque chaque case est validée, cliquez sur **Exporter** en haut à droite pour enregistrer votre dossier `theme.toml`.
