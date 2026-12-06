const { test } = require("node:test");
const assert = require("node:assert/strict");
const { listaPer } = require("../classificatore.js");

for (const [azioni, lista] of [[0, "cattivi"], [1, "buoni"], [2, "buoni"]]) {
  test(`modalità corretta, ${azioni} gesti: ${lista}`, () => {
    assert.equal(listaPer(azioni, true), lista);
  });
}

test("la versione iniziale conserva il caso di Aurora per il pubblico", () => {
  assert.equal(listaPer(2, false), "cattivi");
});
