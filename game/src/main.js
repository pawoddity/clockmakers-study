// Input, sound and the render loop. Clicks land on room hotspots;
// number keys drive the safe keypad, H asks for a hint.
import { state, has, take, say, hint, pressKeypad } from "./puzzles.js";
import { drawRoom } from "./room.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let audio = null;
function beep(freq, dur = 0.09, type = "sine", gain = 0.05) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const clickSnd = () => beep(660, 0.05, "triangle");
const goodSnd = () => { beep(784); setTimeout(() => beep(1175), 90); };
const badSnd = () => beep(160, 0.18, "sawtooth", 0.04);

// Screenshot presets: ?shot=keypad / ?shot=late stage the room mid-story.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "keypad") {
  state.rugLifted = true; state.drawerOpen = true;
  state.inventory = ["Brass key", "Torn note"];
  state.keypadOpen = true; state.keypad = "31";
  state.message = "The safe wants three digits.";
}
if (shot === "late") {
  state.rugLifted = true; state.drawerOpen = true; state.safeOpen = true;
  state.crankFitted = true; state.clockWound = true;
  state.inventory = ["Brass key", "Torn note", "Crank handle", "Iron key"];
  state.message = "The clock struck once and something iron fell by the plant.";
}

const spots = [
  { name: "hint", x: 1150, y: 8, w: 108, h: 32, run: () => { hint(); clickSnd(); } },
  { name: "rug", x: 300, y: 580, w: 530, h: 100, run: rug },
  { name: "drawer", x: 495, y: 440, w: 190, h: 80, run: drawer },
  { name: "safe", x: 115, y: 425, w: 165, h: 145, run: safe },
  { name: "clock", x: 625, y: 55, w: 230, h: 210, run: clock },
  { name: "painting", x: 345, y: 65, w: 260, h: 205, run: () => {
      say("A night painting. Bright stars in three clusters, and a caption about tides.");
      clickSnd();
    } },
  { name: "window", x: 65, y: 55, w: 230, h: 310, run: () => {
      say("Barred. The moon is doing its best to look innocent."); clickSnd();
    } },
  { name: "plant", x: 875, y: 400, w: 150, h: 210, run: plant },
  { name: "door", x: 1040, y: 140, w: 185, h: 435, run: door },
  { name: "desk", x: 330, y: 300, w: 360, h: 150, run: () => {
      say("Gear sketches, cold tea, and a drawer that will not budge."); clickSnd();
    } },
  { name: "shelf", x: 850, y: 75, w: 160, h: 310, run: () => {
      say("Horology, tides, and one book glued shut. Rude."); clickSnd();
    } },
];

function rug() {
  if (!state.rugLifted) {
    state.rugLifted = true; clickSnd();
    return say("Under the rug corner: a brass key, exactly where a clockmaker would hide it.");
  }
  if (!has("Brass key") && !state.drawerOpen) {
    take("Brass key", "Took the brass key."); goodSnd(); return;
  }
  say("Just dust and a suspiciously key-shaped clean patch."); clickSnd();
}
function drawer() {
  if (state.drawerOpen) {
    if (!has("Torn note")) {
      take("Torn note", "A torn note: “…the painting counts what the safe wants.”");
      goodSnd();
    } else say("Empty now, apart from one very smug paperclip.");
    return;
  }
  if (has("Brass key")) {
    state.drawerOpen = true; goodSnd();
    say("The brass key turns. The drawer slides open.");
  } else { badSnd(); say("Locked. The keyhole is brass-sized."); }
}
function safe() {
  if (state.safeOpen) return say("Open and empty. The crank was the whole treasure.");
  state.keypadOpen = true; clickSnd();
  say("A three-digit keypad. Somewhere in this room, three numbers are showing off.");
}
function clock() {
  if (!state.crankFitted) {
    if (has("Crank handle")) {
      state.crankFitted = true; goodSnd();
      say("The crank fits the clock's side shaft perfectly.");
    } else { clickSnd(); say("Stopped at 7:42. The winding shaft is bare — its crank is missing."); }
    return;
  }
  if (!state.clockWound) {
    state.clockWound = true; goodSnd();
    setTimeout(() => beep(392, 0.5, "sine", 0.08), 150);
    say("You wind. The clock strikes once — and something iron clatters by the plant.");
    return;
  }
  say("Tick. Tock. It sounds pleased with itself."); clickSnd();
}
function plant() {
  if (state.clockWound && !has("Iron key")) {
    take("Iron key", "An iron key, hidden in the plant pot all along. Classic.");
    goodSnd(); return;
  }
  say("A healthy plant. It knows things and is not telling."); clickSnd();
}
function door() {
  if (state.doorOpen) return;
  if (has("Iron key")) {
    state.doorOpen = true; state.escaped = true; goodSnd();
    say("The iron key turns. Cold night air, freedom, and a very smug moon.");
  } else { badSnd(); state.shake = 8; say("Solid oak, iron lock, no mercy. You need its key."); }
}

function keypadHit(x, y) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "E"];
  for (let i = 0; i < 12; i++) {
    const kx = 525 + (i % 3) * 82, ky = 305 + Math.floor(i / 3) * 66;
    if (x >= kx && x <= kx + 68 && y >= ky && y <= ky + 54) {
      pressKeypad(keys[i]);
      state.safeOpen ? goodSnd() : clickSnd();
      return true;
    }
  }
  if (x < 470 || x > 810 || y < 120 || y > 590) state.keypadOpen = false;
  return true;
}

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width;
  const y = (e.clientY - r.top) * 720 / r.height;
  if (state.escaped) { location.reload(); return; }
  if (state.keypadOpen) { keypadHit(x, y); return; }
  // inventory selection
  if (y > 666) {
    const i = Math.floor((x - 150) / 190);
    if (state.inventory[i]) {
      state.selected = state.inventory[i];
      say(`Selected: ${state.selected}. Now click where it belongs.`);
      clickSnd();
    }
    return;
  }
  for (const s of spots) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) { s.run(); return; }
  }
  say("Nothing there but wallpaper and consequences."); clickSnd();
});

addEventListener("keydown", (e) => {
  if (state.keypadOpen) {
    if (/^[0-9]$/.test(e.key)) pressKeypad(e.key);
    else if (e.key === "Enter") pressKeypad("E");
    else if (e.key === "Backspace") pressKeypad("C");
    else if (e.key === "Escape") state.keypadOpen = false;
    clickSnd(); return;
  }
  if (e.key.toLowerCase() === "h") hint();
});

function frame(now) {
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.7);
  drawRoom(ctx, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
