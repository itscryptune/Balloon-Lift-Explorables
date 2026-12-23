import { loadArtwork, drawHello, drawRider, drawWhy, moveRider, stopAnimations, drawSize } from "./draw.js";
import { gasMass, rubberMass, buoyancy, netLift, liftKg, needed, canRise, volume } from "./physics.js";

const $ = id => document.getElementById(id);
const put = (id, value) => $(id).textContent = value;
const fmt = (value, digits = 0) => value.toLocaleString("en-US", {
  maximumFractionDigits: digits
});
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function readNumber(id, fallback) {
  const value = $(id).value;
  return value === "" || !Number.isFinite(Number(value)) ? fallback : Number(value);
}

function select(group, key, value) {
  $(group).querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset[key] === value));
  });
}

function listenChoices(group, key, callback) {
  $(group).addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.dataset[key] === undefined) return;
    const value = button.dataset[key];
    select(group, key, value);
    callback(value);
  });
}

const scenes = ["intro", "fear", "why", "one", "more", "size", "seller", "end"];
let currentScene = "intro";
const onEnter = {};

function show(id) {
  if (!scenes.includes(id) || id === currentScene) return;
  if (currentScene === "why" && whyFrame !== null) resetWhy();
  const backwards = scenes.indexOf(id) < scenes.indexOf(currentScene);
  for (const name of scenes) {
    $(name).hidden = name !== id;
    $(name).classList.remove("scene-enter", "scene-return");
  }
  currentScene = id;
  $("storyBack").hidden = id === "intro";
  onEnter[id]?.();
  window.scrollTo({ top: 0, behavior: "auto" });
  const heading = $(id).querySelector("h1, h2") || $(id);
  $(id).classList.add(backwards ? "scene-return" : "scene-enter");
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

$("storyBack").onclick = () => {
  const previous = scenes[scenes.indexOf(currentScene) - 1];
  if (previous) show(previous);
};

document.addEventListener("click", event => {
  const button = event.target.closest("[data-next]");
  if (button && !button.disabled) show(button.dataset.next);
});

let liked = null;
let fear = null;

onEnter.fear = () => drawRider("fearDrawing", 7, 22);

listenChoices("likeChoices", "like", value => {
  liked = value;
  put("fearIntro", liked === "yes"
    ? "Me too! They are fun until you let go of one."
    : "Fair enough. Balloons can be a little unpredictable.");
  put("fearQuestion", liked === "yes"
    ? "Have you ever worried that a bunch of balloons might just carry you away?"
    : "Have you ever been afraid that a bunch of balloons could carry you away?");
  show("fear");
});

listenChoices("fearChoices", "fear", value => {
  fear = value;
  put("fearReply", fear === "yes"
    ? "You're not alone. It does look a little scary."
    : "It's a funny thing to imagine, isn't it?");
  $("invitation").hidden = false;
});

let whyPrediction = null;
let whyProgress = 0;
let whyFrame = null;
onEnter.why = () => drawWhy(whyProgress);

function drawForces(id, gasName, color) {
  const push = buoyancy(28);
  const weight = (gasMass(28, gasName) + rubberMass(28)) * 9.80665;
  $(id + "ForceBalloon").src = "assets/balloon-" + color + ".png";
  $(id + "ForceUp").src = "assets/arrow-blue.png";
  $(id + "ForceDown").src = "assets/arrow-gray.png";
  $(id + "ForceDown").style.height = 68 * weight / push + "px";
  $(id + "ForceUp").alt = "Upward force: " + fmt(push, 3) + " newtons";
  $(id + "ForceDown").alt = "Downward force: " + fmt(weight, 3) + " newtons";
}

function explainWhy() {
  put("displacedAir", fmt(gasMass(28, "air") * 1000, 2));
  put("leftMass", fmt((gasMass(28, "air") + rubberMass(28)) * 1000, 2));
  put("rightMass", fmt((gasMass(28, "helium") + rubberMass(28)) * 1000, 2));
  put("whyFeedback", whyPrediction === "helium"
    ? "You got it! The red balloon flies." : "It's the red balloon that flies!");
  drawForces("air", "air", "blue");
  drawForces("helium", "helium", "red");
  $("whyExplanation").hidden = false;
  $("releaseBalloons").textContent = "Let go again";
  $("releaseBalloons").disabled = false;
}

function resetWhy() {
  if (whyFrame !== null) cancelAnimationFrame(whyFrame);
  whyFrame = null;
  whyProgress = 0;
  $("whyExplanation").hidden = true;
  $("releaseBalloons").textContent = "Let go!";
  $("releaseBalloons").disabled = whyPrediction === null;
  drawWhy(0);
}

listenChoices("whyChoices", "why", value => {
  whyPrediction = value;
  resetWhy();
});

$("releaseBalloons").onclick = () => {
  if (!whyPrediction) return;
  resetWhy();
  $("releaseBalloons").disabled = true;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    whyProgress = 1;
    drawWhy(1);
    explainWhy();
    return;
  }
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / 850);
    whyProgress = t * t * (3 - 2 * t);
    drawWhy(whyProgress);
    if (t < 1) {
      whyFrame = requestAnimationFrame(frame);
    } else {
      whyFrame = null;
      explainWhy();
    }
  }
  whyFrame = requestAnimationFrame(frame);
};

