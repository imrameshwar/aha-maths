// Words of the opening, the doors, the map, settings and the family page.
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

export const doors = {
  title: opening.other, job: s('Find my starting job', 'मेरा पहला काम ढूँढें'), puzzle: s('Give me a puzzle', 'पहेली दीजिए'), daily: s('Questions from daily life', 'रोज़मर्रा के सवाल'),
  soon: own('Still being built', 'अभी बन रहा है'), light: s('Light all you can.', 'जितने जला सकें, जलाइए।'), more: own('Another puzzle?', 'एक और पहेली?'), level: own('Level', 'स्तर'), plank: own('One plank is free.', 'एक तख़्ता मुफ़्त।'), start: own('Start', 'शुरू कीजिए'),
};
export const job = {
  sure: s('Not sure', 'पता नहीं'), here: own('Put it here', 'यहाँ रखिए'), mark: own('Your mark', 'आपका निशान'), your: s('Your first job:', 'आपका पहला काम:'), again: own('Ask me again', 'फिर से पूछिए'),
  building: own('This chapter is still being built. These are open now:', 'यह अध्याय अभी बन रहा है। अभी ये खुले हैं:'), all: own('Every chapter is open to you. This is only a place to begin.', 'सारे अध्याय आपके लिए खुले हैं। यह बस शुरू करने की एक जगह है।'), map: own('See the map', 'नक्शा देखिए'), chapter: own('Chapter', 'अध्याय'),
  work: {                                                                  // the problem behind each chapter, never a level
    1: own('304 light-cubes to pack, and not one loose ten.', '304 रोशनी-घन बाँधने हैं, और खुली दहाई एक भी नहीं।'), 2: own('a cage at floor 3 has to go down 5.', 'पिंजरा मंज़िल 3 पर है, और उसे 5 मंज़िल नीचे जाना है।'),
    3: own('three rotis, four plates, equal shares.', 'तीन रोटी, चार थालियाँ, सबको बराबर।'), 4: s('a bridge came out too short.', 'एक पुल छोटा पड़ गया।'), 5: own('the beam is too wide. Cut a piece of a piece.', 'रोशनी की पट्टी बहुत चौड़ी है। टुकड़े का टुकड़ा काटना है।'),
    6: own('a stick is shorter than 1 metre. Write its length.', 'एक छड़ी 1 मीटर से छोटी है। उसकी लंबाई लिखनी है।'), 7: own('the tank is 25% full. 25% of what?', 'टंकी 25% भरी है। किसका 25%?'), 8: own('find the number that comes just after 1/2.', '1/2 के ठीक बाद वाली संख्या ढूँढनी है।') },
};
export const checks = {
  lamp: own('Which lamp is further from the Depot?', 'डिपो से कौन-सा लैंप ज़्यादा दूर है?'), place: n => (n === '3/4' ? Q34 : Q54), same: own('Which one is the same as 45?', '45 के बराबर कौन-सी संख्या है?'),
  plank: own('Join the two planks. How long is it?', 'दोनों तख़्ते जोड़िए। कुल लंबाई कितनी?'), eight: own('What does this make?', 'इससे कितना बनेगा?'), less: n => LESS[n], greater: own('Which is greater?', 'कौन-सी संख्या बड़ी है?'), greater2: own('Which is greater in each pair?', 'हर जोड़ी में बड़ी संख्या कौन-सी है?'),
  more: own('Which is more?', 'ज़्यादा कौन-सा है?'), of: (p, n) => [`${p}% of ${n}`, `${n} का ${p}%`],
};
const Q34 = own('Put 3/4 on this line.', '3/4 को इस लाइन पर रखिए।'), Q54 = own('Put 5/4 on this line.', '5/4 को इस लाइन पर रखिए।'), LESS = { 8: [own('Less than 8', '8 से कम'), own('Exactly 8', 'ठीक 8'), own('More than 8', '8 से ज़्यादा')], 6: [own('Less than 6', '6 से कम'), own('Exactly 6', 'ठीक 6'), own('More than 6', '6 से ज़्यादा')] };
export const soon = { title: own('This part is still being built.', 'यह हिस्सा अभी बन रहा है।'), open: own('Open now', 'अभी खुला है'), home: own('Back to the start', 'शुरुआत पर लौटिए') };
export const map = {
  title: own('Map', 'नक्शा'), pencil: own('In pencil: still being built.', 'पेंसिल वाले हिस्से अभी बन रहे हैं।'), you: own('You are here', 'आप यहाँ हैं'), opens: own('Opens with chapter', 'खुलेगा अध्याय के साथ:'),
  practice: s('Practice Room', 'अभ्यास कक्ष'), shop: s('Square Shop', 'वर्ग की दुकान'), daily: doors.daily, family: s('For the family', 'घर वालों के लिए'), again: own('Watch the beginning again', 'शुरुआत फिर से देखिए'), ways: opening.other, settings: own('Settings', 'सेटिंग'), chapters: own('Chapters', 'अध्याय'), more: own('Other places', 'और जगहें'),
};
export const settings = {
  title: map.settings, language: own('Language', 'भाषा'), sound: opening.sound, read: opening.read, readNote: own('In the story. It needs a voice on this phone.', 'कहानी में। फ़ोन में आवाज़ होनी चाहिए।'), flat: own('Flat picture', 'सपाट तस्वीर'), flatNote: own('Same numbers, no 3D', 'वही संख्याएँ, 3D के बिना'),
  calm: own('Less movement', 'कम हलचल'), size: own('Size of the words', 'शब्दों का आकार'), sizes: [own('Usual', 'सामान्य'), own('Larger', 'बड़ा'), own('Largest', 'सबसे बड़ा')], who: shift.who, whoNote: own('Up to four people can share this phone. Each mark keeps its own work.', 'एक फ़ोन पर चार लोग तक। हर निशान का काम अलग रहता है।'),
  clear: own('Clear my saved work', 'मेरा सहेजा हुआ काम मिटाइए'), clearAsk: own('Clear your saved work?', 'सहेजा हुआ काम मिटा दें?'), clearNote: own('Your place in the story and the levels you have solved will go. It cannot be brought back. Language and settings stay.', 'कहानी में आपकी जगह और हल किए हुए स्तर मिट जाएँगे। ये वापस नहीं आएँगे। भाषा और सेटिंग वैसी ही रहेंगी।'),
  keep: own('Keep it', 'रहने दीजिए'), yes: own('Clear it', 'मिटा दीजिए'), cleared: own('Cleared. A fresh start.', 'मिट गया। अब नई शुरुआत।'), promise: s('No ads, no chat, no names. Nothing leaves this phone.', 'न विज्ञापन, न चैट, न नाम। कुछ भी इस फ़ोन से बाहर नहीं जाता।'), all: own('All settings', 'सारी सेटिंग'),
};
export const family = {
  title: map.family, lead: own('No playing needed. Ask one question at dinner.', 'खेलना ज़रूरी नहीं। खाने पर बस एक सवाल पूछिए।'), topic: own('Topic:', 'विषय:'), done: own('Done:', 'क्या किया:'), see: own('After See it, ask', 'अगर “देखिए” चुना था, तो पूछिए'), others: own('After Work it or Break it, ask', 'अगर “कीजिए” या “तोड़िए” चुना था, तो पूछिए'), answer: own('Answer:', 'जवाब:'),
  hear: (en, hi) => [`If you hear “${en}”`, `अगर जवाब मिले “${hi}”`], soon: doors.soon,
};
