---
title: Visão geral da amostra de tema
tags:
  - tipografia
  - paleta
  - contraste
  - fontes
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Visão geral da amostra de tema

Use esta nota para inspecionar hierarquia tipográfica, contraste, avisos, diagramas, fórmulas, blocos recolhíveis e destaque de sintaxe em uma só tela. Os estilos em linha incluem **negrito**, *itálico*, ***negrito e itálico***, ~~obsoleto~~, <u>sublinhado</u>, ==trecho destacado==, `código em linha`, atalhos <kbd>⌘</kbd> + <kbd>K</kbd>, subscrito H~2~O e sobrescrito x^2^, um link externo para [Plinth](https://plinthwrite.com), links internos para [[02 Ensaio de leitura longa]] e [[Combinação de fontes e ritmo]], e notas de rodapé[^1] [^2]. %% Comentário em linha visível apenas nos modos Código e Dividido %%

> Um bom tema de leitura permanece discreto: papel sereno, tinta nítida e cores de destaque usadas apenas onde a atenção importa.
>
> > Citações aninhadas ajudam a validar barras laterais em camadas, recuo e contraste dos fundos nos modos claro e escuro.

> [!NOTE] Nota · Hierarquia de superfícies
> As camadas base vêm de `palette.frame`, `palette.card` e `palette.text`. Elementos secundários são derivados automaticamente salvo substituição explícita.

> [!TIP] Dica · Inspecione e fixe qualquer token
> Ative o inspetor na barra superior e clique em qualquer ponto da prévia para ir direto aos tokens ou fixar uma única cor.

> [!IMPORTANT] Importante · Contraste do texto
> Mantenha o texto principal em `4.5:1` ou mais sobre `palette.card` segundo WCAG AA e preserve os rótulos suaves bem acima de `3:1`.

> [!WARNING] Aviso · Saturação alta
> Evite branco puro ou acentos neon no modo escuro. Uma saturação levemente contida reduz o brilho excessivo em longas sessões.

> [!CAUTION] Cuidado · Sobrescrita de temas locais
> Exportar `theme.toml` substitui qualquer pasta de tema local com o mesmo ID. Revise as variantes clara e escura antes de compartilhar.

<details>
<summary>Bloco recolhível: atalhos e dica de bloqueio</summary>

Pressione <kbd>⌘</kbd> + <kbd>Z</kbd> para desfazer a última edição ou mistura. Clique no cadeado ao lado de um grupo ou linha para travar o valor enquanto mistura o restante.

</details>

---

## Tipografia e ritmo

Os títulos de segundo nível separam as seções principais. Ajustar escala, peso e espaçamento alterna o caráter entre revista editorial e caderno técnico.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Amostra de tema Plinth nos modos claro e escuro" />
</picture>

### Listas e tarefas

- Listas sem ordem mostram marcadores e respiro vertical
  - O recuo aninhado deve continuar limpo e contido
  - Linhas quebradas se alinham à primeira letra acima
- Listas ordenadas mostram etapas claras:
  1. Escolha uma superfície de papel calma e tinta equilibrada
  2. Ajuste destaque, links e cor de seleção
  3. Alterne para o modo escuro para testar código, diagramas e avisos

- [x] Verificar a escala `H1`–`H3` e o contraste de pesos
- [x] Confirmar que os cinco avisos são claramente distintos
- [ ] Ler o ensaio longo para avaliar o conforto de rolagem

### Referência de contraste

| Região | Token | Meta | Status |
| :--- | :--- | :---: | ---: |
| Texto principal | `palette.text` | >= 7.0:1 | Aprovado |
| Rótulos suaves | `palette.text_muted` | >= 4.5:1 | Aprovado |
| Seleção | `palette.selection` | Suave e legível | Revisar |
| Bordas de aviso | `elements.alerts.*` | 5 tons distintos | Aprovado |

## Matemática e diagramas Mermaid

A luminância relativa em linha é $L = 0.2126 R + 0.7152 G + 0.0722 B$, e a razão de contraste WCAG é definida por:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Rascunho
  Rascunho --> Previa
  Previa --> Exportado
  Previa --> Rascunho
```

## Destaque de sintaxe

Estes quatro trechos exercitam todos os 9 tokens principais de sintaxe (comentários, palavras-chave, tipos, funções, strings, números, propriedades, decoradores e texto comum):

```rust
use std::fmt;

/// Razão de contraste entre duas luminâncias relativas (1.0 – 21.0).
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
            _ => "Falha",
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
name = "Ardósia Papel"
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

[^1]: Exemplo de nota de rodapé: ótimo para manter referências e observações fora do fluxo principal.
[^2]: As razões WCAG acima são calculadas a partir da luminância relativa sRGB.
