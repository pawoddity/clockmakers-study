// Game state and the puzzle chain for The Clockmaker's Study.
// Chain: rug -> brass key -> desk drawer -> torn note + screwdriver
//        painting stars (3-1-4) -> safe keypad -> crank handle
//        crank on the wall clock -> iron door key drops -> door -> out.
export const state = {
  startedAt: Date.now(),
  message: "Locked in. The clock has stopped at 7:42. Find a way out.",
  inventory: [],
  selected: null,
  rugLifted: false,
  drawerOpen: false,
  safeOpen: false,
  keypad: "",
  keypadOpen: false,
  crankFitted: false,
  clockWound: false,
  doorOpen: false,
  escaped: false,
  hintUsed: 0,
  shake: 0,
};

export function has(item) { return state.inventory.includes(item); }
export function take(item, message) {
  if (!has(item)) state.inventory.push(item);
  state.message = message;
}
export function say(message) { state.message = message; }

export function hint() {
  state.hintUsed++;
  if (!has("Brass key") && !state.drawerOpen) return say("Hint: something glints under the rug's corner.");
  if (!state.drawerOpen) return say("Hint: the brass key fits the desk drawer.");
  if (!state.safeOpen) return say("Hint: count the bright stars in the painting, left to right.");
  if (!state.crankFitted) return say("Hint: the crank belongs on the wall clock's side shaft.");
  if (!state.clockWound) return say("Hint: wind the clock. Click it again.");
  if (!has("Iron key")) return say("Hint: something fell behind the plant pot.");
  return say("Hint: the iron key, the door. Go.");
}

export function pressKeypad(digit) {
  if (digit === "C") { state.keypad = ""; return; }
  if (digit === "E") {
    if (state.keypad === "314") {
      state.safeOpen = true;
      state.keypadOpen = false;
      take("Crank handle", "The safe clicks open. Inside: a crank handle, still warm.");
    } else {
      state.shake = 14;
      say("Wrong code. The keypad buzzes, unimpressed.");
      state.keypad = "";
    }
    return;
  }
  if (state.keypad.length < 4) state.keypad += digit;
}
