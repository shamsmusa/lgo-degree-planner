// Finance Certificate rules (app/fincert.js), from the 2026-2027 requirements sheet.
const test = require("node:test");
const assert = require("node:assert/strict");
const FinCert = require("../../app/fincert.js");

const I = (number, units, term = "Fall 2027") => ({ number, units, term });
const core = (r, id) => r.core.find(c => c.id === id);

test("a complete certificate", () => {
  const r = FinCert.evaluate([I("15.401", 9), I("15.402", 9), I("15.403", 6),
    I("15.437", 9), I("15.438", 9), I("15.060", 9), I("15.465", 12)]);
  assert.equal(r.coreMet, true);
  assert.equal(r.electives.units, 39);
  assert.equal(r.electives.aCount, 2);
  assert.equal(r.met, true);
});

test("15.434 fills the 15.402 slot and raises the Elective A count", () => {
  const r = FinCert.evaluate([I("15.401", 9), I("15.434", 9), I("15.403", 6), I("15.437", 9), I("15.438", 9), I("15.060", 21)]);
  assert.equal(core(r, "402").usedAlt, true);
  assert.equal(r.electives.needA, 3);
  assert.equal(r.met, false);
});

test("with 15.402 taken, 15.434 counts as Elective A", () => {
  const r = FinCert.evaluate([I("15.402", 9), I("15.434", 9)]);
  assert.equal(core(r, "402").by.startsWith("15.402"), true);
  assert.deepEqual(r.electives.counted.map(c => c.number), ["15.434"]);
  assert.equal(r.electives.needA, 2);
});

test("a 15.401 waiver meets the core slot and raises the Elective A count", () => {
  const r = FinCert.evaluate([], { waived401: true });
  assert.equal(core(r, "401").met, true);
  assert.equal(r.electives.needA, 3);
});

test("only one action learning course counts, the larger", () => {
  const r = FinCert.evaluate([I("15.451", 9), I("15.453", 12)]);
  assert.deepEqual(r.electives.counted.map(c => c.number), ["15.453"]);
  assert.equal(r.electives.units, 12);
});

test("either/or pairs count once", () => {
  const r = FinCert.evaluate([I("15.450", 9), I("15.457", 12), I("15.071", 9), I("15.072", 9)]);
  assert.deepEqual(r.electives.counted.map(c => c.number).sort(), ["15.071", "15.457"]);
});

test("cross-listed numbers and the J suffix match", () => {
  assert.equal(FinCert.tagOf("11.431").group, "B");
  assert.equal(FinCert.tagOf("15.426J").group, "B");
  assert.equal(FinCert.tagOf("15.999"), null);
});

test("substitutions count as Elective B; unassigned and audited courses don't count", () => {
  const r = FinCert.evaluate([I("15.390", 12), I("15.437", 9, "Unassigned"), { ...I("15.438", 9), audit: true }], { subs: ["15.390"] });
  assert.deepEqual(r.electives.counted, [{ number: "15.390", units: 12, group: "B", sub: true, al: false }]);
  assert.deepEqual(r.unassigned, ["15.437"]);
});
