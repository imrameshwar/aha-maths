// Words of the first minute (kept apart from words.js, so that the first load stays small).
//   s(): word for word from world.md · tr(): English from the script, Hindi ours · own(): both ours (tools/our-words.mjs lists them)
import { marker } from '../chapters/ours.js';
const { tr, own, ours } = marker(), s = (en, hi) => [en, hi];
export { ours };
export const opening = {
  first: s('Someone is signalling to us.', 'कोई हमें इशारा कर रहा है।'), read: s('Read to me', 'पढ़कर सुनाइए'),
  tap: s('Tap the light.', 'रोशनी को छूइए।'), never: s('In forty-five years, it has never answered back.', 'पैंतालीस साल में इसने कभी जवाब नहीं दिया।'),
  drag: s('Drag the pin to the light.', 'पिन को रोशनी तक ले जाइए।'), noPlace: s('Not your hand. The map has no such place.', 'गड़बड़ आपके हाथ की नहीं। नक्शे में ही ऐसी जगह नहीं है।'),
  pakka: tr('Not on the map, so not there.', 'नक्शे में नहीं है, तो है ही नहीं।'), find: s('Tonight you are the Night Engineer. Find it.', 'आज रात नाइट इंजीनियर की ड्यूटी तुम्हारी। ढूँढो उसे।'),
  start: s('From the start', 'शुरू से'), other: s('Puzzles and other ways in', 'पहेलियाँ और दूसरे रास्ते'),
  next: own('Next', 'आगे'), skip: own('Skip', 'छोड़िए'), light: own('The light', 'रोशनी'), pin: own('The pin. Move it with the arrow keys, then press Enter.', 'पिन। तीर वाले बटनों से हिलाइए, फिर Enter दबाइए।'),
  put: own('Put the pin in', 'पिन लगाइए'), sound: own('Sound', 'आवाज़'),
};
export const shift = { who: s('Whose shift?', 'किसकी पाली?'), note: own('Pick your mark. Your work is kept under it, on this phone.', 'अपना निशान चुनिए। आपका काम इसी निशान के साथ, इसी फ़ोन में रहेगा।'), skip: own('Not now', 'अभी नहीं') };
