// dialogue.js — every line anyone says, and what each reply choice does.
// Mrs. Anselm remembers whether Sana told her about the number 14: the branch
// she takes when the second print is shown depends on that earlier choice.

import { addItem, closeDialogue, hasItem, openDialogue, removeItem, setObjective, showToast } from './state.js';

export const OPENING = {
  speaker: 'Mrs. Anselm',
  text: 'A stranger left this roll on the counter, Sana. “Develop these. Someone in them is lying.” Develop it — the enlarger is warm, the chemicals are fresh.',
  choices: [],
};

// Hint lines for the HINT button in the top bar, keyed by objective.
export const HINTS = {
  develop1: 'The enlarger stands on the left. Click it — the film is already in your pockets.',
  inspect1: 'Select the Magnifier in your pockets, then click the drying line.',
  drawer: 'The drawer wants two numbers. Magnify the first print — the photograph knows them.',
  cabinet: 'The brass key is in the bench drawer. Use it on the wall cabinet.',
  develop2: 'The second roll is in your pockets. Develop it on the enlarger.',
  showAnselm: 'Magnify the second print, then show Mrs. Anselm what the boy is hiding.',
  develop3: 'Talk to Mrs. Anselm. The third roll is in her apron pocket.',
  locket: 'Magnify the third print. The locket is under the counter — the ledger is on the bench.',
  returnLocket: 'Take the silver locket to Mrs. Anselm.',
  done: 'Case closed.',
};

export function talkToAnselm(state) {
  // Win handoff: the locket is in hand.
  if (hasItem(state, 'locket')) {
    openDialogue(state, 'Mrs. Anselm',
      'Is that… my mother’s locket? Sana. You found it. You found it under the counter, where that boy hid it.',
      [{ id: 'give-locket', label: '“It belongs to you. It always did.”' }]);
    return;
  }
  // After the first print: the choice she remembers. This comes before the
  // third-roll branch, so the choice is always offered, even if the player
  // develops the second roll before talking to her.
  if (state.developed[1] && !state.flags.askedAbout14) {
    openDialogue(state, 'Mrs. Anselm',
      'Well? What did the first print show? Your face says it showed something.',
      [
        { id: 'tell-14', label: '“A house number — 14 — hidden in the window.”' },
        { id: 'keep-quiet', label: '“Nothing yet. Let me look closer first.”' },
      ]);
    return;
  }
  // Third roll: she holds it in her apron pocket.
  if (state.developed[2] && !state.flags.hasRoll3) {
    if (state.flags.toldAnselm) {
      openDialogue(state, 'Mrs. Anselm',
        'You told me true about the fourteen, so I will tell you true: there is a third roll, in my apron pocket. The stranger left three. Take it. Develop it.',
        [{ id: 'take-roll3', label: 'Take the third roll' }]);
    } else if (state.flags.knowsJoss) {
      openDialogue(state, 'Mrs. Anselm',
        'You keep your secrets, Sana — but you did your reading. Joss. The delivery boy. Say his name plain, and I will give you what his pocket hid.',
        [{ id: 'say-joss', label: '“Joss. The boy’s name is Joss.”' }]);
    } else {
      openDialogue(state, 'Mrs. Anselm',
        'You keep your secrets, Sana. I keep mine. The third roll stays in my apron until you bring me something true — a name, perhaps. The ledger knows names.',
        [{ id: 'nod', label: 'Nod, and check the ledger' }]);
    }
    return;
  }
  // Generic lines, varying with progress.
  if (state.developed[2]) {
    openDialogue(state, 'Mrs. Anselm',
      'The boy on the bicycle — Joss, he delivers for the bakery. A locket in his pocket, and he is no jeweller. There is more on that roll, I think.',
      []);
  } else if (state.developed[1]) {
    openDialogue(state, 'Mrs. Anselm',
      'Fourteen. Hm. The drawer under the bench has a two-number lock, and I have forgotten the combination years ago. Funny, that.',
      []);
  } else {
    openDialogue(state, 'Mrs. Anselm',
      'Mind the chemicals, Sana. Developer, stop, fixer — in that order. Rush it and the print fogs, and fogged paper never tells the truth.',
      []);
  }
}

// Apply a dialogue choice. Returns true when the choice ended in the win.
export function applyChoice(state, choiceId) {
  switch (choiceId) {
    case 'tell-14':
      state.flags.toldAnselm = true;
      state.flags.askedAbout14 = true;
      openDialogue(state, 'Mrs. Anselm',
        'Fourteen. I will remember you told me true, Sana. That is worth more than a secret kept.',
        []);
      break;
    case 'keep-quiet':
      state.flags.askedAbout14 = true;
      openDialogue(state, 'Mrs. Anselm',
        'Hm. Secrets keep, then. Mind you do not keep the wrong ones.',
        []);
      break;
    case 'take-roll3':
      addItem(state, 'film3');
      state.flags.hasRoll3 = true;
      closeDialogue(state);
      setObjective(state, 'develop3');
      showToast(state, 'Third roll added — develop it on the enlarger.');
      break;
    case 'say-joss':
      state.flags.toldAnselm = true; // earned her trust a different way
      addItem(state, 'film3');
      state.flags.hasRoll3 = true;
      openDialogue(state, 'Mrs. Anselm',
        'Joss. Yes. There — the third roll. Develop it, and see where he hid what he took.',
        []);
      setObjective(state, 'develop3');
      break;
    case 'nod':
      closeDialogue(state);
      showToast(state, 'The ledger is on the bench — it knows every name.');
      break;
    case 'give-locket':
      removeItem(state, 'locket');
      closeDialogue(state);
      state.screen = 'win';
      state.winStats = {
        photos: state.photosOnLine.length,
        time: Math.round((performance.now() - state.startedAt) / 1000),
      };
      setObjective(state, 'done');
      break;
    default:
      closeDialogue(state);
      break;
  }
  return state.screen === 'win';
}

// Lines Sana says to herself when a print finishes developing.
export const DEVELOP_LINES = {
  1: 'There. A street at dusk — and a number, 14, hidden in the window. Someone wanted it found.',
  2: 'The delivery boy. And in his coat pocket — a silver locket. He is no jeweller.',
  3: 'Under the counter. The locket, tucked behind a jar. He hid it right here, in this shop.',
};
