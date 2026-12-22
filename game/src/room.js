// Draws the whole study in one frame: window, painting, clock, desk,
// safe, door, rug and the inventory bar. Pure canvas, no assets.
import { state, has } from "./puzzles.js";

const W = 1280, H = 720;
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.strokeRect(x, y, w, h); }
}
function text(c, s, x, y, size, color, align = "left", font = "Georgia,serif") {
  c.fillStyle = color; c.font = `${size}px ${font}`; c.textAlign = align;
  c.fillText(s, x, y); c.textAlign = "left";
}

export function drawRoom(c, t) {
  const shake = state.shake > 0 ? Math.sin(t * 60) * state.shake * 0.4 : 0;
  c.save(); c.translate(shake, 0);
  // wall and floor
  const wall = c.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, "#2c3550"); wall.addColorStop(1, "#1c2238");
  box(c, 0, 0, W, 560, wall);
  const floor = c.createLinearGradient(0, 560, 0, H);
  floor.addColorStop(0, "#4a3220"); floor.addColorStop(1, "#2e1d12");
  box(c, 0, 560, W, 160, floor);
  c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2;
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 160, 560); c.lineTo(i * 160 - 90, H); c.stroke(); }
  box(c, 0, 552, W, 10, "#141a2c");
  // wallpaper diamonds
  c.fillStyle = "rgba(255,215,150,.05)";
  for (let x = 40; x < W; x += 80) for (let y = 40; y < 540; y += 80) {
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore();
  }
  drawWindow(c, t);
  drawPainting(c);
  drawClock(c, t);
  drawBookshelf(c);
  drawDesk(c);
  drawSafe(c);
  drawDoor(c, t);
  drawRug(c);
  drawPlant(c);
  c.restore();
  drawHud(c, t);
  if (state.keypadOpen) drawKeypad(c);
  if (state.escaped) drawEnding(c);
}

function drawWindow(c, t) {
  box(c, 70, 60, 220, 300, "#0a1230", "#6b4a2a");
  const moon = c.createRadialGradient(225, 125, 8, 225, 125, 90);
  moon.addColorStop(0, "rgba(255,244,200,.95)"); moon.addColorStop(1, "rgba(255,244,200,0)");
  c.fillStyle = moon; c.fillRect(70, 60, 220, 300);
  c.fillStyle = "#f7ead0"; c.beginPath(); c.arc(225, 125, 30, 0, 7); c.fill();
  c.fillStyle = "#0a1230"; c.beginPath(); c.arc(240, 115, 26, 0, 7); c.fill();
  c.fillStyle = "#dfe8ff";
  for (let i = 0; i < 40; i++) {
    const x = 82 + ((i * 53) % 195), y = 72 + ((i * 37) % 270);
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
    c.fillRect(x, y, 2.4, 2.4);
  }
  c.globalAlpha = 1;
  c.strokeStyle = "#6b4a2a"; c.lineWidth = 8;
  c.beginPath(); c.moveTo(180, 60); c.lineTo(180, 360); c.moveTo(70, 210); c.lineTo(290, 210); c.stroke();
  box(c, 58, 356, 244, 14, "#54381e");
  // moonlight spill
  c.fillStyle = "rgba(190,210,255,.07)";
  c.beginPath(); c.moveTo(90, 370); c.lineTo(290, 370); c.lineTo(430, 600); c.lineTo(180, 600); c.closePath(); c.fill();
}

function drawPainting(c) {
  box(c, 350, 70, 250, 170, "#101c3f", "#a87f3d");
  box(c, 362, 82, 226, 146, "#16264f");
  // three star clusters: 3, 1, 4  (the safe code, hidden in plain sight)
  const clusters = [[405, 130, 3], [475, 115, 1], [545, 135, 4]];
  for (const [cx, cy, n] of clusters) {
    for (let i = 0; i < n; i++) {
      const x = cx + (i % 2) * 22 - 11, y = cy + Math.floor(i / 2) * 24 - 10;
      star(c, x, y, 9, "#ffd977");
    }
  }
  c.fillStyle = "#0d1730";
  c.beginPath(); c.moveTo(362, 228); c.lineTo(440, 175); c.lineTo(505, 215); c.lineTo(555, 185); c.lineTo(588, 228); c.closePath(); c.fill();
  text(c, "“Three nights, one moon, four tides.”", 475, 262, 17, "#cdbb8d", "center");
}

