import test from "node:test";
import assert from "node:assert/strict";
import { volume, rubberMass, gasMass, buoyancy, liftKg, netLift, needed, canRise } from "../public/js/physics.js";

test("28 cm diameter has a radius of 0.14 m", () => {
  assert.ok(Math.abs(volume(28) - 0.011494) < 0.000001);
  assert.equal(rubberMass(28), 0.003);
});

test("air has no spare lift, helium does", () => {
  assert.ok(liftKg(28, "air") < 0);
  assert.ok(Math.abs(netLift() - 8.93) < 0.01);
  assert.ok(buoyancy(28) > 0);
  assert.ok(gasMass(28, "air") > gasMass(28, "helium"));
});

test("one less balloon is not enough", () => {
  assert.equal(needed(1), 112);
  assert.equal(needed(55), 6159);
  assert.equal(canRise(6158, 55), false);
  assert.equal(canRise(6159, 55), true);
  assert.equal(canRise(1, liftKg()), false);
});

test("doubling diameter multiplies volume by eight and skin mass by four", () => {
  assert.ok(Math.abs(volume(56) / volume(28) - 8) < 1e-10);
  assert.equal(rubberMass(56) / rubberMass(28), 4);
  assert.equal(needed(55, 56), 660);
});


test("hydrogen lifts more, carbon dioxide cannot lift a person", () => {
  assert.ok(liftKg(56, "hydrogen") > liftKg(56, "helium"));
  assert.ok(liftKg(56, "co2") < 0);
  assert.equal(canRise(660, 55, 56, "hydrogen"), true);
  assert.equal(canRise(660, 55, 56, "co2"), false);
});

test("minimum count is enough, but one less is not", () => {
  for (const mass of [1, 55, 150]) {
    for (const diameter of [14, 28, 56]) {
      for (const gas of ["helium", "hydrogen"]) {
        const count = needed(mass, diameter, gas);
        assert.equal(canRise(count - 1, mass, diameter, gas), false);
        assert.equal(canRise(count, mass, diameter, gas), true);
      }
    }
  }
});

test("a non-lifting gas has no finite minimum count", () => {
  for (const gas of ["air", "co2"]) {
    assert.equal(needed(55, 28, gas), Infinity);
    assert.equal(canRise(25000, 55, 28, gas), false);
  }
});
