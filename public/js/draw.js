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