let mass = 60;
onEnter.one = () => drawRider("singleDrawing", 1);

function setMass(value) {
  const next = clamp(Math.round(value), 1, 150);
  mass = next;
  $("mass").value = mass;
  $("massUp").disabled = mass >= 150;
  $("massDown").disabled = mass <= 1;
}

$("massUp").onclick = () => setMass(mass + 5);
$("massDown").onclick = () => setMass(mass - 5);
$("mass").onchange = () => setMass(readNumber("mass", mass));

$("singleTest").onclick = () => {
  setMass(readNumber("mass", mass));
  drawRider("singleDrawing", 1);
  put("oneLift", fmt(netLift(), 2));
  $("singleAnswer").hidden = false;
};

let count = 1;

onEnter.more = () => {
  put("moreMass", mass + " kg");
  put("targetText", mass);
  setCount(count);
};

function countStep(value) {
  if (value < 10) return 1;
  if (value < 100) return 10;
  if (value < 1000) return 100;
  return 500;
}

function setCount(value) {
  count = clamp(Math.round(value), 1, 25000);
  $("count").value = count;
  $("countSlider").value = count;
  $("countUp").disabled = count >= 25000;
  $("countDown").disabled = count <= 1;
  const available = count * liftKg();
  const rises = canRise(count, mass);
  put("liftText", fmt(available, 3));
  $("liftBar").style.width = Math.min(100, available / mass * 100) + "%";
  put("moreFeedback", rises ? "Look, you're floating!" : "Still on the ground!");
  moveRider("manyDrawing", count, rises);
  $("moreAnswer").hidden = !rises;
  if (rises) put("firstAnswer", fmt(needed(mass)));
}

$("toMore").onclick = () => {
  setMass(readNumber("mass", mass));
  show("more");
};
$("countUp").onclick = () => setCount(count + countStep(count));
$("countDown").onclick = () => setCount(count - countStep(Math.max(1, count - 1)));
$("count").onchange = () => setCount(readNumber("count", 1));
$("countSlider").oninput = () => setCount(Number($("countSlider").value));

let diameter = 28;
let doubled = false;
onEnter.size = () => setDiameter(diameter);

function updateSize() {
  const original = needed(mass);
  const n = needed(mass, diameter);
  put("sizeMass", mass);
  put("sizeOriginalCount", fmt(original));
  put("volumeRatio", fmt(volume(diameter) / volume(28), 3));
  put("originalLift", fmt(netLift(), 2));
  put("newLift", fmt(netLift(diameter), 2));
  drawSize(diameter);
  put("sizeResult", fmt(n) + " balloons.");
  const difference = original - n;
  put("sizeBunch", difference > 0 ? "That's " + fmt(difference) + " fewer than before."
    : difference < 0 ? "That's " + fmt(-difference) + " more than before." : "Same size, same number.");
  if (diameter === 56) doubled = true;
  $("sizeAnswer").hidden = !doubled;
  $("sizeNext").disabled = !doubled;
  $("doubleSize").disabled = diameter === 56;
}

function setDiameter(value) {
  diameter = clamp(Math.round(value), 14, 56);
  $("diameter").value = diameter;
  $("diameterUp").disabled = diameter >= 56;
  $("diameterDown").disabled = diameter <= 14;
  updateSize();
}

