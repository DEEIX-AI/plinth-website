---
title: Checklist de cores e modo escuro
tags:
  - cores
  - modo-escuro
  - checklist
---

# Checklist de cores e modo escuro

Depois de montar uma nova paleta, confira estes pontos antes de exportar:

## Hierarquia de superfícies

- [x] `palette.frame` e `palette.card` têm uma diferença sutil de brilho entre moldura e papel
- [x] `palette.text` supera com folga WCAG `AA` sobre `palette.card`
- [ ] `palette.text_muted` e `palette.text_dim` continuam legíveis em ambientes escuros
- [ ] `palette.popup` se destaca bem acima do cartão do editor

## Destaques e semântica

- [x] `palette.accent` marca links, abas ativas e o cursor sem exageros
- [ ] `palette.selection` aparece de imediato mantendo legível o texto selecionado
- [ ] Os cinco avisos (Nota, Dica, Importante, Aviso, Cuidado) são distintos no claro e no escuro
- [ ] As cores de status Git (modificado, adicionado, excluído, conflito) ficam claras na árvore

## Código e sintaxe

- [ ] Comentários recuam suavemente sem sumir no fundo
- [ ] Palavras-chave, strings, tipos e números mantêm equilíbrio sem brilho neon
- [ ] Abra [[Vitrine de sintaxe]] nos modos `Dividido` e `Código` para revisar o equilíbrio final

Quando tudo estiver certo, clique em **Exportar** no canto superior direito para salvar seu pacote `theme.toml`.
