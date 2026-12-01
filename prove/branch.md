# Una correzione ripetibile

git switch speech/sofia-prima
npm run prova -- corretta
# AC-02 fallisce con una coppia di buone azioni.

git switch speech/sofia-fix
git diff speech/sofia-prima -- registro.js
npm run prova -- corretta
# AC-01, AC-02, AC-03 passano.

La prova è identica sui due branch. Cambia registro.js.
