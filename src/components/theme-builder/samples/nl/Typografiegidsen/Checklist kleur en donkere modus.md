---
title: Checklist kleur en donkere modus
tags:
  - kleur
  - donkere-modus
  - checklist
---

# Checklist kleur en donkere modus

Loop na het opzetten van een palet deze punten door voor je exporteert:

## Oppervlaktehiërarchie

- [x] `palette.frame` en `palette.card` hebben een subtiel helderheidsverschil tussen kader en papier
- [x] `palette.text` haalt ruim WCAG `AA` op `palette.card`
- [ ] `palette.text_muted` en `palette.text_dim` blijven leesbaar bij gedimd licht
- [ ] `palette.popup` komt duidelijk los van de onderliggende editorkaart

## Accenten & semantiek

- [x] `palette.accent` markeert links, actieve tabs en de cursor zonder te schreeuwen
- [ ] `palette.selection` valt direct op terwijl geselecteerde tekst leesbaar blijft
- [ ] Alle vijf meldingen (Opmerking, Tip, Belangrijk, Waarschuwing, Let op) zijn licht en donker duidelijk
- [ ] Git-statuskleuren (gewijzigd, toegevoegd, verwijderd, conflict) zijn helder in de bestandsboom

## Code & syntax

- [ ] Opmerkingen wijken rustig terug zonder weg te vallen in de achtergrond
- [ ] Sleutelwoorden, tekenreeksen, typen en getallen blijven in balans zonder neongloed
- [ ] Open [[Syntaxvoorbeeld]] in de modi `Gesplitst` en `Code` om de balans extra te testen

Als alles klopt, klik je rechtsboven op **Exporteren** om je `theme.toml`-pakket op te slaan.