function star(c, x, y, r, color) {
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}

function drawClock(c, t) {
  const cx = 720, cy = 150;
  c.fillStyle = "#5a3d20"; c.beginPath(); c.arc(cx, cy, 86, 0, 7); c.fill();
  c.fillStyle = "#f3e6c8"; c.beginPath(); c.arc(cx, cy, 72, 0, 7); c.fill();
  c.strokeStyle = "#8a6a35"; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 72, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.strokeStyle = "#3a2c16"; c.lineWidth = i % 3 ? 2 : 5;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * 60, cy - Math.cos(a) * 60);
    c.lineTo(cx + Math.sin(a) * 68, cy - Math.cos(a) * 68); c.stroke();
  }
  const mins = state.clockWound ? 42 + (t * 6) % 18 : 42;
  const hourA = ((7 + mins / 60) / 12) * Math.PI * 2;
  const minA = (mins / 60) * Math.PI * 2;
  hand(c, cx, cy, hourA, 38, 7); hand(c, cx, cy, minA, 56, 5);
  c.fillStyle = "#8a6a35"; c.beginPath(); c.arc(cx, cy, 7, 0, 7); c.fill();
  text(c, "7:42", cx, cy + 108, 20, "#cdbb8d", "center");
  if (state.crankFitted) {
    c.strokeStyle = "#c9a24d"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(cx + 86, cy + 20); c.lineTo(cx + 118, cy + 20);
    c.lineTo(cx + 118, cy + 52); c.stroke();
    c.fillStyle = "#7a4a22"; rr(c, cx + 108, cy + 48, 22, 14, 6); c.fill();
  } else {
    c.fillStyle = "#222"; c.beginPath(); c.arc(cx + 88, cy + 20, 8, 0, 7); c.fill();
  }
}
function hand(c, cx, cy, a, len, w) {
  c.strokeStyle = "#2c2010"; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(cx, cy);
  c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.stroke();
}

function drawBookshelf(c) {
  box(c, 855, 80, 150, 300, "#3d2817", "#241708");
  const cols = ["#7a2e2e", "#2e5a7a", "#3f7a3a", "#8a6a2a", "#5a3a7a", "#94502a"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 105 + shelf * 95;
    for (let i = 0; i < 6; i++) {
      const h = 58 + ((i * 13 + shelf * 7) % 18);
      box(c, 868 + i * 22, y + 72 - h, 17, h, cols[(i + shelf * 2) % 6]);
      box(c, 868 + i * 22, y + 72 - h + 8, 17, 4, "rgba(255,220,150,.5)");
    }
    box(c, 860, y + 72, 140, 8, "#54381e");
  }
}

function drawDesk(c) {
  box(c, 330, 420, 360, 26, "#6b4a2a", "#3d2817");
  box(c, 345, 446, 26, 120, "#54381e"); box(c, 650, 446, 26, 120, "#54381e");
  // drawer
  const open = state.drawerOpen;
  box(c, 500, 448, 175, 52, open ? "#2a1a0c" : "#7a5636", "#3d2817");
  if (open) {
    box(c, 512, 500, 175, 16, "#8a683f", "#3d2817");
    if (!has("Torn note")) box(c, 535, 486, 70, 20, "#efe3c2");
  } else {
    c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(587, 474, 9, 0, 7); c.fill();
    box(c, 584, 474, 6, 14, "#c9a24d");
  }
  text(c, open ? "drawer — open" : "drawer — locked", 587, 540, 16, "#cdbb8d", "center");
  // lamp
  c.strokeStyle = "#2c2c34"; c.lineWidth = 7;
  c.beginPath(); c.moveTo(395, 420); c.lineTo(395, 345); c.lineTo(435, 322); c.stroke();
  c.fillStyle = "#2e7a5a"; c.beginPath();
  c.moveTo(408, 300); c.lineTo(470, 322); c.lineTo(452, 348); c.lineTo(400, 330); c.closePath(); c.fill();
  const glow = c.createRadialGradient(445, 345, 5, 445, 345, 190);
  glow.addColorStop(0, "rgba(255,205,110,.4)"); glow.addColorStop(1, "rgba(255,205,110,0)");
  c.fillStyle = glow; c.fillRect(250, 160, 420, 400);
  // papers and a gear on the desk
  box(c, 455, 402, 90, 16, "#e8dcbc"); box(c, 462, 396, 80, 14, "#f2e8cc");
  gear(c, 635, 402, 20, "#b08a3d");
}
function gear(c, x, y, r, color) {
  c.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    c.save(); c.translate(x, y); c.rotate(i * Math.PI / 4);
    c.fillRect(-4, -r - 6, 8, 12); c.restore();
  }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = "#2c3550"; c.beginPath(); c.arc(x, y, r * 0.4, 0, 7); c.fill();
}

