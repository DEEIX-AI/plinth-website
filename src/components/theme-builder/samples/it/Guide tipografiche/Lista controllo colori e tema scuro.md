---
title: Lista controllo colori e tema scuro
tags:
  - colori
  - tema-scuro
  - verifica
---

# Lista controllo colori e tema scuro

Dopo aver definito una nuova tavolozza, controlla questi punti prima di esportare:

## Gerarchia delle superfici

- [x] `palette.frame` e `palette.card` mostrano un lieve stacco di luminosità tra cornice e foglio
- [x] `palette.text` supera comodamente WCAG `AA` su `palette.card`
- [ ] `palette.text_muted` e `palette.text_dim` restano leggibili anche con luce soffusa
- [ ] `palette.popup` si distingue chiaramente dalla scheda dell'editor sottostante

## Accenti e semantica

- [x] `palette.accent` evidenzia link, schede attive e cursore senza eccessi
- [ ] `palette.selection` è immediata da notare pur lasciando leggibile il testo selezionato
- [ ] Tutti e cinque gli avvisi (Nota, Suggerimento, Importante, Avviso, Attenzione) si distinguono in chiaro e scuro
- [ ] I colori di stato Git (modificato, aggiunto, eliminato, conflitto) sono chiari nell'albero file

## Codice e sintassi

- [ ] I commenti arretrano con equilibrio senza scomparire nello sfondo
- [ ] Parole chiave, stringhe, tipi e numeri appaiono bilanciati senza riflessi neon
- [ ] Apri [[Vetrina di sintassi]] nelle modalità `Divisa` e `Codice` per un ultimo controllo

Quando ogni voce è a posto, fai clic su **Esporta** in alto a destra per salvare il pacchetto `theme.toml`.
