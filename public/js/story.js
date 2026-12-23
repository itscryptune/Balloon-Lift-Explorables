import { loadArtwork, drawHello, drawRider } from "./draw.js";

const $ = id => document.getElementById(id);
const put = (id, value) => $(id).textContent = value;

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

const scenes = ["intro", "fear"];
let currentScene = "intro";
const onEnter = {};

function show(id) {
  if (!scenes.includes(id) || id === currentScene) return;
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


const openingButtons = $("likeChoices").querySelectorAll("button");
openingButtons.forEach(button => button.disabled = true);
try {
  await loadArtwork(["balloon-blue", "balloon-red", "person-sad"]);
  drawHello();
  openingButtons.forEach(button => button.disabled = false);
} catch (error) {
  console.error("Could not load the drawings:", error);
  const message = document.createElement("p");
  message.textContent = "The drawings could not load. Please reload the page.";
  $("intro").append(message);
}
