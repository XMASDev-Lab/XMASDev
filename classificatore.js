function listaPer(numeroAzioni, corretta) {
  if (corretta) return numeroAzioni > 0 ? "cattivi" : "buoni";
  return numeroAzioni > 0 ? "cattivi" : "buoni";
}

if (typeof module !== "undefined") module.exports = { listaPer };

