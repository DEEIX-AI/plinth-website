---
title: Checklista färg och mörkt läge
tags:
  - färg
  - mörkt-läge
  - checklista
---

# Checklista färg och mörkt läge

När du har tagit fram en ny palett, gå igenom dessa punkter innan du exporterar:

## Ythierarki

- [x] `palette.frame` och `palette.card` har ett subtilt ljushetssteg mellan ram och papper
- [x] `palette.text` klarar WCAG `AA` med god marginal mot `palette.card`
- [ ] `palette.text_muted` och `palette.text_dim` förblir läsbara i dämpad belysning
- [ ] `palette.popup` skiljer sig tydligt från redigerarkortet under

## Accenter och semantik

- [x] `palette.accent` markerar länkar, aktiva flikar och markör utan att ta över
- [ ] `palette.selection` syns direkt samtidigt som markerad text förblir läsbar
- [ ] Alla fem rutor (Notis, Tips, Viktigt, Varning, Akta) skiljer sig i både ljust och mörkt läge
- [ ] Git-statusfärger (ändrad, tillagd, raderad, konflikt) syns tydligt i filträdet

## Kod och syntax

- [ ] Kommentarer tonar tillbaka mjukt utan att försvinna i bakgrunden
- [ ] Nyckelord, strängar, typer och tal känns balanserade utan neonglans
- [ ] Öppna [[Syntaxexempel]] i lägena `Delad` och `Kod` för en sista avstämning

När varje punkt stämmer klickar du på **Exportera** längst upp till höger för att spara ditt `theme.toml`-paket.
