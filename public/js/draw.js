export const blue = "#00aeef";
export const red = "#ef4036";

const art = {};

export async function loadArtwork(names) {
  for (const name of names) {
    const image = new Image();
    image.src = "assets/" + name + ".png";
    await image.decode();
    art[name] = image;
  }
}

function canvas(id) {
  const element = document.getElementById(id);
  const context = element.getContext("2d");
  context.clearRect(0, 0, element.width, element.height);
  context.lineCap = "round";
  context.lineJoin = "round";
  return context;
}

function balloonPoint(x, y, width, color, flipped = false) {
  const height = width * 186 / 123;
  // The knot is near the bottom, a little to the right of the centre.
  const dx = (84 / 123 - 0.5) * width;
  const dy = (184 / 186 - 0.5) * height;
  return {
    x, y, width, height, color, flipped,
    knotX: x + (flipped ? -dx : dx),
    knotY: y + (flipped ? -dy : dy)
  };
}

function balloon(context, point) {
  const name = point.color === red ? "balloon-red" : "balloon-blue";
  context.save();
  context.translate(point.x, point.y);
  if (point.flipped) context.rotate(Math.PI);
  context.drawImage(art[name], -point.width / 2, -point.height / 2,
    point.width, point.height);
  context.restore();
}

function wavyString(context, x, y, endX, endY, color) {
  const dx = endX - x;
  const dy = endY - y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return;
  const nx = -dy / length;
  const ny = dx / length;
  context.beginPath();
  context.lineWidth = 1.5;
  context.strokeStyle = color;
  context.moveTo(x, y);
  for (let i = 0; i < 3; i++) {
    const start = i / 3;
    const end = (i + 1) / 3;
    const c1 = start + (end - start) / 3;
    const c2 = start + 2 * (end - start) / 3;
    const bend = (i % 2 === 0 ? 1 : -1) * Math.min(12, length * 0.13);
    context.bezierCurveTo(
      x + dx * c1 + nx * bend, y + dy * c1 + ny * bend,
      x + dx * c2 + nx * bend, y + dy * c2 + ny * bend,
      x + dx * end, y + dy * end
    );
  }
  context.stroke();
}

export function drawHello() {
  const context = canvas("helloBalloons");
  const balloons = [
    balloonPoint(252, 77, 58, blue),
    balloonPoint(325, 55, 65, red),
    balloonPoint(398, 77, 58, blue)
  ];
  balloons.forEach(b => wavyString(context, b.knotX, b.knotY, 325, 194, b.color));
  balloons.forEach(b => balloon(context, b));
}

function line(context, x1, y1, x2, y2, color, width = 1.2) {
  context.beginPath();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.stroke();
}

function string(context, x, y, endX, endY, color) {
  context.beginPath();
  context.strokeStyle = color;
  context.lineWidth = 1.3;
  context.moveTo(x, y);
  context.quadraticCurveTo((x + endX) / 2 + 4, (y + endY) / 2, endX, endY);
  context.stroke();
}

