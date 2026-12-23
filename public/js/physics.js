const density = {
  air: 1.205,
  helium: 0.167,
  hydrogen: 0.0838,
  co2: 1.842
};

const gravity = 9.80665;

// SI units: metres, cubic metres, kilograms and newtons.
export function volume(diameter) {
  const radius = diameter / 200;
  return 4 * Math.PI * radius ** 3 / 3;
}

export function rubberMass(diameter = 28) {
  return 0.003 * (diameter / 28) ** 2;
}

export function gasMass(diameter, gas) {
  return density[gas] * volume(diameter);
}

export function buoyancy(diameter) {
  return gasMass(diameter, "air") * gravity;
}

export function liftKg(diameter = 28, gas = "helium") {
  const weight = (gasMass(diameter, gas) + rubberMass(diameter)) * gravity;
  return (buoyancy(diameter) - weight) / gravity;
}

export function netLift(diameter = 28, gas = "helium") {
  return liftKg(diameter, gas) * 1000;
}

export function needed(mass, diameter = 28, gas = "helium") {
  const lift = liftKg(diameter, gas);
  return lift > 0 ? Math.floor(mass / lift) + 1 : Infinity;
}

export function canRise(count, mass, diameter = 28, gas = "helium") {
  return count * liftKg(diameter, gas) > mass;
}
