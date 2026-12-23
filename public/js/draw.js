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

function balloonPoint(x, y, width, color) {
  const height = width * 186 / 123;
  // The knot is near the bottom, a little to the right of the centre.
  const dx = (84 / 123 - 0.5) * width;
  const dy = (184 / 186 - 0.5) * height;
  return {
    x, y, width, height, color,
    knotX: x + dx,
    knotY: y + dy
  };
}

function balloon(context, point) {
  const name = point.color === red ? "balloon-red" : "balloon-blue";
  context.save();
  context.translate(point.x, point.y);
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

export function drawRider(id, count, height = 0) {
  const element = document.getElementById(id);
  const context = canvas(id);
  const ground = element.height - 8;
  const personHeight = 112;
  const personX = element.width / 2;
  const top = ground - personHeight - height;
  const person = art["person-sad"];
  const personWidth = personHeight * person.naturalWidth / person.naturalHeight;
  const handX = personX + personWidth / 2 - 1;
  const handY = top + personHeight * 0.27;
  const width = 26;
  const balloonHeight = width * 186 / 123;
  const points = [];

  for (let i = 0; i < count; i++) {
    const x = handX - 14 + (i - (count - 1) / 2) * (width + 5);
    const y = Math.max(balloonHeight / 2 + 4, handY - 27 - balloonHeight / 2);
    points.push(balloonPoint(x, y, width, i % 4 === 1 ? red : blue));
  }

  line(context, personX - 75, ground, personX + 75, ground, "#aaa");
  points.forEach(b => string(context, b.knotX, b.knotY, handX, handY, b.color));
  points.forEach(b => balloon(context, b));
  context.drawImage(person, personX - personWidth / 2, top, personWidth, personHeight);
}
