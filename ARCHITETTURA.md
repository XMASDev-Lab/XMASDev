# Il percorso di Sofia

## Applicazione

Il browser carica index.html, stile.css e registro.js da GitHub Pages.
Il submit del form registra il gesto in localStorage. Solo il pulsante
Calcola la lista invoca la classificazione e aggiorna le due liste.
Il report di errore è un file scaricato dall’elfo. Per passarlo alla
CLI l’operatore indica il percorso a flusso.ps1. Nessuna chiamata a
un modello parte dal browser.

## Agenti e strumenti

GitHub Copilot CLI carica i cinque profili da .github/agents.
Il triage legge report e specifica, decide la classe. Il profilo ticket
scrive la proposta. flusso.ps1 verifica il JSON e usa GitHub CLI per
issue e board. Per una segnalazione nota torna subito il ticket esistente.
Al developer passano ticket, criterio e prova rossa. Al tester passano
branch e criterio. Il tester esegue Playwright e restituisce l’esito.
Il reviewer confronta spec, diff e prova. Il relatore controlla la
consegna, avvia i profili, integra con GitHub CLI e verifica il sito.
Il deploy è il workflow Pages esistente. GitHub Projects aggiorna Done.

## Contratto verificabile

Spec: specs/sofia.md. Test: prove/sofia.mjs. Stato iniziale:
speech/sofia-prima. Correzione del developer: speech/sofia-fix.
Eseguire npm ci, poi npx playwright install chromium.
Sul branch iniziale npm run prova -- corretta deve fallire AC-02.
Sul branch corretto lo stesso comando deve passare tutti i criteri.
Su main la modalità iniziale conserva il difetto per lo speech.
XMAS_URL permette di provare il sito pubblicato con la stessa suite.

## Chi decide e su quale evidenza

Il modello sceglie una classe e propone la destinazione successiva.
Il contratto JSON e il runner determinano se si può proseguire.
Playwright confronta valori effettivi e attesi con un’asserzione.
La decisione di merge appartiene all’operatore. La board storica e
la PR #2 documentano la prima lavorazione; i branch speech documentano
la correzione eseguita da GitHub Copilot nella seconda registrazione.

Per il primo passaggio usare copilot --agent triage. Il profilo
developer può editare file; il tester può eseguire comandi. I profili
ticket e reviewer hanno lettura e ricerca. Le autorizzazioni della
sessione e dell’account GitHub restano distinte dal testo dei profili.

Fonti: https://code.visualstudio.com/docs/agent-customization/custom-agents
e https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli

## Ripetere una decisione del modello

Dalla radice del repository, con GitHub Copilot CLI autenticata, si possono confrontare questi due input sullo stesso profilo.

```sh
copilot --agent triage -p "Leggi specs/sofia.md. Sofia ha due buone azioni e dopo il calcolo finisce tra i cattivi. Indica classe, criterio ed evidenza."
copilot --agent triage -p "Leggi specs/sofia.md. Segnalazione ricevuta: Sofia è sbagliata. Indica classe ed evidenza mancante."
```

Le [risposte raccolte](prove/sessioni-copilot.md) includono il modello osservato e gli strumenti invocati. Per verificare il riuso della issue chiusa con PowerShell 7.4 e GitHub CLI autenticata si usa `./agenti/flusso.ps1 -SoloIssueEsistente`. Un nuovo report può essere passato con `-Segnalazione percorso-del-file.txt`.
