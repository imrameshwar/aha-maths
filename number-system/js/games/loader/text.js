// Words of Night Loader. Marked § = word for word from chapter 1; the rest are interface words.
export const TITLE = ['Night Loader', 'रात की लदाई'];   // §
export const NAMES = [['Again, but clever', 'फिर से, पर समझदारी से'], ['Biggest bang', 'सबसे बड़ा धमाका'], ['Four cards', 'चार कार्ड'], ['The bare bay', 'ख़ाली ख़ाना'], ['Which goes first?', 'पहले कौन-सा?']];   // English of 1 to 4 §
const FEW = ['Do every card. Open as few packs as you can.', 'सारे कार्ड निपटाइए। गट्ठर कम से कम खुलें।'];
export const TASK = {
  1: ['Do both cards. Open as few packs as you can.', 'दोनों कार्ड निपटाइए। गट्ठर कम से कम खुलें।'],
  2: ['Do every card. Open as many packs as you can.', 'सारे कार्ड निपटाइए। गट्ठर ज़्यादा से ज़्यादा खुलें।'],
  3: FEW, 4: FEW,
  5: ['Which way opens nothing?', 'किससे कुछ खोलना न पड़े?'],   // §
};
export const CARD = n => (n > 0 ? [`Receive ${n}`, `${n} लीजिए`] : [`Ship ${-n}`, `${-n} भेजिए`]);
export const BAY = [['blocks', 'हज़ार'], ['slabs', 'सैकड़ा'], ['rods', 'दहाई'], ['cubes', 'इकाई']];
export const ONE = [['block', 'हज़ार का टुकड़ा'], ['slab', 'सैकड़े का टुकड़ा'], ['rod', 'दहाई का टुकड़ा'], ['cube', 'घन']];
export const OPENS = ['Opens', 'खुले'];
export const SAY = {
  cardFirst: ['Take a job card first.', 'पहले एक कार्ड उठाइए।'],
  nine: ['A bay holds nine at most.', 'एक ख़ाने में ज़्यादा से ज़्यादा नौ।'],   // English §
  sweep: ['A bay holds nine at most. Sweep ten together.', 'एक ख़ाने में ज़्यादा से ज़्यादा नौ। दस को एक साथ समेटिए।'],
  short: (n, rod) => rod ? ['1 rod has to go. Open a bigger piece.', '1 दहाई भेजनी है। कोई बड़ा टुकड़ा खोलिए।'] : n === 1 ? ['1 more cube has to go. Open a bigger piece.', '1 घन और भेजना है। कोई बड़ा टुकड़ा खोलिए।'] : [`${n} more cubes have to go. Open a bigger piece.`, `${n} घन और भेजने हैं। कोई बड़ा टुकड़ा खोलिए।`],   // Hindi of the second sentence §
  nearer: ['The bay beside it still has some. Open one of those.', 'बग़ल के ख़ाने में अभी टुकड़े हैं। उनमें से एक खोलिए।'],
  ready: ['Every card is done. The lid is shut. Press Go.', 'सारे कार्ड हो गए। ढक्कन बंद है। चलाइए।'],
  few: (n, t) => [`You opened ${n}. It can be done with ${t}.`, `आपने ${n} ${n === 1 ? 'खोला' : 'खोले'}। काम ${t} में भी हो सकता है।`],
  many: (n, t) => [`You opened ${n}. It is possible to open ${t}.`, `आपने ${n} खोले। ${t} भी खुल सकते हैं।`],
};
export const BUTTON = { go: ['Go', 'चलाइए'], pack: ['Pack ten into one', 'दस का एक बनाइए'], retry: ['Again', 'फिर से'],
  // the way on, in the same words as the frame's last screen
  next: ['Next level', 'अगला स्तर'], levels: ['All levels', 'सारे स्तर'], back: ['Back to the story', 'कहानी पर वापस'], round: s => [`Next round (${s.at + 1} of ${s.of})`, `अगला दौर (${s.of} में से ${s.at + 1})`] };
export const HINT = {
  look: { few: ['Look at the ones bay. Which card can go now without opening anything?', 'इकाई का ख़ाना देखिए। कौन-सा कार्ड बिना कुछ खोले हो जाएगा?'], many: ['A bare bay means a chain of opens. Which card makes the bays bare again?', 'ख़ाली ख़ाने हों तो एक के बाद एक गट्ठर खुलते हैं। कौन-सा कार्ड ख़ाने फिर ख़ाली करेगा?'], start: ['The tray is bare except for the block. Any ship card opens three. Which one can be undone by a card you still have?', 'ट्रे में हज़ार के सिवा सब ख़ाली है। कुछ भी भेजिए, तीन खुलेंगे। किसका उलटा कार्ड आपके पास है?'] },
  next: c => [`${CARD(c)[0]} goes next.`, `अब ${CARD(c)[1]}।`],
  rest: ['The rest go like this. Watch, then press Go.', 'बाक़ी ऐसे होंगे। देखिए, फिर चलाइए।'],
  back: ['One pack too many is open. Undo, and try another card first.', 'एक गट्ठर ज़्यादा खुल गया। वापस लीजिए, और पहले दूसरा कार्ड आज़माइए।'],
  backMany: ['Not enough packs can open from here. Undo, and try another card first.', 'यहाँ से उतने गट्ठर नहीं खुलेंगे। वापस लीजिए, और पहले दूसरा कार्ड आज़माइए।'],
  sweep: ['Put your thumb on the loose pieces and sweep. Ten stick together.', 'खुले टुकड़ों पर अँगूठा रखकर फेरिए। दस आपस में चिपक जाएँगे।'],
  open: ['Tap the piece that glows. It opens into ten.', 'जो टुकड़ा चमक रहा है, उसे दबाइए। एक के दस बनेंगे।'],
};
// One true sentence for the last screen.
export const WHY = {
  1: ['Same cubes. Less work.', 'घन उतने ही। मेहनत कम।'],   // §
  2: ['One more cube packed everything up again. So the next card had to open it all again.', 'एक घन आया, और सब फिर बँध गया। इसलिए अगले कार्ड को सब फिर खोलना पड़ा।'],
  3: ['Each time, what came in was enough for the next card.', 'हर बार जो आया, वह अगले कार्ड के लिए काफ़ी था।'],
  4: ['Packing ten put a rod in the bare bay, just when it was needed.', 'दस बँधे, और ख़ाली ख़ाने में ठीक वक़्त पर एक दहाई आ गई।'],
  5: ['Same cubes. Less work.', 'घन उतने ही। मेहनत कम।'],   // §
};
export const DARE = { worst: n => [`In another order the same cards open ${n}.`, `यही कार्ड दूसरे क्रम में ${n} गट्ठर खुलवाते हैं।`], least: n => [`In another order the same cards open only ${n}.`, `यही कार्ड दूसरे क्रम में सिर्फ़ ${n} गट्ठर खुलवाते हैं।`] };
// for the test: these pairs and these English lines must stand in the chapter
export const SCRIPT = [TITLE, TASK[5], WHY[1]];
export const SCRIPT_EN = [SAY.nine[0], ...NAMES.slice(0, 4).map(n => n[0])];