function drawSafe(c) {
  box(c, 120, 430, 150, 135, "#39404e", "#14181f");
  box(c, 134, 444, 122, 107, state.safeOpen ? "#10131a" : "#454e5e", "#14181f");
  if (state.safeOpen) {
    if (!has("Crank handle")) text(c, "crank", 195, 505, 20, "#ffd977", "center");
  } else {
    c.strokeStyle = "#c9a24d"; c.lineWidth = 6;
    c.beginPath(); c.arc(195, 497, 34, 0, 7); c.stroke();
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.6;
      c.beginPath(); c.moveTo(195, 497);
      c.lineTo(195 + Math.cos(a) * 34, 497 + Math.sin(a) * 34); c.stroke();
    }
    box(c, 228, 452, 20, 30, "#14181f");
    text(c, "···", 238, 474, 18, "#7dff9a", "center", "monospace");
  }
  text(c, state.safeOpen ? "safe — open" : "safe — keypad lock", 195, 592, 16, "#cdbb8d", "center");
}

function drawDoor(c, t) {
  const x = 1050, y = 150, w = 165, h = 415;
  box(c, x - 12, y - 12, w + 24, h + 12, "#3d2817");
  if (state.doorOpen) {
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, "#ffe9b0"); g.addColorStop(1, "#ffb35c");
    box(c, x, y, w, h, g);
    c.fillStyle = "#7a4a22";
    c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w - 55, y + 30);
    c.lineTo(x + w - 55, y + h - 20); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  } else {
    box(c, x, y, w, h, "#5f3f22", "#2e1d12");
    box(c, x + 22, y + 30, w - 44, 150, "#54381e", "#2e1d12");
    box(c, x + 22, y + 215, w - 44, 150, "#54381e", "#2e1d12");
    c.fillStyle = "#c9a24d"; c.beginPath(); c.arc(x + 28, y + 205, 11, 0, 7); c.fill();
    box(c, x + 18, y + 228, 20, 34, "#8a6a35", "#2e1d12");
    c.fillStyle = "#14100a"; c.beginPath(); c.arc(x + 28, y + 240, 5, 0, 7); c.fill();
    box(c, x + 25, y + 240, 6, 13, "#14100a");
  }
  text(c, state.doorOpen ? "open!" : "door — iron lock", x + w / 2, y + h + 28, 16, "#cdbb8d", "center");
}

function drawRug(c) {
  c.fillStyle = "#6e2434";
  c.beginPath(); c.moveTo(360, 585); c.lineTo(760, 585); c.lineTo(830, 675); c.lineTo(300, 675);
  c.closePath(); c.fill();
  c.strokeStyle = "#c9a24d"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(385, 598); c.lineTo(740, 598); c.lineTo(795, 662); c.lineTo(335, 662);
  c.closePath(); c.stroke();
  if (state.rugLifted) {
    c.fillStyle = "#8a3049";
    c.beginPath(); c.moveTo(300, 675); c.lineTo(430, 600); c.lineTo(470, 675); c.closePath(); c.fill();
    if (!has("Brass key") && !state.drawerOpen) keyShape(c, 405, 648, "#ffd977");
  }
}
function keyShape(c, x, y, color) {
  c.strokeStyle = color; c.lineWidth = 5;
  c.beginPath(); c.arc(x, y, 11, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x + 11, y); c.lineTo(x + 42, y);
  c.moveTo(x + 34, y); c.lineTo(x + 34, y + 11);
  c.moveTo(x + 42, y); c.lineTo(x + 42, y + 14); c.stroke();
}

