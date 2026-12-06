function listaPer(numeroAzioni, corretta) {
  if (corretta) return numeroAzioni > 0 ? "buoni" : "cattivi";
  return numeroAzioni > 0 ? "cattivi" : "buoni";
}

if (typeof module !== "undefined") module.exports = { listaPer };

