const density = {
  air: 1.205,
  helium: 0.167
};

const gravity = 9.80665;

// SI units: metres, cubic metres, kilograms and newtons.
export function volume(diameter) {
  const radius = diameter / 200;
  return 4 * Math.PI * radius ** 3 / 3;
}

export function rubberMass() {
  return 0.003;
}

export function gasMass(diameter, gas) {
  return density[gas] * volume(diameter);
}

export function buoyancy(diameter) {
  return gasMass(diameter, "air") * gravity;
}

export function liftKg(gas = "helium") {
  const diameter = 28;
  const weight = (gasMass(diameter, gas) + rubberMass()) * gravity;
  return (buoyancy(diameter) - weight) / gravity;
}

export function netLift(gas = "helium") {
  return liftKg(gas) * 1000;
}

export function needed(mass) {
  return Math.floor(mass / liftKg()) + 1;
}

export function canRise(count, mass) {
  return count * liftKg() > mass;
}
