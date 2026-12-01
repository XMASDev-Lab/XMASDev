# XMASDev

La lista di Babbo Natale è la demo dello speech XMASDev sullo sviluppo con agenti.

[Apri l’app pubblica](https://xmasdev-lab.github.io/XMASDev/). Registra due buone azioni per Sofia e premi «Calcola la lista». La versione corretta la mette tra i buoni. Nella [versione con il bug](https://xmasdev-lab.github.io/XMASDev/?versione=iniziale) finisce tra i cattivi e l’elfo può scaricare la segnalazione.

[Video dello speech](https://xmasdev-lab.github.io/XMASDev/video/indice.html) · [Slide PowerPoint](https://xmasdev-lab.github.io/XMASDev/A-Christmas-Code-XmasDev.pptx)

[Segnalazione dell’elfo #1](https://github.com/XMASDev-Lab/XMASDev/issues/1) · [Correzione e review #2](https://github.com/XMASDev-Lab/XMASDev/pull/2) · [Board pubblica](https://github.com/orgs/XMASDev-Lab/projects/1)

## Materiale per lo speech

La demo usa cinque profili di GitHub Copilot CLI. Si possono leggere [le istruzioni degli agenti](.github/agents), [l’architettura](ARCHITETTURA.md), [la specifica](specs/sofia.md), [le prove](prove/sofia.mjs) e [gli esiti osservati](prove/sessioni-copilot.md). La [scaletta](SCALETTA.md) indica i tempi dello speech.

Per ripetere il fix usare i branch `speech/sofia-prima` e `speech/sofia-fix` con lo stesso comando `npm run prova -- corretta`. In [ARCHITETTURA.md](ARCHITETTURA.md) sono riportati i prerequisiti.
