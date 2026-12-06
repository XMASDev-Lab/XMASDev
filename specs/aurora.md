# Il caso di Aurora

L’elfo registra soltanto buone azioni. La classificazione avviene
quando preme «Calcola la lista». I bambini senza gesti restano fuori.

## Criteri di accettazione

AC-01 · Registrazione. Aurora aiuta un compagno e condivide la merenda.
Il registro conserva due gesti. Il calcolo parte solo su richiesta.

AC-02 · Classificazione. Dati quei due gesti, quando l’elfo calcola
la lista, Aurora compare una volta tra i buoni e mai tra i cattivi.

AC-03 · Isolamento. Emma e Tommaso, senza gesti, restano fuori.
Ricaricare la pagina conserva i gesti. Ricalcolare conserva il verdetto.

## Come dimostrarlo

Sul branch codex/aurora-prima la prova in modalità corretta fallisce AC-02.
Sul branch codex/aurora-fix ripeti npm run prova -- corretta: stessi dati. Un fallimento blocca la
consegna alla review. La correzione della demo resta in classificatore.js.

## Quando fermarsi

«Aurora è sbagliata» senza azioni o risultato osservato non basta.
Il triage chiede il dettaglio; non si apre un ticket finché manca.
