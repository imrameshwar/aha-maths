// Words of The Gap Game. Marked § = word for word from chapter 8; the rest are interface words.
export const TITLE = ['The Gap Game', 'बीच का खेल'];   // §
export const NAMES = [['Against Pakka', 'पक्का से'], ['Noor is eating', 'नूर खा रही है'], ['Noor, eyes open', 'नूर, आँखें खोलकर'], ['Who goes first?', 'पहले कौन?'], ['Break it', 'तोड़िए'], ['Two people, one phone', 'दो लोग, एक फ़ोन']];
export const TILE = { 2: ['halves', 'आधे'], 3: ['thirds', 'तिहाई'], 4: ['quarters', 'चौथाई'], 5: ['fifths', 'पाँचवें'], 6: ['sixths', 'छठे'], 7: ['sevenths', 'सातवें'], 8: ['eighths', 'आठवें'] };
export const TASK = {
  1: ['Leave Pakka a gap where no tile fits. He always plants the biggest number.', 'पक्का के लिए ऐसी जगह छोड़िए जहाँ कोई टाइल न आए। वह हमेशा सबसे बड़ी संख्या लगाता है।'],
  2: ['Noor is eating. She plants her first flag without looking.', 'नूर बिस्कुट खा रही है। पहला झंडा बिना देखे लगाती है।'],   // §
  3: ['Noor, eyes open. You start.', 'नूर, आँखें खोलकर। शुरू आप कीजिए।'],   // § first half
  4: ['Leave Noor a gap where no tile fits.', 'नूर के लिए ऐसी जगह छोड़िए जहाँ कोई टाइल न आए।'],
  5: ['Leave Noor a gap where no tile fits.', 'नूर के लिए ऐसी जगह छोड़िए जहाँ कोई टाइल न आए।'],
};
export const SAY = {
  who: ['You first, or me?', 'पहले तुम, या मैं?'],   // §
  whoTwo: ['Lay the phone flat between you. Who starts?', 'फ़ोन को दोनों के बीच सपाट रखिए। पहले कौन चलेगा?'],
  whoWide: ['Two players, one rack. Who starts?', 'दो खिलाड़ी, एक ही रैक। पहले कौन चलेगा?'],
  loserAsks: ['You lost, so you choose. Who starts?', 'आप हारे, इसलिए आप चुनिए। पहले कौन चलेगा?'],
  myTurn: ['My turn.', 'मेरी बारी।'],
  noFit: ['No tile fits. Halve the gap: there is still room.', 'कोई टाइल नहीं आती। बीच से आधा कीजिए: जगह अब भी है।'],
  rackEmpty: ['The rack is empty. Halve the gap: there is still room.', 'टाइलें ख़त्म। बीच से आधा कीजिए: जगह अब भी है।'],
  noneForThem: ['No tile fits. I am stuck!', 'कोई टाइल नहीं आती। मैं फँस गई!'],
  noneForPakka: ['No tile fits. My form is stuck!', 'कोई टाइल नहीं आती। मेरा फ़ॉर्म अटक गया!'],
  ranOut: ['The rack ran out. The Line did not.', 'टाइलें ख़त्म हुईं, लाइन नहीं।'],   // §
  openHere: ['It was still open here.', 'यहाँ तक बाज़ी खुली थी।'],   // §
  swap: ['Going first loses here. Swap?', 'यहाँ पहले चलने वाला हारता है। बारी बदलें?'],   // §
  liftFirst: ['First lift a tile. Its marks will show here.', 'पहले एक टाइल उठाइए। उसके निशान यहाँ दिखेंगे।'],
  where: ['Where? Touch the Line.', 'कहाँ? लाइन को छूकर दिखाइए।'],
  watch: ['Watch how she would play your turn.', 'देखिए, आपकी जगह वह कैसे चलती।'],
  watchPakka: ['Watch. This is how to beat him.', 'देखिए, उसे ऐसे हराते हैं।'],
  trickDone: ['Two sides, and no tile fits in either.', 'दोनों तरफ़ जगह है, पर कोई टाइल नहीं आती।'],
};
export const BUTTON = {
  go: ['Go', 'चलाइए'],   // §
  halve: ['Halve the gap', 'बीच से आधा'],   // §
  trick: ['Show me her trick', 'उसकी चाल दिखाइए'],   // §
  trickPakka: ['Show me the trick', 'चाल दिखाइए'],
  mine: ['Now let me try', 'अब मेरी बारी'],
  swap: ['Swap', 'बारी बदलिए'], again: ['Go first again', 'फिर से पहले मैं'],
  me: ['Me first', 'पहले मैं'], noor: ['You first', 'पहले तुम'],
  near: ['This side', 'इधर वाले'], far: ['Other side', 'उधर वाले'],
  marksOn: ['Marks: on', 'निशान: चालू'], marksOff: ['Marks: off', 'निशान: बंद'],
};
export const HINT = {
  1: ['Pakka will plant the biggest number he can. Which flag still leaves you an answer? Look at this tile.', 'पक्का सबसे बड़ी संख्या लगाएगा। किस झंडे के बाद भी आपके पास जवाब बचेगा? यह टाइल देखिए।'],
  any: ['Leave two sides where no tile fits. Look at this tile.', 'दोनों तरफ़ ऐसी जगह छोड़िए जहाँ कोई टाइल न आए। यह टाइल देखिए।'],
  back: ['From here she can answer every flag. Undo goes back one turn.', 'यहाँ से उसके पास हर झंडे का जवाब है। वापस लीजिए, एक बारी पीछे जाइए।'],
  backPakka: ['From here Pakka always gets the last flag. Undo goes back one turn.', 'यहाँ से आख़िरी झंडा पक्का का ही लगेगा। वापस लीजिए, एक बारी पीछे जाइए।'],
};
export const DARE = {
  count: n => [`${n} first flags are sure here. You found one of them.`, `यहाँ ${n} पहले झंडे पक्के हैं। एक आपने ढूँढ लिया।`],
  lucky: ['She was eating. Which first flag wins even when she looks?', 'वह खा रही थी। कौन-सा पहला झंडा तब भी जीतेगा, जब वह देख रही हो?'],
  only: ['Only 5/4 is sure here, and you found it.', 'यहाँ सिर्फ़ 5/4 पक्का है, और वह आपने ढूँढ लिया।'],
  first: ['Going first loses here. You let her start.', 'यहाँ पहले चलने वाला हारता है। आपने उसे पहले चलने दिया।'],
};
export const SEAT = { you: ['Green flag', 'हरा झंडा'], them: ['Orange flag', 'नारंगी झंडा'] };
export const PERSON = { pakka: ['Pakka', 'पक्का'], noor: ['Noor', 'नूर'] };
