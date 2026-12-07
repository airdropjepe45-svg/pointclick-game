// state.js — the whole game state in one place: flags, inventory, dialogue,
// overlays. Nothing here draws or listens; it only holds what is true.

export const ITEMS = {
  film1: { name: "Stranger's Film", short: 'Film Roll' },
  magnifier: { name: 'Magnifier', short: 'Magnifier' },
  photo1: { name: 'Print — House 14', short: 'Print 1' },
  brasskey: { name: 'Brass Key', short: 'Brass Key' },
  film2: { name: 'Second Roll', short: 'Film Roll 2' },
  photo2: { name: 'Print — The Boy', short: 'Print 2' },
  film3: { name: 'Third Roll', short: 'Film Roll 3' },
  photo3: { name: 'Print — Under the Counter', short: 'Print 3' },
  locket: { name: 'Silver Locket', short: 'Locket' },
};

export const OBJECTIVES = {
  develop1: 'Develop the stranger’s film on the enlarger.',
  inspect1: 'Something hides in the first print — look closer with the magnifier.',
  drawer: 'The drawer wants a number. The photograph knows it.',
  cabinet: 'Open the wall cabinet with the brass key.',
  develop2: 'Develop the second roll.',
  showAnselm: 'Show Mrs. Anselm what the boy is hiding.',
  develop3: 'Develop the third roll.',
  locket: 'Find the locket — then return it to Mrs. Anselm.',
  returnLocket: 'Return the locket to Mrs. Anselm.',
  done: 'Case closed.',
};

export function createState() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    startedAt: 0,
    objective: OBJECTIVES.develop1,
    objectiveKey: 'develop1', // key of the current objective (drives the HINT button)
    flags: {
      toldAnselm: false, // told her about the 14 (she remembers this later)
      askedAbout14: false, // the choice was offered at least once
      sawNumber: false, // magnified photo 1 and saw the 14
      drawerOpen: false,
      cabinetOpen: false,
      knowsJoss: false, // read the ledger: the delivery boy is Joss
      hasRoll3: false,
      locketRevealed: false, // magnified photo 3: locket under the counter
      locketFound: false,
    },
    developed: { 1: false, 2: false, 3: false },
    inventory: ['film1', 'magnifier'],
    selected: null, // inventory id, or null
    dialogue: null, // { speaker, text, choices: [{id, label}] } or null
    overlay: null, // null | 'develop' | 'lock' | 'photo'
    develop: null, // { roll, step, needle, dir, fogged }
    lock: { d1: 0, d2: 0, wrong: false },
    photoView: null, // { photo: 1|2|3, magnified: false }
    toast: null, // { text, until }
    hover: null, // hotspot id under the cursor
    mouse: { x: 0, y: 0 },
    photosOnLine: [], // photo numbers pinned to the drying line, in order
    winStats: null, // { photos, time } filled at the win
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

export function setObjective(state, key) {
  state.objective = OBJECTIVES[key];
  state.objectiveKey = key;
}

export function showToast(state, text, ms = 2600) {
  state.toast = { text, until: performance.now() + ms };
}

export function openDialogue(state, speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
}

export function closeDialogue(state) {
  state.dialogue = null;
}
