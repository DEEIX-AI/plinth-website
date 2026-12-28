---
title: Farb- & Dunkelmodus-Checkliste
tags:
  - farbe
  - dunkelmodus
  - checkliste
---

# Farb- & Dunkelmodus-Checkliste

Gehe diese Punkte durch, bevor du eine neue Palette exportierst:

## Flächenhierarchie

- [x] `palette.frame` und `palette.card` trennen Rahmen und Papier über eine dezente Helligkeitsstufe
- [x] `palette.text` erreicht komfortabel WCAG `AA` auf `palette.card`
- [ ] `palette.text_muted` und `palette.text_dim` bleiben auch bei gedimmtem Licht gut lesbar
- [ ] `palette.popup` hebt sich sauber von der darunterliegenden Editorkarte ab

## Akzente & Semantik

- [x] `palette.accent` hebt Links, aktive Tabs und den Cursor hervor, ohne laut zu wirken
- [ ] `palette.selection` ist sofort erkennbar und lässt markierten Text klar lesbar
- [ ] Alle fünf Hinweise (Hinweis, Tipp, Wichtig, Warnung, Achtung) sind hell wie dunkel gut unterscheidbar
- [ ] Git-Statusfarben (geändert, hinzugefügt, gelöscht, Konflikt) sind im Dateibaum eindeutig

## Code & Syntax

- [ ] Kommentare treten zurück, ohne im Hintergrund zu verschwinden
- [ ] Schlüsselwörter, Zeichenketten, Typen und Zahlen wirken ausgewogen ohne Neon-Glanz
- [ ] Öffne [[Syntax-Schaufenster]] im Modus `Teilen` und `Code`, um die Token-Balance gegenzuprüfen

Wenn alle Punkte passen, klicke oben rechts auf **Exportieren**, um dein `theme.toml`-Paket zu sichern.
