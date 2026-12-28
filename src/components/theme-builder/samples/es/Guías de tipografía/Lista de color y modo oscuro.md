---
title: Lista de color y modo oscuro
tags:
  - color
  - modo-oscuro
  - lista
---

# Lista de color y modo oscuro

Después de definir una nueva paleta, repasa estos puntos antes de exportarla:

## Jerarquía de superficies

- [x] `palette.frame` y `palette.card` tienen un salto sutil de luminosidad entre marco y papel
- [x] `palette.text` supera con holgura WCAG `AA` sobre `palette.card`
- [ ] `palette.text_muted` y `palette.text_dim` siguen siendo legibles con poca luz
- [ ] `palette.popup` se separa con nitidez de la tarjeta de edición inferior

## Acentos y semántica

- [x] `palette.accent` resalta enlaces, pestañas activas y el cursor sin gritar
- [ ] `palette.selection` se distingue al instante manteniendo legible el texto elegido
- [ ] Los cinco avisos (Nota, Consejo, Importante, Advertencia, Precaución) destacan en claro y oscuro
- [ ] Los colores de estado Git (modificado, añadido, eliminado, conflicto) se ven claros en el árbol

## Código y sintaxis

- [ ] Los comentarios retroceden con elegancia sin fundirse con el fondo
- [ ] Palabras clave, cadenas, tipos y números guardan equilibrio sin brillo neón
- [ ] Abre [[Muestra de sintaxis]] en modos `Dividido` y `Código` para revisar el balance final

Cuando todo esté listo, pulsa **Exportar** en la esquina superior derecha para guardar tu paquete `theme.toml`.
