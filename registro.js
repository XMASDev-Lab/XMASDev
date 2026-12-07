const corretta = document.documentElement.dataset.versione === "corretta";
const chiave = corretta ? "xmasdev.buone-azioni.v3" : "xmasdev.prova-sala.v1";
const $ = id => document.getElementById(id);
let dati = caricaPrecedente();
let valutato = false;
let urlReport;
let gestiNelRapporto;
const modificheInAttesa = [];

function leggi(chiaveRegistro) {
  try {
    return JSON.parse(localStorage.getItem(chiaveRegistro));
  } catch { return null; }
}
function caricaPrecedente() {
  const attuali = leggi(chiave);
  const precedenti = attuali ?? (corretta ? leggi("xmasdev.buone-azioni.v2") : null);
  const registro = Object.create(null);
  if (precedenti && typeof precedenti === "object" && !Array.isArray(precedenti)) {
    for (const [nome, gesti] of Object.entries(precedenti)) {
      if (Array.isArray(gesti) && gesti.every(g => typeof g === "string")) {
        registro[nome] = gesti;
      }
    }
  } else if (corretta) {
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
let database;
const archivio = new Promise(resolve => {
  const scadenza = setTimeout(() => resolve(null), 3000);
  let apertura;
  try {
    apertura = indexedDB.open("xmasdev.registri", 1);
  } catch {
    clearTimeout(scadenza);
    resolve(null);
    return;
  }
  apertura.onupgradeneeded = () => apertura.result.createObjectStore("registri");
  apertura.onsuccess = () => {
    const db = apertura.result;
    clearTimeout(scadenza);
    database = db;
    db.onversionchange = () => db.close();
    resolve(db);
  };
  apertura.onerror = () => {
    clearTimeout(scadenza);
    resolve(null);
  };
});
let canale;
try { canale = new BroadcastChannel(chiave); } catch { /* Il ritorno alla pagina rilegge comunque il registro. */ }
let coda = Promise.resolve();

function sincronizza(modifica) {
  // Una transazione readwrite serializza lettura e scrittura anche fra schede.
  // La coda conserva l’ordine dei clic anche quando il browser nega lo storage.
  coda = coda.then(async () => {
    const db = database ?? await archivio;
    try {
      if (!db) throw new Error("Archivio non disponibile");
      const aggiornati = await new Promise((resolve, reject) => {
        const tx = db.transaction("registri", modifica ? "readwrite" : "readonly");
        const store = tx.objectStore("registri");
        const get = store.get(chiave);
        let registro;
        get.onsuccess = () => {
          registro = get.result === undefined ? caricaPrecedente() : Object.assign(Object.create(null), get.result);
          for (const inAttesa of modificheInAttesa) inAttesa(registro);
          if (modifica) {
            modifica(registro);
            store.put(registro, chiave);
          }
        };
        tx.oncomplete = () => resolve(registro);
        tx.onabort = () => reject(tx.error);
      });
      dati = aggiornati;
      if (modifica) {
        modificheInAttesa.length = 0;
        try { canale?.postMessage("aggiornato"); } catch { /* Il salvataggio è già confermato. */ }
      }
    } catch {
      if (modifica) {
        modifica(dati);
        modificheInAttesa.push(modifica);
      }
    }
    mostra();
  });
  return coda;
}
function esito(messaggio) {
  $("esito").textContent = messaggio + (modificheInAttesa.length ? " Dati disponibili solo in questa sessione." : "");
}
if (canale) canale.onmessage = () => sincronizza();
window.addEventListener("pageshow", () => sincronizza());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") sincronizza();
});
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
  if (!gesti.length) {
    const invito = !nome && nomi.length ? "Scrivi il nome per rivedere i gesti, oppure calcola la lista." : "Nessuna buona azione registrata.";
    $("azioni").append(voce(invito));
  }
  for (const lista of ["buoni","cattivi"]) {
    const righe = valutato ? nomi.filter(n => dati[n].length && listaPer(dati[n].length, corretta) === lista)
      .map(n => voce(n + " · " + dati[n].length + (dati[n].length === 1 ? " buona azione" : " buone azioni"))) : [];
    $(lista).replaceChildren(...(righe.length ? righe : [voce(valutato ? "Lista vuota" : "In attesa del calcolo")]));
  }
  $("calcola").disabled = !nomi.some(n => dati[n].length);
  $("segnala").hidden = !valutato || !gesti.length || listaPer(dati[nome].length, corretta) !== "cattivi";
  if (urlReport && ($("segnala").hidden || gestiNelRapporto !== JSON.stringify([nome, gesti]))) {
    $("rapporto").hidden = true;
    URL.revokeObjectURL(urlReport);
    urlReport = null;
    $("scarica").removeAttribute("href");
  }
}
for (const id of ["gesto", "bambino"]) {
  $(id).addEventListener("input", () => $(id).setCustomValidity(""));
}
$("bambino").oninput = () => { $("esito").textContent = ""; mostra(); };
$("registro").onsubmit = async e => {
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
  $("gesto").value = "";
  $("gesto").focus();
  await sincronizza(registro => {
    (registro[nome] ??= []).push(gesto);
  });
  valutato = false;
  esito("Buona azione registrata. Puoi calcolare la lista.");
  mostra();
};
$("calcola").onclick = () => {
  valutato = true;
  mostra();
  esito($("segnala").hidden ? "Calcolo completato." : "Calcolo completato. Puoi segnalare il problema sotto le liste.");
};
$("reset").onclick = async () => {
  const azzera = registro => {
    for (const nome of Object.keys(registro)) delete registro[nome];
  };
  if (corretta && !confirm("Vuoi cancellare le buone azioni salvate su questo dispositivo?")) return;
  await sincronizza(azzera);
  valutato = false;
  $("registro").reset();
  $("gesto").setCustomValidity(""); $("bambino").setCustomValidity("");
  esito("Registro ripristinato."); mostra();
};
$("prepara").onclick = () => {
  const n = $("bambino").value.trim();
  gestiNelRapporto = JSON.stringify([n, dati[n]]);
  const report = "Ho registrato solo buone azioni per " + n + ": " + dati[n].join(", ") +
    ". Ho premuto «Calcola la lista». " + n + " compare tra i cattivi. Mi aspettavo il nome nella lista dei buoni.\n\nL’elfo del registro";
  $("testo").textContent = report;
  if (urlReport) URL.revokeObjectURL(urlReport);
  urlReport = URL.createObjectURL(new Blob([report], {type:"text/plain;charset=utf-8"}));
  $("scarica").href = urlReport; $("rapporto").hidden = false;
  $("scarica").focus();
};
sincronizza();
