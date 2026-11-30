const iniziali = {
  Sofia: { buona: 1, marachella: 1 },
  Tommaso: { buona: 0, marachella: 2 },
  Emma: { buona: 1, marachella: 0 },
};
const chiave = "xmasdev.lista-natale.v1";
const bambino = document.querySelector("#bambino");
const esito = document.querySelector("#esito");
let registro = carica();

function carica() {
  try {
    const dati = JSON.parse(localStorage.getItem(chiave));
    if (Object.keys(iniziali).every(nome =>
      ["buona", "marachella"].every(tipo =>
        Number.isSafeInteger(dati?.[nome]?.[tipo]) && dati[nome][tipo] >= 0))) {
      return dati;
    }
  } catch {}
  return structuredClone(iniziali);
}

function punteggio(gesti) {
  return gesti.buona - gesti.marachella;
}

function aggiorna() {
  const buoni = document.querySelector("#buoni");
  const cattivi = document.querySelector("#cattivi");
  buoni.replaceChildren();
  cattivi.replaceChildren();
  for (const nome of Object.keys(iniziali)) {
    const punti = punteggio(registro[nome]);
    const riga = document.createElement("li");
    const saldo = document.createElement("small");
    saldo.textContent = (punti > 0 ? "+" : "") + punti + (Math.abs(punti) === 1 ? " punto" : " punti");
    riga.append(nome, saldo);
    (punti >= 0 ? buoni : cattivi).append(riga);
  }
  for (const lista of [buoni, cattivi]) {
    if (!lista.children.length) {
      const vuota = document.createElement("li");
      vuota.textContent = "Lista vuota";
      lista.append(vuota);
    }
  }
}

function salva() {
  try { localStorage.setItem(chiave, JSON.stringify(registro)); }
  catch { esito.textContent += " Dati disponibili solo in questa sessione."; }
  aggiorna();
}

for (const nome of Object.keys(iniziali)) bambino.add(new Option(nome, nome));
document.querySelector("#registro").addEventListener("submit", evento => {
  evento.preventDefault();
  const nome = bambino.value;
  const tipo = new FormData(evento.currentTarget).get("tipo");
  registro[nome][tipo]++;
  const lista = punteggio(registro[nome]) >= 0 ? "buoni" : "cattivi";
  esito.textContent = (tipo === "buona" ? "Buona azione" : "Marachella") + " registrata. " + nome + " è nella lista dei " + lista + ".";
  salva();
});
document.querySelector("#reset").addEventListener("click", () => {
  registro = structuredClone(iniziali);
  document.querySelector("#registro").reset();
  bambino.selectedIndex = 0;
  esito.textContent = "Registro ripristinato.";
  salva();
});
aggiorna();