export function drawRider(id, count, height = 0, options = {}) {
  const { heavy = false, diameter = 28, personX = 325 } = options;
  const element = document.getElementById(id);
  const context = canvas(id);
  const ground = element.height - 8;
  const personHeight = element.height < 300 ? 112 : 124;
  const top = ground - personHeight - height;
  const happy = height <= 5;
  const person = art[happy ? "person-happy" : "person-sad"];
  const personWidth = personHeight * person.naturalWidth / person.naturalHeight;
  const handX = personX + personWidth / 2 - 1;
  const handY = top + personHeight * 0.27;

  // Drawing thousands of individual balloons would hide the stick figure.
  const symbols = count <= 7 ? count :
    Math.min(heavy ? 14 : 21, Math.round(7 + 4 * Math.log10(count / 7 + 1)));
  const columns = Math.min(7, symbols);
  const rows = Math.ceil(symbols / columns);
  const width = count === 1 ? 48 : Math.max(22, Math.min(34, 26 * (diameter / 28) ** 0.35));
  const balloonHeight = width * 186 / 123;
  const gapX = width + 5;
  const gapY = balloonHeight * 0.8;
  const points = [];

  for (let i = 0; i < symbols; i++) {
    const row = Math.floor(i / columns);
    const column = i % columns;
    const rowCount = Math.min(columns, symbols - row * columns);
    const centre = heavy ? 488 : handX - 14;
    const x = centre + (column - (rowCount - 1) / 2) * gapX + (row % 2 ? 3 : 0);
    const y = heavy
      ? ground - balloonHeight / 2 - 8 - (rows - 1 - row) * balloonHeight * 0.85
      : Math.max(balloonHeight / 2 + 4, handY - 27 - balloonHeight / 2 - (rows - 1 - row) * gapY);
    points.push(balloonPoint(x, y, width, i % 4 === 1 ? red : blue, heavy));
  }

  line(context, personX - 75, ground, personX + 75, ground, "#aaa");
  points.forEach(b => string(context, b.knotX, b.knotY, handX, handY, b.color));
  points.forEach(b => balloon(context, b));
  context.drawImage(person, personX - personWidth / 2, top, personWidth, personHeight);
}

function label(context, x, y, text, size, color) {
  context.font = size + "px Arial";
  context.textAlign = "center";
  context.fillStyle = color;
  context.fillText(text, x, y);
}

export function drawWhy(progress) {
  const context = canvas("whyDrawing");
  const ground = 270;
  const width = 66;
  const half = width * 186 / 123 / 2;
  line(context, 65, ground, 585, ground, "#aaa");
  const leftY = 137 + (ground - half - 137) * progress;
  const rightY = 137 + (half + 9 - 137) * progress;

  if (progress === 0) {
    context.save();
    context.setLineDash([4, 5]);
    line(context, 110, 137, 540, 137, "#c9c9c9", 1);
    context.restore();
  }
  const pair = [balloonPoint(190, leftY, width, blue), balloonPoint(460, rightY, width, red)];
  for (const b of pair) {
    if (b.knotY < ground - 2) {
      string(context, b.knotX, b.knotY, b.knotX - 5, Math.min(ground, b.knotY + 35), b.color);
    }
    balloon(context, b);
  }
  label(context, 190, 294, "Air", 19, blue);
  label(context, 460, 294, "Helium", 19, red);
  document.getElementById("whyDrawing").setAttribute("aria-label",
    progress === 0 ? "Two balloons at the same height: blue contains air, red contains helium."
      : "The blue air balloon falls and the red helium balloon rises.");
}

const animations = new Map();

export function moveRider(id, count, rises, options = {}) {
  const previous = animations.get(id);
  if (previous?.frame) cancelAnimationFrame(previous.frame);
  const start = previous?.height ?? 0;
  const target = rises ? (options.liftHeight ?? 45) : 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || start === target) {
    animations.set(id, { height: target });
    drawRider(id, count, target, options);
    return;
  }

  const begin = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - begin) / 700);
    const height = start + (target - start) * (1 - (1 - progress) ** 3);
    drawRider(id, count, height, options);
    animations.set(id, {
      height,
      frame: progress < 1 ? requestAnimationFrame(frame) : null
    });
  }
  animations.set(id, { height: start, frame: requestAnimationFrame(frame) });
}

export function stopAnimations() {
  for (const animation of animations.values()) {
    if (animation.frame) cancelAnimationFrame(animation.frame);
  }
  animations.clear();
}

export function drawSize(diameter) {
  const context = canvas("sizeDrawing");
  const first = balloonPoint(170, 114, 55, blue);
  const second = balloonPoint(480, 114, 55 * diameter / 28, red);
  for (const b of [first, second]) {
    balloon(context, b);
    string(context, b.knotX, b.knotY, b.knotX + 3, Math.min(208, b.knotY + 18), b.color);
  }
  label(context, 170, 233, "28 cm", 18, blue);
  label(context, 480, 233, diameter + " cm", 18, red);
}