function drawPlant(c) {
  c.strokeStyle = "#2e7a4a"; c.lineWidth = 6; c.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(965, 520);
    c.quadraticCurveTo(965 + i * 26, 450, 965 + i * 42, 415 + Math.abs(i) * 16); c.stroke();
  }
  c.fillStyle = "#9a4a2a";
  c.beginPath(); c.moveTo(928, 520); c.lineTo(1002, 520); c.lineTo(990, 580); c.lineTo(940, 580);
  c.closePath(); c.fill();
  if (state.clockWound && !has("Iron key")) keyShape(c, 905, 592, "#d7dee8");
}

function drawHud(c, t) {
  box(c, 0, 0, W, 46, "rgba(8,10,20,.88)");
  text(c, "THE CLOCKMAKER'S STUDY", 22, 31, 22, "#f0d9a0");
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  text(c, clock, 1085, 31, 22, "#dfe8ff", "center", "monospace");
  rr(c, 1150, 8, 108, 32, 8); c.fillStyle = "#2e4a7a"; c.fill();
  text(c, "HINT", 1204, 31, 19, "#fff", "center");
  // message strip
  box(c, 0, 632, W, 34, "rgba(8,10,20,.82)");
  text(c, state.message, 640, 656, 20, "#f3e6c8", "center");
  // inventory
  box(c, 0, 666, W, 54, "rgba(8,10,20,.94)");
  text(c, "INVENTORY", 22, 700, 17, "#9fb2d8");
  state.inventory.forEach((item, i) => {
    const x = 150 + i * 190;
    rr(c, x, 674, 175, 38, 9);
    c.fillStyle = state.selected === item ? "#7a5a1e" : "#232c47"; c.fill();
    c.strokeStyle = "#c9a24d"; c.lineWidth = 2; c.stroke();
    if (item.includes("key")) keyShape(c, x + 18, 693, "#ffd977");
    else if (item === "Crank handle") gear(c, x + 28, 693, 11, "#c9a24d");
    else text(c, "✎", x + 28, 702, 22, "#f3e6c8", "center");
    text(c, item, x + 62, 700, 18, "#fff");
  });
  if (!state.inventory.length) text(c, "empty — click around the room", 160, 700, 18, "#7787ab");
}

function drawKeypad(c) {
  box(c, 0, 0, W, H, "rgba(4,6,14,.72)");
  rr(c, 470, 120, 340, 470, 18); c.fillStyle = "#232833"; c.fill();
  c.strokeStyle = "#c9a24d"; c.lineWidth = 3; c.stroke();
  text(c, "SAFE KEYPAD", 640, 172, 26, "#f0d9a0", "center");
  rr(c, 520, 195, 240, 58, 10); c.fillStyle = "#0c1410"; c.fill();
  text(c, state.keypad.padEnd(3, "·"), 640, 237, 40, "#7dff9a", "center", "monospace");
  text(c, "three nights · one moon · four tides", 640, 282, 16, "#9fb2d8", "center");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "E"];
  keys.forEach((k, i) => {
    const x = 525 + (i % 3) * 82, y = 305 + Math.floor(i / 3) * 66;
    rr(c, x, y, 68, 54, 10);
    c.fillStyle = k === "E" ? "#2e7a4a" : k === "C" ? "#7a2e2e" : "#39404e"; c.fill();
    text(c, k === "E" ? "↵" : k, x + 34, y + 38, 28, "#fff", "center", "monospace");
  });
}

function drawEnding(c) {
  box(c, 0, 0, W, H, "rgba(20,12,4,.55)");
  text(c, "YOU ESCAPED", 640, 300, 84, "#ffe9b0", "center");
  const secs = Math.floor((Date.now() - state.startedAt) / 1000);
  text(c, `Out in ${Math.floor(secs / 60)}m ${secs % 60}s · hints used: ${state.hintUsed}`, 640, 365, 30, "#fff", "center");
  text(c, "The clock ticks on behind you. Click to play again.", 640, 425, 24, "#f3e6c8", "center");
}
