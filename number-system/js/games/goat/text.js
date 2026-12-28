// Words of Goat Bridge. Tasks, hints and misses are interface words; level 10's last line is the script's.
export const TITLE = ['Goat Bridge', 'बकरी का पुल'];
export const NAMES = [['Warm-up', 'शुरुआत'], ['Pick two', 'दो चुनिए'], ['Shut crates', 'बंद पेटियाँ'], ["Goat's snack", 'बकरी का नाश्ता'], ['Two ways', 'दो तरीक़े'],
  ['Glue back', 'फिर से चिपकाइए'], ['One glue', 'एक ही बार गोंद'], ['Two gaps', 'दो खाइयाँ'], ['One metre', 'एक मीटर'], ['She ate the third', 'तिहाई खा गई']];
export const TASK = {
  1: ['The gap is 1/2 m. Lay planks for Baaki.', 'खाई 1/2 मीटर की है। बकरी के लिए तख़्ते बिछाइए।'],
  2: ['The gap is 3/4 m. Which planks just reach?', 'खाई 3/4 मीटर की है। कौन-से तख़्ते ठीक पहुँचेंगे?'],
  3: ['Which numbers do 3 and 4 both divide? Set CUT.', '3 और 4, दोनों किन संख्याओं को बाँटते हैं? काट घुमाइए।'],
  4: ['Plank 5/6 m, gap only 7/12 m. Saw off whole pieces.', 'तख़्ता 5/6 मीटर, खाई सिर्फ़ 7/12 मीटर। पूरे-पूरे टुकड़े काटिए।'],
  5: ['The gap is 3/4 m. Build it in two different ways.', 'खाई 3/4 मीटर की है। दो अलग तरीक़ों से पुल बनाइए।'],
  6: ['6 pieces, only 4 bolts. Glue equal groups that fit the whole metre too.', 'टुकड़े 6, बोल्ट सिर्फ़ 4। ऐसे बराबर समूह चिपकाइए जो पूरे मीटर में भी ठीक बैठें।'],
  7: ['12 pieces, 2 bolts, glue for one go. Glue equal groups that fit the whole metre too.', 'टुकड़े 12, बोल्ट 2, गोंद एक बार का। ऐसे बराबर समूह चिपकाइए जो पूरे मीटर में भी ठीक बैठें।'],
  8: ['Two gaps. Both bridges must stand at once.', 'दो खाइयाँ। दोनों पुल एक साथ खड़े रहने चाहिए।'],
  9: ['The gap is 1 m. Use exactly three planks.', 'खाई 1 मीटर की है। ठीक तीन तख़्ते लगाइए।'],
  10: ['Baaki has eaten the 1/3 plank. Bridge 1 m without it.', 'बकरी 1/3 वाला तख़्ता खा गई। उसके बिना 1 मीटर का पुल बनाइए।'],
};
for (const k in TASK) TASK[k] = TASK[k].map(t => t.replace(/(\d) (m\b|मीटर)/g, '$1\u00a0$2'));   // a number never loses its unit at the end of a line
export const HINTS = {
  1: [['How many quarters make a half?', 'आधे में कितने चौथाई?'], ['CUT 4 fits every plank here.', 'काट 4 यहाँ हर तख़्ते पर बैठती है।'], ['Two planks of 1/4, CUT 4.', '1/4 के दो तख़्ते, काट 4।']],
  2: [['Think of 3/4 as quarters: how many?', '3/4 में कितने चौथाई हैं?'], ['A half is 2 quarters.', 'आधा यानी 2 चौथाई।'], ['1/2 and 1/4, CUT 4.', '1/2 और 1/4, काट 4।']],
  3: [['List: 3, 6, 9, 12… and 4, 8, 12…', 'लिखिए: 3, 6, 9, 12… और 4, 8, 12…'], ['CUT 12 opens both. Now you need 11 pieces.', 'काट 12 से दोनों खुलती हैं। अब 11 टुकड़े चाहिए।'], ['2/3 is 8 pieces and 1/4 is 3: together 11.', '2/3 यानी 8 टुकड़े, 1/4 यानी 3: मिलकर 11।']],
  4: [['The CUT must fit the plank and the gap.', 'काट तख़्ते पर भी बैठे और खाई पर भी।'], ['CUT 12: the plank is 10 pieces, the gap is 7.', 'काट 12: तख़्ता 10 टुकड़े, खाई 7।'], ['CUT 12, then saw off 3 pieces.', 'काट 12, फिर 3 टुकड़े काट दीजिए।']],
  5: [['One way uses two planks, the other uses three.', 'एक तरीक़े में दो तख़्ते लगते हैं, दूसरे में तीन।'], ['CUT 4 gives the first. CUT 12 opens more crates.', 'काट 4 से पहला तरीक़ा। काट 12 से और पेटियाँ खुलती हैं।'], ['1/2 + 1/4, and 1/3 + 1/4 + 1/6.', '1/2 + 1/4, और 1/3 + 1/4 + 1/6।']],
  6: [['The group must divide both 6 and 8.', 'समूह 6 और 8, दोनों को पूरा बाँटे।'], ['Try groups of 2.', '2-2 के समूह आज़माइए।'], ['Groups of 2: 6/8 becomes 3/4.', '2-2 के समूह: 6/8 बना 3/4।']],
  7: [['Find the largest group that divides 12 and 18.', 'वह सबसे बड़ा समूह ढूँढिए जो 12 और 18, दोनों को बाँटे।'], ['12: 1, 2, 3, 4, 6, 12. 18: 1, 2, 3, 6, 9, 18.', '12: 1, 2, 3, 4, 6, 12। 18: 1, 2, 3, 6, 9, 18।'], ['Groups of 6: 12/18 becomes 2/3.', '6-6 के समूह: 12/18 बना 2/3।']],
  8: [['A plank used on one bridge is missing from the other.', 'एक पुल में लगा तख़्ता दूसरे के लिए नहीं बचता।'], ['7/12 needs CUT 12. Which two planks make 7 twelfths?', '7/12 के लिए काट 12। कौन-से दो तख़्ते 7 बारहवें बनाते हैं?'], ['1/2 + 1/6 on one, and 1/3 + 1/4 on the other.', 'एक पर 1/2 + 1/6, और दूसरे पर 1/3 + 1/4।']],
  9: [['Start with the longest plank. How much is left?', 'सबसे लंबे तख़्ते से शुरू कीजिए। कितना बचा?'], ['CUT 6: you need 6 pieces.', 'काट 6: कुल 6 टुकड़े चाहिए।'], ['3 + 2 + 1 pieces: 1/2 + 1/3 + 1/6.', '3 + 2 + 1 टुकड़े: 1/2 + 1/3 + 1/6।']],
  10: [['One third is gone. What makes up its length?', 'तिहाई नहीं रही। उतनी लंबाई किससे बनेगी?'], ['CUT 12: the planks are 6, 3, 2 and 1 pieces.', 'काट 12: तख़्ते 6, 3, 2 और 1 टुकड़े के हैं।'], ['1/2 + 1/4 + 1/6 + 1/12.', '1/2 + 1/4 + 1/6 + 1/12।']],
};
export const WHY = {
  1: ['Two quarters are exactly as long as one half.', 'दो चौथाई मिलकर ठीक एक आधे जितने लंबे होते हैं।'],
  2: ['The half was cut into quarters. Then all the pieces could be counted together.', 'आधे के भी चौथाई टुकड़े हुए। तब सब एक साथ गिने जा सके।'],
  3: ['3 and 4 both divide 12, so thirds and quarters can be counted together.', '3 और 4, दोनों 12 को बाँटते हैं। इसलिए तिहाई और चौथाई साथ गिने जा सके।'],
  4: ['Each crunch took one piece away.', 'हर कुरकुर में एक टुकड़ा कम हुआ।'],
  5: ['The same length, built in two ways.', 'लंबाई एक, तरीक़े दो।'],
  6: ['New name, same length.', 'नाम नया, लंबाई वही।'], 7: ['New name, same length.', 'नाम नया, लंबाई वही।'],
  8: ['A plank used here is missing there.', 'यहाँ लगा तख़्ता वहाँ नहीं मिलता।'],
  9: ['Three different planks, and exactly one metre.', 'तीन अलग-अलग तख़्ते, और ठीक एक मीटर।'],
  10: ['Baaki is sorry. Baaki is also full.', 'बकरी को अफ़सोस है। बकरी का पेट भी भरा है।'],
};
export const CRATE = { 2: ['halves', 'आधे'], 3: ['thirds', 'तिहाई'], 4: ['quarters', 'चौथाई'], 5: ['fifths', 'पाँचवें'], 6: ['sixths', 'छठे'], 8: ['eighths', 'आठवें'], 12: ['twelfths', 'बारहवें'] };
export const SAY = {
  shut: (d, c) => [`Shut: ${d} does not divide ${c}. Turn CUT.`, `पेटी बंद है: ${d}, ${c} को पूरा नहीं बाँटता। काट घुमाइए।`],
  misfit: (c, f) => [`CUT ${c} does not fit ${f}: a bit is left over. Turn CUT.`, `${c} हिस्सों वाली काट से ${f} पूरा नहीं नपता: थोड़ा बच जाता है। काट घुमाइए।`],
  whole: c => [`CUT ${c} does not fit the plank. The saw takes whole pieces only.`, `${c} हिस्सों वाली काट से तख़्ता पूरा नहीं नपता। आरी पूरे टुकड़े ही काटती है।`],
  short: f => [`Too short by ${f} m. Baaki sits down.`, `${f} मीटर छोटा पड़ गया। बकरी बैठ गई।`],
  hair: (f, mm) => [`Too short by ${f} m. That is ${mm} mm. She sits down anyway.`, `${f} मीटर छोटा, यानी सिर्फ़ ${mm} मिलीमीटर। फिर भी बकरी बैठ गई।`],
  long: f => [`Too long by ${f} m. Baaki stands on it like a queen.`, `${f} मीटर ज़्यादा लंबा। बकरी उस पर रानी बनकर खड़ी है।`],
  exactly: n => [`It fits, but with ${n} planks. Use exactly three.`, `पुल बैठ गया, पर ${n} तख़्तों से। ठीक तीन लगाइए।`],
  again: ['That bridge is built already. There is another.', 'यह पुल तो बन चुका। एक तरीक़ा और है।'],
  one: ['One way found. There is one more.', 'एक तरीक़ा मिल गया। एक और है।'],
  other: ['This one is bolted. Now the other gap.', 'यह पुल कस गया। अब दूसरी खाई।'],
  bolts: (n, m) => [`${n} pieces need ${n} bolts. There are only ${m}.`, `${n} टुकड़ों के लिए ${n} बोल्ट चाहिए। हैं सिर्फ़ ${m}।`],
  left: (n, g, a) => [`${n} pieces in groups of ${g}: ${a}\u00a0left over.`, `${n} टुकड़े, ${g}-${g} के समूह: ${a}\u00a0बच गए।`],
  noname: (g, d, b) => [`The bridge splits into ${g}s. But 1 metre has ${d} pieces: ${b}\u00a0left over.`, `पुल ${g}-${g} में बँट गया। पर 1 मीटर में ${d} टुकड़े हैं: ${b}\u00a0बच गए।`],
  dry: ['The glue is finished. Undo gives it back.', 'गोंद ख़त्म। "वापस लीजिए" से फिर मिल जाएगा।'],
  last: ['One piece must stay.', 'एक टुकड़ा तो रहना चाहिए।'],
};
