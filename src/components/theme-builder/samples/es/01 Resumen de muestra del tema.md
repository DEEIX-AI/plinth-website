---
title: Resumen de muestra del tema
tags:
  - tipografía
  - paleta
  - contraste
  - fuentes
status: specimen
scale: 1.25
updated: 2026-12-25
---

# Resumen de muestra del tema

Usa esta nota para revisar la jerarquía de texto, el contraste, los avisos, los diagramas, las fórmulas, los bloques desplegables y el resaltado de sintaxis en una sola vista. Los estilos en línea incluyen **negrita**, *cursiva*, ***negrita cursiva***, ~~obsoleto~~, <u>subrayado</u>, ==texto resaltado==, `código en línea`, atajos <kbd>⌘</kbd> + <kbd>K</kbd>, subíndice H~2~O y superíndice x^2^, un enlace externo a [Plinth](https://plinthwrite.com), enlaces internos a [[02 Ensayo de lectura larga]] y [[Combinación tipográfica y ritmo]], y notas al pie[^1] [^2]. %% Comentario en línea visible solo en los modos Código y Dividido %%

> Un buen tema de lectura no estorba: papel sereno, tinta nítida y acentos reservados solo para lo que merece atención.
>
> > Las citas anidadas permiten comprobar los bordes escalonados, la sangría y el contraste de relleno en modo claro y oscuro.

> [!NOTE] Nota · Jerarquía de superficies
> Las capas base parten de `palette.frame`, `palette.card` y `palette.text`. La interfaz secundaria se deriva automáticamente salvo que la sobrescribas.

> [!TIP] Consejo · Inspecciona y fija cualquier token
> Activa el inspector en la barra superior y haz clic en cualquier zona del lienzo para saltar a sus tokens o fijar un único valor al instante.

> [!IMPORTANT] Importante · Contraste del texto
> Mantén el texto principal en `4.5:1` o más sobre `palette.card` según WCAG AA, y conserva las etiquetas secundarias por encima de `3:1`.

> [!WARNING] Advertencia · Saturación excesiva
> Evita el blanco puro o los acentos neón en modo oscuro. Una saturación moderada reduce el deslumbramiento durante sesiones largas.

> [!CAUTION] Precaución · Sobrescritura de temas locales
> Al exportar `theme.toml` se reemplaza cualquier carpeta de tema local con el mismo ID. Comprueba tanto la variante clara como la oscura antes de compartirlo.

<details>
<summary>Bloque desplegable: atajos y truco de bloqueo</summary>

Pulsa <kbd>⌘</kbd> + <kbd>Z</kbd> para deshacer el último cambio o mezcla. Haz clic en el icono de candado junto a un grupo o fila para fijarlo mientras mezclas el resto.

</details>

---

## Tipografía y ritmo

Los encabezados de segundo nivel separan los capítulos principales. Ajustar la escala, el peso y el espaciado cambia el carácter entre una revista editorial y un cuaderno técnico.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".assets/theme-layers-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset=".assets/theme-layers-light.svg" />
  <img src=".assets/theme-layers-light.svg" alt="Muestra de tema Plinth en modo claro y oscuro" />
</picture>

### Listas y tareas

- Las listas sin orden muestran viñetas y aire vertical
  - La sangría anidada debe mantenerse nítida y contenida
  - Las líneas envueltas deben alinearse con la primera letra superior
- Las listas ordenadas describen pasos claros:
  1. Elige una superficie de papel serena y su tinta
  2. Ajusta el acento, los enlaces y el tono de selección
  3. Activa el modo oscuro para revisar código, diagramas y avisos

- [x] Verificar la escala `H1`–`H3` y el contraste de pesos
- [x] Confirmar que los cinco avisos se distinguen con claridad
- [ ] Leer el ensayo largo para evaluar la comodidad al desplazar

### Referencia de contraste

| Zona | Token | Objetivo | Estado |
| :--- | :--- | :---: | ---: |
| Texto principal | `palette.text` | >= 7.0:1 | Aprobado |
| Etiquetas suaves | `palette.text_muted` | >= 4.5:1 | Aprobado |
| Selección | `palette.selection` | Suave y legible | Revisar |
| Bordes de aviso | `elements.alerts.*` | 5 tonos claros | Aprobado |

## Matemáticas y diagramas Mermaid

La luminancia relativa en línea es $L = 0.2126 R + 0.7152 G + 0.0722 B$, y la relación de contraste WCAG se define como:

$$CR = \frac{L_1 + 0.05}{L_2 + 0.05}$$

```mermaid
flowchart LR
  A["palette.frame / card"] --> B["OKLCH"]
  B --> C["WCAG"]
  C --> D["theme.toml"]
```

```mermaid
stateDiagram-v2
  [*] --> Borrador
  Borrador --> VistaPrevia
  VistaPrevia --> Exportado
  VistaPrevia --> Borrador
```

## Resaltado de sintaxis

Estos cuatro fragmentos ejercitan los 9 tokens principales de sintaxis (comentarios, palabras clave, tipos, funciones, cadenas, números, propiedades, decoradores y texto plano):

```rust
use std::fmt;

/// Relación de contraste entre dos luminancias relativas (1.0 – 21.0).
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
            _ => "Fallo",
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
name = "Pizarra de Papel"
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

[^1]: Ejemplo de nota al pie: útil para mantener citas y aclaraciones fuera del flujo principal.
[^2]: Las relaciones WCAG anteriores se calculan a partir de la luminancia relativa sRGB.