$("diameterUp").onclick = () => setDiameter(diameter + 7);
$("diameterDown").onclick = () => setDiameter(diameter - 7);
$("diameter").onchange = () => setDiameter(readNumber("diameter", diameter));
$("doubleSize").onclick = () => setDiameter(56);

let gas = "helium";
const sellerTried = new Set();
let sellerMass = null;
let sellerDiameter = null;

onEnter.seller = () => {
  if (mass !== sellerMass || diameter !== sellerDiameter) {
    sellerTried.clear();
    gas = "helium";
    sellerMass = mass;
    sellerDiameter = diameter;
  }

  updateSeller();
};

function updateSeller() {
  const n = needed(mass, diameter);
  put("sellerCount", fmt(n));
  put("sellerSize", diameter);
  const rises = canRise(n, mass, diameter, gas);
  put("sellerResult", rises
    ? gas === "hydrogen" ? "You're floating... but there's a catch!" : "Up you go!"
    : "You're back on the ground.");
  const explanation = {
    helium: "Helium is lighter than the surrounding air. These balloons have "
      + fmt(netLift(diameter, gas), 2) + " g of spare lift each.",
    hydrogen: "Hydrogen is even lighter than helium, so this bunch still lifts you. But it's highly flammable! If it mixes with air and ignites, it can cause a fire or explosion. Definitely not a gas for party balloons.",
    co2: "Carbon dioxide is denser than surrounding air. Even the gas alone weighs more than the air it replaces."
  };
  put("sellerFeedback", explanation[gas]);
  select("gasChoices", "gas", gas);
  sellerTried.add(gas);
  put("sellerHint", sellerTried.size === 3
    ? "Note to self: beware of suspicious balloon sellers."
    : sellerTried.size + " of 3 gases tried.");
  $("sellerNext").disabled = sellerTried.size < 3;
  moveRider("sellerDrawing", n, rises, {
    heavy: gas === "co2",
    diameter,
    personX: 286,
    liftHeight: gas === "hydrogen" ? 72 : 45
  });
}

listenChoices("gasChoices", "gas", value => {
  gas = value;
  updateSeller();
});

onEnter.end = () => {
  put("finalMass", mass);
  put("finalCount", fmt(needed(mass)));
  put("finalSizeComparison", diameter === 28 ? ""
    : "With " + diameter + " cm helium balloons, that number changes to " + fmt(needed(mass, diameter)) + ".");
  moveRider("endDrawing", needed(mass), true);
};

function resetStory() {
  stopAnimations();
  mass = 60;
  count = 1;
  diameter = 28;
  liked = null;
  fear = null;
  gas = "helium";
  doubled = false;
  whyPrediction = null;
  sellerTried.clear();
  sellerMass = null;
  sellerDiameter = null;
  resetWhy();
  for (const id of ["invitation", "singleAnswer", "moreAnswer", "sizeAnswer"]) {
    $(id).hidden = true;
  }
  for (const group of ["likeChoices", "fearChoices", "whyChoices", "gasChoices"]) {
    $(group).querySelectorAll("button").forEach(button => button.removeAttribute("aria-pressed"));
  }
  setMass(60);
  $("count").value = count;
  $("countSlider").value = count;
  $("countUp").disabled = false;
  $("countDown").disabled = true;
  $("diameter").value = diameter;
  $("diameterUp").disabled = false;
  $("diameterDown").disabled = false;
  $("doubleSize").disabled = false;
  $("sizeNext").disabled = true;
  $("sellerNext").disabled = true;
  $("end").querySelector("details").open = false;
  show("intro");
  drawHello();
}

$("restart").onclick = resetStory;


const openingButtons = $("likeChoices").querySelectorAll("button");
openingButtons.forEach(button => button.disabled = true);
try {
  await loadArtwork(["balloon-blue", "balloon-red", "person-happy", "person-sad"]);
  drawHello();
  openingButtons.forEach(button => button.disabled = false);
} catch (error) {
  console.error("Could not load the drawings:", error);
  const message = document.createElement("p");
  message.textContent = "The drawings could not load. Please reload the page.";
  $("intro").append(message);
}
