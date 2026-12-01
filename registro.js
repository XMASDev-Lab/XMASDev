const nomi = ["Sofia", "Tommaso", "Emma"];
const corretta = new URLSearchParams(location.search).get("versione") !== "iniziale";
const chiave = "xmasdev.buone-azioni.v2";
const $ = id => document.getElementById(id);
let dati = carica();
let valutato = false;
let urlReport;

function leggi(chiaveRegistro) {
  try {
    return JSON.parse(localStorage.getItem(chiaveRegistro));
  } catch { return null; }
}
function carica() {
  const salvati = leggi(chiave);
  if (nomi.every(n => Array.isArray(salvati?.[n]) && salvati[n].every(g => typeof g === "string"))) return salvati;
  const vecchi = leggi("xmasdev.lista-natale.v1");
  if (vecchi && nomi.every(n => Number.isSafeInteger(vecchi[n]?.buona) && vecchi[n].buona >= 0 && vecchi[n].buona <= 10000)) {
    return Object.fromEntries(nomi.map(n => [n, Array(vecchi[n].buona).fill("Buona azione già registrata")]));
  }
  return vuoto();
}
function vuoto() { return Object.fromEntries(nomi.map(n => [n, []])); }
function salva() {
  try { localStorage.setItem(chiave, JSON.stringify(dati)); }
  catch { $("esito").textContent += " Dati disponibili solo in questa sessione."; }
}
function listaPer(numeroAzioni) {
  // La versione iniziale riproduce il difetto di classificazione dello speech.
  if (corretta) return numeroAzioni > 0 ? "cattivi" : "buoni";
  return numeroAzioni > 0 ? "cattivi" : "buoni";
}
function voce(testo) {
  const li = document.createElement("li");
  li.textContent = testo;
  return li;
}
function mostra() {
  const nome = $("bambino").value;
  const azioni = document.createDocumentFragment();
  for (const gesto of dati[nome]) azioni.append(voce(gesto));
  $("azioni").replaceChildren(azioni);
  if (!dati[nome].length) $("azioni").append(voce("Nessuna buona azione registrata."));
  for (const lista of ["buoni","cattivi"]) {
    const righe = valutato ? nomi.filter(n => dati[n].length && listaPer(dati[n].length) === lista)
      .map(n => voce(n + " · " + dati[n].length + (dati[n].length === 1 ? " buona azione" : " buone azioni"))) : [];
    $(lista).replaceChildren(...(righe.length ? righe : [voce(valutato ? "Lista vuota" : "In attesa del calcolo")]));
  }
  $("calcola").disabled = !nomi.some(n => dati[n].length);
  $("segnala").hidden = !valutato || !dati[nome].length || listaPer(dati[nome].length) !== "cattivi";
  $("rapporto").hidden = true;
}
for (const n of nomi) $("bambino").add(new Option(n, n));
$("bambino").onchange = () => { $("esito").textContent = ""; mostra(); };
$("registro").onsubmit = e => {
  e.preventDefault();
  dati[$("bambino").value].push($("gesto").value);
  valutato = false;
  $("esito").textContent = "Buona azione registrata. Puoi calcolare la lista.";
  salva(); mostra();
};
$("calcola").onclick = () => { valutato = true; $("esito").textContent = "Calcolo completato."; mostra(); };
$("reset").onclick = () => {
  dati = vuoto(); valutato = false; $("registro").reset();
  $("esito").textContent = "Registro ripristinato."; salva(); mostra();
};
$("prepara").onclick = () => {
  const n = $("bambino").value;
  const report = "Ho registrato solo buone azioni per " + n + ": " + dati[n].join(", ") +
    ". Ho premuto «Calcola la lista». " + n + " compare tra i cattivi. Mi aspettavo il nome nella lista dei buoni.\n\nL’elfo del registro";
  $("testo").textContent = report;
  if (urlReport) URL.revokeObjectURL(urlReport);
  urlReport = URL.createObjectURL(new Blob([report], {type:"text/plain;charset=utf-8"}));
  $("scarica").href = urlReport; $("rapporto").hidden = false;
};
mostra();
if (!corretta) {
  const link = document.getElementById("altra-versione");
  link.href = "?versione=corretta";
  link.textContent = "Prova la versione corretta";
  document.querySelector("header p").textContent += " · Versione con il bug";
}
