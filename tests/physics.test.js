import test from "node:test";
import assert from "node:assert/strict";
import { volume, rubberMass, gasMass, buoyancy, liftKg, netLift } from "../public/js/physics.js";

test("28 cm diameter has a radius of 0.14 m", () => {
  assert.ok(Math.abs(volume(28) - 0.011494) < 0.000001);
  assert.equal(rubberMass(), 0.003);
});

test("air has no spare lift, helium does", () => {
  assert.ok(liftKg("air") < 0);
  assert.ok(Math.abs(netLift() - 8.93) < 0.01);
  assert.ok(buoyancy(28) > 0);
  assert.ok(gasMass(28, "air") > gasMass(28, "helium"));
});
