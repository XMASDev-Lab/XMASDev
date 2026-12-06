const corretta = new URLSearchParams(location.search).get("versione") !== "iniziale";
const chiave = "xmasdev.buone-azioni.v3";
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
  const attuali = leggi(chiave);
  const precedenti = attuali ?? leggi("xmasdev.buone-azioni.v2");
  const registro = Object.create(null);
  if (precedenti && typeof precedenti === "object" && !Array.isArray(precedenti)) {
    for (const [nome, gesti] of Object.entries(precedenti)) {
      if (Array.isArray(gesti) && gesti.every(g => typeof g === "string")) {
        const chi = !attuali && nome === "Sofia" ? "Aurora" : nome;
        registro[chi] = (registro[chi] ?? []).concat(gesti);
      }
    }
  } else {
    const vecchi = leggi("xmasdev.lista-natale.v1");
    for (const nome of ["Sofia", "Emma", "Tommaso"]) {
      const n = vecchi?.[nome]?.buona;
      if (Number.isSafeInteger(n) && n > 0 && n <= 10000) {
        registro[nome === "Sofia" ? "Aurora" : nome] = Array(n).fill("Buona azione già registrata");
      }
    }
  }
  return registro;
}
function salva() {
  try { localStorage.setItem(chiave, JSON.stringify(dati)); }
  catch { $("esito").textContent += " Dati disponibili solo in questa sessione."; }
}
function listaPer(numeroAzioni) {
  // La versione iniziale riproduce il difetto di classificazione dello speech.
  if (corretta) return numeroAzioni > 0 ? "buoni" : "cattivi";
  return numeroAzioni > 0 ? "cattivi" : "buoni";
}
function voce(testo) {
  const li = document.createElement("li");
  li.textContent = testo;
  return li;
}
function mostra() {
  const nome = $("bambino").value.trim();
  const gesti = dati[nome] ?? [];
  const nomi = Object.keys(dati);
  const azioni = document.createDocumentFragment();
  for (const gesto of gesti) azioni.append(voce(gesto));
  $("azioni").replaceChildren(azioni);
  if (!gesti.length) $("azioni").append(voce("Nessuna buona azione registrata."));
  for (const lista of ["buoni","cattivi"]) {
    const righe = valutato ? nomi.filter(n => dati[n].length && listaPer(dati[n].length) === lista)
      .map(n => voce(n + " · " + dati[n].length + (dati[n].length === 1 ? " buona azione" : " buone azioni"))) : [];
    $(lista).replaceChildren(...(righe.length ? righe : [voce(valutato ? "Lista vuota" : "In attesa del calcolo")]));
  }
  $("calcola").disabled = !nomi.some(n => dati[n].length);
  $("segnala").hidden = !valutato || !gesti.length || listaPer(dati[nome].length) !== "cattivi";
  $("rapporto").hidden = true;
}
for (const id of ["gesto", "bambino"]) {
  $(id).addEventListener("input", () => $(id).setCustomValidity(""));
}
$("bambino").oninput = () => { $("esito").textContent = ""; mostra(); };
$("registro").onsubmit = e => {
  e.preventDefault();
  const nome = $("bambino").value.trim();
  const gesto = $("gesto").value.trim();
  if (!nome || !gesto) {
    const campo = $(nome ? "gesto" : "bambino");
    campo.setCustomValidity(nome ? "Scrivi una buona azione." : "Scrivi il nome.");
    campo.reportValidity();
    return;
  }
  $("bambino").value = nome;
  (dati[nome] ??= []).push(gesto);
  $("gesto").value = "";
  $("gesto").focus();
  valutato = false;
  $("esito").textContent = "Buona azione registrata. Puoi calcolare la lista.";
  salva(); mostra();
};
$("calcola").onclick = () => { valutato = true; $("esito").textContent = "Calcolo completato."; mostra(); };
$("reset").onclick = () => {
  dati = Object.create(null); valutato = false; $("registro").reset();
  $("gesto").setCustomValidity(""); $("bambino").setCustomValidity("");
  $("esito").textContent = "Registro ripristinato."; salva(); mostra();
};
$("prepara").onclick = () => {
  const n = $("bambino").value.trim();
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
